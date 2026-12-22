import { ObjectId } from "mongodb";
import * as usersService from "./users.service.js";
const VALID_ROLES = ["Admin", "Operator", "Patient"];
function isUserRole(value) {
    return typeof value === "string" && VALID_ROLES.some((role) => role === value);
}
export async function changeUserRole(req, res) {
    try {
        const id = typeof req.params.id === "string" ? req.params.id : "";
        if (!ObjectId.isValid(id)) {
            return res
                .status(400)
                .json({ success: false, message: "Invalid user ID." });
        }
        const body = req.body;
        const role = body?.role;
        if (!isUserRole(role)) {
            return res.status(400).json({
                success: false,
                message: `Role must be one of: ${VALID_ROLES.join(", ")}.`,
            });
        }
        const updated = await usersService.updateUserRole(id, role);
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
    }
    catch (error) {
        console.error("Failed to update user role.", error);
        return res.status(500).json({
            success: false,
            message: "Failed to update user role.",
        });
    }
}
