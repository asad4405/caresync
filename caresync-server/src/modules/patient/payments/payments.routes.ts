import { Router } from "express";
import { requireAuth } from "../../../middlewares/auth.js";
import {
    createCheckoutController,
    failPaymentController,
    listMyPaymentsController,
    verifyCheckoutController,
} from "./payments.controller.js";

const router = Router();

router.use(requireAuth(["Patient"]));

router.post("/checkout", createCheckoutController);
router.post("/verify", verifyCheckoutController);
router.post("/fail", failPaymentController);
router.get("/my", listMyPaymentsController);

export default router;
