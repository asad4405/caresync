import type { ObjectId } from "mongodb";

export type UserRole = "Admin" | "Operator" | "Patient";
export type OperatorStatus = "active" | "pending" | "suspended" | "rejected";
export type TransactionStatus = "Pending" | "Paid" | "Failed" | "Refunded";

export interface AdminUserDocument {
    _id?: ObjectId;
    name?: string;
    email: string;
    role: UserRole;
    status: OperatorStatus;
    isVerified?: boolean;
    department?: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface TransactionDocument {
    _id?: ObjectId;
    appointmentId?: string;
    patientId?: string;
    operatorId?: string;
    amount: number;
    currency?: string;
    status: TransactionStatus;
    provider?: string;
    createdAt: Date;
}

export interface GlobalAnalyticsResult {
    totalRevenue: number;
    totalUsers: number;
    activeAppointments: number;
    topSpecialties: Array<{
        department: string;
        bookings: number;
    }>;
}

export const ADMIN_COLLECTIONS = {
    users: "user",
    appointments: "appointments",
    transactions: "transactions",
} as const;