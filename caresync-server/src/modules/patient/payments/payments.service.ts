import { ObjectId } from "mongodb";
import Stripe from "stripe";
import {
    getAppointmentsCollection,
    getSlotsCollection,
    getTransactionsCollection,
} from "./payments.model.js";

let cachedStripe: Stripe | undefined;
let cachedStripeKey: string | undefined;

function getStripeClient(): Stripe {
    const key = process.env.STRIPE_SECRET_KEY?.trim();
    if (!key) {
        throw new Error("STRIPE_SECRET_KEY is not configured.");
    }

    if (!cachedStripe || cachedStripeKey !== key) {
        cachedStripe = new Stripe(key);
        cachedStripeKey = key;
    }

    return cachedStripe;
}

function resolveClientUrl(originHeader?: string): string {
    const raw =
        process.env.CLIENT_URL ||
        process.env.BETTER_AUTH_URL ||
        originHeader ||
        "http://localhost:3000";
    return raw.replace(/\/+$/, "");
}

export async function createStripeCheckoutSession(input: {
    patientId: string;
    appointmentId: string;
    originHeader?: string;
}) {
    if (!ObjectId.isValid(input.appointmentId)) {
        return { ok: false as const, status: 400, message: "Invalid appointment ID." };
    }

    const appointments = getAppointmentsCollection();
    const appointment = await appointments.findOne({
        _id: new ObjectId(input.appointmentId),
        patientId: input.patientId,
    });

    if (!appointment) {
        return { ok: false as const, status: 404, message: "Appointment not found." };
    }

    if (appointment.status === "Cancelled") {
        return {
            ok: false as const,
            status: 400,
            message: "Cannot pay for a cancelled appointment.",
        };
    }

    if (appointment.paymentStatus === "Paid") {
        return {
            ok: false as const,
            status: 409,
            message: "This appointment has already been paid.",
        };
    }

    const conflictingConfirmed = await appointments.findOne({
        _id: { $ne: appointment._id },
        doctorId: appointment.doctorId,
        date: appointment.date,
        startTime: appointment.startTime,
        endTime: appointment.endTime,
        status: "Confirmed",
    });

    if (conflictingConfirmed) {
        return {
            ok: false as const,
            status: 409,
            message: "This time slot is already confirmed for another patient.",
        };
    }

    const amount = Number(appointment.fee ?? appointment.consultationFee ?? 0);
    if (!Number.isFinite(amount) || amount <= 0) {
        return {
            ok: false as const,
            status: 400,
            message: "Consultation fee must be greater than zero for Stripe checkout.",
        };
    }

    const stripe = getStripeClient();
    const clientUrl = resolveClientUrl(input.originHeader);
    const doctorName =
        typeof appointment.doctorName === "string" && appointment.doctorName.trim()
            ? appointment.doctorName.trim()
            : "Specialist";
    const department =
        typeof appointment.department === "string" && appointment.department.trim()
            ? appointment.department.trim()
            : "Consultation";
    const timeRange =
        typeof appointment.timeRange === "string" && appointment.timeRange.trim()
            ? appointment.timeRange.trim()
            : `${appointment.startTime ?? ""} - ${appointment.endTime ?? ""}`;

    const session = await stripe.checkout.sessions.create({
        mode: "payment",
        ...(typeof appointment.patientEmail === "string" && appointment.patientEmail.trim()
            ? { customer_email: appointment.patientEmail.trim() }
            : {}),
        line_items: [
            {
                price_data: {
                    currency: "bdt",
                    unit_amount: Math.round(amount * 100),
                    product_data: {
                        name: `CareSync Consultation — ${doctorName}`,
                        description: `${department} · ${appointment.date} (${timeRange})`,
                    },
                },
                quantity: 1,
            },
        ],
        metadata: {
            appointmentId: input.appointmentId,
            patientId: input.patientId,
            doctorId: String(appointment.doctorId ?? ""),
        },
        success_url: `${clientUrl}/payment/success?session_id={CHECKOUT_SESSION_ID}&appointmentId=${encodeURIComponent(
            input.appointmentId
        )}`,
        cancel_url: `${clientUrl}/payment/cancel?appointmentId=${encodeURIComponent(
            input.appointmentId
        )}`,
    });

    if (!session.url) {
        return {
            ok: false as const,
            status: 500,
            message: "Stripe did not return a checkout URL.",
        };
    }

    const now = new Date();
    const transactions = getTransactionsCollection();

    await Promise.all([
        appointments.updateOne(
            { _id: appointment._id },
            { $set: { stripeSessionId: session.id, updatedAt: now } }
        ),
        transactions.updateOne(
            {
                appointmentId: input.appointmentId,
                patientId: input.patientId,
                status: "Pending",
            },
            {
                $set: {
                    operatorId: String(appointment.doctorId ?? ""),
                    doctorName,
                    doctorBmdcReg:
                        typeof appointment.doctorBmdcReg === "string"
                            ? appointment.doctorBmdcReg
                            : undefined,
                    clinicName:
                        typeof appointment.clinicName === "string"
                            ? appointment.clinicName
                            : undefined,
                    patientName:
                        typeof appointment.patientName === "string"
                            ? appointment.patientName
                            : undefined,
                    department,
                    mode:
                        typeof appointment.mode === "string"
                            ? appointment.mode
                            : undefined,
                    date: String(appointment.date ?? ""),
                    timeRange,
                    amount,
                    currency: "BDT",
                    provider: "Stripe",
                    stripeSessionId: session.id,
                    updatedAt: now,
                },
                $setOnInsert: {
                    appointmentId: input.appointmentId,
                    patientId: input.patientId,
                    status: "Pending",
                    createdAt: now,
                },
            },
            { upsert: true }
        ),
    ]);

    return {
        ok: true as const,
        status: 200,
        data: {
            sessionId: session.id,
            url: session.url,
        },
    };
}

export async function verifyStripeCheckoutSession(input: {
    patientId: string;
    sessionId: string;
}) {
    if (!input.sessionId.trim()) {
        return { ok: false as const, status: 400, message: "sessionId is required." };
    }

    const stripe = getStripeClient();
    const session = await stripe.checkout.sessions.retrieve(input.sessionId.trim());

    const metadataPatientId = session.metadata?.patientId;
    const appointmentId = session.metadata?.appointmentId;

    if (!appointmentId || !ObjectId.isValid(appointmentId)) {
        return {
            ok: false as const,
            status: 400,
            message: "Invalid appointment reference on Stripe session.",
        };
    }

    if (metadataPatientId && metadataPatientId !== input.patientId) {
        return {
            ok: false as const,
            status: 403,
            message: "Forbidden: session does not belong to this user.",
        };
    }

    if (session.payment_status !== "paid") {
        return {
            ok: false as const,
            status: 402,
            message: "Payment has not been completed yet.",
        };
    }

    const appointments = getAppointmentsCollection();
    const transactions = getTransactionsCollection();
    const slots = getSlotsCollection();

    const appointment = await appointments.findOne({
        _id: new ObjectId(appointmentId),
        patientId: input.patientId,
    });

    if (!appointment) {
        return { ok: false as const, status: 404, message: "Appointment not found." };
    }

    const paymentIntentId =
        typeof session.payment_intent === "string"
            ? session.payment_intent
            : session.payment_intent?.id ?? session.id;

    const amount =
        typeof session.amount_total === "number" && session.amount_total > 0
            ? session.amount_total / 100
            : Number(appointment.fee ?? appointment.consultationFee ?? 0);

    const now = new Date();
    const nextStatus =
        appointment.status === "Pending" ? "Confirmed" : appointment.status;

    await appointments.updateOne(
        { _id: appointment._id },
        {
            $set: {
                paymentStatus: "Paid",
                status: nextStatus,
                stripeSessionId: session.id,
                transactionId: paymentIntentId,
                paidAt: appointment.paidAt ?? now,
                updatedAt: now,
            },
        }
    );

    if (appointment.slotId && ObjectId.isValid(String(appointment.slotId))) {
        await slots.updateOne(
            { _id: new ObjectId(String(appointment.slotId)) },
            {
                $set: {
                    isBooked: true,
                    appointmentId,
                    updatedAt: now,
                },
            }
        );
    }

    const existingPaidTx = await transactions.findOne({
        appointmentId,
        status: "Paid",
    });

    if (!existingPaidTx) {
        const pendingOrMatch = await transactions.findOne({
            appointmentId,
            patientId: input.patientId,
            stripeSessionId: session.id,
        });

        if (pendingOrMatch) {
            await transactions.updateOne(
                { _id: pendingOrMatch._id },
                {
                    $set: {
                        status: "Paid",
                        amount,
                        currency: (session.currency ?? "bdt").toUpperCase(),
                        paymentIntentId,
                        updatedAt: now,
                    },
                }
            );
        } else {
            await transactions.insertOne({
                appointmentId,
                patientId: input.patientId,
                operatorId: String(appointment.doctorId ?? ""),
                doctorName:
                    typeof appointment.doctorName === "string"
                        ? appointment.doctorName
                        : undefined,
                doctorBmdcReg:
                    typeof appointment.doctorBmdcReg === "string"
                        ? appointment.doctorBmdcReg
                        : undefined,
                clinicName:
                    typeof appointment.clinicName === "string"
                        ? appointment.clinicName
                        : undefined,
                patientName:
                    typeof appointment.patientName === "string"
                        ? appointment.patientName
                        : undefined,
                department:
                    typeof appointment.department === "string"
                        ? appointment.department
                        : undefined,
                mode:
                    typeof appointment.mode === "string"
                        ? appointment.mode
                        : undefined,
                date: String(appointment.date ?? ""),
                timeRange:
                    typeof appointment.timeRange === "string"
                        ? appointment.timeRange
                        : undefined,
                amount,
                currency: (session.currency ?? "bdt").toUpperCase(),
                status: "Paid",
                provider: "Stripe",
                stripeSessionId: session.id,
                paymentIntentId,
                createdAt: now,
                updatedAt: now,
            });
        }
    }

    return {
        ok: true as const,
        status: 200,
        message: "Payment verified and appointment confirmed.",
        data: {
            appointmentId,
            transactionId: paymentIntentId,
            amount,
            currency: (session.currency ?? "bdt").toUpperCase(),
            doctorName: appointment.doctorName,
            department: appointment.department,
            date: appointment.date,
            timeRange: appointment.timeRange,
            status: nextStatus,
            paymentStatus: "Paid",
        },
    };
}

export async function markStripePaymentFailed(input: {
    patientId: string;
    appointmentId: string;
}) {
    if (!ObjectId.isValid(input.appointmentId)) {
        return { ok: false as const, status: 400, message: "Invalid appointment ID." };
    }

    const transactions = getTransactionsCollection();
    const now = new Date();

    await transactions.updateMany(
        {
            appointmentId: input.appointmentId,
            patientId: input.patientId,
            status: "Pending",
        },
        {
            $set: {
                status: "Failed",
                updatedAt: now,
            },
        }
    );

    return {
        ok: true as const,
        status: 200,
        message: "Payment failure recorded.",
    };
}

export async function listPatientPayments(patientId: string) {
    const txs = await getTransactionsCollection()
        .find({ patientId })
        .sort({ createdAt: -1 })
        .toArray();

    const appointmentIds = txs
        .map((tx) => tx.appointmentId)
        .filter((id): id is string => typeof id === "string" && ObjectId.isValid(id))
        .map((id) => new ObjectId(id));

    if (appointmentIds.length === 0) return txs;

    const appts = await getAppointmentsCollection()
        .find(
            { _id: { $in: appointmentIds } },
            {
                projection: {
                    doctorBmdcReg: 1,
                    clinicName: 1,
                    mode: 1,
                    patientName: 1,
                },
            }
        )
        .toArray();

    const apptMap = new Map(appts.map((a) => [a._id.toString(), a]));

    return txs.map((tx) => {
        const appt = apptMap.get(tx.appointmentId);
        return {
            ...tx,
            doctorBmdcReg:
                tx.doctorBmdcReg ||
                (typeof appt?.doctorBmdcReg === "string"
                    ? appt.doctorBmdcReg
                    : undefined),
            clinicName:
                tx.clinicName ||
                (typeof appt?.clinicName === "string" ? appt.clinicName : undefined),
            mode:
                tx.mode ||
                (typeof appt?.mode === "string" ? appt.mode : undefined),
            patientName:
                tx.patientName ||
                (typeof appt?.patientName === "string"
                    ? appt.patientName
                    : undefined),
        };
    });
}
