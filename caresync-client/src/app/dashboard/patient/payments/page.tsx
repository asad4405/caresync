import { Suspense } from "react";
import Link from "next/link";
import { CreditCard } from "lucide-react";
import DownloadReceiptButton from "@/components/dashboard/patient/DownloadReceiptButton";
import {
    getMyPaymentsAction,
    type PaymentTxStatus,
} from "@/lib/actions/patient/payment.actions";

const TX_BADGE: Record<PaymentTxStatus, string> = {
    Paid: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300",
    Pending: "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
    Failed: "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300",
    Refunded: "bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300",
};

async function PaymentHistoryContent() {
    const { success, message, data: payments } = await getMyPaymentsAction();

    const totalPaid = payments
        .filter((p) => p.status === "Paid")
        .reduce((sum, p) => sum + (p.amount || 0), 0);

    return (
        <>
            <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
                    <p className="text-xs font-medium text-muted-foreground">
                        Total Transactions
                    </p>
                    <p className="mt-1.5 text-2xl font-bold tabular-nums text-foreground">
                        {payments.length}
                    </p>
                </div>
                <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
                    <p className="text-xs font-medium text-muted-foreground">
                        Total Paid
                    </p>
                    <p className="mt-1.5 text-2xl font-bold tabular-nums text-teal-600 dark:text-teal-400">
                        ৳{totalPaid.toLocaleString()}
                    </p>
                </div>
            </div>

            {!success && message && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-400">
                    {message}
                </div>
            )}

            {payments.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border p-10 text-center">
                    <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400">
                        <CreditCard className="h-5 w-5" />
                    </div>
                    <p className="text-sm font-medium text-foreground">
                        No payment records yet
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                        Completed Stripe consultation payments will appear here with
                        downloadable receipts.
                    </p>
                    <Link
                        href="/dashboard/patient/appointments"
                        className="mt-4 inline-flex items-center rounded-xl bg-teal-600 px-4 py-2 text-xs font-medium text-white hover:bg-teal-700"
                    >
                        View Appointments
                    </Link>
                </div>
            ) : (
                <div className="overflow-x-auto rounded-2xl border border-border bg-card">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-border text-xs text-muted-foreground">
                            <tr>
                                <th className="px-4 py-3">Specialist</th>
                                <th className="px-4 py-3">Transaction Ref</th>
                                <th className="px-4 py-3">Provider</th>
                                <th className="px-4 py-3">Amount</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3">Date</th>
                                <th className="px-4 py-3 text-right">Receipt</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {payments.map((tx) => (
                                <tr key={tx._id}>
                                    <td className="px-4 py-3">
                                        <p className="font-medium text-foreground">
                                            {tx.doctorName || "Consultation"}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {tx.department || "-"}
                                            {tx.date ? ` · ${tx.date}` : ""}
                                        </p>
                                    </td>
                                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                                        {tx.paymentIntentId || tx.stripeSessionId || tx._id}
                                    </td>
                                    <td className="px-4 py-3 text-xs">
                                        {tx.provider ?? "Stripe"}
                                    </td>
                                    <td className="px-4 py-3 font-semibold text-foreground">
                                        {tx.amount.toLocaleString()} {tx.currency ?? "BDT"}
                                    </td>
                                    <td className="px-4 py-3">
                                        <span
                                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${TX_BADGE[tx.status]}`}
                                        >
                                            {tx.status}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-xs text-muted-foreground">
                                        {new Date(tx.createdAt).toLocaleDateString()}
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        {tx.status === "Paid" ? (
                                            <DownloadReceiptButton tx={tx} />
                                        ) : (
                                            <span className="text-xs text-muted-foreground">
                                                —
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </>
    );
}

export default function PatientPaymentsPage() {
    return (
        <div className="space-y-6 p-2 md:p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold text-foreground">
                        Payment History
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Review your Stripe consultation payments and download receipts.
                    </p>
                </div>
                <Link
                    href="/dashboard/patient/appointments"
                    className="rounded-xl border border-border px-4 py-2 text-xs font-medium text-foreground hover:bg-muted"
                >
                    My Appointments
                </Link>
            </div>

            <Suspense
                fallback={
                    <div className="h-64 animate-pulse rounded-2xl border border-border bg-card" />
                }
            >
                <PaymentHistoryContent />
            </Suspense>
        </div>
    );
}
