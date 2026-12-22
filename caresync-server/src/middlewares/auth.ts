import type { Request, Response, NextFunction } from "express";
import {
    createRemoteJWKSet,
    decodeProtectedHeader,
    jwtVerify,
    type JWTPayload,
    type RemoteJWKSet,
} from "jose";

export type UserRole = "Admin" | "Operator" | "Patient";

export interface AuthUser {
    id: string;
    email: string;
    role: UserRole;
    status: "active" | "pending" | "suspended" | "rejected";
}

export interface AuthRequest extends Request {
    user?: AuthUser;
}

let cachedJwksUrl: string | undefined;
let cachedJwksResolver: RemoteJWKSet | undefined;

function getJwksResolver(): RemoteJWKSet {
    const baseUrl = (
        process.env.BETTER_AUTH_URL ??
        process.env.CLIENT_URL ??
        "http://localhost:3000"
    ).replace(/\/+$/, "");
    const jwksUrl =
        process.env.BETTER_AUTH_JWKS_URL ?? `${baseUrl}/api/auth/jwks`;

    if (!cachedJwksResolver || cachedJwksUrl !== jwksUrl) {
        cachedJwksResolver = createRemoteJWKSet(new URL(jwksUrl));
        cachedJwksUrl = jwksUrl;
    }

    return cachedJwksResolver;
}

async function verifyBearerToken(token: string): Promise<JWTPayload> {
    const { alg } = decodeProtectedHeader(token);

    if (alg?.startsWith("HS")) {
        const secretValue = process.env.JWT_SECRET;
        if (!secretValue) {
            throw new Error("JWT_SECRET_MISSING");
        }
        const secret = new TextEncoder().encode(secretValue);
        const { payload } = await jwtVerify(token, secret);
        return payload;
    }

    const jwks = getJwksResolver();
    const { payload } = await jwtVerify(token, jwks);
    return payload;
}

async function decodeAuthUser(token: string): Promise<AuthUser | null> {
    const payload = await verifyBearerToken(token);
    const decoded = payload as JWTPayload & Partial<AuthUser>;

    const validRoles: UserRole[] = ["Admin", "Operator", "Patient"];
    if (
        typeof decoded.id !== "string" ||
        typeof decoded.email !== "string" ||
        !decoded.role ||
        !validRoles.includes(decoded.role)
    ) {
        return null;
    }

    return {
        id: decoded.id,
        email: decoded.email,
        role: decoded.role,
        status: decoded.status ?? "active",
    };
}

export function optionalAuth() {
    return async (req: AuthRequest, _res: Response, next: NextFunction) => {
        try {
            const authHeader = req.headers.authorization;
            const token = authHeader?.startsWith("Bearer ")
                ? authHeader.slice(7)
                : undefined;

            if (token) {
                const user = await decodeAuthUser(token);
                if (user && user.status === "active") {
                    req.user = user;
                }
            }
        } catch {
            // Public routes continue without user when token is absent or invalid
        }
        next();
    };
}

export function requireAuth(allowedRoles?: UserRole[]) {
    return async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const authHeader = req.headers.authorization;
            const token = authHeader?.startsWith("Bearer ")
                ? authHeader.slice(7)
                : undefined;

            if (!token) {
                return res.status(401).json({
                    success: false,
                    message: "Authentication required.",
                });
            }

            const user = await decodeAuthUser(token);
            if (!user) {
                return res.status(401).json({
                    success: false,
                    message: "Invalid token payload.",
                });
            }

            if (user.status !== "active") {
                return res.status(403).json({
                    success: false,
                    message: "Account is not active.",
                });
            }

            if (allowedRoles && !allowedRoles.includes(user.role)) {
                return res.status(403).json({
                    success: false,
                    message: "Forbidden: insufficient permissions.",
                });
            }

            req.user = user;
            next();
        } catch (error) {
            if (error instanceof Error && error.message === "JWT_SECRET_MISSING") {
                return res.status(500).json({
                    success: false,
                    message: "JWT_SECRET is not configured.",
                });
            }

            return res.status(401).json({
                success: false,
                message: "Invalid or expired token.",
            });
        }
    };
}