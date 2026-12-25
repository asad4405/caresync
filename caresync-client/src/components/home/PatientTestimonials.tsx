"use client";

import { useState } from "react";
import Link from "next/link";
import {
    ArrowRight,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    MessageSquareHeart,
    Quote,
    Star,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import type { PublicReviewItem } from "@/lib/actions/web/web.actions";

const PAGE_SIZE = 3;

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

interface PatientTestimonialsProps {
    testimonials: PublicReviewItem[];
}

export default function PatientTestimonials({
    testimonials,
}: PatientTestimonialsProps) {
    const totalSlides = Math.max(1, Math.ceil(testimonials.length / PAGE_SIZE));
    const [slideIndex, setSlideIndex] = useState(0);
    const safeSlide = Math.min(slideIndex, totalSlides - 1);

    const visibleTestimonials = testimonials.slice(
        safeSlide * PAGE_SIZE,
        safeSlide * PAGE_SIZE + PAGE_SIZE
    );

    const handlePrev = () => {
        setSlideIndex((prev) => (prev === 0 ? totalSlides - 1 : prev - 1));
    };

    const handleNext = () => {
        setSlideIndex((prev) => (prev === totalSlides - 1 ? 0 : prev + 1));
    };

    return (
        <section className="border-t border-border/60 py-14 md:py-20">
            <div className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                <div className="max-w-2xl">
                    <Badge
                        variant="outline"
                        className="mb-3 rounded-full border-teal-200 bg-teal-50 px-3.5 py-1 text-xs font-medium text-teal-700 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-300"
                    >
                        Patient Stories
                    </Badge>
                    <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                        Trusted by{" "}
                        <span className="text-teal-600 dark:text-teal-400">
                            Thousands of Patients
                        </span>
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                        Real experiences submitted by patients on CareSync specialist pages.
                    </p>
                </div>

                {totalSlides > 1 && (
                    <div className="flex items-center gap-2 self-start sm:self-auto">
                        <button
                            type="button"
                            onClick={handlePrev}
                            aria-label="Previous testimonials"
                            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-border bg-card text-foreground transition hover:border-teal-300 hover:bg-muted dark:hover:border-teal-800"
                        >
                            <ChevronLeft className="h-4 w-4" />
                        </button>
                        <button
                            type="button"
                            onClick={handleNext}
                            aria-label="Next testimonials"
                            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-border bg-card text-foreground transition hover:border-teal-300 hover:bg-muted dark:hover:border-teal-800"
                        >
                            <ChevronRight className="h-4 w-4" />
                        </button>
                    </div>
                )}
            </div>

            {testimonials.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/50 px-6 py-12 text-center">
                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-500/10 text-teal-600 dark:text-teal-400">
                        <MessageSquareHeart className="h-6 w-6" />
                    </div>
                    <h3 className="text-base font-semibold text-foreground">
                        No Patient Reviews Yet
                    </h3>
                    <p className="mt-1 max-w-md text-sm text-muted-foreground">
                        Be the first to share your experience by visiting a specialist&apos;s
                        details page and leaving a review.
                    </p>
                    <Link
                        href="/doctors"
                        className="mt-4 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2 text-xs font-medium text-white hover:bg-teal-700"
                    >
                        Browse Specialists
                        <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                </div>
            ) : (
                <>
                    <div className="grid gap-6 md:grid-cols-3">
                        {visibleTestimonials.map((item) => {
                            const stars = Math.max(
                                1,
                                Math.min(5, Math.round(Number(item.rating) || 5))
                            );
                            return (
                                <Link
                                    key={item._id}
                                    href={`/doctors/${item.doctorId}`}
                                    className="flex h-full min-w-0 flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md dark:hover:border-teal-800"
                                >
                                    <div>
                                        <div className="mb-4 flex items-center justify-between">
                                            <div
                                                className="flex items-center gap-0.5 text-amber-500"
                                                aria-label={`${stars} out of 5 stars`}
                                            >
                                                {Array.from({ length: stars }).map((_, idx) => (
                                                    <Star
                                                        key={idx}
                                                        className="h-4 w-4 fill-current"
                                                        aria-hidden="true"
                                                    />
                                                ))}
                                            </div>
                                            <Quote
                                                className="h-5 w-5 text-teal-600/30 dark:text-teal-400/30"
                                                aria-hidden="true"
                                            />
                                        </div>

                                        <p className="text-sm leading-relaxed text-muted-foreground">
                                            &ldquo;{item.comment}&rdquo;
                                        </p>
                                    </div>

                                    <div className="mt-6 flex items-center justify-between border-t border-border/70 pt-4">
                                        <div className="flex min-w-0 items-center gap-3">
                                            <Avatar className="h-10 w-10 shrink-0">
                                                <AvatarFallback className="bg-teal-500/10 text-xs font-semibold text-teal-700 dark:text-teal-300">
                                                    {getInitials(item.patientName)}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div className="min-w-0">
                                                <p className="flex items-center gap-1.5 truncate text-sm font-semibold text-foreground">
                                                    <span className="truncate">
                                                        {item.patientName}
                                                    </span>
                                                    <CheckCircle2
                                                        className="h-3.5 w-3.5 shrink-0 text-teal-600 dark:text-teal-400"
                                                        aria-hidden="true"
                                                    />
                                                </p>
                                                <p className="truncate text-xs text-muted-foreground">
                                                    {item.location} &middot; {item.department}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>

                    {totalSlides > 1 && (
                        <div className="mt-8 flex items-center justify-center gap-2">
                            {Array.from({ length: totalSlides }).map((_, idx) => (
                                <button
                                    key={idx}
                                    type="button"
                                    onClick={() => setSlideIndex(idx)}
                                    aria-label={`Show testimonial slide ${idx + 1}`}
                                    className={`h-2 cursor-pointer rounded-full transition-all ${
                                        safeSlide === idx
                                            ? "w-7 bg-teal-600 dark:bg-teal-400"
                                            : "w-2 bg-border hover:bg-muted-foreground/50"
                                    }`}
                                />
                            ))}
                        </div>
                    )}
                </>
            )}
        </section>
    );
}
