import { getDb } from "../../../config/db.js";
export const getUsersCollection = () => getDb().collection("user");
export const getAppointmentsCollection = () => getDb().collection("appointments");
export const getTransactionsCollection = () => getDb().collection("transactions");
