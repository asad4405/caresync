import { Router } from "express";
import { getDb } from "../config/db.js";
import { requireAuth } from "../middlewares/auth.js";
import adminRoutes from "../modules/admin/admin.routes.js";
import { operatorAnalyticsController } from "../modules/operator/analytics/analytics.controller.js";
import operatorRoutes from "../modules/operator/operator.routes.js";
import doctorsRoutes from "../modules/web/doctors/doctors.routes.js";

const router = Router();

// web
router.use("/doctors", doctorsRoutes);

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

router.use("/admin", adminRoutes);
router.use("/operator", operatorRoutes);

router.get(
    "/analytics/operator",
    requireAuth(["Operator"]),
    operatorAnalyticsController
);

export default router;