import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.js";
import * as adminController from "./admin.controller.js";

const router = Router();

router.use(requireAuth(["Admin"]));

router.get("/operators", adminController.listOperators);
router.patch("/operators/:id/verify", adminController.verifyOperator);
router.patch("/users/:id/role", adminController.changeUserRole);
router.get("/transactions", adminController.listTransactions);
router.get("/analytics", adminController.globalAnalytics);

export default router;
