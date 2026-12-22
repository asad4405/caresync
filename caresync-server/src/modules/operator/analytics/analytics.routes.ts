import { Router } from "express";
import { operatorAnalyticsController } from "./analytics.controller.js";

const router = Router();

router.get("/", operatorAnalyticsController);

export default router;
