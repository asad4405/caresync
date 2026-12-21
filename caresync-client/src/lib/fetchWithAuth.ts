import { getTokenFromServer } from "@/lib/jwtTokenFromServer";

export async function getAuthHeaders(
    customHeaders?: HeadersInit
): Promise<HeadersInit> {
    const token = await getTokenFromServer().catch(() => null);
    const headers = new Headers(customHeaders);

    if (!headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
    }

    if (token) {
        headers.set("Authorization", `Bearer ${token}`);
    }

    return headers;
}

export async function fetchWithAuth(
    url: string,
    init?: RequestInit
): Promise<Response> {
    const token = await getTokenFromServer().catch(() => null);
    const headers = new Headers(init?.headers);

    if (!headers.has("Content-Type") && !(init?.body instanceof FormData)) {
        headers.set("Content-Type", "application/json");
    }

    if (token && !headers.has("Authorization")) {
        headers.set("Authorization", `Bearer ${token}`);
    }

    return fetch(url, {
        ...init,
        headers,
    });
}