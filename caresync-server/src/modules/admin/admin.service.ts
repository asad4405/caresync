import { getDb } from "../../config/db.js";
import { ObjectId } from "mongodb";
import {
    ADMIN_COLLECTIONS,
    type AdminUserDocument,
    type GlobalAnalyticsResult,
    type OperatorStatus,
    type TransactionDocument,
    type UserRole,
} from "./admin.model.js";

export async function getOperators(status?: OperatorStatus) {
    const db = getDb();
    const filter: Record<string, unknown> = { role: "Operator" };
    if (status) filter.status = status;

    return db
        .collection<AdminUserDocument>(ADMIN_COLLECTIONS.users)
        .find(filter)
        .sort({ createdAt: -1 })
        .toArray();
}

export async function updateOperatorVerification(
    operatorId: string,
    payload: {
        status: OperatorStatus;
        isVerified?: boolean;
    }
) {
    const db = getDb();
    const _id = new ObjectId(operatorId);

    const updateDoc: Partial<AdminUserDocument> = {
        status: payload.status,
        updatedAt: new Date(),
    };

    if (typeof payload.isVerified === "boolean") {
        updateDoc.isVerified = payload.isVerified;
    }

    return db
        .collection<AdminUserDocument>(ADMIN_COLLECTIONS.users)
        .findOneAndUpdate(
            { _id, role: "Operator" },
            { $set: updateDoc },
            { returnDocument: "after" }
        );
}

export async function updateUserRole(userId: string, role: UserRole) {
    const db = getDb();
    const _id = new ObjectId(userId);

    return db
        .collection<AdminUserDocument>(ADMIN_COLLECTIONS.users)
        .findOneAndUpdate(
            { _id },
            { $set: { role, updatedAt: new Date() } },
            { returnDocument: "after" }
        );
}

export async function getTransactions(limit = 50) {
    const db = getDb();
    return db
        .collection<TransactionDocument>(ADMIN_COLLECTIONS.transactions)
        .find({})
        .sort({ createdAt: -1 })
        .limit(limit)
        .toArray();
}

export async function getGlobalAnalytics(): Promise<GlobalAnalyticsResult> {
    const db = getDb();

    const [totalUsers, activeAppointments, revenueAgg, topSpecialties] =
        await Promise.all([
            db.collection(ADMIN_COLLECTIONS.users).countDocuments(),
            db.collection(ADMIN_COLLECTIONS.appointments).countDocuments({
                status: { $in: ["Pending", "Confirmed", "In-Progress"] },
            }),
            db
                .collection<TransactionDocument>(ADMIN_COLLECTIONS.transactions)
                .aggregate<{ totalRevenue: number }>([
                    { $match: { status: "Paid" } },
                    { $group: { _id: null, totalRevenue: { $sum: "$amount" } } },
                    { $project: { _id: 0, totalRevenue: 1 } },
                ])
                .toArray(),
            db
                .collection(ADMIN_COLLECTIONS.appointments)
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