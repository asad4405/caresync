import { getDb } from "../../../config/db.js";
import type { ObjectId } from "mongodb";

export type UserRole = "Admin" | "Operator" | "Patient";
export type OperatorStatus = "active" | "pending" | "suspended" | "rejected";

export interface AdminUserDocument {
    _id?: ObjectId;
    name?: string;
    email: string;
    role: UserRole;
    status: OperatorStatus;
    isVerified?: boolean;
    department?: string;
    createdAt: Date;
    updatedAt: Date;
}

export const getAdminUsersCollection = () =>
    getDb().collection<AdminUserDocument>("user");
