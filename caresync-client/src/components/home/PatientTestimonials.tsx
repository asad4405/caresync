"use client";

import { useState } from "react";
import {
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Quote,
    Star,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

const testimonials = [
    {
        name: "Farhana Akter",
        location: "Dhaka",
        department: "Cardiology",
        rating: 5,
        comment:
            "Booking a cardiologist for my father used to take days of phone calls. With CareSync, we found a verified specialist, completed checkout, and got the video consultation confirmed in under 5 minutes.",
        initials: "FA",
    },
    {
        name: "Sajidul Islam",
        location: "Chattogram",
        department: "Neurology",
        rating: 5,
        comment:
            "I used the AI Health Assistant first because I wasn't sure which department to visit. It suggested Neurology, and the doctor I booked was punctual, thorough, and easy to follow up with.",
        initials: "SI",
    },
    {
        name: "Tasnim Rahman",
        location: "Sylhet",
        department: "Pediatrics",
        rating: 5,
        comment:
            "The telehealth consultation worked smoothly even on mobile data. Having our digital prescription and appointment summary saved in the patient dashboard makes follow-up visits stress-free.",
        initials: "TR",
    },
    {
        name: "Nafis Chowdhury",
        location: "Rajshahi",
        department: "Dermatology",
        rating: 5,
        comment:
            "Transparent consultation fees and verified chamber timings saved me a long wait at the clinic. The slot I picked started right on time and the digital prescription was ready immediately.",
        initials: "NC",
    },
    {
        name: "Maliha Tabassum",
        location: "Khulna",
        department: "Orthopedics",
        rating: 5,
        comment:
            "My mother needed an orthopedic follow-up after her knee injury. Being able to filter specialists by location and fee helped us choose the right doctor within minutes.",
        initials: "MT",
    },
    {
        name: "Rafiqul Hasan",
        location: "Dhaka",
        department: "General Medicine",
        rating: 5,
        comment:
            "Everything from symptom notes before the visit to downloadable follow-up advice is well organized. CareSync makes managing family consultations genuinely effortless.",
        initials: "RH",
    },
];

const PAGE_SIZE = 3;

export default function PatientTestimonials() {
    const totalSlides = Math.ceil(testimonials.length / PAGE_SIZE);
    const [slideIndex, setSlideIndex] = useState(0);

    const visibleTestimonials = testimonials.slice(
        slideIndex * PAGE_SIZE,
        slideIndex * PAGE_SIZE + PAGE_SIZE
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
                        Real experiences from patients who booked online and in-person
                        specialist care through CareSync.
                    </p>
                </div>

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
            </div>

            <div className="grid gap-6 md:grid-cols-3">
                {visibleTestimonials.map((item) => (
                    <div
                        key={item.name}
                        className="flex h-full flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md dark:hover:border-teal-800"
                    >
                        <div>
                            <div className="mb-4 flex items-center justify-between">
                                <div
                                    className="flex items-center gap-0.5 text-amber-500"
                                    aria-label={`${item.rating} out of 5 stars`}
                                >
                                    {Array.from({ length: item.rating }).map((_, idx) => (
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
                            <div className="flex items-center gap-3">
                                <Avatar className="h-10 w-10">
                                    <AvatarFallback className="bg-teal-500/10 text-xs font-semibold text-teal-700 dark:text-teal-300">
                                        {item.initials}
                                    </AvatarFallback>
                                </Avatar>
                                <div>
                                    <p className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                                        {item.name}
                                        <CheckCircle2
                                            className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400"
                                            aria-hidden="true"
                                        />
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {item.location} &middot; {item.department}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-8 flex items-center justify-center gap-2">
                {Array.from({ length: totalSlides }).map((_, idx) => (
                    <button
                        key={idx}
                        type="button"
                        onClick={() => setSlideIndex(idx)}
                        aria-label={`Show testimonial slide ${idx + 1}`}
                        className={`h-2 cursor-pointer rounded-full transition-all ${
                            slideIndex === idx
                                ? "w-7 bg-teal-600 dark:bg-teal-400"
                                : "w-2 bg-border hover:bg-muted-foreground/50"
                        }`}
                    />
                ))}
            </div>
        </section>
    );
}
