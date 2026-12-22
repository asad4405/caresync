import { Router } from "express";
import { changeUserRole } from "./users.controller.js";

const router = Router();

router.patch("/:id/role", changeUserRole);

export default router;
