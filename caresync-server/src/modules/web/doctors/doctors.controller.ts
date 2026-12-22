import type { Request, Response } from "express";
import { ObjectId } from "mongodb";
import type { DoctorQueryParams } from "./doctors.model.js";
import { getDoctorById, listDoctors } from "./doctors.service.js";

function getQueryString(value: unknown): string | undefined {
    return typeof value === "string" ? value : undefined;
}

export async function listDoctorsController(req: Request, res: Response) {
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

        const result = await listDoctors(query);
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

export async function getDoctorByIdController(req: Request, res: Response) {
    try {
        const id = typeof req.params.id === "string" ? req.params.id : "";
        if (!ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid doctor ID.",
            });
        }

        const result = await getDoctorById(id);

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