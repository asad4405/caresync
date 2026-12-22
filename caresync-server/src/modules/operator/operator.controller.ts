import type { Response } from "express";
import { ObjectId } from "mongodb";
import type { AuthRequest } from "../../middlewares/auth.js";
import type { AppointmentStatus, SlotMode } from "./operator.model.js";
import {
    createOperatorSlot,
    deleteOperatorSlot,
    getOperatorAnalyticsData,
    getOperatorAppointments,
    getOperatorSlots,
    isValidTimeRange,
    updateOperatorAppointment,
    updateOperatorSlot,
} from "./operator.service.js";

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

function isValidMode(value: unknown): value is SlotMode {
    return value === "In-Person" || value === "Online";
}

function isValidFee(value: unknown): value is number {
    return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

export async function listSlotsController(req: AuthRequest, res: Response) {
    try {
        const doctorId = getOperatorId(req, res);
        if (!doctorId) return;

        const data = await getOperatorSlots(doctorId);
        return res.json({ success: true, data });
    } catch (error) {
        console.error("Failed to load slots.", error);
        return res.status(500).json({ success: false, message: "Failed to load slots." });
    }
}

export async function createSlotController(req: AuthRequest, res: Response) {
    try {
        const doctorId = getOperatorId(req, res);
        if (!doctorId) return;

        const body = (req.body ?? {}) as {
            date?: unknown;
            startTime?: unknown;
            endTime?: unknown;
            fee?: unknown;
            mode?: unknown;
            clinicName?: unknown;
        };
        const { date, startTime, endTime, fee, mode, clinicName } = body;

        if (
            !date ||
            !startTime ||
            !endTime ||
            typeof fee !== "number" ||
            !mode
        ) {
            return res.status(400).json({
                success: false,
                message: "date, startTime, endTime, fee, and mode are required.",
            });
        }

        if (!isValidDateString(date)) {
            return res.status(400).json({
                success: false,
                message: "Invalid date (expected YYYY-MM-DD).",
            });
        }

        if (
            typeof startTime !== "string" ||
            typeof endTime !== "string" ||
            !isValidTimeRange(startTime, endTime)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid time range (use HH:mm and endTime > startTime).",
            });
        }

        if (!isValidFee(fee) || !isValidMode(mode)) {
            return res.status(400).json({ success: false, message: "Invalid fee or mode." });
        }

        if (clinicName !== undefined && typeof clinicName !== "string") {
            return res.status(400).json({ success: false, message: "Invalid clinicName." });
        }

        const doctorName =
            (req.user as { name?: string; email?: string } | undefined)?.name ??
            req.user?.email ??
            doctorId;

        const result = await createOperatorSlot({
            doctorId,
            doctorName,
            clinicName,
            date,
            startTime,
            endTime,
            fee,
            mode,
        });

        if (result.conflict) {
            return res.status(409).json({
                success: false,
                code: "SLOT_OVERLAP",
                message: "Another slot already exists in this time range.",
            });
        }

        return res.status(201).json({ success: true, data: result.data });
    } catch (error) {
        console.error("Failed to create slot.", error);
        return res.status(500).json({ success: false, message: "Failed to create slot." });
    }
}

export async function updateSlotController(req: AuthRequest, res: Response) {
    try {
        const doctorId = getOperatorId(req, res);
        if (!doctorId) return;

        const slotId = getRouteParam(req.params.slotId);
        if (!ObjectId.isValid(slotId)) {
            return res.status(400).json({ success: false, message: "Invalid slot ID." });
        }

        const body = (req.body ?? {}) as {
            date?: unknown;
            startTime?: unknown;
            endTime?: unknown;
            fee?: unknown;
            mode?: unknown;
            clinicName?: unknown;
        };

        if (body.date !== undefined && !isValidDateString(body.date)) {
            return res.status(400).json({
                success: false,
                message: "Invalid date (expected YYYY-MM-DD).",
            });
        }
        if (body.startTime !== undefined && typeof body.startTime !== "string") {
            return res.status(400).json({ success: false, message: "Invalid startTime." });
        }
        if (body.endTime !== undefined && typeof body.endTime !== "string") {
            return res.status(400).json({ success: false, message: "Invalid endTime." });
        }
        if (body.fee !== undefined && !isValidFee(body.fee)) {
            return res.status(400).json({ success: false, message: "Invalid fee." });
        }
        if (body.mode !== undefined && !isValidMode(body.mode)) {
            return res.status(400).json({ success: false, message: "Invalid mode." });
        }
        if (body.clinicName !== undefined && typeof body.clinicName !== "string") {
            return res.status(400).json({ success: false, message: "Invalid clinicName." });
        }

        const result = await updateOperatorSlot(doctorId, slotId, {
            date: body.date,
            startTime: body.startTime,
            endTime: body.endTime,
            fee: body.fee,
            mode: body.mode,
            clinicName: body.clinicName,
        });
        if ("notFound" in result) {
            return res.status(404).json({ success: false, message: "Slot not found." });
        }
        if ("invalidTime" in result) {
            return res.status(400).json({ success: false, message: "Invalid time range." });
        }
        if ("conflict" in result) {
            return res.status(409).json({
                success: false,
                code: "SLOT_OVERLAP",
                message: "Updated slot overlaps with an existing slot.",
            });
        }

        return res.json({ success: true, data: result.data });
    } catch (error) {
        console.error("Failed to update slot.", error);
        return res.status(500).json({ success: false, message: "Failed to update slot." });
    }
}

export async function deleteSlotController(req: AuthRequest, res: Response) {
    try {
        const doctorId = getOperatorId(req, res);
        if (!doctorId) return;

        const slotId = getRouteParam(req.params.slotId);
        if (!ObjectId.isValid(slotId)) {
            return res.status(400).json({ success: false, message: "Invalid slot ID." });
        }

        const result = await deleteOperatorSlot(doctorId, slotId);
        if ("notFound" in result) {
            return res.status(404).json({ success: false, message: "Slot not found." });
        }
        if ("booked" in result) {
            return res.status(409).json({ success: false, message: "Cannot delete booked slot." });
        }

        return res.json({ success: true, message: "Slot deleted." });
    } catch (error) {
        console.error("Failed to delete slot.", error);
        return res.status(500).json({ success: false, message: "Failed to delete slot." });
    }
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

        return res.json({ success: true, data: result.data });
    } catch (error) {
        console.error("Failed to update appointment.", error);
        return res.status(500).json({ success: false, message: "Failed to update appointment." });
    }
}

export async function operatorAnalyticsController(req: AuthRequest, res: Response) {
    try {
        const doctorId = getOperatorId(req, res);
        if (!doctorId) return;

        const data = await getOperatorAnalyticsData(doctorId);
        return res.json({ success: true, data });
    } catch (error) {
        console.error("Failed to load analytics.", error);
        return res.status(500).json({ success: false, message: "Failed to load analytics." });
    }
}