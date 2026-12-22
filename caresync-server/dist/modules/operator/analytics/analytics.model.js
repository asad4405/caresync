import { getDb } from "../../../config/db.js";
export function getAppointmentsCollection() {
    return getDb().collection("appointments");
}
