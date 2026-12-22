import { getDb } from "../../config/db.js";
export const getUsersCollection = () => getDb().collection("user");
export const getDepartmentsCollection = () => getDb().collection("departments");
export const getSlotsCollection = () => getDb().collection("slots");
