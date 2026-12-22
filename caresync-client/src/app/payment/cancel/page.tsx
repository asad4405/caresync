import Link from "next/link";
import { Ban } from "lucide-react";

export default function PaymentCancelPage() {
    return (
        <main className="mx-auto flex min-h-[calc(100vh-14rem)] max-w-4xl items-center justify-center px-4 py-12">
            <div className="mx-auto flex max-w-lg flex-col items-center rounded-2xl border border-amber-500/30 bg-card p-8 text-center shadow-sm">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                    <Ban className="h-8 w-8" />
                </div>
                <h1 className="mt-4 text-2xl font-bold text-foreground">
                    Payment Cancelled
                </h1>
                <p className="mt-2 text-sm text-muted-foreground">
                    You cancelled the Stripe checkout before completing payment. Your
                    pending appointment can be paid later or cancelled from My
                    Appointments.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <Link
                        href="/dashboard/patient/appointments"
                        className="rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-medium text-white hover:bg-teal-700"
                    >
                        Go to My Appointments
                    </Link>
                    <Link
                        href="/doctors"
                        className="rounded-xl border border-border px-4 py-2.5 text-xs font-medium text-foreground hover:bg-muted"
                    >
                        Find Specialists
                    </Link>
                </div>
            </div>
        </main>
    );
}
