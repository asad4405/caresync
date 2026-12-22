"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Star, X } from "lucide-react";
import { toast } from "sonner";
import { reviewMyAppointmentAction } from "@/lib/actions/patient/patient.actions";

interface ReviewAppointmentButtonProps {
    appointmentId: string;
    doctorName: string;
    initialRating?: number;
    initialComment?: string;
}

export default function ReviewAppointmentButton({
    appointmentId,
    doctorName,
    initialRating,
    initialComment,
}: ReviewAppointmentButtonProps) {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [rating, setRating] = useState(initialRating ?? 5);
    const [comment, setComment] = useState(initialComment ?? "");
    const [isPending, startTransition] = useTransition();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (comment.trim().length < 3) {
            toast.error("Please write at least 3 characters in your review.");
            return;
        }

        startTransition(async () => {
            const res = await reviewMyAppointmentAction(appointmentId, {
                rating,
                comment: comment.trim(),
            });
            if (!res.success) {
                toast.error(res.message);
                return;
            }
            toast.success(res.message);
            setOpen(false);
            router.refresh();
        });
    };

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800 transition hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300"
            >
                <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                {initialRating ? `Rated ${initialRating}/5 (Edit)` : "Rate Specialist"}
            </button>

            {open && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
                    onClick={() => setOpen(false)}
                >
                    <div
                        className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between border-b border-border pb-3">
                            <div>
                                <h3 className="text-base font-semibold text-foreground">
                                    Review Consultation
                                </h3>
                                <p className="text-xs text-muted-foreground">
                                    Share your experience with {doctorName}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                className="cursor-pointer rounded-lg p-1 text-muted-foreground hover:bg-muted"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                            <div>
                                <p className="mb-2 text-xs font-medium text-muted-foreground">
                                    Rating
                                </p>
                                <div className="flex items-center gap-1.5">
                                    {[1, 2, 3, 4, 5].map((value) => (
                                        <button
                                            key={value}
                                            type="button"
                                            onClick={() => setRating(value)}
                                            aria-label={`Rate ${value} stars`}
                                            className="cursor-pointer rounded-lg p-1 transition hover:scale-110"
                                        >
                                            <Star
                                                className={`h-6 w-6 ${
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
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                                    Your Feedback *
                                </label>
                                <textarea
                                    rows={3}
                                    required
                                    value={comment}
                                    onChange={(e) => setComment(e.target.value)}
                                    placeholder="How was the consultation, punctuality, and clarity of advice?"
                                    className="w-full rounded-xl border border-input bg-background p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                />
                            </div>

                            <div className="flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => setOpen(false)}
                                    className="cursor-pointer rounded-xl border border-border px-4 py-2 text-xs font-medium hover:bg-muted"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isPending}
                                    className="cursor-pointer rounded-xl bg-teal-600 px-4 py-2 text-xs font-medium text-white hover:bg-teal-700 disabled:opacity-60"
                                >
                                    {isPending ? "Submitting..." : "Submit Review"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}
