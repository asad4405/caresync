import type { ObjectId } from "mongodb";
import { getDb } from "../../../config/db.js";

export interface DoctorQueryParams {
    search?: string;
    department?: string;
    specialty?: string;
    location?: string;
    city?: string;
    minFee?: string;
    maxFee?: string;
    sort?: string;
    page?: string;
    limit?: string;
}

export interface SavedDoctorDocument {
    _id?: ObjectId;
    userId: string;
    doctorId: string;
    createdAt: Date;
}

export interface DoctorReviewDocument {
    _id?: ObjectId;
    doctorId: string;
    patientId?: string;
    patientName: string;
    rating: number;
    comment: string;
    createdAt?: Date;
}

export const getUsersCollection = () => getDb().collection("user");
export const getSlotsCollection = () => getDb().collection("slots");
export const getAppointmentsCollection = () => getDb().collection("appointments");
export const getReviewsCollection = () =>
    getDb().collection<DoctorReviewDocument>("reviews");
export const getSavedDoctorsCollection = () =>
    getDb().collection<SavedDoctorDocument>("saved_doctors");