import type { Request, Response, NextFunction } from "express";
import { jwtVerify, type JWTPayload } from "jose";

export type UserRole = "Admin" | "Operator" | "Patient";

export interface AuthUser {
    id: string;
    email: string;
    role: UserRole;
    status?: "active" | "pending" | "suspended" | "rejected";
}

export interface AuthRequest extends Request {
    user?: AuthUser;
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

            const secretValue = process.env.JWT_SECRET;
            if (!secretValue) {
                return res.status(500).json({
                    success: false,
                    message: "JWT_SECRET is not configured.",
                });
            }

            const secret = new TextEncoder().encode(secretValue);
            const { payload } = await jwtVerify(token, secret);
            const decoded = payload as JWTPayload & AuthUser;

            const validRoles: UserRole[] = ["Admin", "Operator", "Patient"];
            if (
                typeof decoded.id !== "string" ||
                typeof decoded.email !== "string" ||
                !validRoles.includes(decoded.role)
            ) {
                return res.status(401).json({
                    success: false,
                    message: "Invalid token payload.",
                });
            }

            if (decoded.status && decoded.status !== "active") {
                return res.status(403).json({
                    success: false,
                    message: "Account is not active.",
                });
            }

            if (allowedRoles && !allowedRoles.includes(decoded.role)) {
                return res.status(403).json({
                    success: false,
                    message: "Forbidden: insufficient permissions.",
                });
            }

            req.user = {
                id: decoded.id,
                email: decoded.email,
                role: decoded.role,
                status: decoded.status,
            };

            next();
        } catch {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired token.",
            });
        }
    };
}