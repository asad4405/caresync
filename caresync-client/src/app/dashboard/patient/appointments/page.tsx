import { Suspense } from "react";
import Link from "next/link";
import { Building2, Calendar, Clock, MapPin, Stethoscope, Video } from "lucide-react";
import CancelAppointmentButton from "@/components/dashboard/patient/CancelAppointmentButton";
import PayNowButton from "@/components/dashboard/patient/PayNowButton";
import ReviewAppointmentButton from "@/components/dashboard/patient/ReviewAppointmentButton";
import {
    getMyAppointmentsAction,
    type PatientAppointmentStatus,
} from "@/lib/actions/patient/patient.actions";

interface PatientAppointmentsPageProps {
    searchParams: Promise<{ booked?: string }>;
}

const STATUS_BADGE: Record<PatientAppointmentStatus, string> = {
    Pending:
        "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
    Confirmed:
        "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300",
    "In-Progress":
        "bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300",
    Completed:
        "bg-teal-100 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300",
    Cancelled:
        "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300",
};

async function PatientAppointmentsContent({
    searchParams,
}: PatientAppointmentsPageProps) {
    const { booked } = await searchParams;
    const { success, message, data: appointments } = await getMyAppointmentsAction();

    return (
        <>
            {booked && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
                    Consultation slot booked successfully! Complete payment or track status below.
                </div>
            )}

            {!success && message && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
                    {message}
                </div>
            )}

            {appointments.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-neutral-300 p-10 text-center dark:border-neutral-700">
                    <p className="text-sm text-neutral-500 dark:text-neutral-400">
                        You do not have any appointments yet.
                    </p>
                    <Link
                        href="/doctors"
                        className="mt-3 inline-block text-xs font-medium text-teal-600 hover:underline dark:text-teal-400"
                    >
                        Find a specialist →
                    </Link>
                </div>
            ) : (
                <div className="space-y-4">
                    {appointments.map((appt) => {
                        const fee = Number(appt.fee ?? appt.consultationFee ?? 0);
                        const timeLabel =
                            appt.timeRange ||
                            (appt.startTime && appt.endTime
                                ? `${appt.startTime} - ${appt.endTime}`
                                : "");

                        return (
                            <article
                                key={appt._id}
                                className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900"
                            >
                                <div className="flex flex-wrap items-start justify-between gap-4">
                                    <div className="space-y-1.5">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h2 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
                                                {appt.doctorName || "Specialist"}
                                            </h2>
                                            <span
                                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${STATUS_BADGE[appt.status]}`}
                                            >
                                                {appt.status}
                                            </span>
                                            <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-[11px] font-medium text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
                                                {appt.paymentStatus}
                                            </span>
                                        </div>

                                        <p className="inline-flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
                                            <Stethoscope className="h-3.5 w-3.5 text-teal-600" />
                                            {appt.doctorSpecialty || appt.department || "Consultation"}
                                        </p>

                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-neutral-600 dark:text-neutral-300">
                                            <span className="inline-flex items-center gap-1">
                                                <Calendar className="h-3.5 w-3.5 text-teal-600" />
                                                {appt.date}
                                            </span>
                                            {timeLabel && (
                                                <span className="inline-flex items-center gap-1">
                                                    <Clock className="h-3.5 w-3.5 text-neutral-400" />
                                                    {timeLabel}
                                                </span>
                                            )}
                                            {appt.mode && (
                                                <span className="inline-flex items-center gap-1">
                                                    <Video className="h-3.5 w-3.5 text-neutral-400" />
                                                    {appt.mode}
                                                </span>
                                            )}
                                            {appt.clinicName && (
                                                <span className="inline-flex items-center gap-1">
                                                    <Building2 className="h-3.5 w-3.5 text-neutral-400" />
                                                    {appt.clinicName}
                                                </span>
                                            )}
                                            {appt.location && (
                                                <span className="inline-flex items-center gap-1">
                                                    <MapPin className="h-3.5 w-3.5 text-neutral-400" />
                                                    {appt.location}
                                                </span>
                                            )}
                                        </div>

                                        {appt.symptoms && (
                                            <p className="pt-1 text-xs text-neutral-500 dark:text-neutral-400">
                                                <span className="font-medium text-neutral-700 dark:text-neutral-300">
                                                    Symptoms:
                                                </span>{" "}
                                                {appt.symptoms}
                                            </p>
                                        )}

                                        {appt.prescription && (
                                            <div className="mt-2 rounded-xl border border-teal-200 bg-teal-50/50 p-3 text-xs dark:border-teal-900 dark:bg-teal-950/30">
                                                <p className="font-semibold text-teal-800 dark:text-teal-300">
                                                    Digital Prescription
                                                </p>
                                                <p className="mt-1 whitespace-pre-wrap text-neutral-700 dark:text-neutral-300">
                                                    {appt.prescription}
                                                </p>
                                                {appt.consultationNotes && (
                                                    <p className="mt-1.5 text-neutral-600 dark:text-neutral-400">
                                                        Notes: {appt.consultationNotes}
                                                    </p>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex flex-col items-end gap-2">
                                        <p className="text-base font-bold text-teal-700 dark:text-teal-400">
                                            ৳{fee.toLocaleString()}
                                        </p>
                                        <div className="flex flex-wrap justify-end gap-2">
                                            {appt.status === "Pending" &&
                                                appt.paymentStatus === "Unpaid" &&
                                                fee > 0 && (
                                                    <PayNowButton
                                                        appointmentId={appt._id}
                                                        amount={fee}
                                                    />
                                                )}
                                            {appt.status === "Pending" && (
                                                <CancelAppointmentButton
                                                    appointmentId={appt._id}
                                                />
                                            )}
                                            {appt.status === "Completed" && (
                                                <ReviewAppointmentButton
                                                    appointmentId={appt._id}
                                                    doctorName={
                                                        appt.doctorName || "Specialist"
                                                    }
                                                    initialRating={appt.rating}
                                                    initialComment={
                                                        appt.reviewComment
                                                    }
                                                />
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </>
    );
}

export default function PatientAppointmentsPage({
    searchParams,
}: PatientAppointmentsPageProps) {
    return (
        <div className="space-y-6 p-2 md:p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
                        My Appointments
                    </h1>
                    <p className="text-sm text-neutral-500 dark:text-neutral-400">
                        Track upcoming consultations, status updates, and digital prescriptions.
                    </p>
                </div>
                <Link
                    href="/doctors"
                    className="rounded-xl bg-teal-600 px-4 py-2 text-xs font-medium text-white hover:bg-teal-700"
                >
                    Book New Consultation
                </Link>
            </div>

            <Suspense
                fallback={
                    <div className="h-64 animate-pulse rounded-2xl border border-border bg-card" />
                }
            >
                <PatientAppointmentsContent searchParams={searchParams} />
            </Suspense>
        </div>
    );
}
