import { getDb } from "../../config/db.js";

export type TriageUrgency = "routine" | "soon" | "urgent";

export interface TriageChatMessage {
    role: "user" | "assistant";
    content: string;
}

export interface SuggestedDoctorSummary {
    _id: string;
    name: string;
    department: string;
    specialty: string;
    clinicName: string;
    location: string;
    consultationFee: number;
    rating?: number;
    image?: string;
    verified: boolean;
}

export interface AiTriageResponseData {
    reply: string;
    recommendedDepartment: string;
    urgency: TriageUrgency;
    redFlags: string[];
    followUpQuestions: string[];
    suggestedDoctors: SuggestedDoctorSummary[];
    disclaimer: string;
}

export const getUsersCollection = () => getDb().collection("user");
export const getDepartmentsCollection = () => getDb().collection("departments");
export const getSlotsCollection = () => getDb().collection("slots");
