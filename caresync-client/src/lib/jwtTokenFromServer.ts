import { headers } from "next/headers";
import { unstable_rethrow } from "next/navigation";
import { auth } from "./auth";

export const getTokenFromServer = async (): Promise<string | null> => {
    try {
        const tokenData = await auth.api.getToken({
            headers: await headers(),
        });

        if (!tokenData) return null;

        const token =
            typeof tokenData === "string" ? tokenData : tokenData.token ?? null;

        return typeof token === "string" && token.trim().length > 0
            ? token.trim()
            : null;
    } catch (err) {
        unstable_rethrow(err);
        console.error("getTokenFromServer error:", err);
        return null;
    }
};
