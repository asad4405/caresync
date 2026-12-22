import { Router } from "express";
import { listOperators, verifyOperator } from "./operators.controller.js";

const router = Router();

router.get("/", listOperators);
router.patch("/:id/verify", verifyOperator);

export default router;
