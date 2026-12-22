import { Router } from "express";
import { globalAnalytics } from "./analytics.controller.js";

const router = Router();

router.get("/", globalAnalytics);

export default router;
