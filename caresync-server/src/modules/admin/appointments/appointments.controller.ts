import type { Request, Response } from "express";
import { listSystemAppointments } from "./appointments.service.js";

export async function listSystemAppointmentsController(
    req: Request,
    res: Response
) {
    try {
        const status =
            typeof req.query.status === "string" ? req.query.status : undefined;
        const rawLimit = Number(req.query.limit);
        const limit =
            Number.isFinite(rawLimit) && rawLimit > 0
                ? Math.min(rawLimit, 200)
                : 100;

        const data = await listSystemAppointments({ status, limit });
        return res.status(200).json({ success: true, data });
    } catch (error) {
        console.error("listSystemAppointmentsController error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to load system appointments.",
        });
    }
}
