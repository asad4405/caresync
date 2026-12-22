import { Suspense } from "react";
import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { markPaymentFailedAction } from "@/lib/actions/patient/payment.actions";

interface PaymentFailPageProps {
    searchParams: Promise<{ appointmentId?: string; reason?: string }>;
}

async function PaymentFailContent({ searchParams }: PaymentFailPageProps) {
    const { appointmentId, reason } = await searchParams;

    if (appointmentId) {
        await markPaymentFailedAction(appointmentId);
    }

    return (
        <div className="mx-auto flex max-w-lg flex-col items-center rounded-2xl border border-rose-500/30 bg-card p-8 text-center shadow-sm">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-600 dark:text-rose-400">
                <AlertCircle className="h-8 w-8" />
            </div>
            <h1 className="mt-4 text-2xl font-bold text-foreground">
                Payment Failed
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
                {reason ||
                    "Your Stripe card payment could not be completed. Your slot reservation is still pending—you can retry payment from My Appointments."}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                    href="/dashboard/patient/appointments"
                    className="rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-medium text-white hover:bg-teal-700"
                >
                    Retry from My Appointments
                </Link>
                <Link
                    href="/doctors"
                    className="rounded-xl border border-border px-4 py-2.5 text-xs font-medium text-foreground hover:bg-muted"
                >
                    Browse Specialists
                </Link>
            </div>
        </div>
    );
}

export default function PaymentFailPage({
    searchParams,
}: PaymentFailPageProps) {
    return (
        <main className="mx-auto flex min-h-[calc(100vh-14rem)] max-w-4xl items-center justify-center px-4 py-12">
            <Suspense
                fallback={
                    <div className="h-60 w-full max-w-lg animate-pulse rounded-2xl border border-border bg-card" />
                }
            >
                <PaymentFailContent searchParams={searchParams} />
            </Suspense>
        </main>
    );
}
