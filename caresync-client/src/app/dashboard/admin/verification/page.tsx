import { Suspense } from "react";
import OperatorFilterBar from "@/components/dashboard/admin/OperatorFilterBar";
import VerificationQueueClient from "@/components/dashboard/admin/VerificationQueueClient";
import { getOperatorsAction } from "@/lib/actions/admin/admin.actions";
import type { OperatorStatus } from "@/types/admin.types";

const VALID_STATUSES = new Set<OperatorStatus>([
    "active",
    "pending",
    "suspended",
    "rejected",
]);

interface VerificationPageProps {
    searchParams: Promise<{ status?: string }>;
}

async function VerificationContent({ searchParams }: VerificationPageProps) {
    const { status } = await searchParams;
    const filter =
        status && VALID_STATUSES.has(status as OperatorStatus)
            ? (status as OperatorStatus)
            : undefined;

    const operatorsRes = await getOperatorsAction(filter);
    return <VerificationQueueClient operators={operatorsRes.data} />;
}

export default function AdminVerificationPage({
    searchParams,
}: VerificationPageProps) {
    return (
        <div className="space-y-6 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold text-foreground">
                        Doctor Verification
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Review credentials, approve or reject operator accounts, and verify uploaded medical licenses.
                    </p>
                </div>
                <Suspense fallback={null}>
                    <OperatorFilterBar defaultStatus="all" />
                </Suspense>
            </div>

            <Suspense
                fallback={
                    <div className="h-64 animate-pulse rounded-2xl border border-border bg-card" />
                }
            >
                <VerificationContent searchParams={searchParams} />
            </Suspense>
        </div>
    );
}
