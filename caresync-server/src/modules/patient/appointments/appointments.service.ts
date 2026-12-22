import { ObjectId } from "mongodb";
import {
    getAppointmentsCollection,
    getReviewsCollection,
    getSlotsCollection,
    getUsersCollection,
    type CreateAppointmentInput,
    type PatientAppointmentDocument,
} from "./appointments.model.js";

export class BookingConflictError extends Error {
    statusCode = 409;
    constructor(message: string) {
        super(message);
        this.name = "BookingConflictError";
    }
}

export class BookingNotFoundError extends Error {
    statusCode = 404;
    constructor(message: string) {
        super(message);
        this.name = "BookingNotFoundError";
    }
}

export async function createAppointment(input: CreateAppointmentInput) {
    const appointments = getAppointmentsCollection();
    const slots = getSlotsCollection();
    const users = getUsersCollection();

    if (!ObjectId.isValid(input.slotId) || !ObjectId.isValid(input.doctorId)) {
        throw new Error("Invalid slot or doctor ID.");
    }

    const slotObjectId = new ObjectId(input.slotId);
    const doctorObjectId = new ObjectId(input.doctorId);

    const [doctor, patient] = await Promise.all([
        users.findOne(
            { _id: doctorObjectId, role: "Operator", status: "active" },
            { projection: { password: 0 } }
        ),
        ObjectId.isValid(input.patientId)
            ? users.findOne(
                  { _id: new ObjectId(input.patientId) },
                  { projection: { password: 0 } }
              )
            : Promise.resolve(null),
    ]);

    if (!doctor) {
        throw new BookingNotFoundError("Selected specialist was not found or is inactive.");
    }

    const slot = await slots.findOne({
        _id: slotObjectId,
        doctorId: input.doctorId,
    });

    if (!slot) {
        throw new BookingNotFoundError("Selected consultation slot was not found.");
    }

    if (slot.isBooked) {
        throw new BookingConflictError("Selected slot is no longer available.");
    }

    const date = slot.date;
    const startTime = slot.startTime;
    const endTime = slot.endTime;

    // Challenge 2: Verify no Confirmed appointment already exists for doctor + date + time slot
    const existingConfirmed = await appointments.findOne({
        doctorId: input.doctorId,
        date,
        startTime,
        endTime,
        status: "Confirmed",
    });

    if (existingConfirmed) {
        throw new BookingConflictError(
            "This time slot is already confirmed for another patient."
        );
    }

    const now = new Date();
    const claimedSlot = await slots.findOneAndUpdate(
        {
            _id: slotObjectId,
            doctorId: input.doctorId,
            isBooked: { $ne: true },
        },
        {
            $set: { isBooked: true, updatedAt: now },
        },
        { returnDocument: "after" }
    );

    if (!claimedSlot) {
        throw new BookingConflictError("Selected slot is no longer available.");
    }

    const resolvedFee = Number(claimedSlot.fee ?? input.consultationFee ?? 0);
    const resolvedMode = claimedSlot.mode ?? input.mode ?? "In-Person";
    const resolvedPatientName =
        (typeof patient?.name === "string" && patient.name.trim()) ||
        input.patientName?.trim() ||
        "Patient";
    const resolvedPatientEmail =
        (typeof patient?.email === "string" && patient.email.trim()) ||
        input.patientEmail?.trim() ||
        "";
    const resolvedContactPhone =
        input.contactPhone?.trim() ||
        (typeof patient?.phone === "string" && patient.phone.trim()) ||
        "";
    const resolvedDepartment =
        (typeof doctor.department === "string" && doctor.department.trim()) ||
        "General Medicine";
    const resolvedClinicName =
        (typeof claimedSlot.clinicName === "string" &&
            claimedSlot.clinicName.trim()) ||
        (typeof doctor.clinicName === "string" && doctor.clinicName.trim()) ||
        "CareSync Partner Clinic";
    const resolvedLocation =
        (typeof claimedSlot.location === "string" && claimedSlot.location.trim()) ||
        (typeof doctor.location === "string" && doctor.location.trim()) ||
        (typeof doctor.city === "string" && doctor.city.trim()) ||
        "Dhaka";
    const resolvedDoctorImage =
        typeof doctor.image === "string" && doctor.image.trim()
            ? doctor.image.trim()
            : undefined;
    const resolvedDoctorBmdcReg =
        typeof doctor.bmdcReg === "string" && doctor.bmdcReg.trim()
            ? doctor.bmdcReg.trim()
            : undefined;

    const doc: PatientAppointmentDocument = {
        patientId: input.patientId,
        patientName: resolvedPatientName,
        patientEmail: resolvedPatientEmail,
        contactPhone: resolvedContactPhone,
        doctorId: input.doctorId,
        doctorName:
            (typeof doctor.name === "string" && doctor.name.trim()) ||
            claimedSlot.doctorName ||
            "Specialist",
        doctorEmail:
            typeof doctor.email === "string" ? doctor.email.trim() : "",
        ...(resolvedDoctorImage ? { doctorImage: resolvedDoctorImage } : {}),
        doctorSpecialty:
            (typeof doctor.specialty === "string" && doctor.specialty.trim()) ||
            `Consultant ${resolvedDepartment}`,
        ...(resolvedDoctorBmdcReg
            ? { doctorBmdcReg: resolvedDoctorBmdcReg }
            : {}),
        department: resolvedDepartment,
        clinicName: resolvedClinicName,
        location: resolvedLocation,
        slotId: slotObjectId,
        date,
        startTime,
        endTime,
        timeRange: `${startTime} - ${endTime}`,
        fee: Number.isFinite(resolvedFee) && resolvedFee >= 0 ? resolvedFee : 0,
        consultationFee:
            Number.isFinite(resolvedFee) && resolvedFee >= 0 ? resolvedFee : 0,
        mode: resolvedMode,
        symptoms: input.symptoms?.trim() ?? "",
        medicalHistory: input.medicalHistory?.trim() ?? "",
        attended: false,
        status: "Pending",
        paymentStatus: "Unpaid",
        createdAt: now,
        updatedAt: now,
    };

    try {
        const insertResult = await appointments.insertOne(doc);

        await slots.updateOne(
            { _id: slotObjectId },
            { $set: { appointmentId: insertResult.insertedId.toString() } }
        );

        return {
            _id: insertResult.insertedId.toString(),
            ...doc,
        };
    } catch (error) {
        await slots.updateOne(
            { _id: slotObjectId },
            { $set: { isBooked: false, updatedAt: new Date() }, $unset: { appointmentId: "" } }
        );
        throw error;
    }
}

export async function listPatientAppointments(patientId: string) {
    const appointments = getAppointmentsCollection();
    return appointments
        .find({ patientId })
        .sort({ date: -1, startTime: -1, createdAt: -1 })
        .toArray();
}

export async function cancelPatientAppointment(appointmentId: string, patientId: string) {
    if (!ObjectId.isValid(appointmentId)) {
        return { ok: false, status: 400, message: "Invalid appointment ID." };
    }

    const appointments = getAppointmentsCollection();
    const slots = getSlotsCollection();

    const existing = await appointments.findOne({
        _id: new ObjectId(appointmentId),
        patientId,
    });

    if (!existing) {
        return { ok: false, status: 404, message: "Appointment not found." };
    }

    if (existing.status !== "Pending") {
        return {
            ok: false,
            status: 400,
            message: `Cannot cancel an appointment with status "${existing.status}".`,
        };
    }

    const now = new Date();
    await appointments.updateOne(
        { _id: new ObjectId(appointmentId), patientId },
        { $set: { status: "Cancelled", updatedAt: now } }
    );

    if (existing.slotId && ObjectId.isValid(existing.slotId)) {
        await slots.updateOne(
            { _id: new ObjectId(existing.slotId) },
            { $set: { isBooked: false, updatedAt: now }, $unset: { appointmentId: "" } }
        );
    }

    return { ok: true, status: 200, message: "Appointment cancelled." };
}

export async function reviewPatientAppointment(
    appointmentId: string,
    patientId: string,
    input: { rating: number; comment: string }
) {
    if (!ObjectId.isValid(appointmentId)) {
        return { ok: false as const, status: 400, message: "Invalid appointment ID." };
    }

    const appointments = getAppointmentsCollection();
    const existing = await appointments.findOne({
        _id: new ObjectId(appointmentId),
        patientId,
    });

    if (!existing) {
        return { ok: false as const, status: 404, message: "Appointment not found." };
    }

    if (existing.status !== "Completed") {
        return {
            ok: false as const,
            status: 400,
            message: "You can only review completed consultations.",
        };
    }

    const now = new Date();
    const cleanComment = input.comment.trim();

    await Promise.all([
        appointments.updateOne(
            { _id: existing._id, patientId },
            {
                $set: {
                    rating: input.rating,
                    reviewComment: cleanComment,
                    reviewedAt: now,
                    updatedAt: now,
                },
            }
        ),
        getReviewsCollection().updateOne(
            { appointmentId },
            {
                $set: {
                    appointmentId,
                    doctorId: existing.doctorId,
                    patientId,
                    patientName: existing.patientName || "Verified Patient",
                    rating: input.rating,
                    comment: cleanComment,
                    updatedAt: now,
                },
                $setOnInsert: {
                    createdAt: now,
                },
            },
            { upsert: true }
        ),
    ]);

    return {
        ok: true as const,
        status: 200,
        message: "Thank you for your review!",
        data: {
            appointmentId,
            rating: input.rating,
            reviewComment: cleanComment,
        },
    };
}