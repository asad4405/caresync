import Link from "next/link";
import {
    Stethoscope,
    Mail,
    Phone,
    MapPin,
    ShieldCheck,
    Sparkles,
} from "lucide-react";

const quickLinks = [
    { label: "Home", href: "/" },
    { label: "Find Specialists", href: "/doctors" },
    { label: "Clinics & Departments", href: "/#departments" },
    { label: "How It Works", href: "/#how-it-works" },
    { label: "AI Health Assistant", href: "/ai-assistant" },
];

const departments = [
    { label: "Cardiology", href: "/doctors?specialty=cardiology" },
    { label: "Neurology", href: "/doctors?specialty=neurology" },
    { label: "Pediatrics", href: "/doctors?specialty=pediatrics" },
    { label: "Dermatology", href: "/doctors?specialty=dermatology" },
    { label: "Orthopedics", href: "/doctors?specialty=orthopedics" },
];

export default function Footer() {
    return (
        <footer className="mt-10 border-t border-border/70 bg-card/60">
            <div className="mx-auto max-w-7xl px-4 py-12 md:px-6 md:py-16">
                <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
                    
                    <div className="lg:col-span-4">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2.5 font-semibold tracking-tight"
                        >
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600 text-white shadow-sm">
                                <Stethoscope className="h-5 w-5" />
                            </div>
                            <div className="flex flex-col leading-none">
                                <span className="text-lg font-bold text-foreground">
                                    Care
                                    <span className="text-teal-600 dark:text-teal-400">Sync</span>
                                </span>
                                <span className="text-[10px] font-medium text-muted-foreground">
                                    Telehealth &amp; Care
                                </span>
                            </div>
                        </Link>

                        <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
                            Connect with verified medical specialists, get AI-guided health
                            triage, and book in-person or online consultations with instant
                            Stripe payment verification.
                        </p>

                        <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-teal-200/80 bg-teal-50/70 px-3 py-1 text-xs font-medium text-teal-700 dark:border-teal-900 dark:bg-teal-950/50 dark:text-teal-300">
                            <ShieldCheck className="h-3.5 w-3.5" />
                            Verified Healthcare Platform
                        </div>
                    </div>

                    <div className="lg:col-span-3">
                        <h3 className="text-sm font-semibold text-foreground">
                            Quick Links
                        </h3>
                        <ul className="mt-4 space-y-2.5">
                            {quickLinks.map((link) => (
                                <li key={link.href}>
                                    <Link
                                        href={link.href}
                                        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-teal-600 dark:hover:text-teal-400"
                                    >
                                        {link.href === "/ai-assistant" && (
                                            <Sparkles className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                                        )}
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="lg:col-span-2">
                        <h3 className="text-sm font-semibold text-foreground">
                            Departments
                        </h3>
                        <ul className="mt-4 space-y-2.5">
                            {departments.map((dept) => (
                                <li key={dept.href}>
                                    <Link
                                        href={dept.href}
                                        className="text-sm text-muted-foreground transition-colors hover:text-teal-600 dark:hover:text-teal-400"
                                    >
                                        {dept.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="lg:col-span-3">
                        <h3 className="text-sm font-semibold text-foreground">
                            Support &amp; Contact
                        </h3>
                        <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
                            <li className="flex items-start gap-2.5">
                                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" />
                                <span>Dhaka, Bangladesh</span>
                            </li>
                            <li className="flex items-center gap-2.5">
                                <Phone className="h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" />
                                <a
                                    href="tel:+8801700000000"
                                    className="transition-colors hover:text-foreground"
                                >
                                    +880 1700-000000
                                </a>
                            </li>
                            <li className="flex items-center gap-2.5">
                                <Mail className="h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" />
                                <a
                                    href="mailto:support@caresync.health"
                                    className="transition-colors hover:text-foreground"
                                >
                                    support@caresync.health
                                </a>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-border/70 pt-6 text-xs text-muted-foreground sm:flex-row">
                    <p>&copy; 2026 CareSync. All rights reserved.</p>
                    <div className="flex flex-wrap items-center gap-5">
                        <Link
                            href="/privacy"
                            className="transition-colors hover:text-foreground"
                        >
                            Privacy Policy
                        </Link>
                        <Link
                            href="/terms"
                            className="transition-colors hover:text-foreground"
                        >
                            Terms of Service
                        </Link>
                        <Link
                            href="/contact"
                            className="transition-colors hover:text-foreground"
                        >
                            Help Center
                        </Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}