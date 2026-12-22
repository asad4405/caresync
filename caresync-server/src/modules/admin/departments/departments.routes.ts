import { Router } from "express";
import {
    createDepartmentController,
    deleteDepartmentController,
    listDepartmentsController,
} from "./departments.controller.js";

const router = Router();

router.get("/", listDepartmentsController);
router.post("/", createDepartmentController);
router.delete("/:id", deleteDepartmentController);

export default router;
