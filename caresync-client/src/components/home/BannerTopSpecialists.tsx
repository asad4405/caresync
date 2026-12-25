import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getDoctorsAction } from "@/lib/actions/web/web.actions";

function getInitials(name: string): string {
    return name
        .replace(/^Dr\.?\s+/i, "")
        .split(/\s+/)
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase() || "DR";
}

export function BannerTopSpecialistsSkeleton() {
    return (
        <div className="relative w-full min-w-0 overflow-hidden rounded-3xl border border-border bg-card p-4 shadow-sm sm:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                <div className="space-y-1.5">
                    <div className="h-3 w-24 animate-pulse rounded bg-muted" />
                    <div className="h-5 w-40 animate-pulse rounded bg-muted" />
                </div>
                <div className="h-6 w-24 animate-pulse rounded-full bg-muted" />
            </div>

            <div className="space-y-3">
                {[0, 1, 2].map((item) => (
                    <div
                        key={item}
                        className="h-[72px] animate-pulse rounded-2xl border border-border/70 bg-muted/40"
                    />
                ))}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 border-t border-border pt-4">
                <div className="h-16 animate-pulse rounded-xl bg-muted/60" />
                <div className="h-16 animate-pulse rounded-xl bg-muted/60" />
            </div>
        </div>
    );
}

export default async function BannerTopSpecialists() {
    const { data: doctors, meta } = await getDoctorsAction({
        sort: "rating_desc",
        limit: "3",
        page: "1",
    });

    const totalActive = meta.total > 0 ? meta.total : doctors.length;

    return (
        <div className="relative w-full min-w-0 overflow-hidden rounded-3xl border border-border bg-card p-4 shadow-sm sm:p-6">
            <div className="mb-5 flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                    <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        Live Availability
                    </p>
                    <h2 className="mt-0.5 text-lg font-bold text-foreground">
                        Top Specialists Today
                    </h2>
                </div>
                <Badge className="shrink-0 bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/15 dark:text-emerald-400">
                    {totalActive > 0 ? `${totalActive} Specialists` : "Live Directory"}
                </Badge>
            </div>

            {doctors.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border/70 bg-background p-6 text-center text-xs text-muted-foreground">
                    Verified specialists will appear here once active profiles are published.
                </div>
            ) : (
                <div className="space-y-3">
                    {doctors.slice(0, 3).map((doc) => (
                        <Link
                            key={doc._id}
                            href={`/doctors/${doc._id}`}
                            className="flex w-full min-w-0 items-center justify-between gap-2.5 rounded-2xl border border-border/70 bg-background p-3 transition hover:border-teal-300 hover:bg-muted/50 sm:gap-3 sm:p-3.5 dark:hover:border-teal-800"
                        >
                            <div className="flex min-w-0 flex-1 items-center gap-3">
                                {doc.image ? (
                                    <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl">
                                        <Image
                                            src={doc.image}
                                            alt={doc.name}
                                            fill
                                            sizes="44px"
                                            unoptimized
                                            className="object-cover object-top"
                                        />
                                    </div>
                                ) : (
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-500/10 text-sm font-bold text-teal-700 dark:text-teal-300">
                                        {getInitials(doc.name)}
                                    </div>
                                )}
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-semibold text-foreground">
                                        {doc.name}
                                    </p>
                                    <p className="truncate text-xs text-muted-foreground">
                                        {doc.department} &middot;{" "}
                                        {doc.location || "Dhaka"} &middot; ৳
                                        {Number(doc.consultationFee || 0).toLocaleString()}
                                    </p>
                                </div>
                            </div>
                            {(doc.reviewsCount ?? 0) > 0 &&
                            typeof doc.rating === "number" ? (
                                <div className="flex shrink-0 items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-xs font-semibold tabular-nums text-amber-700 dark:text-amber-400">
                                    <Star className="h-3 w-3 fill-current" />
                                    {doc.rating.toFixed(1)}
                                </div>
                            ) : (
                                <div className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                                    New
                                </div>
                            )}
                        </Link>
                    ))}
                </div>
            )}

            <div className="mt-5 grid grid-cols-2 gap-3 border-t border-border pt-4">
                <div className="min-w-0 rounded-xl bg-muted/60 p-3">
                    <p className="text-xl font-bold tabular-nums text-foreground">
                        10k+
                    </p>
                    <p className="text-xs text-muted-foreground">
                        Consultations Done
                    </p>
                </div>
                <div className="min-w-0 rounded-xl bg-muted/60 p-3">
                    <p className="text-xl font-bold tabular-nums text-foreground">
                        98.4%
                    </p>
                    <p className="text-xs text-muted-foreground">
                        Patient Satisfaction
                    </p>
                </div>
            </div>
        </div>
    );
}
