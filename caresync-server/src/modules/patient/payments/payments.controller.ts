import type { Response } from "express";
import type { AuthRequest } from "../../../middlewares/auth.js";
import {
    createStripeCheckoutSession,
    listPatientPayments,
    markStripePaymentFailed,
    verifyStripeCheckoutSession,
} from "./payments.service.js";

export async function createCheckoutController(req: AuthRequest, res: Response) {
    try {
        const patientId = req.user?.id;
        if (!patientId) {
            return res.status(401).json({ success: false, message: "Unauthorized." });
        }

        const body = (req.body ?? {}) as { appointmentId?: unknown };
        if (typeof body.appointmentId !== "string" || !body.appointmentId.trim()) {
            return res.status(400).json({
                success: false,
                message: "appointmentId is required.",
            });
        }

        const originHeader =
            typeof req.headers.origin === "string" ? req.headers.origin : undefined;

        const result = await createStripeCheckoutSession({
            patientId,
            appointmentId: body.appointmentId.trim(),
            originHeader,
        });

        if (!result.ok) {
            return res.status(result.status).json({
                success: false,
                message: result.message,
            });
        }

        return res.status(200).json({
            success: true,
            data: result.data,
        });
    } catch (error) {
        console.error("createCheckoutController error:", error);
        return res.status(500).json({
            success: false,
            message:
                error instanceof Error
                    ? error.message
                    : "Failed to create Stripe checkout session.",
        });
    }
}

export async function verifyCheckoutController(req: AuthRequest, res: Response) {
    try {
        const patientId = req.user?.id;
        if (!patientId) {
            return res.status(401).json({ success: false, message: "Unauthorized." });
        }

        const body = (req.body ?? {}) as { sessionId?: unknown };
        if (typeof body.sessionId !== "string" || !body.sessionId.trim()) {
            return res.status(400).json({
                success: false,
                message: "sessionId is required.",
            });
        }

        const result = await verifyStripeCheckoutSession({
            patientId,
            sessionId: body.sessionId,
        });

        if (!result.ok) {
            return res.status(result.status).json({
                success: false,
                message: result.message,
            });
        }

        return res.status(200).json({
            success: true,
            message: result.message,
            data: result.data,
        });
    } catch (error) {
        console.error("verifyCheckoutController error:", error);
        return res.status(500).json({
            success: false,
            message:
                error instanceof Error
                    ? error.message
                    : "Failed to verify Stripe payment.",
        });
    }
}

export async function failPaymentController(req: AuthRequest, res: Response) {
    try {
        const patientId = req.user?.id;
        if (!patientId) {
            return res.status(401).json({ success: false, message: "Unauthorized." });
        }

        const body = (req.body ?? {}) as { appointmentId?: unknown };
        if (typeof body.appointmentId !== "string" || !body.appointmentId.trim()) {
            return res.status(400).json({
                success: false,
                message: "appointmentId is required.",
            });
        }

        const result = await markStripePaymentFailed({
            patientId,
            appointmentId: body.appointmentId.trim(),
        });

        return res.status(result.status).json({
            success: result.ok,
            message: result.message,
        });
    } catch (error) {
        console.error("failPaymentController error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to record payment status.",
        });
    }
}

export async function listMyPaymentsController(req: AuthRequest, res: Response) {
    try {
        const patientId = req.user?.id;
        if (!patientId) {
            return res.status(401).json({ success: false, message: "Unauthorized." });
        }

        const items = await listPatientPayments(patientId);
        return res.status(200).json({
            success: true,
            data: items,
        });
    } catch (error) {
        console.error("listMyPaymentsController error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch payment history.",
        });
    }
}
