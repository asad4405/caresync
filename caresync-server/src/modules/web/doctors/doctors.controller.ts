import type { Response } from "express";
import { ObjectId } from "mongodb";
import type { AuthRequest } from "../../../middlewares/auth.js";
import type { DoctorQueryParams } from "./doctors.model.js";
import {
    getDoctorById,
    getSavedDoctors,
    listDoctors,
    toggleSavedDoctor,
} from "./doctors.service.js";

function getQueryString(value: unknown): string | undefined {
    return typeof value === "string" ? value : undefined;
}

export async function listDoctorsController(req: AuthRequest, res: Response) {
    try {
        const query: DoctorQueryParams = {
            search: getQueryString(req.query.search),
            department: getQueryString(req.query.department),
            specialty: getQueryString(req.query.specialty),
            location: getQueryString(req.query.location),
            city: getQueryString(req.query.city),
            minFee: getQueryString(req.query.minFee),
            maxFee: getQueryString(req.query.maxFee),
            sort: getQueryString(req.query.sort),
            page: getQueryString(req.query.page),
            limit: getQueryString(req.query.limit),
        };

        const result = await listDoctors(query, req.user?.id);
        return res.status(200).json({
            success: true,
            data: result.items,
            meta: result.meta,
        });
    } catch (error) {
        console.error("listDoctorsController error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch doctors list.",
        });
    }
}

export async function getDoctorByIdController(req: AuthRequest, res: Response) {
    try {
        const id = typeof req.params.id === "string" ? req.params.id : "";
        if (!ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid doctor ID.",
            });
        }

        const result = await getDoctorById(id, req.user?.id);

        if (!result) {
            return res.status(404).json({
                success: false,
                message: "Doctor not found.",
            });
        }

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        console.error("getDoctorByIdController error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch doctor details.",
        });
    }
}

export async function toggleSavedDoctorController(
    req: AuthRequest,
    res: Response
) {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required.",
            });
        }

        const id = typeof req.params.id === "string" ? req.params.id : "";
        const result = await toggleSavedDoctor(id, userId);

        if (!result.ok) {
            return res.status(result.status).json({
                success: false,
                message: result.message,
            });
        }

        return res.status(200).json({
            success: true,
            message: result.message,
            data: result.data,
        });
    } catch (error) {
        console.error("toggleSavedDoctorController error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to update saved specialist.",
        });
    }
}

export async function listSavedDoctorsController(
    req: AuthRequest,
    res: Response
) {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required.",
            });
        }

        const items = await getSavedDoctors(userId);
        return res.status(200).json({
            success: true,
            data: items,
        });
    } catch (error) {
        console.error("listSavedDoctorsController error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch saved specialists.",
        });
    }
}