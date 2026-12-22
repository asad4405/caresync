import { ObjectId } from "mongodb";
import {
    getSlotsCollection,
    getUsersCollection,
    type ConsultationSlotDoc,
    type SlotMode,
} from "./slots.model.js";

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
    const col = getSlotsCollection();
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
    const col = getSlotsCollection();
    const existing = await col
        .find({ doctorId: input.doctorId, date: input.date })
        .toArray();

    const overlap = existing.some((slot) =>
        hasTimeOverlap(input.startTime, input.endTime, slot.startTime, slot.endTime)
    );
    if (overlap) {
        return { conflict: true as const };
    }

    const doctor = ObjectId.isValid(input.doctorId)
        ? await getUsersCollection().findOne(
              { _id: new ObjectId(input.doctorId) },
              { projection: { name: 1, clinicName: 1, location: 1, city: 1 } }
          )
        : null;

    const resolvedDoctorName =
        (typeof doctor?.name === "string" && doctor.name.trim()) ||
        input.doctorName;
    const resolvedClinicName =
        input.clinicName?.trim() ||
        (typeof doctor?.clinicName === "string" && doctor.clinicName.trim()) ||
        "CareSync Partner Clinic";
    const resolvedLocation =
        (typeof doctor?.location === "string" && doctor.location.trim()) ||
        (typeof doctor?.city === "string" && doctor.city.trim()) ||
        undefined;

    const now = new Date();
    const doc: ConsultationSlotDoc = {
        doctorId: input.doctorId,
        doctorName: resolvedDoctorName,
        clinicName: resolvedClinicName,
        ...(resolvedLocation ? { location: resolvedLocation } : {}),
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
    const col = getSlotsCollection();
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

    if (
        siblings.some((s) =>
            hasTimeOverlap(nextStart, nextEnd, s.startTime, s.endTime)
        )
    ) {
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
    const col = getSlotsCollection();
    const _id = new ObjectId(slotId);
    const slot = await col.findOne({ _id, doctorId });

    if (!slot) return { notFound: true as const };
    if (slot.isBooked) return { booked: true as const };

    await col.deleteOne({ _id, doctorId });
    return { deleted: true as const };
}
