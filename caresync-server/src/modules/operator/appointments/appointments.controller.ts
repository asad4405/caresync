import type { Response } from "express";
import { ObjectId } from "mongodb";
import type { AuthRequest } from "../../../middlewares/auth.js";
import type { AppointmentStatus } from "./appointments.model.js";
import {
    getOperatorAppointments,
    updateOperatorAppointment,
} from "./appointments.service.js";

const ALLOWED_STATUSES: AppointmentStatus[] = [
    "Pending",
    "Confirmed",
    "In-Progress",
    "Completed",
    "Cancelled",
];

function getRouteParam(param: string | string[] | undefined): string {
    return typeof param === "string" ? param : "";
}

function getOperatorId(req: AuthRequest, res: Response): string | null {
    if (!req.user?.id) {
        res.status(401).json({ success: false, message: "Authentication required." });
        return null;
    }
    return req.user.id;
}

function isValidDateString(value: unknown): value is string {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }
    const parsed = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value);
}

export async function listAppointmentsController(req: AuthRequest, res: Response) {
    try {
        const doctorId = getOperatorId(req, res);
        if (!doctorId) return;

        const rawStatus =
            typeof req.query.status === "string" && req.query.status.trim() !== ""
                ? req.query.status.trim()
                : undefined;
        const rawDate =
            typeof req.query.date === "string" && req.query.date.trim() !== ""
                ? req.query.date.trim()
                : undefined;

        if (rawStatus && !ALLOWED_STATUSES.includes(rawStatus as AppointmentStatus)) {
            return res.status(400).json({ success: false, message: "Invalid status." });
        }
        if (rawDate && !isValidDateString(rawDate)) {
            return res.status(400).json({
                success: false,
                message: "Invalid date (expected YYYY-MM-DD).",
            });
        }

        const data = await getOperatorAppointments(doctorId, {
            status: rawStatus,
            date: rawDate,
        });
        return res.json({ success: true, data });
    } catch (error) {
        console.error("Failed to load queue.", error);
        return res.status(500).json({ success: false, message: "Failed to load queue." });
    }
}

export async function updateAppointmentController(req: AuthRequest, res: Response) {
    try {
        const doctorId = getOperatorId(req, res);
        if (!doctorId) return;

        const id = getRouteParam(req.params.id);
        if (!ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid appointment ID." });
        }

        const body = (req.body ?? {}) as {
            attended?: unknown;
            status?: unknown;
            prescription?: unknown;
            consultationNotes?: unknown;
        };
        const { attended, status, prescription, consultationNotes } = body;

        if (attended !== undefined && typeof attended !== "boolean") {
            return res.status(400).json({ success: false, message: "attended must be a boolean." });
        }
        if (
            status !== undefined &&
            (typeof status !== "string" ||
                !ALLOWED_STATUSES.includes(status as AppointmentStatus))
        ) {
            return res.status(400).json({ success: false, message: "Invalid status." });
        }
        if (prescription !== undefined && typeof prescription !== "string") {
            return res.status(400).json({ success: false, message: "Invalid prescription." });
        }
        if (consultationNotes !== undefined && typeof consultationNotes !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid consultationNotes.",
            });
        }

        const result = await updateOperatorAppointment(doctorId, id, {
            attended,
            status: status as AppointmentStatus | undefined,
            prescription,
            consultationNotes,
        });

        if ("notFound" in result) {
            return res.status(404).json({ success: false, message: "Appointment not found." });
        }
        if ("unpaid" in result) {
            return res.status(403).json({
                success: false,
                message:
                    "Payment must be Paid before updating appointment status, attendance, or consultation notes.",
            });
        }

        return res.json({ success: true, data: result.data });
    } catch (error) {
        console.error("Failed to update appointment.", error);
        return res.status(500).json({ success: false, message: "Failed to update appointment." });
    }
}
