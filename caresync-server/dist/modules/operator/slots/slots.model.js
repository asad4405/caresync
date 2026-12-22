import { getDb } from "../../../config/db.js";
export function getSlotsCollection() {
    return getDb().collection("slots");
}
export function getUsersCollection() {
    return getDb().collection("user");
}
