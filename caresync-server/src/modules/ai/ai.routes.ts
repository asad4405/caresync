import { Router } from "express";
import { aiTriageController } from "./ai.controller.js";

const router = Router();

router.post("/triage", aiTriageController);

export default router;
