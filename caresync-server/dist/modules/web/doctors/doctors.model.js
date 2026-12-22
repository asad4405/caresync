import { getDb } from "../../../config/db.js";
export const getUsersCollection = () => getDb().collection("user");
export const getSlotsCollection = () => getDb().collection("slots");
export const getAppointmentsCollection = () => getDb().collection("appointments");
export const getReviewsCollection = () => getDb().collection("reviews");
export const getSavedDoctorsCollection = () => getDb().collection("saved_doctors");
