import {
    getAppointmentsCollection,
    type OperatorAnalyticsData,
} from "./analytics.model.js";

export async function getOperatorAnalyticsData(
    doctorId: string
): Promise<OperatorAnalyticsData> {
    const col = getAppointmentsCollection();

    const [summary] = await col
        .aggregate<OperatorAnalyticsData["summary"]>([
            { $match: { doctorId, status: { $ne: "Cancelled" } } },
            {
                $group: {
                    _id: "$doctorId",
                    totalAppointments: { $sum: 1 },
                    completedAppointments: {
                        $sum: { $cond: [{ $eq: ["$status", "Completed"] }, 1, 0] },
                    },
                    totalRevenue: {
                        $sum: { $cond: [{ $eq: ["$paymentStatus", "Paid"] }, "$fee", 0] },
                    },
                    avgRating: { $avg: "$rating" },
                },
            },
            {
                $project: {
                    _id: 0,
                    doctorId: "$_id",
                    totalAppointments: 1,
                    completedAppointments: 1,
                    totalRevenue: 1,
                    averageRating: { $round: [{ $ifNull: ["$avgRating", 0] }, 1] },
                },
            },
        ])
        .toArray();

    const monthlyVolume = await col
        .aggregate<OperatorAnalyticsData["monthlyVolume"][number]>([
            {
                $match: {
                    doctorId,
                    status: { $ne: "Cancelled" },
                    date: { $type: "string" },
                },
            },
            {
                $group: {
                    _id: { $substrCP: ["$date", 0, 7] },
                    appointments: { $sum: 1 },
                    revenue: {
                        $sum: { $cond: [{ $eq: ["$paymentStatus", "Paid"] }, "$fee", 0] },
                    },
                },
            },
            { $sort: { _id: 1 } },
            {
                $project: {
                    _id: 0,
                    month: "$_id",
                    appointments: 1,
                    revenue: 1,
                },
            },
        ])
        .toArray();

    return {
        summary: summary ?? {
            doctorId,
            totalAppointments: 0,
            completedAppointments: 0,
            totalRevenue: 0,
            averageRating: 0,
        },
        monthlyVolume,
    };
}
