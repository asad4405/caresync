import { getDb } from "../../../config/db.js";
import type { ObjectId } from "mongodb";

export type UserRole = "Admin" | "Operator" | "Patient";
export type OperatorStatus = "active" | "pending" | "suspended" | "rejected";

export interface AdminUserDocument {
    _id?: ObjectId;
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
    createdAt: Date;
    updatedAt: Date;
}

export const getAdminUsersCollection = () =>
    getDb().collection<AdminUserDocument>("user");
