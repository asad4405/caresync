import { getDb } from "../../../config/db.js";
export const getTransactionsCollection = () => getDb().collection("transactions");
