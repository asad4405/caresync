import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Terms of Service | CareSync",
    description: "Terms of use for CareSync telehealth and specialist booking.",
};

export default function TermsPage() {
    return (
        <main className="mx-auto max-w-4xl space-y-6 px-4 py-12">
            <h1 className="text-3xl font-bold text-foreground">Terms of Service</h1>
            <p className="text-sm text-muted-foreground">
                Last updated: December 2026
            </p>
            <div className="space-y-4 rounded-2xl border border-border bg-card p-6 text-sm leading-relaxed text-muted-foreground">
                <p>
                    CareSync provides specialist discovery, consultation scheduling, and
                    preliminary AI symptom guidance. AI suggestions are informational and
                    do not constitute medical diagnosis or emergency care.
                </p>
                <p>
                    Pending unpaid bookings may be cancelled from the Patient Dashboard,
                    while confirmed consultations require direct clinic coordination for
                    rescheduling.
                </p>
                <p>
                    Operators (Doctors &amp; Clinics) must maintain valid medical
                    registration credentials and accurate slot availability.
                </p>
            </div>
        </main>
    );
}
