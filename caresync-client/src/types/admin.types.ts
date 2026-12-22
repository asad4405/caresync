export type UserRole = "Admin" | "Operator" | "Patient";

export type OperatorStatus = "active" | "pending" | "suspended" | "rejected";

export interface AdminUser {
    _id: string;
    name?: string;
    email: string;
    image?: string;
    role: UserRole;
    status: OperatorStatus;
    isVerified?: boolean;
    department?: string;
    specialty?: string;
    clinicName?: string;
    location?: string;
    consultationFee?: number;
    experienceYears?: number;
    bmdcReg?: string;
    licenseDocumentUrl?: string;
    qualifications?: string[];
    bio?: string;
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

export interface DepartmentItem {
    _id: string;
    name: string;
    slug: string;
    description: string;
    createdAt: string;
}

export interface AdminAppointmentItem {
    _id: string;
    patientName?: string;
    patientEmail?: string;
    doctorName?: string;
    department?: string;
    date: string;
    timeRange?: string;
    fee?: number;
    mode?: string;
    status: string;
    paymentStatus: string;
    createdAt: string;
}
