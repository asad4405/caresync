import type { Metadata } from "next";
import Link from "next/link";
import {
    Award,
    Building2,
    HeartPulse,
    ShieldCheck,
    Stethoscope,
    Target,
    Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
    title: "About Us | CareSync",
    description:
        "Learn about CareSync's clinical mission, medical advisory board, partner hospitals, and verified specialist standards.",
};

const advisoryTeam = [
    {
        name: "Prof. Dr. Kamal Uddin",
        role: "Chief Medical Advisor · Cardiology",
        credentials: "MBBS, FCPS, FACC · 22 yrs clinical experience",
    },
    {
        name: "Dr. Sabrina Rahman",
        role: "Telehealth Quality Lead · Internal Medicine",
        credentials: "MBBS, MD · Digital Care Protocol Specialist",
    },
    {
        name: "Dr. Arifur Chowdhury",
        role: "Patient Safety & Triage Advisor · Neurology",
        credentials: "MBBS, MD (Neurology) · Clinical Governance",
    },
];

const partnerCenters = [
    {
        name: "CareSync Heart & Vascular Center",
        city: "Dhanmondi, Dhaka",
        focus: "Cardiology, ECG & Echocardiography",
    },
    {
        name: "Metro Care Diagnostic & Clinic",
        city: "Banani, Dhaka",
        focus: "Multi-specialty Outpatient & Lab Diagnostics",
    },
    {
        name: "Chattogram Crescent Medical Hub",
        city: "GEC Circle, Chattogram",
        focus: "Neurology, Pediatrics & Orthopedics",
    },
];

const clinicalStandards = [
    {
        title: "BMDC Credential Verification",
        description:
            "Every specialist profile is manually audited against registration credentials and submitted medical licenses before going live.",
        icon: ShieldCheck,
    },
    {
        title: "Guaranteed Slot Integrity",
        description:
            "Real-time conflict checking eliminates double-booking so both in-person chamber visits and online telehealth calls start on time.",
        icon: Target,
    },
    {
        title: "Encrypted Records & Receipts",
        description:
            "Consultation histories, digital prescriptions, and Stripe payment invoices remain organized securely inside your CareSync dashboard.",
        icon: Award,
    },
];

export default function AboutPage() {
    return (
        <main className="mx-auto max-w-6xl space-y-14 px-4 py-12">
            {/* Hero */}
            <section className="space-y-4 text-center">
                <Badge
                    variant="outline"
                    className="mx-auto gap-1.5 rounded-full border-teal-200 bg-teal-50 px-3.5 py-1 text-xs font-medium text-teal-700 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-300"
                >
                    <Stethoscope className="h-3.5 w-3.5" />
                    About CareSync
                </Badge>
                <h1 className="mx-auto max-w-3xl text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                    Making Verified Specialist Healthcare{" "}
                    <span className="text-teal-600 dark:text-teal-400">
                        Transparent &amp; Accessible
                    </span>
                </h1>
                <p className="mx-auto max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                    CareSync connects patients with verified medical specialists and partner
                    clinics across Bangladesh—combining live slot availability, AI-guided
                    health triage, and secure digital payments in one unified ecosystem.
                </p>
            </section>

            {/* Vision & Mission */}
            <section className="grid gap-6 md:grid-cols-2">
                <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
                    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400">
                        <HeartPulse className="h-5 w-5" />
                    </div>
                    <h2 className="text-lg font-semibold text-foreground">Our Mission</h2>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        Eliminate long clinic queues, unclear consultation fees, and
                        fragmented medical records by empowering patients to discover trusted
                        specialists, confirm slots instantly, and store digital prescriptions
                        in one place.
                    </p>
                </div>

                <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
                    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400">
                        <Users className="h-5 w-5" />
                    </div>
                    <h2 className="text-lg font-semibold text-foreground">Our Vision</h2>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        Build a reliable digital healthcare bridge where patients receive
                        timely triage guidance, doctors manage their chambers effortlessly,
                        and clinical quality remains transparent across every consultation.
                    </p>
                </div>
            </section>

            {/* Core Clinical Standards */}
            <section className="space-y-6">
                <div>
                    <h2 className="text-2xl font-bold text-foreground">
                        Core Clinical Standards
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Every specialist and clinic on CareSync adheres to strict clinical
                        and operational safeguards.
                    </p>
                </div>
                <div className="grid gap-5 md:grid-cols-3">
                    {clinicalStandards.map(({ title, description, icon: Icon }) => (
                        <div
                            key={title}
                            className="rounded-2xl border border-border bg-card p-5 shadow-xs"
                        >
                            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400">
                                <Icon className="h-5 w-5" />
                            </div>
                            <h3 className="text-base font-semibold text-foreground">
                                {title}
                            </h3>
                            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                                {description}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Healthcare Advisory Team */}
            <section className="space-y-6">
                <div>
                    <h2 className="text-2xl font-bold text-foreground">
                        Healthcare Advisory Team
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Senior clinicians guiding our triage safety rules and verification
                        standards.
                    </p>
                </div>
                <div className="grid gap-5 md:grid-cols-3">
                    {advisoryTeam.map((advisor) => (
                        <div
                            key={advisor.name}
                            className="rounded-2xl border border-border bg-card p-5 shadow-xs"
                        >
                            <p className="text-base font-semibold text-foreground">
                                {advisor.name}
                            </p>
                            <p className="mt-1 text-xs font-medium text-teal-600 dark:text-teal-400">
                                {advisor.role}
                            </p>
                            <p className="mt-3 text-xs text-muted-foreground">
                                {advisor.credentials}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Partner Medical Centers */}
            <section className="space-y-6">
                <div>
                    <h2 className="text-2xl font-bold text-foreground">
                        Partner Medical Centers
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Accredited chambers and diagnostic centers integrated with CareSync.
                    </p>
                </div>
                <div className="grid gap-5 md:grid-cols-3">
                    {partnerCenters.map((center) => (
                        <div
                            key={center.name}
                            className="rounded-2xl border border-border bg-card p-5 shadow-xs"
                        >
                            <div className="mb-2 flex items-center gap-2 text-teal-600 dark:text-teal-400">
                                <Building2 className="h-4 w-4" />
                                <span className="text-xs font-medium">{center.city}</span>
                            </div>
                            <h3 className="text-base font-semibold text-foreground">
                                {center.name}
                            </h3>
                            <p className="mt-1.5 text-xs text-muted-foreground">
                                {center.focus}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-muted/40 p-6">
                <div>
                    <h3 className="text-base font-semibold text-foreground">
                        Ready to book a verified consultation?
                    </h3>
                    <p className="text-xs text-muted-foreground">
                        Browse specialists or try our AI Health Assistant first.
                    </p>
                </div>
                <div className="flex flex-wrap gap-3">
                    <Link
                        href="/ai-assistant"
                        className="rounded-xl border border-border bg-background px-4 py-2 text-xs font-medium text-foreground hover:bg-muted"
                    >
                        AI Health Assistant
                    </Link>
                    <Link
                        href="/doctors"
                        className="rounded-xl bg-teal-600 px-4 py-2 text-xs font-medium text-white hover:bg-teal-700"
                    >
                        Find Specialists
                    </Link>
                </div>
            </div>
        </main>
    );
}
