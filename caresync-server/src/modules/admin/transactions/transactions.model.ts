import { getDb } from "../../../config/db.js";
import type { ObjectId } from "mongodb";

export type TransactionStatus = "Pending" | "Paid" | "Failed" | "Refunded";

export interface TransactionDocument {
    _id?: ObjectId;
    appointmentId?: string;
    patientId?: string;
    operatorId?: string;
    amount: number;
    currency?: string;
    status: TransactionStatus;
    provider?: string;
    createdAt: Date;
}

export const getTransactionsCollection = () =>
    getDb().collection<TransactionDocument>("transactions");
