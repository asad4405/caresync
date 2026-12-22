"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { fetchWithAuth } from "@/lib/fetchWithAuth";

const API_BASE = (
    process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1"
).replace(/\/+$/, "");

export type ProfileRole = "Admin" | "Operator" | "Patient";

export interface UserProfile {
    _id: string;
    name?: string;
    email: string;
    image?: string;
    role: ProfileRole;
    status: "active" | "pending" | "suspended" | "rejected";
    verified?: boolean;
    phone?: string;
    location?: string;
    bio?: string;
    bloodGroup?: string;
    gender?: string;
    dateOfBirth?: string;
    emergencyContact?: string;
    department?: string;
    specialty?: string;
    clinicName?: string;
    consultationFee?: number;
    experienceYears?: number;
    bmdcReg?: string;
    licenseDocumentUrl?: string;
    qualifications?: string[];
    languages?: string[];
}

export interface UpdateProfileInput {
    name?: string;
    image?: string;
    phone?: string;
    location?: string;
    bio?: string;
    bloodGroup?: string;
    gender?: string;
    dateOfBirth?: string;
    emergencyContact?: string;
    department?: string;
    specialty?: string;
    clinicName?: string;
    consultationFee?: number;
    experienceYears?: number;
    bmdcReg?: string;
    licenseDocumentUrl?: string;
    qualifications?: string[];
    languages?: string[];
}

async function parseJsonSafe<T>(res: Response): Promise<T | null> {
    try {
        return (await res.json()) as T;
    } catch {
        return null;
    }
}

export async function getMyProfileAction() {
    try {
        const res = await fetchWithAuth(`${API_BASE}/profile`, {
            method: "GET",
            cache: "no-store",
        });

        const json = await parseJsonSafe<{
            success?: boolean;
            message?: string;
            data?: UserProfile;
        }>(res);

        if (!res.ok || !json?.data) {
            return {
                success: false,
                message: json?.message ?? `Failed to load profile (${res.status}).`,
                data: null as UserProfile | null,
            };
        }

        return {
            success: true,
            data: json.data,
        };
    } catch (error) {
        unstable_rethrow(error);
        return {
            success: false,
            message: "Network error loading profile.",
            data: null as UserProfile | null,
        };
    }
}

export async function updateMyProfileAction(payload: UpdateProfileInput) {
    try {
        const res = await fetchWithAuth(`${API_BASE}/profile`, {
            method: "PATCH",
            cache: "no-store",
            body: JSON.stringify(payload),
        });

        const json = await parseJsonSafe<{
            success?: boolean;
            message?: string;
            data?: UserProfile;
        }>(res);

        if (!res.ok || !json?.data) {
            return {
                success: false,
                message: json?.message ?? `Failed to update profile (${res.status}).`,
                data: null as UserProfile | null,
            };
        }

        revalidatePath("/dashboard/profile");
        revalidatePath("/dashboard/patient/profile");
        revalidatePath("/dashboard/operator/profile");
        revalidatePath("/dashboard/admin/profile");
        revalidatePath("/doctors");
        revalidatePath(`/doctors/${json.data._id}`);

        return {
            success: true,
            message: json.message ?? "Profile updated successfully.",
            data: json.data,
        };
    } catch (error) {
        unstable_rethrow(error);
        return {
            success: false,
            message: "Network error updating profile.",
            data: null as UserProfile | null,
        };
    }
}
