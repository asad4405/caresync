import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const url = process.env.MONGODB_URL;
if (!url) {
    throw new Error("Missing MONGODB_URL in environment variables.");
}

const globalForMongo = globalThis as typeof globalThis & {
    __caresyncMongoClient?: MongoClient;
};

const client = globalForMongo.__caresyncMongoClient ?? new MongoClient(url);
if (process.env.NODE_ENV !== "production") {
    globalForMongo.__caresyncMongoClient = client;
}

const db = client.db("caresync");

const ALLOWED_SIGNUP_ROLES = new Set(["Patient", "Operator"]);

export const auth = betterAuth({
    baseURL: process.env.BETTER_AUTH_URL,
    secret: process.env.BETTER_AUTH_SECRET,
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
                    const rawRole = (user as { role?: string }).role;
                    const role = isOAuthCallback
                        ? "Patient"
                        : rawRole && ALLOWED_SIGNUP_ROLES.has(rawRole)
                          ? rawRole
                          : "Patient";
                    const status = role === "Operator" ? "pending" : "active";

                    return {
                        data: {
                            ...user,
                            role,
                            status,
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