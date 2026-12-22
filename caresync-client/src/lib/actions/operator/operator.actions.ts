"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { fetchWithAuth } from "@/lib/fetchWithAuth";
import type {
    AppointmentStatus,
    ConsultationSlot,
    OperatorAnalyticsData,
    OperatorAppointment,
    SlotMode,
} from "@/types/operator.types";

const API_BASE = (
    process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1"
).replace(/\/+$/, "");

async function parseJsonSafe(res: Response): Promise<Record<string, unknown> | null> {
    try {
        return (await res.json()) as Record<string, unknown>;
    } catch {
        return null;
    }
}

export async function getOperatorSlotsAction() {
    try {
        const res = await fetchWithAuth(`${API_BASE}/operator/slots`, {
            method: "GET",
            cache: "no-store",
        });
        const json = await parseJsonSafe(res);
        if (!res.ok) {
            return {
                success: false,
                message:
                    (typeof json?.message === "string" && json.message) ||
                    `Failed to load slots (${res.status}).`,
                data: [] as ConsultationSlot[],
            };
        }
        return {
            success: true,
            data: (json?.data ?? []) as ConsultationSlot[],
        };
    } catch (error) {
        unstable_rethrow(error);
        return {
            success: false,
            message: "Network error loading slots.",
            data: [] as ConsultationSlot[],
        };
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
        const res = await fetchWithAuth(`${API_BASE}/operator/slots`, {
            method: "POST",
            body: JSON.stringify(payload),
        });
        const json = await parseJsonSafe(res);
        if (!res.ok) {
            return {
                success: false,
                code: typeof json?.code === "string" ? json.code : undefined,
                message:
                    (typeof json?.message === "string" && json.message) ||
                    `Failed to create slot (${res.status}).`,
            };
        }
        revalidatePath("/dashboard/operator");
        return { success: true, data: json?.data as ConsultationSlot };
    } catch (error) {
        unstable_rethrow(error);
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
        const res = await fetchWithAuth(`${API_BASE}/operator/slots/${slotId}`, {
            method: "PATCH",
            body: JSON.stringify(payload),
        });
        const json = await parseJsonSafe(res);
        if (!res.ok) {
            return {
                success: false,
                code: typeof json?.code === "string" ? json.code : undefined,
                message:
                    (typeof json?.message === "string" && json.message) ||
                    `Failed to update slot (${res.status}).`,
            };
        }
        revalidatePath("/dashboard/operator");
        return { success: true, data: json?.data as ConsultationSlot };
    } catch (error) {
        unstable_rethrow(error);
        return { success: false, message: "Network error updating slot." };
    }
}

export async function deleteOperatorSlotAction(slotId: string) {
    try {
        const res = await fetchWithAuth(`${API_BASE}/operator/slots/${slotId}`, {
            method: "DELETE",
        });
        const json = await parseJsonSafe(res);
        if (!res.ok) {
            return {
                success: false,
                message:
                    (typeof json?.message === "string" && json.message) ||
                    `Failed to delete slot (${res.status}).`,
            };
        }
        revalidatePath("/dashboard/operator");
        return { success: true };
    } catch (error) {
        unstable_rethrow(error);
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
        const res = await fetchWithAuth(`${API_BASE}/operator/appointments${qs}`, {
            method: "GET",
            cache: "no-store",
        });
        const json = await parseJsonSafe(res);
        if (!res.ok) {
            return {
                success: false,
                message:
                    (typeof json?.message === "string" && json.message) ||
                    `Failed to load queue (${res.status}).`,
                data: [] as OperatorAppointment[],
            };
        }
        return {
            success: true,
            data: (json?.data ?? []) as OperatorAppointment[],
        };
    } catch (error) {
        unstable_rethrow(error);
        return {
            success: false,
            message: "Network error loading queue.",
            data: [] as OperatorAppointment[],
        };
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
        const res = await fetchWithAuth(
            `${API_BASE}/operator/appointments/${id}`,
            {
                method: "PATCH",
                body: JSON.stringify(payload),
            }
        );
        const json = await parseJsonSafe(res);
        if (!res.ok) {
            return {
                success: false,
                message:
                    (typeof json?.message === "string" && json.message) ||
                    `Failed to update appointment (${res.status}).`,
            };
        }
        revalidatePath("/dashboard/operator");
        return { success: true, data: json?.data as OperatorAppointment };
    } catch (error) {
        unstable_rethrow(error);
        return {
            success: false,
            message: "Network error updating appointment.",
        };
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
        const res = await fetchWithAuth(`${API_BASE}/analytics/operator`, {
            method: "GET",
            cache: "no-store",
        });
        const json = await parseJsonSafe(res);
        if (!res.ok) {
            return {
                success: false,
                message:
                    (typeof json?.message === "string" && json.message) ||
                    `Failed to load analytics (${res.status}).`,
                data: fallback,
            };
        }
        return {
            success: true,
            data: (json?.data ?? fallback) as OperatorAnalyticsData,
        };
    } catch (error) {
        unstable_rethrow(error);
        return {
            success: false,
            message: "Network error loading analytics.",
            data: fallback,
        };
    }
}