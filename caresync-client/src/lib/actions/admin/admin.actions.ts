"use server";

import { revalidatePath } from "next/cache";
import { fetchWithAuth } from "@/lib/fetchWithAuth";
import type { ApiResponse } from "@/types/api.types";
import type {
    AdminAppointmentItem,
    AdminUser,
    DepartmentItem,
    GlobalAnalytics,
    OperatorStatus,
    TransactionItem,
    UserRole,
    VerifyOperatorPayload,
} from "@/types/admin.types";

const API_BASE =
    process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1";

async function parseResponse<T>(res: Response): Promise<ApiResponse<T>> {
    const json = (await res.json()) as ApiResponse<T>;
    if (!res.ok || !json.success) {
        throw new Error(json.message || `Request failed (${res.status})`);
    }
    return json;
}

export async function getOperatorsAction(status?: OperatorStatus) {
    const query = status ? `?status=${encodeURIComponent(status)}` : "";
    const res = await fetchWithAuth(`${API_BASE}/admin/operators${query}`, {
        method: "GET",
        cache: "no-store",
    });
    return parseResponse<AdminUser[]>(res);
}

export async function verifyOperatorAction(
    operatorId: string,
    payload: VerifyOperatorPayload
) {
    const res = await fetchWithAuth(
        `${API_BASE}/admin/operators/${operatorId}/verify`,
        {
            method: "PATCH",
            body: JSON.stringify(payload),
        }
    );
    const data = await parseResponse<AdminUser>(res);
    revalidatePath("/dashboard/admin");
    revalidatePath("/dashboard/admin/verification");
    revalidatePath("/doctors");
    revalidatePath(`/doctors/${operatorId}`);
    revalidatePath("/");
    return data;
}

export async function changeUserRoleAction(userId: string, role: UserRole) {
    const res = await fetchWithAuth(`${API_BASE}/admin/users/${userId}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role }),
    });
    const data = await parseResponse<AdminUser>(res);
    revalidatePath("/dashboard/admin");
    revalidatePath("/dashboard/admin/verification");
    return data;
}

export async function getTransactionsAction(limit = 50) {
    const res = await fetchWithAuth(
        `${API_BASE}/admin/transactions?limit=${limit}`,
        {
            method: "GET",
            cache: "no-store",
        }
    );
    return parseResponse<TransactionItem[]>(res);
}

export async function getGlobalAnalyticsAction() {
    const res = await fetchWithAuth(`${API_BASE}/admin/analytics`, {
        method: "GET",
        cache: "no-store",
    });
    return parseResponse<GlobalAnalytics>(res);
}

export async function getDepartmentsAction() {
    const res = await fetchWithAuth(`${API_BASE}/admin/departments`, {
        method: "GET",
        cache: "no-store",
    });
    return parseResponse<DepartmentItem[]>(res);
}

export async function createDepartmentAction(payload: {
    name: string;
    description: string;
}) {
    const res = await fetchWithAuth(`${API_BASE}/admin/departments`, {
        method: "POST",
        body: JSON.stringify(payload),
    });
    const data = await parseResponse<DepartmentItem>(res);
    revalidatePath("/dashboard/admin/operations");
    return data;
}

export async function deleteDepartmentAction(id: string) {
    const res = await fetchWithAuth(`${API_BASE}/admin/departments/${id}`, {
        method: "DELETE",
    });
    const data = await parseResponse<null>(res);
    revalidatePath("/dashboard/admin/operations");
    return data;
}

export async function getSystemAppointmentsAction(status?: string) {
    const query =
        status && status !== "all"
            ? `?status=${encodeURIComponent(status)}`
            : "";
    const res = await fetchWithAuth(`${API_BASE}/admin/appointments${query}`, {
        method: "GET",
        cache: "no-store",
    });
    return parseResponse<AdminAppointmentItem[]>(res);
}