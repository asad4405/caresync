import { Router } from "express";
import { requireAuth } from "../../../middlewares/auth.js";
import {
    cancelAppointmentController,
    createAppointmentController,
    listMyAppointmentsController,
} from "./appointments.controller.js";

const router = Router();

router.use(requireAuth(["Patient"]));

router.post("/", createAppointmentController);
router.get("/my", listMyAppointmentsController);
router.patch("/:id/cancel", cancelAppointmentController);

export default router;