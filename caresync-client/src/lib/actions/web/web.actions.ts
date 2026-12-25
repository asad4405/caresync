"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { fetchWithAuth } from "@/lib/fetchWithAuth";

const BASE_URL = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1"
).replace(/\/+$/, "");

export interface DoctorReview {
    _id?: string;
    patientName: string;
    rating: number;
    comment: string;
    createdAt?: string;
}

export interface PublicReviewItem {
    _id: string;
    doctorId: string;
    doctorName: string;
    department: string;
    location: string;
    patientName: string;
    rating: number;
    comment: string;
    createdAt?: string;
}

export interface DoctorItem {
    _id: string;
    name: string;
    email?: string;
    image?: string;
    department: string;
    specialty?: string;
    location?: string;
    clinicName?: string;
    consultationFee: number;
    rating?: number;
    reviewsCount?: number;
    experienceYears?: number;
    bmdcReg?: string;
    languages?: string[];
    qualifications?: string[];
    bio?: string;
    verified?: boolean;
    isVerified?: boolean;
    saved?: boolean;
    reviews?: DoctorReview[];
}

export interface ConsultationSlot {
    _id: string;
    doctorId: string;
    doctorName?: string;
    clinicName?: string;
    location?: string;
    date: string;
    startTime: string;
    endTime: string;
    fee: number;
    mode: "In-Person" | "Online";
    isBooked?: boolean;
    status?: "Available" | "Booked";
}

export interface DoctorsListResult {
    success: boolean;
    data: DoctorItem[];
    meta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
}

export interface DoctorDetailResult {
    success: boolean;
    data: {
        doctor: DoctorItem;
        availableSlots: ConsultationSlot[];
    };
}

async function parseJsonSafe<T>(res: Response): Promise<T | null> {
    try {
        return (await res.json()) as T;
    } catch {
        return null;
    }
}

export async function getDoctorsAction(
    params: Record<string, string | undefined>
): Promise<DoctorsListResult> {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
        if (value?.trim()) {
            query.set(key, value.trim());
        }
    });

    try {
        const res = await fetchWithAuth(`${BASE_URL}/doctors?${query.toString()}`, {
            method: "GET",
            cache: "no-store",
        });

        if (!res.ok) {
            return {
                success: false,
                data: [],
                meta: { total: 0, page: 1, limit: 9, totalPages: 1 },
            };
        }

        const json = await parseJsonSafe<DoctorsListResult>(res);
        return (
            json ?? {
                success: false,
                data: [],
                meta: { total: 0, page: 1, limit: 9, totalPages: 1 },
            }
        );
    } catch (error) {
        unstable_rethrow(error);
        return {
            success: false,
            data: [],
            meta: { total: 0, page: 1, limit: 9, totalPages: 1 },
        };
    }
}

export async function getDoctorByIdAction(
    id: string
): Promise<DoctorDetailResult | null> {
    try {
        const res = await fetchWithAuth(`${BASE_URL}/doctors/${id}`, {
            method: "GET",
            cache: "no-store",
        });

        if (!res.ok) return null;
        return await parseJsonSafe<DoctorDetailResult>(res);
    } catch (error) {
        unstable_rethrow(error);
        return null;
    }
}

export async function getSavedDoctorsAction(): Promise<{
    success: boolean;
    message?: string;
    data: DoctorItem[];
}> {
    try {
        const res = await fetchWithAuth(`${BASE_URL}/doctors/saved`, {
            method: "GET",
            cache: "no-store",
        });

        const json = await parseJsonSafe<{
            success?: boolean;
            message?: string;
            data?: DoctorItem[];
        }>(res);

        if (!res.ok) {
            return {
                success: false,
                message: json?.message ?? "Failed to load saved specialists.",
                data: [],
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
            message: "Network error loading saved specialists.",
            data: [],
        };
    }
}

export interface ToggleSavedDoctorResult {
    success: boolean;
    saved?: boolean;
    requiresAuth?: boolean;
    message: string;
}

export async function toggleSavedDoctorAction(
    doctorId: string
): Promise<ToggleSavedDoctorResult> {
    if (!doctorId) {
        return { success: false, message: "Invalid specialist ID." };
    }

    try {
        const res = await fetchWithAuth(`${BASE_URL}/doctors/${doctorId}/save`, {
            method: "POST",
            cache: "no-store",
        });

        const json = await parseJsonSafe<{
            message?: string;
            data?: { saved?: boolean };
        }>(res);

        if (res.status === 401) {
            return {
                success: false,
                requiresAuth: true,
                message: "Please login to save specialists.",
            };
        }

        if (!res.ok) {
            return {
                success: false,
                message: json?.message ?? "Could not update wishlist.",
            };
        }

        const saved = Boolean(json?.data?.saved);
        revalidatePath("/doctors");
        revalidatePath(`/doctors/${doctorId}`);
        revalidatePath("/dashboard/patient");
        revalidatePath("/dashboard/patient/saved");
        revalidatePath("/");

        return {
            success: true,
            saved,
            message:
                json?.message ??
                (saved
                    ? "Specialist saved to wishlist."
                    : "Specialist removed from saved list."),
        };
    } catch (error) {
        unstable_rethrow(error);
        return {
            success: false,
            message: "Network error while updating wishlist.",
        };
    }
}

export interface SubmitAppointmentResult {
    success: boolean;
    requiresAuth?: boolean;
    checkoutUrl?: string;
    redirectTo?: string;
    message: string;
}

export async function submitAppointmentFormAction(
    formData: FormData
): Promise<SubmitAppointmentResult> {
    const doctorId = String(formData.get("doctorId") ?? "");
    const slotId = String(formData.get("slotId") ?? "");
    const contactPhone = String(formData.get("contactPhone") ?? "").trim();
    const symptoms = String(formData.get("symptoms") ?? "").trim();
    const medicalHistory = String(formData.get("medicalHistory") ?? "").trim();

    if (!slotId) {
        return {
            success: false,
            message: "Please select an available slot.",
        };
    }

    if (!symptoms) {
        return {
            success: false,
            message: "Primary symptoms / reason for visit is required.",
        };
    }

    const rawSlot = String(formData.get(`slot_${slotId}`) ?? "");
    let date = "";
    let startTime = "";
    let endTime = "";
    let consultationFee = 0;
    let mode: "In-Person" | "Online" = "In-Person";

    if (rawSlot) {
        try {
            const parsed = JSON.parse(rawSlot) as {
                date?: string;
                startTime?: string;
                endTime?: string;
                fee?: number;
                mode?: "In-Person" | "Online";
            };
            date = parsed.date ?? "";
            startTime = parsed.startTime ?? "";
            endTime = parsed.endTime ?? "";
            consultationFee = Number(parsed.fee) || 0;
            mode = parsed.mode === "Online" ? "Online" : "In-Person";
        } catch {
            // Server resolves canonical slot details by slotId
        }
    }

    try {
        const res = await fetchWithAuth(`${BASE_URL}/appointments`, {
            method: "POST",
            cache: "no-store",
            body: JSON.stringify({
                doctorId,
                slotId,
                date,
                startTime,
                endTime,
                consultationFee,
                mode,
                contactPhone,
                symptoms,
                medicalHistory,
            }),
        });

        const data = await parseJsonSafe<{
            message?: string;
            data?: { _id?: string };
        }>(res);

        if (res.status === 401) {
            return {
                success: false,
                requiresAuth: true,
                message: "Please login as a Patient to book a consultation.",
            };
        }

        if (!res.ok) {
            const message =
                res.status === 403
                    ? "Only active Patient accounts can book consultations."
                    : data?.message || "Could not book this slot.";
            return { success: false, message };
        }

        const createdId = data?.data?._id ?? "";
        revalidatePath(`/doctors/${doctorId}`);
        revalidatePath("/dashboard/patient");
        revalidatePath("/dashboard/patient/appointments");

        let checkoutUrl: string | undefined;
        let checkoutErrorMessage: string | undefined;

        if (createdId) {
            try {
                const checkoutRes = await fetchWithAuth(`${BASE_URL}/payments/checkout`, {
                    method: "POST",
                    cache: "no-store",
                    body: JSON.stringify({ appointmentId: createdId }),
                });
                const checkoutJson = await parseJsonSafe<{
                    message?: string;
                    data?: { url?: string };
                }>(checkoutRes);
                if (checkoutRes.ok && checkoutJson?.data?.url) {
                    checkoutUrl = checkoutJson.data.url;
                } else {
                    checkoutErrorMessage = checkoutJson?.message;
                }
            } catch {
                // Fall back to appointments page where user can click Pay Now
            }
        }

        return {
            success: true,
            checkoutUrl,
            message: checkoutUrl
                ? "Slot reserved! Redirecting to Stripe checkout..."
                : checkoutErrorMessage
                    ? `Slot booked! (${checkoutErrorMessage})`
                    : "Consultation slot booked successfully!",
            redirectTo: createdId
                ? `/dashboard/patient/appointments?booked=${encodeURIComponent(createdId)}`
                : "/dashboard/patient/appointments?booked=1",
        };
    } catch (error) {
        unstable_rethrow(error);
        return {
            success: false,
            message: "Network error while securing slot.",
        };
    }
}

export async function getPublicReviewsAction(
    limit = 12
): Promise<PublicReviewItem[]> {
    try {
        const res = await fetch(`${BASE_URL}/doctors/reviews?limit=${limit}`, {
            method: "GET",
            cache: "no-store",
        });

        if (!res.ok) return [];

        const json = await parseJsonSafe<{
            success?: boolean;
            data?: PublicReviewItem[];
        }>(res);

        return Array.isArray(json?.data) ? json.data : [];
    } catch (error) {
        unstable_rethrow(error);
        return [];
    }
}

export interface SubmitDoctorReviewResult {
    success: boolean;
    requiresAuth?: boolean;
    message: string;
    data?: {
        review: DoctorReview;
        reviews: DoctorReview[];
        rating: number;
        reviewsCount: number;
    };
}

export async function submitDoctorReviewAction(
    doctorId: string,
    input: { rating: number; comment: string }
): Promise<SubmitDoctorReviewResult> {
    if (!doctorId) {
        return { success: false, message: "Invalid specialist ID." };
    }

    try {
        const res = await fetchWithAuth(`${BASE_URL}/doctors/${doctorId}/reviews`, {
            method: "POST",
            cache: "no-store",
            body: JSON.stringify({
                rating: input.rating,
                comment: input.comment.trim(),
            }),
        });

        const json = await parseJsonSafe<{
            success?: boolean;
            message?: string;
            data?: SubmitDoctorReviewResult["data"];
        }>(res);

        if (res.status === 401) {
            return {
                success: false,
                requiresAuth: true,
                message: "Please login as a Patient to submit a review.",
            };
        }

        if (!res.ok) {
            return {
                success: false,
                message: json?.message ?? "Could not submit review.",
            };
        }

        revalidatePath(`/doctors/${doctorId}`);
        revalidatePath("/doctors");
        revalidatePath("/");

        return {
            success: true,
            message: json?.message ?? "Thank you for your review!",
            data: json?.data,
        };
    } catch (error) {
        unstable_rethrow(error);
        return {
            success: false,
            message: "Network error while submitting review.",
        };
    }
}