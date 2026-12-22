import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.js";
import analyticsRoutes from "./analytics/analytics.routes.js";
import appointmentsRoutes from "./appointments/appointments.routes.js";
import departmentsRoutes from "./departments/departments.routes.js";
import operatorsRoutes from "./operators/operators.routes.js";
import transactionsRoutes from "./transactions/transactions.routes.js";
import usersRoutes from "./users/users.routes.js";

const router = Router();

router.use(requireAuth(["Admin"]));

router.use("/operators", operatorsRoutes);
router.use("/users", usersRoutes);
router.use("/transactions", transactionsRoutes);
router.use("/analytics", analyticsRoutes);
router.use("/departments", departmentsRoutes);
router.use("/appointments", appointmentsRoutes);

export default router;
