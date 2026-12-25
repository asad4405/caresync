import { getAuth, resetAuthIfTopologyClosed } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

async function dispatch(req: Request, method: "GET" | "POST") {
    const auth = await getAuth();
    const handler = toNextJsHandler(auth);
    const res =
        method === "GET" ? await handler.GET(req) : await handler.POST(req);

    if (res.status >= 500) {
        await resetAuthIfTopologyClosed();
    }

    return res;
}

export async function GET(req: Request) {
    return dispatch(req, "GET");
}

export async function POST(req: Request) {
    return dispatch(req, "POST");
}