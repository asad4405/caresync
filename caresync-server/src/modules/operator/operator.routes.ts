import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.js";
import {
    createSlotController,
    deleteSlotController,
    listAppointmentsController,
    listSlotsController,
    operatorAnalyticsController,
    updateAppointmentController,
    updateSlotController,
} from "./operator.controller.js";

const router = Router();

router.use(requireAuth(["Operator"]));

router.get("/slots", listSlotsController);
router.post("/slots", createSlotController);
router.patch("/slots/:slotId", updateSlotController);
router.delete("/slots/:slotId", deleteSlotController);

router.get("/appointments", listAppointmentsController);
router.patch("/appointments/:id", updateAppointmentController);

router.get("/analytics", operatorAnalyticsController);

export default router;