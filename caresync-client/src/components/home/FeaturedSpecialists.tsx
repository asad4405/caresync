import Link from "next/link";
import { ArrowRight, Stethoscope } from "lucide-react";
import DoctorCard from "@/components/doctors/DoctorCard";
import { Badge } from "@/components/ui/badge";
import { getDoctorsAction } from "@/lib/actions/web/web.actions";

export function FeaturedSpecialistsSkeleton() {
    return (
        <section className="border-t border-border/60 py-14 md:py-20">
            <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div className="space-y-2">
                    <div className="h-6 w-40 animate-pulse rounded-full bg-muted" />
                    <div className="h-9 w-72 animate-pulse rounded-lg bg-muted" />
                    <div className="h-4 w-80 animate-pulse rounded bg-muted" />
                </div>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {[0, 1, 2].map((item) => (
                    <div
                        key={item}
                        className="h-96 animate-pulse rounded-2xl border border-border bg-card"
                    />
                ))}
            </div>
        </section>
    );
}

export default async function FeaturedSpecialists() {
    const { data: doctors } = await getDoctorsAction({
        sort: "rating_desc",
        limit: "6",
        page: "1",
    });

    const verifiedFirst = [...doctors].sort((a, b) => {
        const aVerified = Boolean(a.verified ?? a.isVerified);
        const bVerified = Boolean(b.verified ?? b.isVerified);
        if (aVerified === bVerified) return 0;
        return aVerified ? -1 : 1;
    });

    const featured = verifiedFirst.slice(0, 3);

    return (
        <section className="border-t border-border/60 py-14 md:py-20">
            <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <Badge
                        variant="outline"
                        className="mb-3 rounded-full border-teal-200 bg-teal-50 px-3.5 py-1 text-xs font-medium text-teal-700 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-300"
                    >
                        Top-Rated Doctors
                    </Badge>
                    <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                        Featured{" "}
                        <span className="text-teal-600 dark:text-teal-400">
                            Medical Specialists
                        </span>
                    </h2>
                    <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                        Verified practitioners fetched live from our clinical directory with
                        transparent fees and instant consultation slots.
                    </p>
                </div>

                <Link
                    href="/doctors"
                    className="inline-flex items-center gap-2 self-start rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-medium text-foreground transition hover:border-teal-300 hover:bg-muted sm:self-auto dark:hover:border-teal-800"
                >
                    View All Specialists
                    <ArrowRight className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                </Link>
            </div>

            {featured.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/50 px-6 py-12 text-center">
                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-500/10 text-teal-600 dark:text-teal-400">
                        <Stethoscope className="h-6 w-6" />
                    </div>
                    <h3 className="text-base font-semibold text-foreground">
                        Specialists Directory Updating
                    </h3>
                    <p className="mt-1 max-w-md text-sm text-muted-foreground">
                        Verified doctors will appear here as soon as their clinic schedules
                        are published.
                    </p>
                    <Link
                        href="/doctors"
                        className="mt-4 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2 text-xs font-medium text-white hover:bg-teal-700"
                    >
                        Explore Directory
                        <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                </div>
            ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {featured.map((doctor) => (
                        <DoctorCard key={doctor._id} doctor={doctor} />
                    ))}
                </div>
            )}
        </section>
    );
}
