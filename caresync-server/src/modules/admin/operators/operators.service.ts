import { ObjectId } from "mongodb";
import {
    getAdminUsersCollection,
    type OperatorStatus,
} from "./operators.model.js";

export async function getOperators(status?: OperatorStatus) {
    const filter: Record<string, unknown> = { role: "Operator" };
    if (status) filter.status = status;

    return getAdminUsersCollection()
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
    const _id = new ObjectId(operatorId);

    const updateDoc: {
        status: OperatorStatus;
        updatedAt: Date;
        isVerified?: boolean;
    } = {
        status: payload.status,
        updatedAt: new Date(),
    };

    if (typeof payload.isVerified === "boolean") {
        updateDoc.isVerified = payload.isVerified;
    }

    return getAdminUsersCollection().findOneAndUpdate(
        { _id, role: "Operator" },
        { $set: updateDoc },
        { returnDocument: "after" }
    );
}
