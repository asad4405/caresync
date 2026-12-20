import {
    ShieldCheck,
    CreditCard,
    Clock,
    FileText,
    Video,
    Headphones,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";

const features = [
    {
        title: "100% Verified Doctors",
        description:
            "Every specialist is manually reviewed for valid medical credentials, licensing, and active clinical practice.",
        icon: ShieldCheck,
    },
    {
        title: "Instant Stripe Payments",
        description:
            "Confirm appointments immediately with encrypted checkout and transparent consultation fees—no hidden charges.",
        icon: CreditCard,
    },
    {
        title: "Real-Time Slot Booking",
        description:
            "See live availability for both online video visits and in-person clinic chambers with zero double-booking.",
        icon: Clock,
    },
    {
        title: "HD Telehealth Consultations",
        description:
            "Connect face-to-face with your doctor from home on desktop or mobile with clear audio and video.",
        icon: Video,
    },
    {
        title: "Digital Health Records",
        description:
            "Keep all your booking history, prescriptions, and follow-up summaries organized securely in one dashboard.",
        icon: FileText,
    },
    {
        title: "24/7 Patient Support",
        description:
            "Need help rescheduling or choosing a department? Our dedicated care coordinators are always ready to assist.",
        icon: Headphones,
    },
];

const stats = [
    { value: "500+", label: "Verified Specialists" },
    { value: "10k+", label: "Completed Consultations" },
    { value: "25+", label: "Medical Departments" },
    { value: "98.4%", label: "Patient Satisfaction" },
];

export default function WhyChooseUs() {
    return (
        <section className="border-t border-border/60 py-14 md:py-20">
            
            <div className="mx-auto mb-12 flex max-w-2xl flex-col items-center text-center">
                <Badge
                    variant="outline"
                    className="mb-3 rounded-full border-teal-200 bg-teal-50 px-3.5 py-1 text-xs font-medium text-teal-700 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-300"
                >
                    Why Choose CareSync
                </Badge>
                <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                    Built for{" "}
                    <span className="text-teal-600 dark:text-teal-400">
                        Safe, Seamless Care
                    </span>
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                    Everything you need to discover trusted doctors, manage appointments,
                    and stay on top of your health—in one modern platform.
                </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {features.map(({ title, description, icon: Icon }) => (
                    <div
                        key={title}
                        className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md dark:hover:border-teal-800"
                    >
                        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400">
                            <Icon className="h-5 w-5" />
                        </div>
                        <h3 className="text-base font-semibold text-foreground">{title}</h3>
                        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                            {description}
                        </p>
                    </div>
                ))}
            </div>

            <div className="mt-10 grid grid-cols-2 gap-4 rounded-2xl border border-border bg-card p-6 shadow-xs sm:grid-cols-4">
                {stats.map(({ value, label }) => (
                    <div key={label} className="text-center">
                        <p className="text-2xl font-bold tabular-nums text-teal-600 sm:text-3xl dark:text-teal-400">
                            {value}
                        </p>
                        <p className="mt-1 text-xs font-medium text-muted-foreground sm:text-sm">
                            {label}
                        </p>
                    </div>
                ))}
            </div>
        </section>
    );
}