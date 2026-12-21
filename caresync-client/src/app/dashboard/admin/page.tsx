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

export default async function AdminDashboardPage({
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
        <div className="space-y-8 p-6">
            <div>
                <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
                <p className="text-sm text-neutral-500">
                    Manage operators, roles, transactions, and platform analytics.
                </p>
            </div>

            <AdminStatsGrid analytics={analyticsRes.data} />

            <section className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-lg font-medium">Operators</h2>
                    <Suspense fallback={null}>
                        <OperatorFilterBar />
                    </Suspense>
                </div>
                <OperatorsTable operators={operatorsRes.data} />
            </section>

            <section className="space-y-3">
                <h2 className="text-lg font-medium">Recent Transactions</h2>
                <TransactionsTable transactions={txRes.data} />
            </section>
        </div>
    );
}