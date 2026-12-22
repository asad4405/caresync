import { ObjectId } from "mongodb";
import {
    getAppointmentsCollection,
    getSlotsCollection,
    type AppointmentDoc,
    type AppointmentStatus,
    type ConsultationSlotDoc,
    type SlotMode,
} from "./operator.model.js";

function toMinutes(hhmm: string): number {
    const [h, m] = hhmm.split(":").map(Number);
    return h * 60 + m;
}

export function isValidTimeRange(startTime: string, endTime: string): boolean {
    const re = /^([01]\d|2[0-3]):([0-5]\d)$/;
    if (!re.test(startTime) || !re.test(endTime)) return false;
    return toMinutes(endTime) > toMinutes(startTime);
}

function hasTimeOverlap(
    startA: string,
    endA: string,
    startB: string,
    endB: string
): boolean {
    return toMinutes(startA) < toMinutes(endB) && toMinutes(endA) > toMinutes(startB);
}

export async function getOperatorSlots(doctorId: string) {
    const col = await getSlotsCollection();
    return col.find({ doctorId }).sort({ date: 1, startTime: 1 }).toArray();
}

export async function createOperatorSlot(input: {
    doctorId: string;
    doctorName: string;
    clinicName?: string;
    date: string;
    startTime: string;
    endTime: string;
    fee: number;
    mode: SlotMode;
}) {
    const col = await getSlotsCollection();
    const existing = await col.find({ doctorId: input.doctorId, date: input.date }).toArray();

    const overlap = existing.some((slot) =>
        hasTimeOverlap(input.startTime, input.endTime, slot.startTime, slot.endTime)
    );
    if (overlap) {
        return { conflict: true as const };
    }

    const now = new Date();
    const doc: ConsultationSlotDoc = {
        doctorId: input.doctorId,
        doctorName: input.doctorName,
        clinicName: input.clinicName?.trim() || "CareSync Partner Clinic",
        date: input.date,
        startTime: input.startTime,
        endTime: input.endTime,
        fee: input.fee,
        mode: input.mode,
        isBooked: false,
        createdAt: now,
        updatedAt: now,
    };

    const result = await col.insertOne(doc);
    return { conflict: false as const, data: { _id: result.insertedId, ...doc } };
}

export async function updateOperatorSlot(
    doctorId: string,
    slotId: string,
    patch: Partial<{
        date: string;
        startTime: string;
        endTime: string;
        fee: number;
        mode: SlotMode;
        clinicName: string;
    }>
) {
    const col = await getSlotsCollection();
    const _id = new ObjectId(slotId);
    const slot = await col.findOne({ _id, doctorId });
    if (!slot) return { notFound: true as const };

    const nextDate = patch.date ?? slot.date;
    const nextStart = patch.startTime ?? slot.startTime;
    const nextEnd = patch.endTime ?? slot.endTime;

    if (!isValidTimeRange(nextStart, nextEnd)) {
        return { invalidTime: true as const };
    }

    const siblings = await col
        .find({ doctorId, date: nextDate, _id: { $ne: _id } })
        .toArray();

    if (siblings.some((s) => hasTimeOverlap(nextStart, nextEnd, s.startTime, s.endTime))) {
        return { conflict: true as const };
    }

    const updatedFields = {
        date: nextDate,
        startTime: nextStart,
        endTime: nextEnd,
        fee: typeof patch.fee === "number" ? patch.fee : slot.fee,
        mode: patch.mode ?? slot.mode,
        clinicName:
            typeof patch.clinicName === "string"
                ? patch.clinicName.trim() || slot.clinicName
                : slot.clinicName,
        updatedAt: new Date(),
    };

    await col.updateOne({ _id, doctorId }, { $set: updatedFields });
    return { data: { ...slot, ...updatedFields } };
}

export async function deleteOperatorSlot(doctorId: string, slotId: string) {
    const col = await getSlotsCollection();
    const _id = new ObjectId(slotId);
    const slot = await col.findOne({ _id, doctorId });

    if (!slot) return { notFound: true as const };
    if (slot.isBooked) return { booked: true as const };

    await col.deleteOne({ _id, doctorId });
    return { deleted: true as const };
}

export async function getOperatorAppointments(
    doctorId: string,
    query: { status?: string; date?: string }
) {
    const col = await getAppointmentsCollection();
    const filter: Record<string, string> = { doctorId };
    if (query.status) filter.status = query.status;
    if (query.date) filter.date = query.date;

    return col.find(filter).sort({ date: 1, createdAt: -1 }).toArray();
}

export async function updateOperatorAppointment(
    doctorId: string,
    id: string,
    patch: Partial<{
        attended: boolean;
        status: AppointmentStatus;
        prescription: string;
        consultationNotes: string;
    }>
) {
    const col = await getAppointmentsCollection();
    const _id = new ObjectId(id);
    const appt = await col.findOne({ _id, doctorId });
    if (!appt) return { notFound: true as const };

    const updateFields: Partial<AppointmentDoc> = { updatedAt: new Date() };
    if (typeof patch.attended === "boolean") updateFields.attended = patch.attended;
    if (patch.status) updateFields.status = patch.status;
    if (typeof patch.prescription === "string") updateFields.prescription = patch.prescription;
    if (typeof patch.consultationNotes === "string") {
        updateFields.consultationNotes = patch.consultationNotes;
    }

    await col.updateOne({ _id, doctorId }, { $set: updateFields });
    return { data: { ...appt, ...updateFields } };
}

export async function getOperatorAnalyticsData(doctorId: string) {
    const col = await getAppointmentsCollection();

    const [summary] = await col
        .aggregate([
            { $match: { doctorId, status: { $ne: "Cancelled" } } },
            {
                $group: {
                    _id: "$doctorId",
                    totalAppointments: { $sum: 1 },
                    completedAppointments: {
                        $sum: { $cond: [{ $eq: ["$status", "Completed"] }, 1, 0] },
                    },
                    totalRevenue: {
                        $sum: { $cond: [{ $eq: ["$paymentStatus", "Paid"] }, "$fee", 0] },
                    },
                    avgRating: { $avg: "$rating" },
                },
            },
            {
                $project: {
                    _id: 0,
                    doctorId: "$_id",
                    totalAppointments: 1,
                    completedAppointments: 1,
                    totalRevenue: 1,
                    averageRating: { $round: [{ $ifNull: ["$avgRating", 0] }, 1] },
                },
            },
        ])
        .toArray();

    const monthlyVolume = await col
        .aggregate([
            {
                $match: {
                    doctorId,
                    status: { $ne: "Cancelled" },
                    date: { $type: "string" },
                },
            },
            {
                $group: {
                    _id: { $substrCP: ["$date", 0, 7] },
                    appointments: { $sum: 1 },
                    revenue: {
                        $sum: { $cond: [{ $eq: ["$paymentStatus", "Paid"] }, "$fee", 0] },
                    },
                },
            },
            { $sort: { _id: 1 } },
            {
                $project: {
                    _id: 0,
                    month: "$_id",
                    appointments: 1,
                    revenue: 1,
                },
            },
        ])
        .toArray();

    return {
        summary: summary ?? {
            doctorId,
            totalAppointments: 0,
            completedAppointments: 0,
            totalRevenue: 0,
            averageRating: 0,
        },
        monthlyVolume,
    };
}