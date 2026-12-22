import Link from "next/link";
import {
    ArrowUpRight,
    Baby,
    Bone,
    Brain,
    HeartPulse,
    Sparkles,
    Stethoscope,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

const departments = [
    {
        name: "Cardiology",
        summary: "Heart health, hypertension, ECG reviews, and preventive cardiac care.",
        conditions: "Chest pain · Blood pressure · Arrhythmia",
        icon: HeartPulse,
    },
    {
        name: "Neurology",
        summary: "Comprehensive care for migraines, nerve disorders, and stroke recovery.",
        conditions: "Migraine · Vertigo · Neuropathy",
        icon: Brain,
    },
    {
        name: "Pediatrics",
        summary: "Child wellness checkups, immunization guidance, and pediatric fever care.",
        conditions: "Child fever · Growth · Nutrition",
        icon: Baby,
    },
    {
        name: "Dermatology",
        summary: "Evidence-based treatment for skin allergies, eczema, acne, and hair care.",
        conditions: "Eczema · Acne · Skin rash",
        icon: Sparkles,
    },
    {
        name: "Orthopedics",
        summary: "Joint pain management, sports injuries, spine care, and fracture follow-ups.",
        conditions: "Back pain · Knee injury · Arthritis",
        icon: Bone,
    },
    {
        name: "General Medicine",
        summary: "Primary consultations, fever triage, diabetes management, and lab reviews.",
        conditions: "Fever · Diabetes · General checkup",
        icon: Stethoscope,
    },
];

export default function BrowseDepartments() {
    return (
        <section
            id="departments"
            className="scroll-mt-20 border-t border-border/60 py-14 md:py-20"
        >
            <div className="mx-auto mb-12 flex max-w-2xl flex-col items-center text-center">
                <Badge
                    variant="outline"
                    className="mb-3 rounded-full border-teal-200 bg-teal-50 px-3.5 py-1 text-xs font-medium text-teal-700 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-300"
                >
                    Browse by Department
                </Badge>
                <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                    Find Care by{" "}
                    <span className="text-teal-600 dark:text-teal-400">
                        Medical Specialty
                    </span>
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                    Select a clinical department to explore verified specialists, compare
                    consultation fees, and book an available slot.
                </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {departments.map(({ name, summary, conditions, icon: Icon }) => (
                    <Link
                        key={name}
                        href={`/doctors?department=${encodeURIComponent(name)}`}
                        className="group flex h-full flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md dark:hover:border-teal-800"
                    >
                        <div>
                            <div className="mb-4 flex items-center justify-between">
                                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-500/10 text-teal-600 transition-colors group-hover:bg-teal-600 group-hover:text-white dark:text-teal-400">
                                    <Icon className="h-5 w-5" />
                                </div>
                                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors group-hover:border-teal-500/50 group-hover:text-teal-600 dark:group-hover:text-teal-400">
                                    <ArrowUpRight className="h-4 w-4" />
                                </span>
                            </div>

                            <h3 className="text-lg font-semibold text-foreground">
                                {name}
                            </h3>
                            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                                {summary}
                            </p>
                        </div>

                        <p className="mt-5 border-t border-border/70 pt-3 text-xs font-medium text-teal-700 dark:text-teal-400">
                            {conditions}
                        </p>
                    </Link>
                ))}
            </div>
        </section>
    );
}
