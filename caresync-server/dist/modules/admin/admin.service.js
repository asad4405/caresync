import { getDb } from "../../config/db.js";
import { ObjectId } from "mongodb";
import { ADMIN_COLLECTIONS, } from "./admin.model.js";
export async function getOperators(status) {
    const db = getDb();
    const filter = { role: "Operator" };
    if (status)
        filter.status = status;
    return db
        .collection(ADMIN_COLLECTIONS.users)
        .find(filter)
        .sort({ createdAt: -1 })
        .toArray();
}
export async function updateOperatorVerification(operatorId, payload) {
    const db = getDb();
    const _id = new ObjectId(operatorId);
    const updateDoc = {
        status: payload.status,
        updatedAt: new Date(),
    };
    if (typeof payload.isVerified === "boolean") {
        updateDoc.isVerified = payload.isVerified;
    }
    return db
        .collection(ADMIN_COLLECTIONS.users)
        .findOneAndUpdate({ _id, role: "Operator" }, { $set: updateDoc }, { returnDocument: "after" });
}
export async function updateUserRole(userId, role) {
    const db = getDb();
    const _id = new ObjectId(userId);
    return db
        .collection(ADMIN_COLLECTIONS.users)
        .findOneAndUpdate({ _id }, { $set: { role, updatedAt: new Date() } }, { returnDocument: "after" });
}
export async function getTransactions(limit = 50) {
    const db = getDb();
    return db
        .collection(ADMIN_COLLECTIONS.transactions)
        .find({})
        .sort({ createdAt: -1 })
        .limit(limit)
        .toArray();
}
export async function getGlobalAnalytics() {
    const db = getDb();
    const [totalUsers, activeAppointments, revenueAgg, topSpecialties] = await Promise.all([
        db.collection(ADMIN_COLLECTIONS.users).countDocuments(),
        db.collection(ADMIN_COLLECTIONS.appointments).countDocuments({
            status: { $in: ["Pending", "Confirmed", "In-Progress"] },
        }),
        db
            .collection(ADMIN_COLLECTIONS.transactions)
            .aggregate([
            { $match: { status: "Paid" } },
            { $group: { _id: null, totalRevenue: { $sum: "$amount" } } },
            { $project: { _id: 0, totalRevenue: 1 } },
        ])
            .toArray(),
        db
            .collection(ADMIN_COLLECTIONS.appointments)
            .aggregate([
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
