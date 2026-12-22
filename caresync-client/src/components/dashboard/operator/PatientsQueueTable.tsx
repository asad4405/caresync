"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
    Building2,
    Calendar,
    CheckCircle2,
    Clock,
    Download,
    Eye,
    FileText,
    Lock,
    Mail,
    MapPin,
    Phone,
    ShieldCheck,
    Stethoscope,
    User,
    Video,
    X,
} from "lucide-react";
import { toast } from "sonner";
import { updateOperatorAppointmentAction } from "@/lib/actions/operator/operator.actions";
import type {
    AppointmentStatus,
    OperatorAppointment,
} from "@/types/operator.types";

interface PatientsQueueTableProps {
    appointments: OperatorAppointment[];
}

const STATUS_OPTIONS: AppointmentStatus[] = [
    "Pending",
    "Confirmed",
    "In-Progress",
    "Completed",
    "Cancelled",
];

type QueueFilter = "all" | "paid" | "unpaid" | "Completed";

const STATUS_BADGE: Record<AppointmentStatus, string> = {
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

export default function PatientsQueueTable({
    appointments,
}: PatientsQueueTableProps) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [filter, setFilter] = useState<QueueFilter>("all");
    const [viewedAppt, setViewedAppt] = useState<OperatorAppointment | null>(
        null
    );
    const [activeRxAppt, setActiveRxAppt] =
        useState<OperatorAppointment | null>(null);
    const [prescription, setPrescription] = useState("");
    const [notes, setNotes] = useState("");

    const paidCount = appointments.filter(
        (a) => a.paymentStatus === "Paid"
    ).length;
    const unpaidCount = appointments.length - paidCount;

    const filteredAppointments = appointments.filter((appt) => {
        if (filter === "paid") return appt.paymentStatus === "Paid";
        if (filter === "unpaid") return appt.paymentStatus !== "Paid";
        if (filter === "Completed") return appt.status === "Completed";
        return true;
    });

    const openEditor = (appt: OperatorAppointment) => {
        if (appt.paymentStatus !== "Paid") {
            toast.error(
                "Payment must be Paid before writing prescriptions or notes."
            );
            return;
        }
        setActiveRxAppt(appt);
        setPrescription(appt.prescription ?? "");
        setNotes(appt.consultationNotes ?? "");
    };

    const handleStatusChange = (
        appt: OperatorAppointment,
        status: AppointmentStatus
    ) => {
        if (appt.paymentStatus !== "Paid") {
            toast.error("Cannot update status until patient payment is Paid.");
            return;
        }

        startTransition(async () => {
            const res = await updateOperatorAppointmentAction(appt._id, {
                status,
            });
            if (!res.success) {
                toast.error(res.message ?? "Failed to update status.");
                return;
            }
            toast.success(`Status updated to ${status}.`);
            router.refresh();
        });
    };

    const handleAttendanceToggle = (appt: OperatorAppointment) => {
        if (appt.paymentStatus !== "Paid") {
            toast.error(
                "Cannot mark attendance until patient payment is Paid."
            );
            return;
        }

        startTransition(async () => {
            const res = await updateOperatorAppointmentAction(appt._id, {
                attended: !appt.attended,
            });
            if (!res.success) {
                toast.error(res.message ?? "Failed to update attendance.");
                return;
            }
            toast.success("Attendance updated.");
            router.refresh();
        });
    };

    const handleSavePrescription = (appt: OperatorAppointment) => {
        if (appt.paymentStatus !== "Paid") {
            toast.error("Cannot save prescription for an unpaid appointment.");
            return;
        }

        startTransition(async () => {
            const res = await updateOperatorAppointmentAction(appt._id, {
                prescription,
                consultationNotes: notes,
                status: "Completed",
            });
            if (!res.success) {
                toast.error(res.message ?? "Failed to save prescription.");
                return;
            }
            toast.success("Digital prescription & notes saved.");
            setActiveRxAppt(null);
            router.refresh();
        });
    };

    const handleDownloadNotes = (appt: OperatorAppointment) => {
        const content = [
            "CareSync Consultation Record",
            "============================",
            `Patient: ${appt.patientName}`,
            `Email: ${appt.patientEmail || "-"}`,
            `Phone: ${appt.contactPhone || "-"}`,
            `Date & Time: ${appt.date} (${appt.timeRange})`,
            `Mode: ${appt.mode || "In-Person"}`,
            `Payment: ${appt.paymentStatus} (BDT ${appt.fee})`,
            "",
            "Symptoms:",
            appt.symptoms || "N/A",
            "",
            "Medical History:",
            appt.medicalHistory || "N/A",
            "",
            "Digital Prescription:",
            appt.prescription || "N/A",
            "",
            "Consultation Notes & Follow-Up:",
            appt.consultationNotes || "N/A",
        ].join("\n");

        const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `consultation-notes-${appt._id}.txt`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        toast.success("Consultation notes downloaded.");
    };

    return (
        <div className="space-y-4">
            {/* Queue Summary & Filter Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3.5 shadow-xs">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 font-semibold text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {paidCount} Paid (Ready)
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 font-medium text-amber-700 dark:text-amber-300">
                        <Lock className="h-3.5 w-3.5" />
                        {unpaidCount} Unpaid (Locked)
                    </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                    {(
                        [
                            { id: "all", label: `All (${appointments.length})` },
                            { id: "paid", label: `Paid (${paidCount})` },
                            { id: "unpaid", label: `Unpaid (${unpaidCount})` },
                            { id: "Completed", label: "Completed" },
                        ] as const
                    ).map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setFilter(tab.id)}
                            className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                                filter === tab.id
                                    ? "bg-teal-600 text-white"
                                    : "border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Queue Table */}
            <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-xs">
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-border bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                        <tr>
                            <th className="px-4 py-3.5">Patient &amp; Payment</th>
                            <th className="px-4 py-3.5">Schedule</th>
                            <th className="px-4 py-3.5">Symptoms</th>
                            <th className="px-4 py-3.5">Attendance</th>
                            <th className="px-4 py-3.5">Status</th>
                            <th className="px-4 py-3.5 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {filteredAppointments.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={6}
                                    className="px-4 py-8 text-center text-sm text-muted-foreground"
                                >
                                    No appointments matched this filter.
                                </td>
                            </tr>
                        ) : (
                            filteredAppointments.map((appt) => {
                                const isPaid = appt.paymentStatus === "Paid";

                                return (
                                    <tr
                                        key={appt._id}
                                        className={`transition-colors ${
                                            isPaid
                                                ? "bg-emerald-500/[0.03] hover:bg-emerald-500/[0.06]"
                                                : "hover:bg-muted/30"
                                        }`}
                                    >
                                        <td className="px-4 py-3.5">
                                            <div className="flex items-start gap-2.5">
                                                <div
                                                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                                                        isPaid
                                                            ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                                            : "bg-muted text-muted-foreground"
                                                    }`}
                                                >
                                                    {(appt.patientName || "P")
                                                        .slice(0, 2)
                                                        .toUpperCase()}
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-foreground">
                                                        {appt.patientName}
                                                    </p>
                                                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                                        {isPaid ? (
                                                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 shadow-xs ring-1 ring-emerald-500/20 dark:text-emerald-300">
                                                                <ShieldCheck className="h-3 w-3" />
                                                                PAID &middot; ৳
                                                                {Number(
                                                                    appt.fee || 0
                                                                ).toLocaleString()}
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-300">
                                                                <Lock className="h-3 w-3" />
                                                                Unpaid &middot; ৳
                                                                {Number(
                                                                    appt.fee || 0
                                                                ).toLocaleString()}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-4 py-3.5 text-xs">
                                            <p className="font-medium text-foreground">
                                                {appt.date}
                                            </p>
                                            <p className="mt-0.5 text-muted-foreground">
                                                {appt.timeRange}
                                            </p>
                                            {appt.mode && (
                                                <span className="mt-1 inline-flex items-center gap-1 rounded-md bg-teal-500/10 px-2 py-0.5 text-[10px] font-medium text-teal-700 dark:text-teal-300">
                                                    <Video className="h-2.5 w-2.5" />
                                                    {appt.mode}
                                                </span>
                                            )}
                                        </td>

                                        <td className="max-w-52 px-4 py-3.5">
                                            <p className="line-clamp-2 text-xs text-muted-foreground">
                                                {appt.symptoms || "—"}
                                            </p>
                                        </td>

                                        <td className="px-4 py-3.5">
                                            <button
                                                type="button"
                                                disabled={isPending || !isPaid}
                                                title={
                                                    !isPaid
                                                        ? "Payment must be Paid first"
                                                        : "Toggle attendance"
                                                }
                                                onClick={() =>
                                                    handleAttendanceToggle(appt)
                                                }
                                                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                                                    !isPaid
                                                        ? "cursor-not-allowed border border-border bg-muted/50 text-muted-foreground opacity-60"
                                                        : appt.attended
                                                          ? "cursor-pointer bg-emerald-100 text-emerald-800 hover:bg-emerald-200 dark:bg-emerald-950 dark:text-emerald-300"
                                                          : "cursor-pointer border border-border bg-background text-foreground hover:bg-muted"
                                                }`}
                                            >
                                                {!isPaid && (
                                                    <Lock className="h-3 w-3" />
                                                )}
                                                {appt.attended
                                                    ? "Present"
                                                    : "Mark Present"}
                                            </button>
                                        </td>

                                        <td className="px-4 py-3.5">
                                            {isPaid ? (
                                                <select
                                                    value={appt.status}
                                                    disabled={isPending}
                                                    onChange={(e) =>
                                                        handleStatusChange(
                                                            appt,
                                                            e.target
                                                                .value as AppointmentStatus
                                                        )
                                                    }
                                                    aria-label={`Update status for ${appt.patientName}`}
                                                    className="cursor-pointer rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground outline-none focus:border-teal-500"
                                                >
                                                    {STATUS_OPTIONS.map(
                                                        (st) => (
                                                            <option
                                                                key={st}
                                                                value={st}
                                                            >
                                                                {st}
                                                            </option>
                                                        )
                                                    )}
                                                </select>
                                            ) : (
                                                <span
                                                    title="Payment required before changing status"
                                                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium opacity-80 ${STATUS_BADGE[appt.status]}`}
                                                >
                                                    <Lock className="h-3 w-3" />
                                                    {appt.status}
                                                </span>
                                            )}
                                        </td>

                                        <td className="px-4 py-3.5">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setViewedAppt(appt)
                                                    }
                                                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground transition hover:bg-muted"
                                                >
                                                    <Eye className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                                                    View
                                                </button>

                                                <button
                                                    type="button"
                                                    disabled={!isPaid}
                                                    title={
                                                        !isPaid
                                                            ? "Unpaid: patient must pay before adding Rx/notes"
                                                            : "Write prescription or consultation notes"
                                                    }
                                                    onClick={() =>
                                                        openEditor(appt)
                                                    }
                                                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                                                        isPaid
                                                            ? "cursor-pointer bg-teal-600 text-white hover:bg-teal-700"
                                                            : "cursor-not-allowed border border-border bg-muted text-muted-foreground opacity-60"
                                                    }`}
                                                >
                                                    {!isPaid ? (
                                                        <>
                                                            <Lock className="h-3 w-3" />
                                                            Locked
                                                        </>
                                                    ) : (
                                                        <>
                                                            <FileText className="h-3.5 w-3.5" />
                                                            {appt.prescription
                                                                ? "Edit Rx"
                                                                : "Write Rx"}
                                                        </>
                                                    )}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {/* Digital Prescription & Consultation Notes Editor */}
            {activeRxAppt && (
                <div className="space-y-4 rounded-2xl border border-teal-500/30 bg-card p-5 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                        <div>
                            <h3 className="text-sm font-semibold text-foreground">
                                Digital Prescription &amp; Consultation Notes —{" "}
                                <span className="text-teal-600 dark:text-teal-400">
                                    {activeRxAppt.patientName}
                                </span>
                            </h3>
                            <p className="text-xs text-muted-foreground">
                                {activeRxAppt.date} ({activeRxAppt.timeRange})
                                &middot; Symptoms:{" "}
                                {activeRxAppt.symptoms || "N/A"}
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setActiveRxAppt(null)}
                            aria-label="Close editor"
                            className="cursor-pointer rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-muted-foreground">
                            Prescription (Medicines, Dosage, Duration)
                        </label>
                        <textarea
                            rows={4}
                            value={prescription}
                            onChange={(e) => setPrescription(e.target.value)}
                            placeholder="Tab. Napa 500mg (1+0+1) for 5 days..."
                            className="w-full rounded-xl border border-input bg-background p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-muted-foreground">
                            Downloadable Consultation Notes &amp; Follow-up Advice
                        </label>
                        <textarea
                            rows={3}
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Rest, hydration, lab test advice, follow-up in 2 weeks..."
                            className="w-full rounded-xl border border-input bg-background p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                        />
                    </div>

                    <div className="flex flex-wrap justify-end gap-2">
                        <button
                            type="button"
                            onClick={() => setActiveRxAppt(null)}
                            className="cursor-pointer rounded-xl border border-border px-4 py-2 text-xs font-medium hover:bg-muted"
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            disabled={isPending}
                            onClick={() => handleSavePrescription(activeRxAppt)}
                            className="cursor-pointer rounded-xl bg-teal-600 px-4 py-2 text-xs font-medium text-white hover:bg-teal-700 disabled:opacity-60"
                        >
                            {isPending ? "Saving..." : "Save & Mark Completed"}
                        </button>
                    </div>
                </div>
            )}

            {/* Patient & Appointment Details Modal */}
            {viewedAppt && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
                    onClick={() => setViewedAppt(null)}
                >
                    <div
                        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
                            <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h3 className="text-lg font-bold text-foreground">
                                        {viewedAppt.patientName}
                                    </h3>
                                    <span
                                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${STATUS_BADGE[viewedAppt.status]}`}
                                    >
                                        {viewedAppt.status}
                                    </span>
                                    {viewedAppt.paymentStatus === "Paid" ? (
                                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                                            <ShieldCheck className="h-3 w-3" />
                                            PAID &middot; ৳
                                            {Number(
                                                viewedAppt.fee || 0
                                            ).toLocaleString()}
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-300">
                                            <Lock className="h-3 w-3" />
                                            Unpaid &middot; ৳
                                            {Number(
                                                viewedAppt.fee || 0
                                            ).toLocaleString()}
                                        </span>
                                    )}
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    Appointment ID: {viewedAppt._id}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setViewedAppt(null)}
                                aria-label="Close details"
                                className="cursor-pointer rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <div className="mt-4 space-y-4 text-sm">
                            {/* Contact & Schedule Grid */}
                            <div className="grid gap-3 rounded-xl border border-border bg-muted/30 p-4 text-xs sm:grid-cols-2">
                                <div className="flex items-center gap-2 text-muted-foreground">
                                    <User className="h-3.5 w-3.5 text-teal-600" />
                                    <span>
                                        Attendance:{" "}
                                        <strong className="text-foreground">
                                            {viewedAppt.attended
                                                ? "Present"
                                                : "Not marked"}
                                        </strong>
                                    </span>
                                </div>
                                <div className="flex items-center gap-2 text-muted-foreground">
                                    <Calendar className="h-3.5 w-3.5 text-teal-600" />
                                    <span className="text-foreground">
                                        {viewedAppt.date}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2 text-muted-foreground">
                                    <Clock className="h-3.5 w-3.5 text-teal-600" />
                                    <span className="text-foreground">
                                        {viewedAppt.timeRange} (
                                        {viewedAppt.mode || "In-Person"})
                                    </span>
                                </div>
                                <div className="flex items-center gap-2 text-muted-foreground">
                                    <Mail className="h-3.5 w-3.5 text-teal-600" />
                                    <span className="truncate text-foreground">
                                        {viewedAppt.patientEmail || "Not provided"}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2 text-muted-foreground">
                                    <Phone className="h-3.5 w-3.5 text-teal-600" />
                                    <span className="text-foreground">
                                        {viewedAppt.contactPhone || "Not provided"}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2 text-muted-foreground">
                                    <Building2 className="h-3.5 w-3.5 text-teal-600" />
                                    <span className="truncate text-foreground">
                                        {viewedAppt.clinicName ||
                                            "CareSync Partner Clinic"}
                                    </span>
                                </div>
                                {viewedAppt.location && (
                                    <div className="flex items-center gap-2 text-muted-foreground sm:col-span-2">
                                        <MapPin className="h-3.5 w-3.5 text-teal-600" />
                                        <span className="text-foreground">
                                            {viewedAppt.location}
                                        </span>
                                    </div>
                                )}
                                {viewedAppt.transactionId && (
                                    <div className="flex items-center gap-2 text-muted-foreground sm:col-span-2">
                                        <Stethoscope className="h-3.5 w-3.5 text-emerald-600" />
                                        <span className="font-mono text-[11px] text-foreground">
                                            Tx: {viewedAppt.transactionId}
                                        </span>
                                    </div>
                                )}
                            </div>

                            {/* Symptoms & History */}
                            <div className="space-y-3">
                                <div className="rounded-xl border border-border p-3.5">
                                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                        Primary Symptoms / Reason for Visit
                                    </p>
                                    <p className="mt-1.5 whitespace-pre-wrap text-sm text-foreground">
                                        {viewedAppt.symptoms ||
                                            "No symptoms description provided."}
                                    </p>
                                </div>

                                <div className="rounded-xl border border-border p-3.5">
                                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                        Relevant Medical History
                                    </p>
                                    <p className="mt-1.5 whitespace-pre-wrap text-sm text-foreground">
                                        {viewedAppt.medicalHistory ||
                                            "No medical history provided."}
                                    </p>
                                </div>

                                {(viewedAppt.prescription ||
                                    viewedAppt.consultationNotes) && (
                                    <div className="rounded-xl border border-teal-500/30 bg-teal-500/5 p-3.5">
                                        <p className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-300">
                                            Digital Prescription &amp; Notes
                                        </p>
                                        {viewedAppt.prescription && (
                                            <p className="mt-1.5 whitespace-pre-wrap text-sm text-foreground">
                                                {viewedAppt.prescription}
                                            </p>
                                        )}
                                        {viewedAppt.consultationNotes && (
                                            <p className="mt-2 border-t border-teal-500/20 pt-2 whitespace-pre-wrap text-xs text-muted-foreground">
                                                Notes:{" "}
                                                {viewedAppt.consultationNotes}
                                            </p>
                                        )}
                                    </div>
                                )}
                            </div>

                            {viewedAppt.paymentStatus !== "Paid" && (
                                <div className="flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-800 dark:text-amber-300">
                                    <Lock className="h-4 w-4 shrink-0" />
                                    <span>
                                        This booking is currently{" "}
                                        <strong>Unpaid</strong>. Status updates,
                                        attendance, and prescriptions are locked
                                        until the patient completes payment.
                                    </span>
                                </div>
                            )}
                        </div>

                        <div className="mt-5 flex flex-wrap justify-end gap-2 border-t border-border pt-4">
                            {(viewedAppt.prescription ||
                                viewedAppt.consultationNotes) && (
                                <button
                                    type="button"
                                    onClick={() =>
                                        handleDownloadNotes(viewedAppt)
                                    }
                                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-border px-3.5 py-2 text-xs font-medium text-foreground hover:bg-muted"
                                >
                                    <Download className="h-3.5 w-3.5 text-teal-600" />
                                    Download Notes
                                </button>
                            )}

                            {viewedAppt.paymentStatus === "Paid" && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        const target = viewedAppt;
                                        setViewedAppt(null);
                                        openEditor(target);
                                    }}
                                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-xs font-medium text-white hover:bg-teal-700"
                                >
                                    <FileText className="h-3.5 w-3.5" />
                                    {viewedAppt.prescription
                                        ? "Edit Rx & Notes"
                                        : "Write Rx & Notes"}
                                </button>
                            )}

                            <button
                                type="button"
                                onClick={() => setViewedAppt(null)}
                                className="cursor-pointer rounded-xl border border-border px-4 py-2 text-xs font-medium text-foreground hover:bg-muted"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
