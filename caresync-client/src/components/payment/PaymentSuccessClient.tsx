"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, Receipt, XCircle } from "lucide-react";
import { toast } from "sonner";
import {
    verifyStripePaymentAction,
    type VerifiedPaymentSummary,
} from "@/lib/actions/patient/payment.actions";

interface PaymentSuccessClientProps {
    sessionId?: string;
    appointmentId?: string;
}

export default function PaymentSuccessClient({
    sessionId,
    appointmentId,
}: PaymentSuccessClientProps) {
    const [status, setStatus] = useState<"verifying" | "success" | "error">(
        sessionId ? "verifying" : "error"
    );
    const [message, setMessage] = useState<string>(
        sessionId
            ? "Verifying your Stripe payment..."
            : "Missing Stripe session ID."
    );
    const [summary, setSummary] = useState<VerifiedPaymentSummary | null>(null);

    useEffect(() => {
        if (!sessionId) return;
        let cancelled = false;

        verifyStripePaymentAction(sessionId).then((res) => {
            if (cancelled) return;
            if (!res.success || !res.data) {
                setStatus("error");
                setMessage(res.message);
                toast.error(res.message);
                return;
            }

            setStatus("success");
            setMessage(res.message);
            setSummary(res.data);
            toast.success("Payment verified & appointment confirmed!");
        });

        return () => {
            cancelled = true;
        };
    }, [sessionId]);

    if (status === "verifying") {
        return (
            <div className="mx-auto flex max-w-lg flex-col items-center rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
                <Loader2 className="h-10 w-10 animate-spin text-teal-600" />
                <h1 className="mt-4 text-xl font-bold text-foreground">
                    Confirming Payment
                </h1>
                <p className="mt-2 text-sm text-muted-foreground">{message}</p>
            </div>
        );
    }

    if (status === "error") {
        return (
            <div className="mx-auto flex max-w-lg flex-col items-center rounded-2xl border border-rose-500/30 bg-card p-8 text-center shadow-sm">
                <XCircle className="h-12 w-12 text-rose-600" />
                <h1 className="mt-4 text-xl font-bold text-foreground">
                    Verification Issue
                </h1>
                <p className="mt-2 text-sm text-muted-foreground">{message}</p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <Link
                        href="/dashboard/patient/appointments"
                        className="rounded-xl bg-teal-600 px-4 py-2 text-xs font-medium text-white hover:bg-teal-700"
                    >
                        Go to My Appointments
                    </Link>
                    {appointmentId && (
                        <Link
                            href={`/payment/fail?appointmentId=${encodeURIComponent(
                                appointmentId
                            )}`}
                            className="rounded-xl border border-border px-4 py-2 text-xs font-medium text-foreground hover:bg-muted"
                        >
                            Need Help?
                        </Link>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-lg rounded-2xl border border-emerald-500/30 bg-card p-8 shadow-sm">
            <div className="flex flex-col items-center text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-8 w-8" />
                </div>
                <h1 className="mt-4 text-2xl font-bold text-foreground">
                    Payment Successful
                </h1>
                <p className="mt-1.5 text-sm text-muted-foreground">{message}</p>
            </div>

            {summary && (
                <div className="mt-6 space-y-2.5 rounded-xl border border-border bg-muted/40 p-4 text-xs">
                    <div className="flex justify-between gap-2">
                        <span className="text-muted-foreground">Specialist</span>
                        <span className="font-semibold text-foreground">
                            {summary.doctorName || "CareSync Specialist"}
                        </span>
                    </div>
                    {summary.department && (
                        <div className="flex justify-between gap-2">
                            <span className="text-muted-foreground">Department</span>
                            <span className="text-foreground">{summary.department}</span>
                        </div>
                    )}
                    {summary.date && (
                        <div className="flex justify-between gap-2">
                            <span className="text-muted-foreground">Schedule</span>
                            <span className="text-foreground">
                                {summary.date}{" "}
                                {summary.timeRange ? `(${summary.timeRange})` : ""}
                            </span>
                        </div>
                    )}
                    <div className="flex justify-between gap-2">
                        <span className="text-muted-foreground">Amount Paid</span>
                        <span className="font-bold text-teal-600 dark:text-teal-400">
                            {summary.amount.toLocaleString()} {summary.currency}
                        </span>
                    </div>
                    <div className="flex justify-between gap-2">
                        <span className="text-muted-foreground">Transaction ID</span>
                        <span className="font-mono text-[11px] text-foreground">
                            {summary.transactionId}
                        </span>
                    </div>
                    <div className="flex justify-between gap-2">
                        <span className="text-muted-foreground">Booking Status</span>
                        <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-medium text-emerald-700 dark:text-emerald-300">
                            {summary.status} ({summary.paymentStatus})
                        </span>
                    </div>
                </div>
            )}

            <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                    href="/dashboard/patient/appointments"
                    className="rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-medium text-white hover:bg-teal-700"
                >
                    View My Appointments
                </Link>
                <Link
                    href="/dashboard/patient/payments"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-border px-4 py-2.5 text-xs font-medium text-foreground hover:bg-muted"
                >
                    <Receipt className="h-3.5 w-3.5" />
                    Payment History
                </Link>
            </div>
        </div>
    );
}
