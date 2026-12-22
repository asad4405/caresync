import { Router } from "express";
import { listTransactions } from "./transactions.controller.js";

const router = Router();

router.get("/", listTransactions);

export default router;
