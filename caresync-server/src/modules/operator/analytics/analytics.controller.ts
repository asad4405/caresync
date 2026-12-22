import type { Response } from "express";
import type { AuthRequest } from "../../../middlewares/auth.js";
import { getOperatorAnalyticsData } from "./analytics.service.js";

export async function operatorAnalyticsController(req: AuthRequest, res: Response) {
    try {
        if (!req.user?.id) {
            return res
                .status(401)
                .json({ success: false, message: "Authentication required." });
        }

        const data = await getOperatorAnalyticsData(req.user.id);
        return res.json({ success: true, data });
    } catch (error) {
        console.error("Failed to load analytics.", error);
        return res.status(500).json({ success: false, message: "Failed to load analytics." });
    }
}
