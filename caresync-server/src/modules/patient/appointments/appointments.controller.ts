import type { Response } from "express";
import type { AuthRequest } from "../../../middlewares/auth.js";
import type { SlotMode } from "./appointments.model.js";
import {
    BookingConflictError,
    BookingNotFoundError,
    cancelPatientAppointment,
    createAppointment,
    listPatientAppointments,
    reviewPatientAppointment,
} from "./appointments.service.js";

function getRouteParam(param: string | string[] | undefined): string {
    return typeof param === "string" ? param : "";
}

export async function createAppointmentController(req: AuthRequest, res: Response) {
    try {
        const patientId = req.user?.id;
        if (!patientId) {
            return res.status(401).json({ success: false, message: "Unauthorized." });
        }

        const body = (req.body ?? {}) as {
            doctorId?: unknown;
            slotId?: unknown;
            date?: unknown;
            startTime?: unknown;
            endTime?: unknown;
            consultationFee?: unknown;
            mode?: unknown;
            contactPhone?: unknown;
            symptoms?: unknown;
            medicalHistory?: unknown;
            patientName?: unknown;
            patientEmail?: unknown;
        };

        if (typeof body.doctorId !== "string" || typeof body.slotId !== "string") {
            return res.status(400).json({
                success: false,
                message: "doctorId and slotId are required.",
            });
        }

        if (body.symptoms !== undefined && typeof body.symptoms !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid symptoms.",
            });
        }

        if (body.contactPhone !== undefined && typeof body.contactPhone !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid contactPhone.",
            });
        }

        if (
            body.medicalHistory !== undefined &&
            typeof body.medicalHistory !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid medicalHistory.",
            });
        }

        if (
            body.mode !== undefined &&
            body.mode !== "In-Person" &&
            body.mode !== "Online"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid consultation mode.",
            });
        }

        const created = await createAppointment({
            patientId,
            patientName:
                typeof body.patientName === "string" ? body.patientName : undefined,
            patientEmail: req.user?.email,
            doctorId: body.doctorId,
            slotId: body.slotId,
            date: typeof body.date === "string" ? body.date : undefined,
            startTime: typeof body.startTime === "string" ? body.startTime : undefined,
            endTime: typeof body.endTime === "string" ? body.endTime : undefined,
            consultationFee:
                typeof body.consultationFee === "number"
                    ? body.consultationFee
                    : undefined,
            mode: body.mode as SlotMode | undefined,
            contactPhone: body.contactPhone,
            symptoms: body.symptoms,
            medicalHistory: body.medicalHistory,
        });

        return res.status(201).json({ success: true, data: created });
    } catch (error) {
        if (error instanceof BookingConflictError) {
            return res.status(409).json({ success: false, message: error.message });
        }
        if (error instanceof BookingNotFoundError) {
            return res.status(404).json({ success: false, message: error.message });
        }
        console.error("createAppointmentController error:", error);
        return res.status(400).json({
            success: false,
            message: error instanceof Error ? error.message : "Failed to book appointment.",
        });
    }
}

export async function listMyAppointmentsController(req: AuthRequest, res: Response) {
    try {
        const patientId = req.user?.id;
        if (!patientId) {
            return res.status(401).json({ success: false, message: "Unauthorized." });
        }

        const items = await listPatientAppointments(patientId);
        return res.status(200).json({ success: true, data: items });
    } catch (error) {
        console.error("listMyAppointmentsController error:", error);
        return res
            .status(500)
            .json({ success: false, message: "Failed to fetch appointments." });
    }
}

export async function cancelAppointmentController(req: AuthRequest, res: Response) {
    try {
        const patientId = req.user?.id;
        if (!patientId) {
            return res.status(401).json({ success: false, message: "Unauthorized." });
        }

        const id = getRouteParam(req.params.id);
        const result = await cancelPatientAppointment(id, patientId);
        return res.status(result.status).json({
            success: result.ok,
            message: result.message,
        });
    } catch (error) {
        console.error("cancelAppointmentController error:", error);
        return res
            .status(500)
            .json({ success: false, message: "Failed to cancel appointment." });
    }
}

export async function reviewAppointmentController(req: AuthRequest, res: Response) {
    try {
        const patientId = req.user?.id;
        if (!patientId) {
            return res.status(401).json({ success: false, message: "Unauthorized." });
        }

        const id = getRouteParam(req.params.id);
        const body = (req.body ?? {}) as { rating?: unknown; comment?: unknown };
        const rating = Number(body.rating);
        const comment = typeof body.comment === "string" ? body.comment : "";

        if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
            return res.status(400).json({
                success: false,
                message: "Rating must be a whole number between 1 and 5.",
            });
        }

        if (comment.trim().length < 3) {
            return res.status(400).json({
                success: false,
                message: "Please write at least 3 characters in your review.",
            });
        }

        const result = await reviewPatientAppointment(id, patientId, {
            rating,
            comment,
        });

        return res.status(result.status).json({
            success: result.ok,
            message: result.message,
            ...(result.ok ? { data: result.data } : {}),
        });
    } catch (error) {
        console.error("reviewAppointmentController error:", error);
        return res
            .status(500)
            .json({ success: false, message: "Failed to submit review." });
    }
}