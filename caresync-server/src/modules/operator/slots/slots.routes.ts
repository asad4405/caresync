import { Router } from "express";
import {
    createSlotController,
    deleteSlotController,
    listSlotsController,
    updateSlotController,
} from "./slots.controller.js";

const router = Router();

router.get("/", listSlotsController);
router.post("/", createSlotController);
router.patch("/:slotId", updateSlotController);
router.delete("/:slotId", deleteSlotController);

export default router;
