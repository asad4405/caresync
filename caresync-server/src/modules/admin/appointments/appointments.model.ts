import { getDb } from "../../../config/db.js";

export const getAppointmentsCollection = () => getDb().collection("appointments");
