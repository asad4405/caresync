import { ObjectId } from "mongodb";
import {
    getAppointmentsCollection,
    type AppointmentDoc,
    type AppointmentStatus,
} from "./appointments.model.js";

export async function getOperatorAppointments(
    doctorId: string,
    query: { status?: string; date?: string }
) {
    const col = getAppointmentsCollection();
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
    const col = getAppointmentsCollection();
    const _id = new ObjectId(id);
    const appt = await col.findOne({ _id, doctorId });
    if (!appt) return { notFound: true as const };

    if (appt.paymentStatus !== "Paid") {
        return { unpaid: true as const };
    }

    const updateFields: Partial<AppointmentDoc> = { updatedAt: new Date() };
    if (typeof patch.attended === "boolean") updateFields.attended = patch.attended;
    if (patch.status) updateFields.status = patch.status;
    if (typeof patch.prescription === "string") {
        updateFields.prescription = patch.prescription;
    }
    if (typeof patch.consultationNotes === "string") {
        updateFields.consultationNotes = patch.consultationNotes;
    }

    await col.updateOne({ _id, doctorId }, { $set: updateFields });
    return { data: { ...appt, ...updateFields } };
}
