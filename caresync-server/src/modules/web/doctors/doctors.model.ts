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

export const getUsersCollection = () => getDb().collection("user");
export const getSlotsCollection = () => getDb().collection("slots");