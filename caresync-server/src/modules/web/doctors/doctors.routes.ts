import { Router } from "express";
import { optionalAuth, requireAuth } from "../../../middlewares/auth.js";
import {
    createDoctorReviewController,
    getDoctorByIdController,
    getDoctorReviewsController,
    listDoctorsController,
    listPublicReviewsController,
    listSavedDoctorsController,
    toggleSavedDoctorController,
} from "./doctors.controller.js";

const router = Router();

router.get("/", optionalAuth(), listDoctorsController);
router.get("/reviews", listPublicReviewsController);
router.get("/saved", requireAuth(), listSavedDoctorsController);
router.get("/:id", optionalAuth(), getDoctorByIdController);
router.get("/:id/reviews", getDoctorReviewsController);
router.post("/:id/reviews", requireAuth(["Patient"]), createDoctorReviewController);
router.post("/:id/save", requireAuth(), toggleSavedDoctorController);

export default router;