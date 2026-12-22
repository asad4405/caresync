import { getDb } from "../../../config/db.js";
export const getDepartmentsCollection = () => getDb().collection("departments");
