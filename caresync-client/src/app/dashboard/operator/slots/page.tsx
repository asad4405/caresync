import { Suspense } from "react";
import SlotManager from "@/components/dashboard/operator/SlotManager";
import { getOperatorSlotsAction } from "@/lib/actions/operator/operator.actions";

async function OperatorSlotsContent() {
    const slotsRes = await getOperatorSlotsAction();
    return <SlotManager initialSlots={slotsRes.data} />;
}

export default function OperatorSlotsPage() {
    return (
        <div className="space-y-6 p-6">
            <div>
                <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
                    Schedule &amp; Slots
                </h1>
                <p className="text-sm text-neutral-500 dark:text-neutral-400">
                    Create, review, and remove consultation time slots without overlapping schedules.
                </p>
            </div>

            <Suspense
                fallback={
                    <div className="h-64 animate-pulse rounded-2xl border border-border bg-card" />
                }
            >
                <OperatorSlotsContent />
            </Suspense>
        </div>
    );
}
