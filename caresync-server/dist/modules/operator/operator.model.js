import { getDb } from "../../config/db.js";
export async function getSlotsCollection() {
    const db = await getDb();
    return db.collection("slots");
}
export async function getAppointmentsCollection() {
    const db = await getDb();
    return db.collection("appointments");
}
