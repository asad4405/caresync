import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Privacy Policy | CareSync",
    description: "How CareSync handles patient records, session security, and payments.",
};

export default function PrivacyPage() {
    return (
        <main className="mx-auto max-w-4xl space-y-6 px-4 py-12">
            <h1 className="text-3xl font-bold text-foreground">Privacy Policy</h1>
            <p className="text-sm text-muted-foreground">
                Last updated: December 2026
            </p>
            <div className="space-y-4 rounded-2xl border border-border bg-card p-6 text-sm leading-relaxed text-muted-foreground">
                <p>
                    CareSync collects only the account, symptom triage, and appointment
                    scheduling details required to connect patients with verified medical
                    specialists.
                </p>
                <p>
                    Authentication tokens are secured via BetterAuth JWT/JWKS, and card
                    transactions are processed securely by Stripe without storing raw
                    card numbers on CareSync servers.
                </p>
                <p>
                    Digital prescriptions and consultation notes are accessible strictly to
                    the patient and their assigned treating specialist.
                </p>
            </div>
        </main>
    );
}
