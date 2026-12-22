"use server";

import { cookies } from "next/headers";
import type {
    AppointmentStatus,
    ConsultationSlot,
    OperatorAnalyticsData,
    OperatorAppointment,
    SlotMode,
} from "@/types/operator.types";

const API_BASE = (
    process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api"
).replace(/\/+$/, "");

async function getAuthHeaders(): Promise<HeadersInit> {
    const cookieStore = await cookies();
    const token =
        cookieStore.get("caresync_token")?.value ??
        cookieStore.get("better-auth.session_token")?.value;

    return {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
}

export async function getOperatorSlotsAction() {
    try {
        const res = await fetch(`${API_BASE}/operator/slots`, {
            headers: await getAuthHeaders(),
            cache: "no-store",
        });
        const json = await res.json();
        if (!res.ok) {
            return { success: false, message: json.message ?? "Failed to load slots.", data: [] as ConsultationSlot[] };
        }
        return { success: true, data: (json.data ?? []) as ConsultationSlot[] };
    } catch {
        return { success: false, message: "Network error loading slots.", data: [] as ConsultationSlot[] };
    }
}

export async function createOperatorSlotAction(payload: {
    date: string;
    startTime: string;
    endTime: string;
    fee: number;
    mode: SlotMode;
    clinicName?: string;
}) {
    try {
        const res = await fetch(`${API_BASE}/operator/slots`, {
            method: "POST",
            headers: await getAuthHeaders(),
            body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (!res.ok) {
            return { success: false, code: json.code as string | undefined, message: json.message ?? "Failed to create slot." };
        }
        return { success: true, data: json.data as ConsultationSlot };
    } catch {
        return { success: false, message: "Network error creating slot." };
    }
}

export async function updateOperatorSlotAction(
    slotId: string,
    payload: Partial<{
        date: string;
        startTime: string;
        endTime: string;
        fee: number;
        mode: SlotMode;
        clinicName: string;
    }>
) {
    try {
        const res = await fetch(`${API_BASE}/operator/slots/${slotId}`, {
            method: "PATCH",
            headers: await getAuthHeaders(),
            body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (!res.ok) {
            return { success: false, code: json.code as string | undefined, message: json.message ?? "Failed to update slot." };
        }
        return { success: true, data: json.data as ConsultationSlot };
    } catch {
        return { success: false, message: "Network error updating slot." };
    }
}

export async function deleteOperatorSlotAction(slotId: string) {
    try {
        const res = await fetch(`${API_BASE}/operator/slots/${slotId}`, {
            method: "DELETE",
            headers: await getAuthHeaders(),
        });
        const json = await res.json();
        if (!res.ok) {
            return { success: false, message: json.message ?? "Failed to delete slot." };
        }
        return { success: true };
    } catch {
        return { success: false, message: "Network error deleting slot." };
    }
}

export async function getOperatorAppointmentsAction(filters?: {
    status?: string;
    date?: string;
}) {
    try {
        const params = new URLSearchParams();
        if (filters?.status) params.set("status", filters.status);
        if (filters?.date) params.set("date", filters.date);

        const qs = params.toString() ? `?${params.toString()}` : "";
        const res = await fetch(`${API_BASE}/operator/appointments${qs}`, {
            headers: await getAuthHeaders(),
            cache: "no-store",
        });
        const json = await res.json();
        if (!res.ok) {
            return { success: false, message: json.message ?? "Failed to load queue.", data: [] as OperatorAppointment[] };
        }
        return { success: true, data: (json.data ?? []) as OperatorAppointment[] };
    } catch {
        return { success: false, message: "Network error loading queue.", data: [] as OperatorAppointment[] };
    }
}

export async function updateOperatorAppointmentAction(
    id: string,
    payload: Partial<{
        attended: boolean;
        status: AppointmentStatus;
        prescription: string;
        consultationNotes: string;
    }>
) {
    try {
        const res = await fetch(`${API_BASE}/operator/appointments/${id}`, {
            method: "PATCH",
            headers: await getAuthHeaders(),
            body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (!res.ok) {
            return { success: false, message: json.message ?? "Failed to update appointment." };
        }
        return { success: true, data: json.data as OperatorAppointment };
    } catch {
        return { success: false, message: "Network error updating appointment." };
    }
}

export async function getOperatorAnalyticsAction() {
    const fallback: OperatorAnalyticsData = {
        summary: {
            doctorId: "",
            totalAppointments: 0,
            completedAppointments: 0,
            totalRevenue: 0,
            averageRating: 0,
        },
        monthlyVolume: [],
    };

    try {
        const res = await fetch(`${API_BASE}/analytics/operator`, {
            headers: await getAuthHeaders(),
            cache: "no-store",
        });
        const json = await res.json();
        if (!res.ok) {
            return { success: false, data: fallback };
        }
        return { success: true, data: (json.data ?? fallback) as OperatorAnalyticsData };
    } catch {
        return { success: false, data: fallback };
    }
}