import type { Collection, ObjectId } from "mongodb";
import { getDb } from "../../../config/db.js";

export type AppointmentStatus =
    | "Pending"
    | "Confirmed"
    | "In-Progress"
    | "Completed"
    | "Cancelled";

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

export function getAppointmentsCollection(): Collection<AppointmentDoc> {
    return getDb().collection<AppointmentDoc>("appointments");
}
