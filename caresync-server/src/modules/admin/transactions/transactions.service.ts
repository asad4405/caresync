import { getTransactionsCollection } from "./transactions.model.js";

export async function getTransactions(limit = 50) {
    return getTransactionsCollection()
        .find({})
        .sort({ createdAt: -1 })
        .limit(limit)
        .toArray();
}
