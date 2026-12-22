import { getDb } from "../../../config/db.js";

export interface GlobalAnalyticsResult {
    totalRevenue: number;
    totalUsers: number;
    activeAppointments: number;
    topSpecialties: Array<{
        department: string;
        bookings: number;
    }>;
}

export const getUsersCollection = () => getDb().collection("user");
export const getAppointmentsCollection = () => getDb().collection("appointments");
export const getTransactionsCollection = () => getDb().collection("transactions");
