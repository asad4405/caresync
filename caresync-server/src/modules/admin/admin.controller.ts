import type { Request, Response } from "express";
import { ObjectId } from "mongodb";
import type { OperatorStatus, UserRole } from "./admin.model.js";
import * as adminService from "./admin.service.js";

const VALID_STATUSES: OperatorStatus[] = [
    "active",
    "pending",
    "suspended",
    "rejected",
];

const VALID_ROLES: UserRole[] = ["Admin", "Operator", "Patient"];

function isOperatorStatus(value: unknown): value is OperatorStatus {
    return (
        typeof value === "string" &&
        VALID_STATUSES.some((status) => status === value)
    );
}

function isUserRole(value: unknown): value is UserRole {
    return typeof value === "string" && VALID_ROLES.some((role) => role === value);
}

export async function listOperators(req: Request, res: Response) {
    try {
        const statusQuery =
            typeof req.query.status === "string" ? req.query.status : undefined;
        if (statusQuery && !isOperatorStatus(statusQuery)) {
            return res.status(400).json({
                success: false,
                message: `Status must be one of: ${VALID_STATUSES.join(", ")}.`,
            });
        }
        const status = isOperatorStatus(statusQuery) ? statusQuery : undefined;
        const data = await adminService.getOperators(status);
        return res.status(200).json({ success: true, data });
    } catch (error) {
        console.error("Failed to fetch operators.", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch operators.",
        });
    }
}

export async function verifyOperator(req: Request, res: Response) {
    try {
        const id = String(req.params.id || "");
        if (!ObjectId.isValid(id)) {
            return res
                .status(400)
                .json({ success: false, message: "Invalid operator ID." });
        }

        const body = req.body as
            | { status?: unknown; isVerified?: unknown }
            | undefined;
        const status = body?.status;
        const isVerified = body?.isVerified;

        if (!isOperatorStatus(status)) {
            return res.status(400).json({
                success: false,
                message: `Status must be one of: ${VALID_STATUSES.join(", ")}.`,
            });
        }

        if (isVerified !== undefined && typeof isVerified !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "isVerified must be a boolean.",
            });
        }

        const updated = await adminService.updateOperatorVerification(id, {
            status,
            isVerified,
        });

        if (!updated) {
            return res
                .status(404)
                .json({ success: false, message: "Operator not found." });
        }

        return res.status(200).json({
            success: true,
            message: `Operator updated to ${status}.`,
            data: updated,
        });
    } catch (error) {
        console.error("Failed to update operator status.", error);
        return res.status(500).json({
            success: false,
            message: "Failed to update operator status.",
        });
    }
}

export async function changeUserRole(req: Request, res: Response) {
    try {
        const id = String(req.params.id || "");
        if (!ObjectId.isValid(id)) {
            return res
                .status(400)
                .json({ success: false, message: "Invalid user ID." });
        }

        const body = req.body as { role?: unknown } | undefined;
        const role = body?.role;
        if (!isUserRole(role)) {
            return res.status(400).json({
                success: false,
                message: `Role must be one of: ${VALID_ROLES.join(", ")}.`,
            });
        }

        const updated = await adminService.updateUserRole(id, role);
        if (!updated) {
            return res
                .status(404)
                .json({ success: false, message: "User not found." });
        }

        return res.status(200).json({
            success: true,
            message: `User role updated to ${role}.`,
            data: updated,
        });
    } catch (error) {
        console.error("Failed to update user role.", error);
        return res.status(500).json({
            success: false,
            message: "Failed to update user role.",
        });
    }
}

export async function listTransactions(req: Request, res: Response) {
    try {
        const rawLimit = Number(req.query.limit);
        const limit =
            Number.isFinite(rawLimit) && rawLimit > 0
                ? Math.min(rawLimit, 200)
                : 50;
        const data = await adminService.getTransactions(limit);
        return res.status(200).json({ success: true, data });
    } catch (error) {
        console.error("Failed to fetch transactions.", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch transactions.",
        });
    }
}

export async function globalAnalytics(_req: Request, res: Response) {
    try {
        const data = await adminService.getGlobalAnalytics();
        return res.status(200).json({ success: true, data });
    } catch (error) {
        console.error("Failed to fetch global analytics.", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch global analytics.",
        });
    }
}