import Link from "next/link";
import {
    Search,
    ShieldCheck,
    CreditCard,
    Clock,
    Sparkles,
    Stethoscope,
    MapPin,
    ArrowRight,
    Star,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const trustPoints = [
    { icon: ShieldCheck, label: "100% Verified Doctors" },
    { icon: CreditCard, label: "Instant Stripe Booking" },
    { icon: Clock, label: "24/7 Telehealth Access" },
];

export default function Banner() {
    return (
        <section className="relative overflow-hidden py-12 md:py-20">
            
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 left-1/2 -z-10 h-96 w-full max-w-4xl -translate-x-1/2 rounded-full bg-teal-500/10 blur-3xl dark:bg-teal-400/10"
            />

            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
                
                <div className="flex flex-col items-start gap-6 lg:col-span-7">
                    <Badge
                        variant="outline"
                        className="gap-1.5 rounded-full border-teal-200 bg-teal-50 px-3.5 py-1 text-xs font-medium text-teal-700 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-300"
                    >
                        <Sparkles className="h-3.5 w-3.5" />
                        Next-Gen Telehealth &amp; Specialist Booking
                    </Badge>

                    <h1 className="text-4xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl lg:text-6xl">
                        Trusted Specialist Care,{" "}
                        <span className="text-teal-600 dark:text-teal-400">
                            Booked in Minutes
                        </span>
                    </h1>

                    <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                        Connect with verified doctors across top medical departments. Choose
                        in-person or online slots and confirm your appointment instantly
                        with secure Stripe payments.
                    </p>

                    <form
                        action="/doctors"
                        method="GET"
                        className="w-full rounded-2xl border border-border bg-card p-2 shadow-sm"
                    >
                        <div className="grid gap-2 sm:grid-cols-12">
                            <div className="relative flex items-center sm:col-span-5">
                                <Stethoscope className="pointer-events-none absolute left-3 h-4 w-4 text-muted-foreground" />
                                <input
                                    type="text"
                                    name="search"
                                    placeholder="Doctor, specialty, or symptom..."
                                    aria-label="Search doctor, specialty, or symptom"
                                    className="h-11 w-full rounded-xl border border-input bg-background pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
                                />
                            </div>

                            <div className="relative flex items-center sm:col-span-4">
                                <MapPin className="pointer-events-none absolute left-3 h-4 w-4 text-muted-foreground" />
                                <input
                                    type="text"
                                    name="city"
                                    placeholder="Type city (e.g. Dhaka)"
                                    aria-label="Type city"
                                    className="h-11 w-full rounded-xl border border-input bg-background pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
                                />
                            </div>

                            <Button
                                type="submit"
                                className="h-11 w-full rounded-xl bg-teal-600 font-semibold text-white hover:bg-teal-700 sm:col-span-3"
                            >
                                <Search className="mr-2 h-4 w-4" />
                                Search
                            </Button>
                        </div>
                    </form>

                    {/* Secondary Actions */}
                    <div className="flex flex-wrap items-center gap-3">
                        <Button variant="outline" className="rounded-xl">
                            <Link href="/ai-assistant" className="flex items-center gap-2">
                                <Sparkles className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                                Try AI Health Assistant
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </Button>
                        <Link
                            href="/doctors"
                            className="text-sm font-medium text-muted-foreground underline-offset-4 transition hover:text-foreground hover:underline"
                        >
                            Browse all specialists
                        </Link>
                    </div>

                    {/* Trust Points */}
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2">
                        {trustPoints.map(({ icon: Icon, label }) => (
                            <div
                                key={label}
                                className="flex items-center gap-2 text-sm text-muted-foreground"
                            >
                                <Icon className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                                <span>{label}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="lg:col-span-5">
                    <div className="relative rounded-3xl border border-border bg-card p-6 shadow-sm">
                        <div className="mb-5 flex items-center justify-between">
                            <div>
                                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                    Live Availability
                                </p>
                                <h2 className="mt-0.5 text-lg font-bold text-foreground">
                                    Top Specialists Today
                                </h2>
                            </div>
                            <Badge className="bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/15 dark:text-emerald-400">
                                500+ Online
                            </Badge>
                        </div>

                        <div className="space-y-3">
                            {[
                                {
                                    name: "Dr. Mahfuz Rahman",
                                    dept: "Cardiology",
                                    time: "Today, 4:30 PM",
                                    rating: "4.9",
                                    initials: "MR",
                                },
                                {
                                    name: "Dr. Nusrat Jahan",
                                    dept: "Dermatology",
                                    time: "Today, 6:00 PM",
                                    rating: "4.8",
                                    initials: "NJ",
                                },
                                {
                                    name: "Dr. Tanvir Ahmed",
                                    dept: "Pediatrics",
                                    time: "Tomorrow, 10:00 AM",
                                    rating: "4.9",
                                    initials: "TA",
                                },
                            ].map((doc) => (
                                <Link
                                    key={doc.name}
                                    href={`/doctors?specialty=${doc.dept.toLowerCase()}`}
                                    className="flex items-center justify-between rounded-2xl border border-border/70 bg-background p-3.5 transition hover:border-teal-300 hover:bg-muted/50 dark:hover:border-teal-800"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-500/10 text-sm font-bold text-teal-700 dark:text-teal-300">
                                            {doc.initials}
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold text-foreground">
                                                {doc.name}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {doc.dept} &middot; {doc.time}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-xs font-semibold tabular-nums text-amber-700 dark:text-amber-400">
                                        <Star className="h-3 w-3 fill-current" />
                                        {doc.rating}
                                    </div>
                                </Link>
                            ))}
                        </div>

                        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-border pt-4">
                            <div className="rounded-xl bg-muted/60 p-3">
                                <p className="text-xl font-bold tabular-nums text-foreground">
                                    10k+
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Consultations Done
                                </p>
                            </div>
                            <div className="rounded-xl bg-muted/60 p-3">
                                <p className="text-xl font-bold tabular-nums text-foreground">
                                    98.4%
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Patient Satisfaction
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}