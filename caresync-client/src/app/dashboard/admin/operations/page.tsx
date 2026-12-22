import Link from "next/link";
import { Suspense } from "react";
import DepartmentManager from "@/components/dashboard/admin/DepartmentManager";
import {
    getDepartmentsAction,
    getSystemAppointmentsAction,
} from "@/lib/actions/admin/admin.actions";

const BOOKING_FILTERS = [
    "all",
    "Pending",
    "Confirmed",
    "In-Progress",
    "Completed",
    "Cancelled",
];

interface OperationsPageProps {
    searchParams: Promise<{ status?: string }>;
}

async function OperationsContent({ searchParams }: OperationsPageProps) {
    const { status } = await searchParams;
    const activeStatus = status ?? "all";

    const [deptRes, apptsRes] = await Promise.all([
        getDepartmentsAction(),
        getSystemAppointmentsAction(activeStatus),
    ]);

    return (
        <div className="space-y-8">
            <section className="space-y-3">
                <div>
                    <h2 className="text-lg font-semibold text-foreground">
                        Medical Departments / Categories
                    </h2>
                    <p className="text-xs text-muted-foreground">
                        Manage active specialties available across CareSync.
                    </p>
                </div>
                <DepartmentManager initialDepartments={deptRes.data} />
            </section>

            <section className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-semibold text-foreground">
                            System Bookings Overview
                        </h2>
                        <p className="text-xs text-muted-foreground">
                            Monitor all patient appointments across specialists.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                        {BOOKING_FILTERS.map((st) => (
                            <Link
                                key={st}
                                href={
                                    st === "all"
                                        ? "/dashboard/admin/operations"
                                        : `/dashboard/admin/operations?status=${encodeURIComponent(st)}`
                                }
                                className={`rounded-lg border px-3 py-1 text-xs font-medium ${
                                    activeStatus === st
                                        ? "border-teal-600 bg-teal-600 text-white"
                                        : "border-border text-muted-foreground hover:bg-muted"
                                }`}
                            >
                                {st}
                            </Link>
                        ))}
                    </div>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-border bg-card">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-border text-xs text-muted-foreground">
                            <tr>
                                <th className="px-4 py-3">Patient</th>
                                <th className="px-4 py-3">Specialist</th>
                                <th className="px-4 py-3">Schedule</th>
                                <th className="px-4 py-3">Fee</th>
                                <th className="px-4 py-3">Payment</th>
                                <th className="px-4 py-3">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {apptsRes.data.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="px-4 py-6 text-center text-muted-foreground"
                                    >
                                        No bookings found for this status.
                                    </td>
                                </tr>
                            ) : (
                                apptsRes.data.map((appt) => (
                                    <tr key={appt._id}>
                                        <td className="px-4 py-3">
                                            <p className="font-medium text-foreground">
                                                {appt.patientName || "Patient"}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {appt.patientEmail || "-"}
                                            </p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <p className="font-medium text-foreground">
                                                {appt.doctorName || "Specialist"}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {appt.department || "-"}
                                            </p>
                                        </td>
                                        <td className="px-4 py-3 text-xs">
                                            {appt.date}{" "}
                                            {appt.timeRange ? `(${appt.timeRange})` : ""}
                                        </td>
                                        <td className="px-4 py-3 font-medium">
                                            ৳{Number(appt.fee || 0).toLocaleString()}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span
                                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                                                    appt.paymentStatus === "Paid"
                                                        ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                                        : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                                                }`}
                                            >
                                                {appt.paymentStatus}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-xs font-medium">
                                            {appt.status}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
}

export default function AdminOperationsPage({
    searchParams,
}: OperationsPageProps) {
    return (
        <div className="space-y-6 p-2 md:p-4">
            <div>
                <h1 className="text-2xl font-semibold text-foreground">
                    Departments &amp; Bookings
                </h1>
                <p className="text-sm text-muted-foreground">
                    Manage medical categories and monitor all platform consultations.
                </p>
            </div>

            <Suspense
                fallback={
                    <div className="h-64 animate-pulse rounded-2xl border border-border bg-card" />
                }
            >
                <OperationsContent searchParams={searchParams} />
            </Suspense>
        </div>
    );
}
