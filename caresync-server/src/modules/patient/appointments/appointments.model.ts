import type { Collection, ObjectId } from "mongodb";
import { getDb } from "../../../config/db.js";

export type AppointmentStatus =
    | "Pending"
    | "Confirmed"
    | "In-Progress"
    | "Completed"
    | "Cancelled";

export type SlotMode = "In-Person" | "Online";

export interface CreateAppointmentInput {
    patientId: string;
    patientName?: string;
    patientEmail?: string;
    doctorId: string;
    slotId: string;
    date?: string;
    startTime?: string;
    endTime?: string;
    consultationFee?: number;
    mode?: SlotMode;
    contactPhone?: string;
    symptoms?: string;
    medicalHistory?: string;
}

export interface PatientAppointmentDocument {
    _id?: ObjectId;
    patientId: string;
    patientName: string;
    patientEmail: string;
    contactPhone: string;
    doctorId: string;
    doctorName: string;
    doctorEmail: string;
    doctorImage?: string;
    doctorSpecialty: string;
    doctorBmdcReg?: string;
    department: string;
    clinicName: string;
    location: string;
    slotId: ObjectId;
    date: string;
    startTime: string;
    endTime: string;
    timeRange: string;
    fee: number;
    consultationFee: number;
    mode: SlotMode;
    symptoms: string;
    medicalHistory: string;
    attended: boolean;
    status: AppointmentStatus;
    paymentStatus: "Paid" | "Unpaid";
    rating?: number;
    reviewComment?: string;
    reviewedAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}

export interface SlotDocument {
    _id?: ObjectId;
    doctorId: string;
    doctorName?: string;
    clinicName?: string;
    location?: string;
    date: string;
    startTime: string;
    endTime: string;
    fee: number;
    mode?: SlotMode;
    isBooked: boolean;
    appointmentId?: string;
    updatedAt?: Date;
}

export const getAppointmentsCollection = (): Collection<PatientAppointmentDocument> =>
    getDb().collection<PatientAppointmentDocument>("appointments");

export const getSlotsCollection = (): Collection<SlotDocument> =>
    getDb().collection<SlotDocument>("slots");

export const getUsersCollection = () => getDb().collection("user");

export const getReviewsCollection = () => getDb().collection("reviews");