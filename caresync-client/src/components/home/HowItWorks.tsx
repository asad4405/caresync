import Link from "next/link";
import {
    Search,
    CalendarCheck2,
    CreditCard,
    Video,
    ArrowRight,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const steps = [
    {
        step: "01",
        title: "Search Specialist",
        description:
            "Find verified doctors by specialty, city, or symptom—or let our AI Health Assistant guide you to the right department.",
        icon: Search,
    },
    {
        step: "02",
        title: "Pick a Time Slot",
        description:
            "View real-time availability and choose an in-person clinic visit or an online telehealth slot that fits your schedule.",
        icon: CalendarCheck2,
    },
    {
        step: "03",
        title: "Secure Payment",
        description:
            "Confirm your appointment instantly with encrypted Stripe checkout and receive an automated booking confirmation.",
        icon: CreditCard,
    },
    {
        step: "04",
        title: "Consult & Follow Up",
        description:
            "Join your video consultation or visit the clinic on time, then access your digital summary and follow-up details anytime.",
        icon: Video,
    },
];

export default function HowItWorks() {
    return (
        <section
            id="how-it-works"
            className="scroll-mt-20 border-t border-border/60 py-14 md:py-20"
        >
            {/* Section Header */}
            <div className="mx-auto mb-12 flex max-w-2xl flex-col items-center text-center">
                <Badge
                    variant="outline"
                    className="mb-3 rounded-full border-teal-200 bg-teal-50 px-3.5 py-1 text-xs font-medium text-teal-700 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-300"
                >
                    Simple 4-Step Process
                </Badge>
                <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                    How{" "}
                    <span className="text-teal-600 dark:text-teal-400">CareSync</span>{" "}
                    Works
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                    Book trusted medical specialists without waiting in long queues. From
                    finding the right doctor to your consultation, everything takes just a
                    few minutes.
                </p>
            </div>

            {/* Steps Grid */}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {steps.map(({ step, title, description, icon: Icon }) => (
                    <div
                        key={step}
                        className="group relative flex flex-col rounded-2xl border border-border bg-card p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md dark:hover:border-teal-800"
                    >
                        {/* Top Row: Icon + Step Number */}
                        <div className="mb-5 flex items-center justify-between">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-500/10 text-teal-600 transition-colors group-hover:bg-teal-600 group-hover:text-white dark:text-teal-400 dark:group-hover:bg-teal-500 dark:group-hover:text-slate-950">
                                <Icon className="h-5 w-5" />
                            </div>
                            <span className="text-3xl font-bold tabular-nums text-muted-foreground/25 transition-colors group-hover:text-teal-600/40 dark:group-hover:text-teal-400/40">
                                {step}
                            </span>
                        </div>

                        {/* Content */}
                        <h3 className="text-lg font-semibold text-foreground">{title}</h3>
                        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                            {description}
                        </p>
                    </div>
                ))}
            </div>

            {/* Bottom CTA */}
            <div className="mt-10 flex justify-center">
                <Button
                    size="lg"
                    className="rounded-xl bg-teal-600 px-6 font-semibold text-white hover:bg-teal-700"
                >
                    <Link href="/doctors" className="flex items-center gap-2">
                        Find a Specialist Now
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                </Button>
            </div>
        </section>
    );
}