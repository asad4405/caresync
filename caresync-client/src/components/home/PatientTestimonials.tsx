import { Star, Quote, CheckCircle2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const testimonials = [
    {
        name: "Farhana Akter",
        location: "Dhaka",
        department: "Cardiology",
        rating: 5,
        comment:
            "Booking a cardiologist for my father used to take days of phone calls. With CareSync, we found a verified specialist, paid via Stripe, and got the video consultation confirmed in under 5 minutes.",
        initials: "FA",
    },
    {
        name: "Sajidul Islam",
        location: "Chattogram",
        department: "Neurology",
        rating: 5,
        comment:
            "I used the AI Health Assistant first because I wasn't sure which department to visit. It suggested Neurology, and the doctor I booked was punctual, thorough, and super easy to follow up with.",
        initials: "SI",
    },
    {
        name: "Tasnim Rahman",
        location: "Sylhet",
        department: "Pediatrics",
        rating: 5,
        comment:
            "The HD telehealth call worked smoothly even on mobile data. Having our prescription and appointment summary saved in the patient dashboard makes follow-up visits completely stress-free.",
        initials: "TR",
    }
];

export default function PatientTestimonials() {
    return (
        <section className="border-t border-border/60 py-14 md:py-20">
            {/* Section Header */}
            <div className="mx-auto mb-12 flex max-w-2xl flex-col items-center text-center">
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
                    Real experiences from people who booked online and in-person
                    specialist care through CareSync.
                </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
                {testimonials.map((item) => (
                    <div
                        key={item.name}
                        className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md dark:hover:border-teal-800"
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

                            {/* Review Text */}
                            <p className="text-sm leading-relaxed text-muted-foreground">
                                &ldquo;{item.comment}&rdquo;
                            </p>
                        </div>

                        {/* Author Info */}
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
        </section>
    );
}