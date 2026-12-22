import type { Request, Response } from "express";
import * as departmentsService from "./departments.service.js";

export async function listDepartmentsController(_req: Request, res: Response) {
    try {
        const data = await departmentsService.listDepartments();
        return res.status(200).json({ success: true, data });
    } catch (error) {
        console.error("listDepartmentsController error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to load departments.",
        });
    }
}

export async function createDepartmentController(req: Request, res: Response) {
    try {
        const body = (req.body ?? {}) as {
            name?: unknown;
            description?: unknown;
        };

        if (typeof body.name !== "string" || body.name.trim().length < 2) {
            return res.status(400).json({
                success: false,
                message: "Department name must be at least 2 characters.",
            });
        }

        if (body.description !== undefined && typeof body.description !== "string") {
            return res.status(400).json({
                success: false,
                message: "Description must be a string.",
            });
        }

        const result = await departmentsService.createDepartment({
            name: body.name,
            description: body.description ?? "",
        });

        if (result.conflict) {
            return res.status(409).json({
                success: false,
                message: "Department already exists.",
            });
        }

        return res.status(201).json({
            success: true,
            message: "Department created.",
            data: result.data,
        });
    } catch (error) {
        console.error("createDepartmentController error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to create department.",
        });
    }
}

export async function deleteDepartmentController(req: Request, res: Response) {
    try {
        const id = typeof req.params.id === "string" ? req.params.id : "";
        const result = await departmentsService.deleteDepartment(id);

        if ("invalid" in result) {
            return res.status(400).json({
                success: false,
                message: "Invalid department ID.",
            });
        }

        if ("notFound" in result) {
            return res.status(404).json({
                success: false,
                message: "Department not found.",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Department deleted.",
        });
    } catch (error) {
        console.error("deleteDepartmentController error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to delete department.",
        });
    }
}
