import type { Request, Response } from "express";
import { ObjectId } from "mongodb";
import type { OperatorStatus } from "./operators.model.js";
import * as operatorsService from "./operators.service.js";

const VALID_STATUSES: OperatorStatus[] = [
    "active",
    "pending",
    "suspended",
    "rejected",
];

function isOperatorStatus(value: unknown): value is OperatorStatus {
    return (
        typeof value === "string" &&
        VALID_STATUSES.some((status) => status === value)
    );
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
        const data = await operatorsService.getOperators(status);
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
        const id = typeof req.params.id === "string" ? req.params.id : "";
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

        const updated = await operatorsService.updateOperatorVerification(id, {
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
