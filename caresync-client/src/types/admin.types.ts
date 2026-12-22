export type UserRole = "Admin" | "Operator" | "Patient";

export type OperatorStatus = "active" | "pending" | "suspended" | "rejected";

export interface AdminUser {
    _id: string;
    name?: string;
    email: string;
    role: UserRole;
    status: OperatorStatus;
    isVerified?: boolean;
    department?: string;
    createdAt: string;
    updatedAt: string;
}

export interface VerifyOperatorPayload {
    status: OperatorStatus;
    isVerified?: boolean;
}

export interface TransactionItem {
    _id: string;
    appointmentId?: string;
    patientId?: string;
    operatorId?: string;
    amount: number;
    currency?: string;
    status: "Pending" | "Paid" | "Failed" | "Refunded";
    provider?: string;
    createdAt: string;
}


export interface GlobalAnalytics {
    totalRevenue?: number;
    totalUsers?: number;
    activeAppointments?: number;
    totalOperators?: number;
    pendingOperators?: number;
    completedTransactions?: number;
}