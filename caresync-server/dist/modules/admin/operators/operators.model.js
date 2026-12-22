import { getDb } from "../../../config/db.js";
export const getAdminUsersCollection = () => getDb().collection("user");
