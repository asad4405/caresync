import { Router } from "express";
import { requireAuth } from "../../../middlewares/auth.js";
import {
    cancelAppointmentController,
    createAppointmentController,
    listMyAppointmentsController,
    reviewAppointmentController,
} from "./appointments.controller.js";

const router = Router();

router.use(requireAuth(["Patient"]));

router.post("/", createAppointmentController);
router.get("/my", listMyAppointmentsController);
router.patch("/:id/cancel", cancelAppointmentController);
router.post("/:id/review", reviewAppointmentController);

export default router;