import { ObjectId } from "mongodb";
import { getAdminUsersCollection, type UserRole } from "./users.model.js";

export async function updateUserRole(userId: string, role: UserRole) {
    const _id = new ObjectId(userId);

    return getAdminUsersCollection().findOneAndUpdate(
        { _id },
        { $set: { role, updatedAt: new Date() } },
        { returnDocument: "after" }
    );
}
