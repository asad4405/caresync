import { ObjectId } from "mongodb";
import { createOperatorSlot, deleteOperatorSlot, getOperatorSlots, isValidTimeRange, updateOperatorSlot, } from "./slots.service.js";
function getRouteParam(param) {
    return typeof param === "string" ? param : "";
}
function getOperatorId(req, res) {
    if (!req.user?.id) {
        res.status(401).json({ success: false, message: "Authentication required." });
        return null;
    }
    return req.user.id;
}
function isValidDateString(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }
    const parsed = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value);
}
function isValidMode(value) {
    return value === "In-Person" || value === "Online";
}
function isValidFee(value) {
    return typeof value === "number" && Number.isFinite(value) && value >= 0;
}
export async function listSlotsController(req, res) {
    try {
        const doctorId = getOperatorId(req, res);
        if (!doctorId)
            return;
        const data = await getOperatorSlots(doctorId);
        return res.json({ success: true, data });
    }
    catch (error) {
        console.error("Failed to load slots.", error);
        return res.status(500).json({ success: false, message: "Failed to load slots." });
    }
}
export async function createSlotController(req, res) {
    try {
        const doctorId = getOperatorId(req, res);
        if (!doctorId)
            return;
        const body = (req.body ?? {});
        const { date, startTime, endTime, fee, mode, clinicName } = body;
        if (!date || !startTime || !endTime || typeof fee !== "number" || !mode) {
            return res.status(400).json({
                success: false,
                message: "date, startTime, endTime, fee, and mode are required.",
            });
        }
        if (!isValidDateString(date)) {
            return res.status(400).json({
                success: false,
                message: "Invalid date (expected YYYY-MM-DD).",
            });
        }
        if (typeof startTime !== "string" ||
            typeof endTime !== "string" ||
            !isValidTimeRange(startTime, endTime)) {
            return res.status(400).json({
                success: false,
                message: "Invalid time range (use HH:mm and endTime > startTime).",
            });
        }
        if (!isValidFee(fee) || !isValidMode(mode)) {
            return res.status(400).json({ success: false, message: "Invalid fee or mode." });
        }
        if (clinicName !== undefined && typeof clinicName !== "string") {
            return res.status(400).json({ success: false, message: "Invalid clinicName." });
        }
        const doctorName = req.user?.name ??
            req.user?.email ??
            doctorId;
        const result = await createOperatorSlot({
            doctorId,
            doctorName,
            clinicName,
            date,
            startTime,
            endTime,
            fee,
            mode,
        });
        if (result.conflict) {
            return res.status(409).json({
                success: false,
                code: "SLOT_OVERLAP",
                message: "Another slot already exists in this time range.",
            });
        }
        return res.status(201).json({ success: true, data: result.data });
    }
    catch (error) {
        console.error("Failed to create slot.", error);
        return res.status(500).json({ success: false, message: "Failed to create slot." });
    }
}
export async function updateSlotController(req, res) {
    try {
        const doctorId = getOperatorId(req, res);
        if (!doctorId)
            return;
        const slotId = getRouteParam(req.params.slotId);
        if (!ObjectId.isValid(slotId)) {
            return res.status(400).json({ success: false, message: "Invalid slot ID." });
        }
        const body = (req.body ?? {});
        if (body.date !== undefined && !isValidDateString(body.date)) {
            return res.status(400).json({
                success: false,
                message: "Invalid date (expected YYYY-MM-DD).",
            });
        }
        if (body.startTime !== undefined && typeof body.startTime !== "string") {
            return res.status(400).json({ success: false, message: "Invalid startTime." });
        }
        if (body.endTime !== undefined && typeof body.endTime !== "string") {
            return res.status(400).json({ success: false, message: "Invalid endTime." });
        }
        if (body.fee !== undefined && !isValidFee(body.fee)) {
            return res.status(400).json({ success: false, message: "Invalid fee." });
        }
        if (body.mode !== undefined && !isValidMode(body.mode)) {
            return res.status(400).json({ success: false, message: "Invalid mode." });
        }
        if (body.clinicName !== undefined && typeof body.clinicName !== "string") {
            return res.status(400).json({ success: false, message: "Invalid clinicName." });
        }
        const result = await updateOperatorSlot(doctorId, slotId, {
            date: body.date,
            startTime: body.startTime,
            endTime: body.endTime,
            fee: body.fee,
            mode: body.mode,
            clinicName: body.clinicName,
        });
        if ("notFound" in result) {
            return res.status(404).json({ success: false, message: "Slot not found." });
        }
        if ("invalidTime" in result) {
            return res.status(400).json({ success: false, message: "Invalid time range." });
        }
        if ("conflict" in result) {
            return res.status(409).json({
                success: false,
                code: "SLOT_OVERLAP",
                message: "Updated slot overlaps with an existing slot.",
            });
        }
        return res.json({ success: true, data: result.data });
    }
    catch (error) {
        console.error("Failed to update slot.", error);
        return res.status(500).json({ success: false, message: "Failed to update slot." });
    }
}
export async function deleteSlotController(req, res) {
    try {
        const doctorId = getOperatorId(req, res);
        if (!doctorId)
            return;
        const slotId = getRouteParam(req.params.slotId);
        if (!ObjectId.isValid(slotId)) {
            return res.status(400).json({ success: false, message: "Invalid slot ID." });
        }
        const result = await deleteOperatorSlot(doctorId, slotId);
        if ("notFound" in result) {
            return res.status(404).json({ success: false, message: "Slot not found." });
        }
        if ("booked" in result) {
            return res.status(409).json({ success: false, message: "Cannot delete booked slot." });
        }
        return res.json({ success: true, message: "Slot deleted." });
    }
    catch (error) {
        console.error("Failed to delete slot.", error);
        return res.status(500).json({ success: false, message: "Failed to delete slot." });
    }
}
