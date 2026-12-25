import { headers } from "next/headers";
import { unstable_rethrow } from "next/navigation";
import { getAuth, resetAuthIfTopologyClosed } from "./auth";

export const getTokenFromServer = async (): Promise<string | null> => {
    try {
        const auth = await getAuth();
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
        await resetAuthIfTopologyClosed();
        console.error("getTokenFromServer error:", err);
        return null;
    }
};
