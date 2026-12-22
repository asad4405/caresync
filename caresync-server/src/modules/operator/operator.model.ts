import type { Collection, ObjectId } from "mongodb";
import { getDb } from "../../config/db.js";

export type SlotMode = "In-Person" | "Online";
export type AppointmentStatus =
    | "Pending"
    | "Confirmed"
    | "In-Progress"
    | "Completed"
    | "Cancelled";

export interface ConsultationSlotDoc {
    _id?: ObjectId;
    doctorId: string;
    doctorName: string;
    clinicName: string;
    date: string;
    startTime: string;
    endTime: string;
    fee: number;
    mode: SlotMode;
    isBooked: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export interface AppointmentDoc {
    _id?: ObjectId;
    doctorId: string;
    patientId: string;
    patientName: string;
    patientEmail?: string;
    slotId: ObjectId;
    date: string;
    timeRange: string;
    fee: number;
    paymentStatus: "Paid" | "Unpaid";
    attended: boolean;
    status: AppointmentStatus;
    symptoms?: string;
    prescription?: string;
    consultationNotes?: string;
    rating?: number;
    createdAt: Date;
    updatedAt: Date;
}

export async function getSlotsCollection(): Promise<Collection<ConsultationSlotDoc>> {
    const db = await getDb();
    return db.collection<ConsultationSlotDoc>("slots");
}

export async function getAppointmentsCollection(): Promise<Collection<AppointmentDoc>> {
    const db = await getDb();
    return db.collection<AppointmentDoc>("appointments");
}