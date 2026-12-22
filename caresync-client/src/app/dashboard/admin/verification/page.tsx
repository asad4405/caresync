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

export default async function AdminVerificationPage({
    searchParams,
}: VerificationPageProps) {
    const { status } = await searchParams;
    const filter =
        status && VALID_STATUSES.has(status as OperatorStatus)
            ? (status as OperatorStatus)
            : "pending";

    const operatorsRes = await getOperatorsAction(filter);

    return (
        <div className="space-y-6 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold">Doctor Verification</h1>
                    <p className="text-sm text-neutral-500">
                        Review credentials and approve or reject operator accounts.
                    </p>
                </div>
                <Suspense fallback={null}>
                    <OperatorFilterBar />
                </Suspense>
            </div>

            <VerificationQueueClient operators={operatorsRes.data} />
        </div>
    );
}