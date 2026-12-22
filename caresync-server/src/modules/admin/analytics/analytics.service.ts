import {
    getAppointmentsCollection,
    getTransactionsCollection,
    getUsersCollection,
    type GlobalAnalyticsResult,
} from "./analytics.model.js";

export async function getGlobalAnalytics(): Promise<GlobalAnalyticsResult> {
    const [totalUsers, activeAppointments, revenueAgg, topSpecialties] =
        await Promise.all([
            getUsersCollection().countDocuments(),
            getAppointmentsCollection().countDocuments({
                status: { $in: ["Pending", "Confirmed", "In-Progress"] },
            }),
            getTransactionsCollection()
                .aggregate<{ totalRevenue: number }>([
                    { $match: { status: "Paid" } },
                    { $group: { _id: null, totalRevenue: { $sum: "$amount" } } },
                    { $project: { _id: 0, totalRevenue: 1 } },
                ])
                .toArray(),
            getAppointmentsCollection()
                .aggregate<{ department: string; bookings: number }>([
                    { $match: { status: { $in: ["Confirmed", "Completed"] } } },
                    { $group: { _id: "$department", bookings: { $sum: 1 } } },
                    { $sort: { bookings: -1 } },
                    { $limit: 5 },
                    { $project: { _id: 0, department: "$_id", bookings: 1 } },
                ])
                .toArray(),
        ]);

    return {
        totalRevenue: revenueAgg[0]?.totalRevenue ?? 0,
        totalUsers,
        activeAppointments,
        topSpecialties,
    };
}
