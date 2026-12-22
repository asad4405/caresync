import type { Metadata } from "next";
import { AlertTriangle, Clock, Mail, MapPin, Phone } from "lucide-react";
import ContactFormClient from "@/components/contact/ContactFormClient";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
    title: "Contact & Support | CareSync",
    description:
        "Reach CareSync patient support, emergency helplines, and clinic coordination centers.",
};

export default function ContactPage() {
    return (
        <main className="mx-auto max-w-6xl space-y-10 px-4 py-12">
            <div className="space-y-2">
                <Badge
                    variant="outline"
                    className="rounded-full border-teal-200 bg-teal-50 px-3.5 py-1 text-xs font-medium text-teal-700 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-300"
                >
                    24/7 Care Coordination
                </Badge>
                <h1 className="text-3xl font-bold tracking-tight text-foreground">
                    Contact CareSync Support
                </h1>
                <p className="max-w-2xl text-sm text-muted-foreground">
                    Get help with specialist bookings, payment verification, or clinic
                    onboarding.
                </p>
            </div>

            <div className="grid gap-8 lg:grid-cols-12">
                <div className="space-y-5 lg:col-span-5">
                    <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-5">
                        <div className="flex items-center gap-2 text-sm font-semibold text-rose-700 dark:text-rose-300">
                            <AlertTriangle className="h-4 w-4" />
                            Emergency Medical Helpline
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-rose-800/90 dark:text-rose-200/90">
                            For life-threatening emergencies, chest pain, or severe trauma,
                            call national emergency services immediately:
                        </p>
                        <p className="mt-2 text-xl font-bold text-rose-700 dark:text-rose-300">
                            999 / +880 1700-999111
                        </p>
                    </div>

                    <div className="space-y-4 rounded-2xl border border-border bg-card p-5 text-sm shadow-xs">
                        <h2 className="font-semibold text-foreground">
                            Support Hotlines &amp; Office
                        </h2>
                        <div className="space-y-3 text-xs text-muted-foreground">
                            <p className="flex items-center gap-2.5">
                                <Phone className="h-4 w-4 shrink-0 text-teal-600" />
                                <span>Patient Desk: +880 1700-000000</span>
                            </p>
                            <p className="flex items-center gap-2.5">
                                <Mail className="h-4 w-4 shrink-0 text-teal-600" />
                                <span>support@caresync.health</span>
                            </p>
                            <p className="flex items-center gap-2.5">
                                <Clock className="h-4 w-4 shrink-0 text-teal-600" />
                                <span>Support Hours: 24/7 Live Care Desk</span>
                            </p>
                            <p className="flex items-start gap-2.5">
                                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                                <span>House 18, Road 27, Dhanmondi, Dhaka 1209, Bangladesh</span>
                            </p>
                        </div>
                    </div>

                    {/* Interactive Map */}
                    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
                        <iframe
                            title="CareSync Dhaka Medical Hub Map"
                            src="https://www.openstreetmap.org/export/embed.html?bbox=90.365%2C23.735%2C90.395%2C23.758&layer=mapnik"
                            className="h-56 w-full border-0"
                            loading="lazy"
                        />
                    </div>
                </div>

                <div className="lg:col-span-7">
                    <ContactFormClient />
                </div>
            </div>
        </main>
    );
}
