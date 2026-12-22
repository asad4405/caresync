"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { fetchWithAuth } from "@/lib/fetchWithAuth";

const API_BASE = (
    process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1"
).replace(/\/+$/, "");

export type PatientAppointmentStatus =
    | "Pending"
    | "Confirmed"
    | "In-Progress"
    | "Completed"
    | "Cancelled";

export interface PatientAppointmentItem {
    _id: string;
    doctorId: string;
    doctorName: string;
    doctorSpecialty?: string;
    department?: string;
    clinicName?: string;
    location?: string;
    date: string;
    startTime?: string;
    endTime?: string;
    timeRange?: string;
    fee?: number;
    consultationFee?: number;
    mode?: "In-Person" | "Online";
    status: PatientAppointmentStatus;
    paymentStatus: "Paid" | "Unpaid";
    symptoms?: string;
    prescription?: string;
    consultationNotes?: string;
    rating?: number;
    reviewComment?: string;
    createdAt?: string;
}

async function parseJsonSafe<T>(res: Response): Promise<T | null> {
    try {
        return (await res.json()) as T;
    } catch {
        return null;
    }
}

export async function getMyAppointmentsAction() {
    try {
        const res = await fetchWithAuth(`${API_BASE}/appointments/my`, {
            method: "GET",
            cache: "no-store",
        });
        const json = await parseJsonSafe<{
            success?: boolean;
            message?: string;
            data?: PatientAppointmentItem[];
        }>(res);

        if (!res.ok) {
            return {
                success: false,
                message: json?.message ?? `Failed to load appointments (${res.status}).`,
                data: [] as PatientAppointmentItem[],
            };
        }

        return {
            success: true,
            data: json?.data ?? [],
        };
    } catch (error) {
        unstable_rethrow(error);
        return {
            success: false,
            message: "Network error loading appointments.",
            data: [] as PatientAppointmentItem[],
        };
    }
}

export async function cancelMyAppointmentAction(appointmentId: string) {
    try {
        const res = await fetchWithAuth(
            `${API_BASE}/appointments/${appointmentId}/cancel`,
            {
                method: "PATCH",
                cache: "no-store",
            }
        );
        const json = await parseJsonSafe<{ success?: boolean; message?: string }>(
            res
        );

        if (!res.ok) {
            return {
                success: false,
                message:
                    json?.message ?? `Failed to cancel appointment (${res.status}).`,
            };
        }

        revalidatePath("/dashboard/patient/appointments");
        revalidatePath("/dashboard/patient");
        return {
            success: true,
            message: json?.message ?? "Appointment cancelled.",
        };
    } catch (error) {
        unstable_rethrow(error);
        return {
            success: false,
            message: "Network error cancelling appointment.",
        };
    }
}

export async function reviewMyAppointmentAction(
    appointmentId: string,
    payload: { rating: number; comment: string }
) {
    try {
        const res = await fetchWithAuth(
            `${API_BASE}/appointments/${appointmentId}/review`,
            {
                method: "POST",
                cache: "no-store",
                body: JSON.stringify(payload),
            }
        );
        const json = await parseJsonSafe<{ success?: boolean; message?: string }>(
            res
        );

        if (!res.ok) {
            return {
                success: false,
                message:
                    json?.message ?? `Failed to submit review (${res.status}).`,
            };
        }

        revalidatePath("/dashboard/patient/appointments");
        revalidatePath("/doctors");
        return {
            success: true,
            message: json?.message ?? "Thank you for your review!",
        };
    } catch (error) {
        unstable_rethrow(error);
        return {
            success: false,
            message: "Network error submitting review.",
        };
    }
}
