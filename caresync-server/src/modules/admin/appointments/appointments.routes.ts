import { Router } from "express";
import { listSystemAppointmentsController } from "./appointments.controller.js";

const router = Router();

router.get("/", listSystemAppointmentsController);

export default router;
