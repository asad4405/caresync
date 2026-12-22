import { Suspense } from "react";
import Link from "next/link";
import {
    ArrowRight,
    Bookmark,
    CalendarCheck2,
    CheckCircle2,
    Clock,
    Sparkles,
} from "lucide-react";
import DoctorCard from "@/components/doctors/DoctorCard";
import { getMyAppointmentsAction } from "@/lib/actions/patient/patient.actions";
import { getSavedDoctorsAction } from "@/lib/actions/web/web.actions";

function PatientOverviewSkeleton() {
    return (
        <div className="space-y-8">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[0, 1, 2, 3].map((i) => (
                    <div
                        key={i}
                        className="h-28 animate-pulse rounded-2xl border border-border bg-card"
                    />
                ))}
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {[0, 1, 2].map((i) => (
                    <div
                        key={i}
                        className="h-72 animate-pulse rounded-2xl border border-border bg-card"
                    />
                ))}
            </div>
        </div>
    );
}

async function PatientOverviewContent() {
    const [appointmentsRes, savedRes] = await Promise.all([
        getMyAppointmentsAction(),
        getSavedDoctorsAction(),
    ]);

    const appointments = appointmentsRes.data;
    const savedDoctors = savedRes.data;

    const upcomingCount = appointments.filter((a) =>
        ["Pending", "Confirmed", "In-Progress"].includes(a.status)
    ).length;
    const completedCount = appointments.filter(
        (a) => a.status === "Completed"
    ).length;

    const stats = [
        {
            label: "Total Appointments",
            value: appointments.length,
            hint: "All booked consultations",
            icon: CalendarCheck2,
        },
        {
            label: "Upcoming / Active",
            value: upcomingCount,
            hint: "Pending or confirmed visits",
            icon: Clock,
        },
        {
            label: "Completed Visits",
            value: completedCount,
            hint: "Prescriptions & summaries ready",
            icon: CheckCircle2,
        },
        {
            label: "Saved Specialists",
            value: savedDoctors.length,
            hint: "Bookmarked for quick booking",
            icon: Bookmark,
        },
    ];

    const recentAppointments = appointments.slice(0, 3);

    return (
        <>
            {/* Summary Stats */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {stats.map(({ label, value, hint, icon: Icon }) => (
                    <div
                        key={label}
                        className="rounded-2xl border border-border bg-card p-4 shadow-xs"
                    >
                        <div className="flex items-center justify-between">
                            <p className="text-xs font-medium text-muted-foreground">
                                {label}
                            </p>
                            <Icon className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                        </div>
                        <p className="mt-2 text-2xl font-bold tabular-nums text-foreground">
                            {value}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
                    </div>
                ))}
            </div>

            {/* Saved Specialists / Wishlist */}
            <section className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-semibold text-foreground">
                            Saved Specialists (Wishlist)
                        </h2>
                        <p className="text-xs text-muted-foreground">
                            Bookmarked doctors for quick slot checking and booking.
                        </p>
                    </div>
                    <Link
                        href="/dashboard/patient/saved"
                        className="text-xs font-medium text-teal-600 hover:underline dark:text-teal-400"
                    >
                        Manage wishlist →
                    </Link>
                </div>

                {!savedRes.success && savedRes.message && (
                    <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-600 dark:text-rose-400">
                        {savedRes.message}
                    </div>
                )}

                {savedDoctors.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-border p-8 text-center">
                        <p className="text-sm text-muted-foreground">
                            You have not saved any specialists yet.
                        </p>
                        <Link
                            href="/doctors"
                            className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-teal-600 hover:underline dark:text-teal-400"
                        >
                            Explore specialists &amp; bookmark your favorites →
                        </Link>
                    </div>
                ) : (
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {savedDoctors.map((doctor) => (
                            <DoctorCard key={doctor._id} doctor={doctor} />
                        ))}
                    </div>
                )}
            </section>

            {/* Recent Appointments Preview */}
            <section className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                    <h2 className="text-lg font-semibold text-foreground">
                        Recent Appointments
                    </h2>
                    <Link
                        href="/dashboard/patient/appointments"
                        className="text-xs font-medium text-teal-600 hover:underline dark:text-teal-400"
                    >
                        View all appointments →
                    </Link>
                </div>

                {recentAppointments.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                        No appointments booked yet.
                    </div>
                ) : (
                    <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
                        {recentAppointments.map((appt) => (
                            <div
                                key={appt._id}
                                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-sm"
                            >
                                <div>
                                    <p className="font-medium text-foreground">
                                        {appt.doctorName}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {appt.department || appt.doctorSpecialty} &middot;{" "}
                                        {appt.date}{" "}
                                        {appt.timeRange ? `(${appt.timeRange})` : ""}
                                    </p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-foreground">
                                        {appt.status}
                                    </span>
                                    <span className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                                        ৳
                                        {Number(
                                            appt.fee ?? appt.consultationFee ?? 0
                                        ).toLocaleString()}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </>
    );
}

export default function PatientDashboardPage() {
    return (
        <div className="space-y-8 p-2 md:p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold text-foreground">
                        Patient Dashboard
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Track your consultations, manage upcoming bookings, and access saved specialists.
                    </p>
                </div>

                <div className="flex flex-wrap gap-2">
                    <Link
                        href="/ai-assistant"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-medium text-foreground transition hover:bg-muted"
                    >
                        <Sparkles className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                        AI Health Assistant
                    </Link>
                    <Link
                        href="/doctors"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-teal-700"
                    >
                        Find Specialists
                        <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                </div>
            </div>

            <Suspense fallback={<PatientOverviewSkeleton />}>
                <PatientOverviewContent />
            </Suspense>
        </div>
    );
}
