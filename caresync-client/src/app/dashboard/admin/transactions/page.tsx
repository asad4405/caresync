import { Suspense } from "react";
import Link from "next/link";
import TransactionAuditTable from "@/components/dashboard/admin/TransactionAuditTable";
import { getTransactionsAction } from "@/lib/actions/admin/admin.actions";

const TX_FILTERS = ["all", "paid", "pending", "failed", "refunded"];

interface TransactionsPageProps {
    searchParams: Promise<{ status?: string; limit?: string }>;
}

async function AdminTransactionsContent({
    searchParams,
}: TransactionsPageProps) {
    const { status, limit } = await searchParams;
    const parsedLimit = Number(limit);
    const safeLimit =
        Number.isFinite(parsedLimit) && parsedLimit > 0
            ? Math.min(parsedLimit, 200)
            : 100;

    const txRes = await getTransactionsAction(safeLimit);
    const activeStatus = status ?? "all";

    return (
        <>
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
                        Transaction Audit
                    </h1>
                    <p className="text-sm text-neutral-500 dark:text-neutral-400">
                        Inspect payment logs, providers, and settlement status.
                    </p>
                </div>

                <div className="flex flex-wrap gap-2">
                    {TX_FILTERS.map((item) => {
                        const href =
                            item === "all"
                                ? "/dashboard/admin/transactions"
                                : `/dashboard/admin/transactions?status=${item}`;
                        const isActive = activeStatus === item;

                        return (
                            <Link
                                key={item}
                                href={href}
                                className={`rounded border px-3 py-1 text-xs capitalize transition-colors ${
                                    isActive
                                        ? "border-neutral-900 bg-neutral-900 text-white dark:border-neutral-100 dark:bg-neutral-100 dark:text-neutral-900"
                                        : "border-neutral-200 text-neutral-700 hover:bg-neutral-100 dark:border-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-800"
                                }`}
                            >
                                {item}
                            </Link>
                        );
                    })}
                </div>
            </div>

            <TransactionAuditTable
                transactions={txRes.data}
                statusFilter={activeStatus}
            />
        </>
    );
}

export default function AdminTransactionsPage({
    searchParams,
}: TransactionsPageProps) {
    return (
        <div className="space-y-6 p-6">
            <Suspense
                fallback={
                    <div className="h-64 animate-pulse rounded-2xl border border-border bg-card" />
                }
            >
                <AdminTransactionsContent searchParams={searchParams} />
            </Suspense>
        </div>
    );
}
