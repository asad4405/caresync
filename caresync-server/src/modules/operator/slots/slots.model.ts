import type { Collection, ObjectId } from "mongodb";
import { getDb } from "../../../config/db.js";

export type SlotMode = "In-Person" | "Online";

export interface ConsultationSlotDoc {
    _id?: ObjectId;
    doctorId: string;
    doctorName: string;
    clinicName: string;
    location?: string;
    date: string;
    startTime: string;
    endTime: string;
    fee: number;
    mode: SlotMode;
    isBooked: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export function getSlotsCollection(): Collection<ConsultationSlotDoc> {
    return getDb().collection<ConsultationSlotDoc>("slots");
}

export function getUsersCollection() {
    return getDb().collection("user");
}
