import type { Request, Response } from "express";
import * as transactionsService from "./transactions.service.js";

export async function listTransactions(req: Request, res: Response) {
    try {
        const rawLimit = Number(req.query.limit);
        const limit =
            Number.isFinite(rawLimit) && rawLimit > 0
                ? Math.min(rawLimit, 200)
                : 50;
        const data = await transactionsService.getTransactions(limit);
        return res.status(200).json({ success: true, data });
    } catch (error) {
        console.error("Failed to fetch transactions.", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch transactions.",
        });
    }
}
