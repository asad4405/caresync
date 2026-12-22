import type { Collection, ObjectId } from "mongodb";
import { getDb } from "../../../config/db.js";

export type TransactionStatus = "Pending" | "Paid" | "Failed" | "Refunded";

export interface PaymentTransactionDocument {
    _id?: ObjectId;
    appointmentId: string;
    patientId: string;
    operatorId: string;
    doctorName?: string;
    doctorBmdcReg?: string;
    clinicName?: string;
    patientName?: string;
    department?: string;
    mode?: string;
    date?: string;
    timeRange?: string;
    amount: number;
    currency: string;
    status: TransactionStatus;
    provider: "Stripe";
    stripeSessionId?: string;
    paymentIntentId?: string;
    createdAt: Date;
    updatedAt?: Date;
}

export const getTransactionsCollection = (): Collection<PaymentTransactionDocument> =>
    getDb().collection<PaymentTransactionDocument>("transactions");

export const getAppointmentsCollection = () => getDb().collection("appointments");

export const getSlotsCollection = () => getDb().collection("slots");
