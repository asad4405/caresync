import { getDb } from "../../../config/db.js";
export const getTransactionsCollection = () => getDb().collection("transactions");
export const getAppointmentsCollection = () => getDb().collection("appointments");
export const getSlotsCollection = () => getDb().collection("slots");
