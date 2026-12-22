import { Suspense } from "react";
import Link from "next/link";
import { Filter } from "lucide-react";
import DoctorCard from "@/components/doctors/DoctorCard";
import DoctorsFilterBar from "@/components/doctors/DoctorsFilterBar";
import { getDoctorsAction } from "@/lib/actions/web/web.actions";

interface DoctorsPageProps {
    searchParams: Promise<Record<string, string | undefined>>;
}

async function DoctorsDirectoryContent({ searchParams }: DoctorsPageProps) {
    const params = await searchParams;
    const { data: doctors, meta } = await getDoctorsAction(params);

    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
        if (v) qs.set(k, v);
    });

    const buildPageHref = (nextPage: number) => {
        const next = new URLSearchParams(qs);
        next.set("page", String(nextPage));
        return `/doctors?${next.toString()}`;
    };

    return (
        <>
            <DoctorsFilterBar values={params} />

            <div className="flex items-center justify-between text-xs text-neutral-500">
                <p className="inline-flex items-center gap-1.5">
                    <Filter className="h-3.5 w-3.5 text-teal-600" />
                    Showing <strong className="text-neutral-900 dark:text-neutral-100">{doctors.length}</strong> of{" "}
                    <strong className="text-neutral-900 dark:text-neutral-100">{meta.total}</strong> verified specialists
                </p>
                <p>
                    Page {meta.page} of {meta.totalPages}
                </p>
            </div>

            {doctors.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-neutral-300 p-12 text-center text-sm text-neutral-500">
                    No specialists matched your filters.
                </div>
            ) : (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {doctors.map((doctor) => (
                        <DoctorCard key={doctor._id} doctor={doctor} />
                    ))}
                </div>
            )}

            {meta.totalPages > 1 && (
                <div className="flex items-center justify-center gap-3 pt-4">
                    <Link
                        href={buildPageHref(Math.max(1, meta.page - 1))}
                        className={`rounded-xl border px-4 py-2 text-xs font-medium ${
                            meta.page <= 1 ? "pointer-events-none opacity-40" : "hover:bg-neutral-50"
                        }`}
                    >
                        Previous
                    </Link>
                    <Link
                        href={buildPageHref(Math.min(meta.totalPages, meta.page + 1))}
                        className={`rounded-xl border px-4 py-2 text-xs font-medium ${
                            meta.page >= meta.totalPages
                                ? "pointer-events-none opacity-40"
                                : "hover:bg-neutral-50"
                        }`}
                    >
                        Next
                    </Link>
                </div>
            )}
        </>
    );
}

export default function DoctorsPage({ searchParams }: DoctorsPageProps) {
    return (
        <main className="mx-auto max-w-7xl space-y-6 px-4 py-10">
            <div className="space-y-2">
                <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                    Verified Specialist Directory
                </span>
                <h1 className="text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
                    Find Medical Specialists
                </h1>
                <p className="text-sm text-neutral-500 dark:text-neutral-400">
                    Filter verified doctors by department, location, and consultation fee with live slot booking.
                </p>
            </div>

            <Suspense
                fallback={
                    <div className="space-y-6">
                        <div className="h-24 animate-pulse rounded-2xl border border-border bg-card" />
                        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {[0, 1, 2].map((idx) => (
                                <div
                                    key={idx}
                                    className="h-80 animate-pulse rounded-2xl border border-border bg-card"
                                />
                            ))}
                        </div>
                    </div>
                }
            >
                <DoctorsDirectoryContent searchParams={searchParams} />
            </Suspense>
        </main>
    );
}
