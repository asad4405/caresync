import { Suspense } from "react";
import Link from "next/link";
import OperatorStatsGrid from "@/components/dashboard/operator/OperatorStatsGrid";
import PatientsQueueTable from "@/components/dashboard/operator/PatientsQueueTable";
import SlotManager from "@/components/dashboard/operator/SlotManager";
import {
    getOperatorAnalyticsAction,
    getOperatorAppointmentsAction,
    getOperatorSlotsAction,
} from "@/lib/actions/operator/operator.actions";

async function OperatorOverviewContent() {
    const [analyticsRes, slotsRes, queueRes] = await Promise.all([
        getOperatorAnalyticsAction(),
        getOperatorSlotsAction(),
        getOperatorAppointmentsAction(),
    ]);

    return (
        <>
            <OperatorStatsGrid analytics={analyticsRes.data} />

            <section className="space-y-3">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-medium text-neutral-900 dark:text-neutral-100">
                        Schedule &amp; Slots
                    </h2>
                    <Link
                        href="/dashboard/operator/slots"
                        className="text-xs font-medium text-teal-600 hover:underline dark:text-teal-400"
                    >
                        Open full view
                    </Link>
                </div>
                <SlotManager initialSlots={slotsRes.data.slice(0, 5)} />
            </section>

            <section className="space-y-3">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-medium text-neutral-900 dark:text-neutral-100">
                        Recent Patients Queue
                    </h2>
                    <Link
                        href="/dashboard/operator/queue"
                        className="text-xs font-medium text-teal-600 hover:underline dark:text-teal-400"
                    >
                        Open full queue
                    </Link>
                </div>
                <PatientsQueueTable appointments={queueRes.data.slice(0, 5)} />
            </section>
        </>
    );
}

export default function OperatorOverviewPage() {
    return (
        <div className="space-y-8 p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
                        Operator Overview
                    </h1>
                    <p className="text-sm text-neutral-500 dark:text-neutral-400">
                        Quick snapshot of slots, upcoming patient queue, and earnings.
                    </p>
                </div>

                <div className="flex flex-wrap gap-2 text-xs font-medium">
                    <Link
                        href="/dashboard/operator/slots"
                        className="rounded-lg border border-neutral-300 px-3 py-2 hover:bg-neutral-50 dark:border-neutral-700 dark:hover:bg-neutral-800"
                    >
                        Manage Slots
                    </Link>
                    <Link
                        href="/dashboard/operator/queue"
                        className="rounded-lg border border-neutral-300 px-3 py-2 hover:bg-neutral-50 dark:border-neutral-700 dark:hover:bg-neutral-800"
                    >
                        Patients Queue
                    </Link>
                    <Link
                        href="/dashboard/operator/analytics"
                        className="rounded-lg bg-teal-600 px-3 py-2 text-white hover:bg-teal-700"
                    >
                        Analytics
                    </Link>
                </div>
            </div>

            <Suspense
                fallback={
                    <div className="space-y-6">
                        <div className="h-32 animate-pulse rounded-2xl border border-border bg-card" />
                        <div className="h-64 animate-pulse rounded-2xl border border-border bg-card" />
                    </div>
                }
            >
                <OperatorOverviewContent />
            </Suspense>
        </div>
    );
}
