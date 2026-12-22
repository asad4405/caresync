import { getDb } from "../../../config/db.js";
import type { ObjectId } from "mongodb";

export type UserRole = "Admin" | "Operator" | "Patient";

export interface AdminUserDocument {
    _id?: ObjectId;
    name?: string;
    email: string;
    role: UserRole;
    status: "active" | "pending" | "suspended" | "rejected";
    isVerified?: boolean;
    department?: string;
    createdAt: Date;
    updatedAt: Date;
}

export const getAdminUsersCollection = () =>
    getDb().collection<AdminUserDocument>("user");
