import { ObjectId } from "mongodb";
import { getAdminUsersCollection, } from "./operators.model.js";
export async function getOperators(status) {
    const filter = { role: "Operator" };
    if (status)
        filter.status = status;
    return getAdminUsersCollection()
        .find(filter)
        .sort({ createdAt: -1 })
        .toArray();
}
export async function updateOperatorVerification(operatorId, payload) {
    const _id = new ObjectId(operatorId);
    const updateDoc = {
        status: payload.status,
        updatedAt: new Date(),
    };
    if (typeof payload.isVerified === "boolean") {
        updateDoc.isVerified = payload.isVerified;
    }
    return getAdminUsersCollection().findOneAndUpdate({ _id, role: "Operator" }, { $set: updateDoc }, { returnDocument: "after" });
}
