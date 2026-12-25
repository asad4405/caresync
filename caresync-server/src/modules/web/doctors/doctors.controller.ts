import type { Response } from "express";
import { ObjectId } from "mongodb";
import type { AuthRequest } from "../../../middlewares/auth.js";
import type { DoctorQueryParams } from "./doctors.model.js";
import {
    createDoctorReview,
    getDoctorById,
    getDoctorReviews,
    getSavedDoctors,
    listDoctors,
    listPublicReviews,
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

export async function listPublicReviewsController(
    req: AuthRequest,
    res: Response
) {
    try {
        const limit = getQueryString(req.query.limit);
        const items = await listPublicReviews(limit);
        return res.status(200).json({
            success: true,
            data: items,
        });
    } catch (error) {
        console.error("listPublicReviewsController error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch patient reviews.",
        });
    }
}

export async function getDoctorReviewsController(
    req: AuthRequest,
    res: Response
) {
    try {
        const id = typeof req.params.id === "string" ? req.params.id : "";
        const result = await getDoctorReviews(id);
        if (!result.ok) {
            return res.status(result.status).json({
                success: false,
                message: result.message,
            });
        }

        return res.status(200).json({
            success: true,
            data: result.data,
        });
    } catch (error) {
        console.error("getDoctorReviewsController error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch doctor reviews.",
        });
    }
}

export async function createDoctorReviewController(
    req: AuthRequest,
    res: Response
) {
    try {
        const user = req.user;
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Please login as a Patient to submit a review.",
            });
        }

        const id = typeof req.params.id === "string" ? req.params.id : "";
        const body = (req.body ?? {}) as { rating?: unknown; comment?: unknown };
        const rating = Number(body.rating);
        const comment = typeof body.comment === "string" ? body.comment.trim() : "";

        if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
            return res.status(400).json({
                success: false,
                message: "Rating must be a number between 1 and 5.",
            });
        }

        if (comment.length < 3) {
            return res.status(400).json({
                success: false,
                message: "Please write at least 3 characters in your review.",
            });
        }

        if (comment.length > 1000) {
            return res.status(400).json({
                success: false,
                message: "Review must be 1000 characters or fewer.",
            });
        }

        const result = await createDoctorReview(
            id,
            { id: user.id, email: user.email },
            { rating: Math.round(rating), comment }
        );

        if (!result.ok) {
            return res.status(result.status).json({
                success: false,
                message: result.message,
            });
        }

        return res.status(result.status).json({
            success: true,
            message: result.message,
            data: result.data,
        });
    } catch (error) {
        console.error("createDoctorReviewController error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to submit review.",
        });
    }
}