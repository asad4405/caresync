"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { fetchWithAuth } from "@/lib/fetchWithAuth";

const API_BASE = (
    process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1"
).replace(/\/+$/, "");

export type PaymentTxStatus = "Pending" | "Paid" | "Failed" | "Refunded";

export interface PatientPaymentTransaction {
    _id: string;
    appointmentId: string;
    patientId: string;
    operatorId?: string;
    doctorName?: string;
    doctorBmdcReg?: string;
    clinicName?: string;
    patientName?: string;
    department?: string;
    mode?: string;
    date?: string;
    timeRange?: string;
    amount: number;
    currency?: string;
    status: PaymentTxStatus;
    provider?: string;
    stripeSessionId?: string;
    paymentIntentId?: string;
    createdAt: string;
}

export interface VerifiedPaymentSummary {
    appointmentId: string;
    transactionId: string;
    amount: number;
    currency: string;
    doctorName?: string;
    department?: string;
    date?: string;
    timeRange?: string;
    status: string;
    paymentStatus: string;
}

async function parseJsonSafe<T>(res: Response): Promise<T | null> {
    try {
        return (await res.json()) as T;
    } catch {
        return null;
    }
}

export async function createCheckoutSessionAction(appointmentId: string) {
    try {
        const res = await fetchWithAuth(`${API_BASE}/payments/checkout`, {
            method: "POST",
            cache: "no-store",
            body: JSON.stringify({ appointmentId }),
        });

        const json = await parseJsonSafe<{
            success?: boolean;
            message?: string;
            data?: { sessionId?: string; url?: string };
        }>(res);

        if (!res.ok || !json?.data?.url) {
            return {
                success: false,
                message:
                    json?.message ??
                    `Could not start Stripe checkout (${res.status}).`,
                url: null as string | null,
            };
        }

        return {
            success: true,
            url: json.data.url,
            sessionId: json.data.sessionId,
        };
    } catch (error) {
        unstable_rethrow(error);
        return {
            success: false,
            message: "Network error starting Stripe checkout.",
            url: null as string | null,
        };
    }
}

export async function verifyStripePaymentAction(sessionId: string) {
    try {
        const res = await fetchWithAuth(`${API_BASE}/payments/verify`, {
            method: "POST",
            cache: "no-store",
            body: JSON.stringify({ sessionId }),
        });

        const json = await parseJsonSafe<{
            success?: boolean;
            message?: string;
            data?: VerifiedPaymentSummary;
        }>(res);

        if (!res.ok || !json?.data) {
            return {
                success: false,
                message:
                    json?.message ??
                    `Payment verification failed (${res.status}).`,
                data: null as VerifiedPaymentSummary | null,
            };
        }

        revalidatePath("/dashboard/patient");
        revalidatePath("/dashboard/patient/appointments");
        revalidatePath("/dashboard/patient/payments");
        revalidatePath("/dashboard/operator");
        revalidatePath("/dashboard/admin");
        revalidatePath("/dashboard/admin/transactions");

        return {
            success: true,
            message: json.message ?? "Payment verified and appointment confirmed.",
            data: json.data,
        };
    } catch (error) {
        unstable_rethrow(error);
        return {
            success: false,
            message: "Network error verifying Stripe payment.",
            data: null as VerifiedPaymentSummary | null,
        };
    }
}

export async function markPaymentFailedAction(appointmentId: string) {
    try {
        const res = await fetchWithAuth(`${API_BASE}/payments/fail`, {
            method: "POST",
            cache: "no-store",
            body: JSON.stringify({ appointmentId }),
        });
        return { success: res.ok };
    } catch (error) {
        unstable_rethrow(error);
        return { success: false };
    }
}

export async function getMyPaymentsAction() {
    try {
        const res = await fetchWithAuth(`${API_BASE}/payments/my`, {
            method: "GET",
            cache: "no-store",
        });

        const json = await parseJsonSafe<{
            success?: boolean;
            message?: string;
            data?: PatientPaymentTransaction[];
        }>(res);

        if (!res.ok) {
            return {
                success: false,
                message:
                    json?.message ?? `Failed to load payments (${res.status}).`,
                data: [] as PatientPaymentTransaction[],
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
            message: "Network error loading payments.",
            data: [] as PatientPaymentTransaction[],
        };
    }
}
