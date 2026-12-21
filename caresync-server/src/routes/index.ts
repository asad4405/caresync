import { Router } from "express";
import { getDb } from "../config/db.js";
import adminRoutes from "../modules/admin/admin.routes.js";

const router = Router();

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

export default router;