import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.js";
import analyticsRoutes from "./analytics/analytics.routes.js";
import appointmentsRoutes from "./appointments/appointments.routes.js";
import slotsRoutes from "./slots/slots.routes.js";

const router = Router();

router.use(requireAuth(["Operator"]));

router.use("/slots", slotsRoutes);
router.use("/appointments", appointmentsRoutes);
router.use("/analytics", analyticsRoutes);

export default router;