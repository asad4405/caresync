"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { updateOperatorAppointmentAction } from "@/lib/actions/operator/operator.actions";
import type { AppointmentStatus, OperatorAppointment } from "@/types/operator.types";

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

export default function PatientsQueueTable({ appointments }: PatientsQueueTableProps) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [activeId, setActiveId] = useState<string | null>(null);
    const [prescription, setPrescription] = useState("");
    const [notes, setNotes] = useState("");

    const openEditor = (appt: OperatorAppointment) => {
        setActiveId(appt._id);
        setPrescription(appt.prescription ?? "");
        setNotes(appt.consultationNotes ?? "");
    };

    const handleStatusChange = (id: string, status: AppointmentStatus) => {
        startTransition(async () => {
            const res = await updateOperatorAppointmentAction(id, { status });
            if (!res.success) {
                toast.error(res.message ?? "Failed to update status.");
                return;
            }
            toast.success(`Status updated to ${status}.`);
            router.refresh();
        });
    };

    const handleAttendanceToggle = (appt: OperatorAppointment) => {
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

    const handleSavePrescription = (id: string) => {
        startTransition(async () => {
            const res = await updateOperatorAppointmentAction(id, {
                prescription,
                consultationNotes: notes,
                status: "Completed",
            });
            if (!res.success) {
                toast.error(res.message ?? "Failed to save prescription.");
                return;
            }
            toast.success("Digital prescription saved.");
            setActiveId(null);
            router.refresh();
        });
    };

    return (
        <div className="space-y-4">
            <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-neutral-200 text-xs text-neutral-500 dark:border-neutral-800">
                        <tr>
                            <th className="px-4 py-3">Patient</th>
                            <th className="px-4 py-3">Date & Time</th>
                            <th className="px-4 py-3">Symptoms</th>
                            <th className="px-4 py-3">Attendance</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3 text-right">Prescription</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                        {appointments.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="px-4 py-6 text-center text-neutral-500">
                                    No appointments in queue.
                                </td>
                            </tr>
                        ) : (
                            appointments.map((appt) => (
                                <tr key={appt._id}>
                                    <td className="px-4 py-3">
                                        <p className="font-medium text-neutral-900 dark:text-neutral-100">
                                            {appt.patientName}
                                        </p>
                                        <p className="text-xs text-neutral-500">
                                            {appt.paymentStatus} • ৳{appt.fee}
                                        </p>
                                    </td>
                                    <td className="px-4 py-3">
                                        {appt.date} ({appt.timeRange})
                                    </td>
                                    <td className="max-w-xs truncate px-4 py-3 text-neutral-600 dark:text-neutral-300">
                                        {appt.symptoms || "—"}
                                    </td>
                                    <td className="px-4 py-3">
                                        <button
                                            type="button"
                                            disabled={isPending}
                                            onClick={() => handleAttendanceToggle(appt)}
                                            className={`rounded-md px-2.5 py-1 text-xs font-medium ${appt.attended
                                                    ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                                                    : "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300"
                                                }`}
                                        >
                                            {appt.attended ? "Present" : "Mark Present"}
                                        </button>
                                    </td>
                                    <td className="px-4 py-3">
                                        <select
                                            value={appt.status}
                                            disabled={isPending}
                                            onChange={(e) =>
                                                handleStatusChange(
                                                    appt._id,
                                                    e.target.value as AppointmentStatus
                                                )
                                            }
                                            className="rounded-md border border-neutral-300 bg-white px-2 py-1 text-xs dark:border-neutral-700 dark:bg-neutral-900"
                                        >
                                            {STATUS_OPTIONS.map((st) => (
                                                <option key={st} value={st}>
                                                    {st}
                                                </option>
                                            ))}
                                        </select>
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <button
                                            type="button"
                                            onClick={() => openEditor(appt)}
                                            className="rounded-md bg-teal-600 px-3 py-1 text-xs font-medium text-white hover:bg-teal-700"
                                        >
                                            {appt.prescription ? "Edit Rx" : "Write Rx"}
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {activeId && (
                <div className="space-y-3 rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
                    <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                        Digital Prescription & Consultation Notes
                    </h3>
                    <textarea
                        rows={4}
                        value={prescription}
                        onChange={(e) => setPrescription(e.target.value)}
                        placeholder="Medicines, dosage, duration..."
                        className="w-full rounded-lg border border-neutral-300 bg-transparent p-3 text-sm dark:border-neutral-700"
                    />
                    <textarea
                        rows={2}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Downloadable consultation notes / follow-up advice..."
                        className="w-full rounded-lg border border-neutral-300 bg-transparent p-3 text-sm dark:border-neutral-700"
                    />
                    <div className="flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={() => setActiveId(null)}
                            className="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs dark:border-neutral-700"
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            disabled={isPending}
                            onClick={() => handleSavePrescription(activeId)}
                            className="rounded-lg bg-teal-600 px-4 py-1.5 text-xs font-medium text-white hover:bg-teal-700"
                        >
                            Save & Complete
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}