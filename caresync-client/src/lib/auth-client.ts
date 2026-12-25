import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

const clientBaseURL =
    typeof window !== "undefined"
        ? window.location.origin
        : (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000");

export const authClient = createAuthClient({
    baseURL: clientBaseURL,
    plugins: [jwtClient()],
});

export const { signIn, signUp, signOut, updateUser, changePassword, useSession } =
    authClient;