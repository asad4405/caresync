import Link from "next/link";
import { Suspense } from "react";
import AdminStatsGrid from "@/components/dashboard/admin/AdminStatsGrid";
import OperatorFilterBar from "@/components/dashboard/admin/OperatorFilterBar";
import OperatorsTable from "@/components/dashboard/admin/OperatorsTable";
import TransactionsTable from "@/components/dashboard/admin/TransactionsTable";
import {
    getGlobalAnalyticsAction,
    getOperatorsAction,
    getTransactionsAction,
} from "@/lib/actions/admin/admin.actions";
import type { OperatorStatus } from "@/types/admin.types";

const VALID_STATUSES = new Set<OperatorStatus>([
    "active",
    "pending",
    "suspended",
    "rejected",
]);

interface AdminDashboardPageProps {
    searchParams: Promise<{ status?: string }>;
}

async function AdminDashboardContent({
    searchParams,
}: AdminDashboardPageProps) {
    const { status } = await searchParams;
    const validStatus =
        status && VALID_STATUSES.has(status as OperatorStatus)
            ? (status as OperatorStatus)
            : undefined;

    const [analyticsRes, operatorsRes, txRes] = await Promise.all([
        getGlobalAnalyticsAction(),
        getOperatorsAction(validStatus),
        getTransactionsAction(25),
    ]);

    return (
        <>
            <AdminStatsGrid analytics={analyticsRes.data} />

            <section className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <h2 className="text-lg font-medium text-neutral-900 dark:text-neutral-100">
                            Operators
                        </h2>
                        <Link
                            href="/dashboard/admin/verification"
                            className="text-xs font-medium text-teal-600 hover:underline dark:text-teal-400"
                        >
                            Verification Queue
                        </Link>
                    </div>
                    <OperatorFilterBar />
                </div>
                <OperatorsTable operators={operatorsRes.data} />
            </section>

            <section className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                    <h2 className="text-lg font-medium text-neutral-900 dark:text-neutral-100">
                        Recent Transactions
                    </h2>
                    <Link
                        href="/dashboard/admin/transactions"
                        className="text-xs font-medium text-teal-600 hover:underline dark:text-teal-400"
                    >
                        View all
                    </Link>
                </div>
                <TransactionsTable transactions={txRes.data} />
            </section>
        </>
    );
}

export default function AdminDashboardPage({
    searchParams,
}: AdminDashboardPageProps) {
    return (
        <div className="space-y-8 p-6">
            <div>
                <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
                    Admin Dashboard
                </h1>
                <p className="text-sm text-neutral-500 dark:text-neutral-400">
                    Manage operators, roles, transactions, and platform analytics.
                </p>
            </div>

            <Suspense
                fallback={
                    <div className="space-y-6">
                        <div className="h-32 animate-pulse rounded-2xl border border-border bg-card" />
                        <div className="h-64 animate-pulse rounded-2xl border border-border bg-card" />
                    </div>
                }
            >
                <AdminDashboardContent searchParams={searchParams} />
            </Suspense>
        </div>
    );
}
