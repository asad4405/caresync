import { Router } from "express";
import { optionalAuth, requireAuth } from "../../../middlewares/auth.js";
import {
    getDoctorByIdController,
    listDoctorsController,
    listSavedDoctorsController,
    toggleSavedDoctorController,
} from "./doctors.controller.js";

const router = Router();

router.get("/", optionalAuth(), listDoctorsController);
router.get("/saved", requireAuth(), listSavedDoctorsController);
router.get("/:id", optionalAuth(), getDoctorByIdController);
router.post("/:id/save", requireAuth(), toggleSavedDoctorController);

export default router;