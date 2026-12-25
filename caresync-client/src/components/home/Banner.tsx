import { Suspense } from "react";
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
} from "lucide-react";

import BannerTopSpecialists, {
    BannerTopSpecialistsSkeleton,
} from "@/components/home/BannerTopSpecialists";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const trustPoints = [
    { icon: ShieldCheck, label: "100% Verified Doctors" },
    { icon: CreditCard, label: "Instant Stripe Booking" },
    { icon: Clock, label: "24/7 Telehealth Access" },
];

export default function Banner() {
    return (
        <section className="relative overflow-x-clip py-8 sm:py-12 md:py-20">
            
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 left-1/2 -z-10 h-96 w-full max-w-4xl -translate-x-1/2 rounded-full bg-teal-500/10 blur-3xl dark:bg-teal-400/10"
            />

            <div className="grid items-center gap-8 sm:gap-10 lg:grid-cols-12 lg:gap-12">
                
                <div className="min-w-0 flex flex-col items-start gap-5 sm:gap-6 lg:col-span-7">
                    <Badge
                        variant="outline"
                        className="max-w-full gap-1.5 rounded-full border-teal-200 bg-teal-50 px-3.5 py-1 text-xs font-medium text-teal-700 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-300"
                    >
                        <Sparkles className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">
                            Next-Gen Telehealth &amp; Specialist Booking
                        </span>
                    </Badge>

                    <h1 className="text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl lg:text-6xl">
                        Trusted Specialist Care,{" "}
                        <span className="text-teal-600 dark:text-teal-400">
                            Booked in Minutes
                        </span>
                    </h1>

                    <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base lg:text-lg">
                        Connect with verified doctors across top medical departments. Choose
                        in-person or online slots and confirm your appointment instantly
                        with secure Stripe payments.
                    </p>

                    <form
                        action="/doctors"
                        method="GET"
                        className="w-full min-w-0 rounded-2xl border border-border bg-card p-2 shadow-sm"
                    >
                        <div className="grid min-w-0 gap-2 sm:grid-cols-12">
                            <div className="relative flex min-w-0 items-center sm:col-span-5">
                                <Stethoscope className="pointer-events-none absolute left-3 h-4 w-4 text-muted-foreground" />
                                <input
                                    type="text"
                                    name="search"
                                    placeholder="Doctor, specialty, or symptom..."
                                    aria-label="Search doctor, specialty, or symptom"
                                    className="h-11 w-full min-w-0 rounded-xl border border-input bg-background pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
                                />
                            </div>

                            <div className="relative flex min-w-0 items-center sm:col-span-4">
                                <MapPin className="pointer-events-none absolute left-3 h-4 w-4 text-muted-foreground" />
                                <input
                                    type="text"
                                    name="city"
                                    placeholder="Type city (e.g. Dhaka)"
                                    aria-label="Type city"
                                    className="h-11 w-full min-w-0 rounded-xl border border-input bg-background pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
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
                    <div className="flex w-full flex-wrap items-center gap-3">
                        <Button variant="outline" className="rounded-xl">
                            <Link href="/ai-assistant" className="flex items-center gap-2">
                                <Sparkles className="h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" />
                                Try AI Health Assistant
                                <ArrowRight className="h-4 w-4 shrink-0" />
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
                    <div className="flex w-full flex-wrap items-center gap-x-5 gap-y-2 pt-1 sm:gap-x-6 sm:pt-2">
                        {trustPoints.map(({ icon: Icon, label }) => (
                            <div
                                key={label}
                                className="flex items-center gap-2 text-xs text-muted-foreground sm:text-sm"
                            >
                                <Icon className="h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" />
                                <span>{label}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="min-w-0 w-full lg:col-span-5">
                    <Suspense fallback={<BannerTopSpecialistsSkeleton />}>
                        <BannerTopSpecialists />
                    </Suspense>
                </div>
            </div>
        </section>
    );
}