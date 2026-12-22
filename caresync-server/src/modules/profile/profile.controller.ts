import type { Response } from "express";
import type { AuthRequest } from "../../middlewares/auth.js";
import type { UpdateProfilePayload } from "./profile.model.js";
import { getUserProfile, updateUserProfile } from "./profile.service.js";

function isValidHttpUrl(value: string): boolean {
    if (!value) return true;
    try {
        const parsed = new URL(value);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
        return false;
    }
}

function parseStringArray(
    value: unknown
): { ok: true; items?: string[] } | { ok: false } {
    if (value === undefined) return { ok: true, items: undefined };
    if (!Array.isArray(value)) return { ok: false };
    if (!value.every((item) => typeof item === "string")) {
        return { ok: false };
    }
    return {
        ok: true,
        items: value.map((item) => item.trim()).filter(Boolean),
    };
}

export async function getMyProfileController(req: AuthRequest, res: Response) {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res
                .status(401)
                .json({ success: false, message: "Authentication required." });
        }

        const profile = await getUserProfile(userId);
        if (!profile) {
            return res
                .status(404)
                .json({ success: false, message: "User profile not found." });
        }

        return res.status(200).json({ success: true, data: profile });
    } catch (error) {
        console.error("getMyProfileController error:", error);
        return res
            .status(500)
            .json({ success: false, message: "Failed to load profile." });
    }
}

export async function updateMyProfileController(req: AuthRequest, res: Response) {
    try {
        const userId = req.user?.id;
        const role = req.user?.role;
        if (!userId || !role) {
            return res
                .status(401)
                .json({ success: false, message: "Authentication required." });
        }

        const body = (req.body ?? {}) as Record<string, unknown>;
        const payload: UpdateProfilePayload = {};

        if (body.name !== undefined) {
            if (typeof body.name !== "string" || body.name.trim().length < 2) {
                return res.status(400).json({
                    success: false,
                    message: "Name must be at least 2 characters.",
                });
            }
            payload.name = body.name;
        }

        if (body.image !== undefined) {
            if (typeof body.image !== "string" || !isValidHttpUrl(body.image.trim())) {
                return res.status(400).json({
                    success: false,
                    message: "Image must be a valid http(s) URL.",
                });
            }
            payload.image = body.image;
        }

        if (body.licenseDocumentUrl !== undefined) {
            if (
                typeof body.licenseDocumentUrl !== "string" ||
                !isValidHttpUrl(body.licenseDocumentUrl.trim())
            ) {
                return res.status(400).json({
                    success: false,
                    message: "licenseDocumentUrl must be a valid http(s) URL.",
                });
            }
            payload.licenseDocumentUrl = body.licenseDocumentUrl;
        }

        const stringFields = [
            "phone",
            "location",
            "bio",
            "bloodGroup",
            "gender",
            "dateOfBirth",
            "emergencyContact",
            "department",
            "specialty",
            "clinicName",
            "bmdcReg",
        ] as const;

        for (const field of stringFields) {
            const val = body[field];
            if (val !== undefined) {
                if (typeof val !== "string") {
                    return res.status(400).json({
                        success: false,
                        message: `${field} must be a string.`,
                    });
                }
                payload[field] = val;
            }
        }

        if (body.consultationFee !== undefined) {
            if (
                typeof body.consultationFee !== "number" ||
                !Number.isFinite(body.consultationFee) ||
                body.consultationFee < 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: "consultationFee must be a non-negative number.",
                });
            }
            payload.consultationFee = body.consultationFee;
        }

        if (body.experienceYears !== undefined) {
            if (
                typeof body.experienceYears !== "number" ||
                !Number.isFinite(body.experienceYears) ||
                body.experienceYears < 0 ||
                body.experienceYears > 80
            ) {
                return res.status(400).json({
                    success: false,
                    message: "experienceYears must be between 0 and 80.",
                });
            }
            payload.experienceYears = body.experienceYears;
        }

        const qualificationsRes = parseStringArray(body.qualifications);
        if (!qualificationsRes.ok) {
            return res.status(400).json({
                success: false,
                message: "qualifications must be an array of strings.",
            });
        }
        if (qualificationsRes.items !== undefined) {
            payload.qualifications = qualificationsRes.items;
        }

        const languagesRes = parseStringArray(body.languages);
        if (!languagesRes.ok) {
            return res.status(400).json({
                success: false,
                message: "languages must be an array of strings.",
            });
        }
        if (languagesRes.items !== undefined) {
            payload.languages = languagesRes.items;
        }

        const updated = await updateUserProfile(userId, role, payload);
        if (!updated) {
            return res
                .status(404)
                .json({ success: false, message: "User profile not found." });
        }

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully.",
            data: updated,
        });
    } catch (error) {
        console.error("updateMyProfileController error:", error);
        return res
            .status(500)
            .json({ success: false, message: "Failed to update profile." });
    }
}
