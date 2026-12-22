import type { Request, Response } from "express";
import * as analyticsService from "./analytics.service.js";

export async function globalAnalytics(_req: Request, res: Response) {
    try {
        const data = await analyticsService.getGlobalAnalytics();
        return res.status(200).json({ success: true, data });
    } catch (error) {
        console.error("Failed to fetch global analytics.", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch global analytics.",
        });
    }
}
