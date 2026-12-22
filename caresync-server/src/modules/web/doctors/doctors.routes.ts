import { Router } from "express";
import {
    getDoctorByIdController,
    listDoctorsController,
} from "./doctors.controller.js";

const router = Router();

router.get("/", listDoctorsController);
router.get("/:id", getDoctorByIdController);

export default router;