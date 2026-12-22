import type { ObjectId } from "mongodb";
import { getDb } from "../../config/db.js";
import type { UserRole } from "../../middlewares/auth.js";

export interface ProfileDocument {
    _id: ObjectId;
    name?: string;
    email: string;
    image?: string;
    role: UserRole;
    status: "active" | "pending" | "suspended" | "rejected";
    isVerified?: boolean;
    phone?: string;
    location?: string;
    bio?: string;
    // Patient fields
    bloodGroup?: string;
    gender?: string;
    dateOfBirth?: string;
    emergencyContact?: string;
    // Operator (Doctor / Clinic) fields
    department?: string;
    specialty?: string;
    clinicName?: string;
    consultationFee?: number;
    experienceYears?: number;
    bmdcReg?: string;
    licenseDocumentUrl?: string;
    qualifications?: string[];
    languages?: string[];
    createdAt?: Date;
    updatedAt?: Date;
}

export interface UpdateProfilePayload {
    name?: string;
    image?: string;
    phone?: string;
    location?: string;
    bio?: string;
    bloodGroup?: string;
    gender?: string;
    dateOfBirth?: string;
    emergencyContact?: string;
    department?: string;
    specialty?: string;
    clinicName?: string;
    consultationFee?: number;
    experienceYears?: number;
    bmdcReg?: string;
    licenseDocumentUrl?: string;
    qualifications?: string[];
    languages?: string[];
}

export const getUsersCollection = () =>
    getDb().collection<ProfileDocument>("user");
