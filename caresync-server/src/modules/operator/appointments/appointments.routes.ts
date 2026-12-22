import { Router } from "express";
import {
    listAppointmentsController,
    updateAppointmentController,
} from "./appointments.controller.js";

const router = Router();

router.get("/", listAppointmentsController);
router.patch("/:id", updateAppointmentController);

export default router;
