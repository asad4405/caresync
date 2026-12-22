import { ObjectId } from "mongodb";
import { getAppointmentsCollection, } from "./appointments.model.js";
export async function getOperatorAppointments(doctorId, query) {
    const col = getAppointmentsCollection();
    const filter = { doctorId };
    if (query.status)
        filter.status = query.status;
    if (query.date)
        filter.date = query.date;
    return col.find(filter).sort({ date: 1, createdAt: -1 }).toArray();
}
export async function updateOperatorAppointment(doctorId, id, patch) {
    const col = getAppointmentsCollection();
    const _id = new ObjectId(id);
    const appt = await col.findOne({ _id, doctorId });
    if (!appt)
        return { notFound: true };
    if (appt.paymentStatus !== "Paid") {
        return { unpaid: true };
    }
    const updateFields = { updatedAt: new Date() };
    if (typeof patch.attended === "boolean")
        updateFields.attended = patch.attended;
    if (patch.status)
        updateFields.status = patch.status;
    if (typeof patch.prescription === "string") {
        updateFields.prescription = patch.prescription;
    }
    if (typeof patch.consultationNotes === "string") {
        updateFields.consultationNotes = patch.consultationNotes;
    }
    await col.updateOne({ _id, doctorId }, { $set: updateFields });
    return { data: { ...appt, ...updateFields } };
}
