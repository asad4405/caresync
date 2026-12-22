import type { Collection } from "mongodb";
import { getDb } from "../../../config/db.js";

export interface OperatorAnalyticsData {
    summary: {
        doctorId: string;
        totalAppointments: number;
        completedAppointments: number;
        totalRevenue: number;
        averageRating: number;
    };
    monthlyVolume: Array<{
        month: string;
        appointments: number;
        revenue: number;
    }>;
}

export function getAppointmentsCollection(): Collection {
    return getDb().collection("appointments");
}
