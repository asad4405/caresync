import { getDb } from "../../../config/db.js";
export const getAppointmentsCollection = () => getDb().collection("appointments");
export const getSlotsCollection = () => getDb().collection("slots");
export const getUsersCollection = () => getDb().collection("user");
export const getReviewsCollection = () => getDb().collection("reviews");
