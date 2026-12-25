"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MessageSquarePlus, Star } from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import {
    submitDoctorReviewAction,
    type DoctorReview,
} from "@/lib/actions/web/web.actions";

interface DoctorReviewSectionProps {
    doctorId: string;
    doctorName: string;
    initialReviews: DoctorReview[];
}

function getInitials(name: string): string {
    return (
        name
            .split(/\s+/)
            .filter(Boolean)
            .map((part) => part[0])
            .join("")
            .slice(0, 2)
            .toUpperCase() || "PT"
    );
}

function formatReviewDate(dateValue?: string): string {
    if (!dateValue) return "";
    const parsed = new Date(dateValue);
    if (Number.isNaN(parsed.getTime())) return "";
    return parsed.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
}

export default function DoctorReviewSection({
    doctorId,
    doctorName,
    initialReviews,
}: DoctorReviewSectionProps) {
    const router = useRouter();
    const { data: sessionData, isPending: isSessionLoading } = useSession();
    const [reviews, setReviews] = useState<DoctorReview[]>(initialReviews);
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");
    const [isPending, startTransition] = useTransition();

    const user = sessionData?.user;
    const role = (user as { role?: string } | undefined)?.role;
    const isPatient = Boolean(user && (!role || role === "Patient"));

    const avgRating =
        reviews.length > 0
            ? (
                  reviews.reduce((sum, item) => sum + Number(item.rating || 0), 0) /
                  reviews.length
              ).toFixed(1)
            : null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = comment.trim();
        if (trimmed.length < 3) {
            toast.error("Please write at least 3 characters in your review.");
            return;
        }

        startTransition(async () => {
            const res = await submitDoctorReviewAction(doctorId, {
                rating,
                comment: trimmed,
            });

            if (res.requiresAuth) {
                toast.error(res.message);
                router.push("/login");
                return;
            }

            if (!res.success) {
                toast.error(res.message);
                return;
            }

            if (res.data?.reviews && res.data.reviews.length > 0) {
                setReviews(res.data.reviews);
            } else if (res.data?.review) {
                setReviews((prev) => [res.data!.review, ...prev]);
            }

            setComment("");
            toast.success(res.message);
            router.refresh();
        });
    };

    return (
        <section className="space-y-5 rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-sm sm:p-6 dark:border-neutral-800 dark:bg-neutral-900">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <h2 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
                        Patient Reviews ({reviews.length})
                    </h2>
                    <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                        Verified feedback shared directly by patients.
                    </p>
                </div>

                {avgRating && (
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-700 dark:text-amber-400">
                        <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                        {avgRating} / 5 average
                    </div>
                )}
            </div>

            <div className="rounded-xl border border-border bg-muted/30 p-4">
                <div className="mb-3 flex items-center gap-2 text-sm font-medium text-foreground">
                    <MessageSquarePlus className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                    Write a Review for {doctorName}
                </div>

                {isSessionLoading ? (
                    <div className="h-20 animate-pulse rounded-xl bg-muted/70" />
                ) : !user ? (
                    <p className="text-xs leading-relaxed text-muted-foreground">
                        Please{" "}
                        <Link
                            href="/login"
                            className="font-semibold text-teal-600 hover:underline dark:text-teal-400"
                        >
                            login as a Patient
                        </Link>{" "}
                        to share your experience and rate this specialist.
                    </p>
                ) : !isPatient ? (
                    <p className="text-xs text-muted-foreground">
                        Only Patient accounts can submit specialist reviews.
                    </p>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-3">
                        <div className="flex flex-wrap items-center gap-1">
                            {[1, 2, 3, 4, 5].map((value) => (
                                <button
                                    key={value}
                                    type="button"
                                    onClick={() => setRating(value)}
                                    aria-label={`Rate ${value} out of 5 stars`}
                                    className="cursor-pointer rounded-lg p-1 transition hover:scale-110"
                                >
                                    <Star
                                        className={`h-5 w-5 ${
                                            value <= rating
                                                ? "fill-amber-500 text-amber-500"
                                                : "text-muted-foreground/40"
                                        }`}
                                    />
                                </button>
                            ))}
                            <span className="ml-2 text-xs font-semibold text-foreground">
                                {rating} / 5
                            </span>
                        </div>

                        <textarea
                            rows={3}
                            required
                            maxLength={1000}
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            placeholder="Share how your consultation went — communication, punctuality, and clarity of advice..."
                            className="w-full rounded-xl border border-input bg-background p-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-teal-500"
                        />

                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[11px] text-muted-foreground">
                                Submitting again updates your existing direct review for this doctor.
                            </span>
                            <button
                                type="submit"
                                disabled={isPending}
                                className="inline-flex cursor-pointer items-center justify-center rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-teal-700 disabled:opacity-60"
                            >
                                {isPending ? "Submitting..." : "Submit Review"}
                            </button>
                        </div>
                    </form>
                )}
            </div>

            {reviews.length === 0 ? (
                <p className="rounded-xl border border-dashed border-border p-4 text-center text-sm text-neutral-500">
                    No written reviews yet for this specialist. Be the first patient to share feedback!
                </p>
            ) : (
                <div className="space-y-3">
                    {reviews.map((rev, i) => (
                        <div
                            key={rev._id ?? `${rev.patientName}-${i}`}
                            className="rounded-xl border border-neutral-100 p-3.5 text-sm dark:border-neutral-800"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex min-w-0 items-center gap-2.5">
                                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-500/10 text-[11px] font-semibold text-teal-700 dark:text-teal-300">
                                        {getInitials(rev.patientName)}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="truncate font-medium text-foreground">
                                            {rev.patientName}
                                        </p>
                                        {rev.createdAt && (
                                            <p className="text-[11px] text-muted-foreground">
                                                {formatReviewDate(rev.createdAt)}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
                                    <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                                    {Number(rev.rating).toFixed(1)}
                                </span>
                            </div>
                            <p className="mt-2.5 text-xs leading-relaxed text-neutral-600 dark:text-neutral-300">
                                {rev.comment}
                            </p>
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
}
