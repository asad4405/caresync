import { Router } from "express";
import { getDb } from "../config/db.js";
import { requireAuth } from "../middlewares/auth.js";
import adminRoutes from "../modules/admin/admin.routes.js";
import aiRoutes from "../modules/ai/ai.routes.js";
import { operatorAnalyticsController } from "../modules/operator/analytics/analytics.controller.js";
import operatorRoutes from "../modules/operator/operator.routes.js";
import patientAppointmentsRoutes from "../modules/patient/appointments/appointments.routes.js";
import patientPaymentsRoutes from "../modules/patient/payments/payments.routes.js";
import profileRoutes from "../modules/profile/profile.routes.js";
import doctorsRoutes from "../modules/web/doctors/doctors.routes.js";

const router = Router();

// health
router.get("/health", async (_req, res) => {
    try {
        await getDb().command({ ping: 1 });
        return res.status(200).json({
            success: true,
            data: { status: "ok", database: "connected" },
        });
    } catch (error) {
        console.error("Health check failed.", error);
        return res.status(503).json({
            success: false,
            message: "Database unavailable.",
        });
    }
});

// web
router.use("/doctors", doctorsRoutes);

// ai assistant
router.use("/ai", aiRoutes);

// patient
router.use("/appointments", patientAppointmentsRoutes);
router.use("/payments", patientPaymentsRoutes);

// operator
router.use("/operator", operatorRoutes);
router.get(
    "/analytics/operator",
    requireAuth(["Operator"]),
    operatorAnalyticsController
);

// profile (shared: Admin, Operator, Patient)
router.use("/profile", profileRoutes);

// admin
router.use("/admin", adminRoutes);

export default router;