"use server";

const API_BASE = (
    process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1"
).replace(/\/+$/, "");

export type TriageUrgency = "routine" | "soon" | "urgent";

export interface TriageChatMessage {
    role: "user" | "assistant";
    content: string;
}

export interface SuggestedDoctorSummary {
    _id: string;
    name: string;
    department: string;
    specialty: string;
    clinicName: string;
    location: string;
    consultationFee: number;
    rating?: number;
    image?: string;
    verified: boolean;
}

export interface AiTriageResult {
    reply: string;
    recommendedDepartment: string;
    urgency: TriageUrgency;
    redFlags: string[];
    followUpQuestions: string[];
    suggestedDoctors: SuggestedDoctorSummary[];
    disclaimer: string;
}

export async function askAiTriageAction(input: {
    message: string;
    history?: TriageChatMessage[];
}) {
    try {
        const res = await fetch(`${API_BASE}/ai/triage`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            cache: "no-store",
            body: JSON.stringify(input),
        });

        const json = (await res.json().catch(() => null)) as {
            success?: boolean;
            message?: string;
            data?: AiTriageResult;
        } | null;

        if (!res.ok || !json?.data) {
            return {
                success: false,
                message:
                    json?.message ??
                    `AI assistant request failed (${res.status}).`,
                data: null as AiTriageResult | null,
            };
        }

        return {
            success: true,
            data: json.data,
        };
    } catch {
        return {
            success: false,
            message: "Network error reaching AI Health Assistant.",
            data: null as AiTriageResult | null,
        };
    }
}
