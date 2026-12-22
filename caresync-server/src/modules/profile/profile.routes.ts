import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.js";
import {
    getMyProfileController,
    updateMyProfileController,
} from "./profile.controller.js";

const router = Router();

router.use(requireAuth(["Admin", "Operator", "Patient"]));

router.get("/", getMyProfileController);
router.patch("/", updateMyProfileController);

export default router;
