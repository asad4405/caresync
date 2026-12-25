import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

interface CachedAuthState {
    client: MongoClient;
    auth: ReturnType<typeof createBetterAuth>;
    connectPromise: Promise<void> | null;
}

const globalForAuth = globalThis as typeof globalThis & {
    __caresyncAuthState?: CachedAuthState;
};

const ALLOWED_SIGNUP_ROLES = new Set(["Patient", "Operator"]);

function buildTrustedOrigins(): string[] {
    const origins = new Set<string>(["http://localhost:3000"]);
    const candidates = [
        process.env.BETTER_AUTH_URL,
        process.env.NEXT_PUBLIC_APP_URL,
        process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
        process.env.VERCEL_BRANCH_URL
            ? `https://${process.env.VERCEL_BRANCH_URL}`
            : undefined,
        process.env.VERCEL_PROJECT_PRODUCTION_URL
            ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
            : undefined,
    ];

    for (const candidate of candidates) {
        if (!candidate) continue;
        try {
            origins.add(new URL(candidate).origin);
        } catch {
            // Ignore malformed URL entries
        }
    }

    return Array.from(origins);
}

function isTopologyClosed(client: MongoClient): boolean {
    const topology = (
        client as unknown as {
            topology?: { isDestroyed?: () => boolean; s?: { state?: string } };
        }
    ).topology;

    if (!topology) return false;
    if (typeof topology.isDestroyed === "function") {
        return topology.isDestroyed();
    }
    return topology.s?.state === "closed";
}

function createBetterAuth(client: MongoClient) {
    const db = client.db("caresync");

    return betterAuth({
        baseURL: process.env.BETTER_AUTH_URL ?? process.env.NEXT_PUBLIC_APP_URL,
        secret: process.env.BETTER_AUTH_SECRET,
        trustedOrigins: buildTrustedOrigins(),
        emailAndPassword: {
            enabled: true,
        },
        ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
            ? {
                  socialProviders: {
                      google: {
                          clientId: process.env.GOOGLE_CLIENT_ID,
                          clientSecret: process.env.GOOGLE_CLIENT_SECRET,
                      },
                  },
              }
            : {}),
        database: mongodbAdapter(db, {
            client,
        }),
        user: {
            additionalFields: {
                role: {
                    type: "string",
                    required: false,
                    defaultValue: "Patient",
                    input: true,
                },
                status: {
                    type: "string",
                    required: false,
                    defaultValue: "active",
                    input: false,
                },
                department: {
                    type: "string",
                    required: false,
                    input: true,
                },
                specialty: {
                    type: "string",
                    required: false,
                    input: true,
                },
                bmdcReg: {
                    type: "string",
                    required: false,
                    input: true,
                },
                consultationFee: {
                    type: "number",
                    required: false,
                    input: true,
                },
                clinicName: {
                    type: "string",
                    required: false,
                    input: true,
                },
                location: {
                    type: "string",
                    required: false,
                    input: true,
                },
            },
        },
        databaseHooks: {
            user: {
                create: {
                    before: async (user, ctx) => {
                        const isOAuthCallback = Boolean(
                            ctx?.path?.includes("/callback") ||
                                ctx?.path?.includes("/oauth2")
                        );
                        const raw = user as {
                            role?: string;
                            department?: string;
                            specialty?: string;
                            bmdcReg?: string;
                            consultationFee?: number | string;
                            clinicName?: string;
                            location?: string;
                        };
                        const role = isOAuthCallback
                            ? "Patient"
                            : raw.role && ALLOWED_SIGNUP_ROLES.has(raw.role)
                              ? raw.role
                              : "Patient";
                        const status = role === "Operator" ? "pending" : "active";

                        if (role !== "Operator") {
                            return {
                                data: {
                                    ...user,
                                    role,
                                    status,
                                },
                            };
                        }

                        const parsedFee = Number(raw.consultationFee);
                        const consultationFee =
                            Number.isFinite(parsedFee) && parsedFee >= 0
                                ? Math.round(parsedFee)
                                : undefined;

                        const cleanStr = (val?: string) =>
                            typeof val === "string" && val.trim()
                                ? val.trim()
                                : undefined;

                        return {
                            data: {
                                ...user,
                                role,
                                status,
                                department: cleanStr(raw.department),
                                specialty: cleanStr(raw.specialty),
                                bmdcReg: cleanStr(raw.bmdcReg),
                                consultationFee,
                                clinicName: cleanStr(raw.clinicName),
                                location: cleanStr(raw.location),
                            },
                        };
                    },
                },
            },
        },
        plugins: [
            jwt({
                jwt: {
                    definePayload: ({ user }) => ({
                        id: user.id,
                        email: user.email,
                        role: (user as { role?: string }).role ?? "Patient",
                        status: (user as { status?: string }).status ?? "active",
                    }),
                },
            }),
        ],
    });
}

function createAuthState(): CachedAuthState {
    const url = process.env.MONGODB_URL;
    if (!url) {
        throw new Error("Missing MONGODB_URL in environment variables.");
    }

    const client = new MongoClient(url, {
        maxPoolSize: 10,
        minPoolSize: 0,
        serverSelectionTimeoutMS: 10000,
        connectTimeoutMS: 10000,
        socketTimeoutMS: 45000,
        maxIdleTimeMS: 30000,
    });

    const state: CachedAuthState = {
        client,
        auth: createBetterAuth(client),
        connectPromise: null,
    };

    globalForAuth.__caresyncAuthState = state;
    return state;
}

async function resetAuthState(deadClient: MongoClient): Promise<void> {
    if (globalForAuth.__caresyncAuthState?.client === deadClient) {
        globalForAuth.__caresyncAuthState = undefined;
    }
    await deadClient.close().catch(() => {});
}

export async function resetAuthIfTopologyClosed(): Promise<void> {
    const state = globalForAuth.__caresyncAuthState;
    if (state && isTopologyClosed(state.client)) {
        await resetAuthState(state.client);
    }
}

export async function getAuth(): Promise<CachedAuthState["auth"]> {
    let state = globalForAuth.__caresyncAuthState;

    if (!state || isTopologyClosed(state.client)) {
        if (state) {
            await resetAuthState(state.client);
        }
        state = createAuthState();
    }

    if (!state.connectPromise) {
        const currentClient = state.client;
        state.connectPromise = currentClient
            .connect()
            .then(() => undefined)
            .catch(async (error: unknown) => {
                await resetAuthState(currentClient);
                throw error;
            });
    }

    await state.connectPromise;

    if (isTopologyClosed(state.client)) {
        await resetAuthState(state.client);
        state = createAuthState();
        state.connectPromise = state.client
            .connect()
            .then(() => undefined)
            .catch(async (error: unknown) => {
                await resetAuthState(state!.client);
                throw error;
            });
        await state.connectPromise;
    }

    return state.auth;
}