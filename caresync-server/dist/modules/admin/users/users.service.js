import { ObjectId } from "mongodb";
import { getAdminUsersCollection } from "./users.model.js";
export async function updateUserRole(userId, role) {
    const _id = new ObjectId(userId);
    return getAdminUsersCollection().findOneAndUpdate({ _id }, { $set: { role, updatedAt: new Date() } }, { returnDocument: "after" });
}
