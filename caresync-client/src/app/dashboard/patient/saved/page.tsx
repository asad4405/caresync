import { Suspense } from "react";
import Link from "next/link";
import { Bookmark } from "lucide-react";
import DoctorCard from "@/components/doctors/DoctorCard";
import { getSavedDoctorsAction } from "@/lib/actions/web/web.actions";

async function SavedSpecialistsList() {
    const savedRes = await getSavedDoctorsAction();
    const savedDoctors = savedRes.data;

    if (!savedRes.success && savedRes.message) {
        return (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-400">
                {savedRes.message}
            </div>
        );
    }

    if (savedDoctors.length === 0) {
        return (
            <div className="rounded-2xl border border-dashed border-border p-10 text-center">
                <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400">
                    <Bookmark className="h-5 w-5" />
                </div>
                <p className="text-sm font-medium text-foreground">
                    No saved specialists yet
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                    Bookmark your preferred doctors from the directory to quickly check
                    slots and book later.
                </p>
                <Link
                    href="/doctors"
                    className="mt-4 inline-flex items-center rounded-xl bg-teal-600 px-4 py-2 text-xs font-medium text-white hover:bg-teal-700"
                >
                    Explore Specialists
                </Link>
            </div>
        );
    }

    return (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {savedDoctors.map((doctor) => (
                <DoctorCard key={doctor._id} doctor={doctor} />
            ))}
        </div>
    );
}

export default function PatientSavedSpecialistsPage() {
    return (
        <div className="space-y-6 p-2 md:p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold text-foreground">
                        Saved Specialists
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Your bookmarked doctors for quick consultation booking.
                    </p>
                </div>
                <Link
                    href="/doctors"
                    className="rounded-xl bg-teal-600 px-4 py-2 text-xs font-medium text-white hover:bg-teal-700"
                >
                    Browse All Doctors
                </Link>
            </div>

            <Suspense
                fallback={
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {[0, 1, 2].map((idx) => (
                            <div
                                key={idx}
                                className="h-80 animate-pulse rounded-2xl border border-border bg-card"
                            />
                        ))}
                    </div>
                }
            >
                <SavedSpecialistsList />
            </Suspense>
        </div>
    );
}
