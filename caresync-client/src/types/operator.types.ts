export type SlotMode = "In-Person" | "Online";

export type AppointmentStatus =
    | "Pending"
    | "Confirmed"
    | "In-Progress"
    | "Completed"
    | "Cancelled";

export interface ConsultationSlot {
    _id: string;
    doctorId: string;
    doctorName: string;
    clinicName: string;
    date: string;
    startTime: string;
    endTime: string;
    fee: number;
    mode: SlotMode;
    isBooked: boolean;
}

export interface OperatorAppointment {
    _id: string;
    doctorId: string;
    patientId: string;
    patientName: string;
    patientEmail?: string;
    contactPhone?: string;
    medicalHistory?: string;
    department?: string;
    clinicName?: string;
    location?: string;
    mode?: SlotMode;
    slotId: string;
    date: string;
    timeRange: string;
    fee: number;
    paymentStatus: "Paid" | "Unpaid";
    transactionId?: string;
    paidAt?: string;
    attended: boolean;
    status: AppointmentStatus;
    symptoms?: string;
    prescription?: string;
    consultationNotes?: string;
    rating?: number;
}

export interface OperatorAnalyticsSummary {
    doctorId: string;
    totalAppointments: number;
    completedAppointments: number;
    totalRevenue: number;
    averageRating: number;
}

export interface OperatorMonthlyVolume {
    month: string;
    appointments: number;
    revenue: number;
}

export interface OperatorAnalyticsData {
    summary: OperatorAnalyticsSummary;
    monthlyVolume: OperatorMonthlyVolume[];
}