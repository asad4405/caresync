import SlotManager from "@/components/dashboard/operator/SlotManager";
import { getOperatorSlotsAction } from "@/lib/actions/operator/operator.actions";

export default async function OperatorSlotsPage() {
    const slotsRes = await getOperatorSlotsAction();

    return (
        <div className="space-y-6 p-6">
            <div>
                <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
                    Schedule & Slots
                </h1>
                <p className="text-sm text-neutral-500 dark:text-neutral-400">
                    Create, review, and remove consultation time slots without overlapping schedules.
                </p>
            </div>

            <SlotManager initialSlots={slotsRes.data} />
        </div>
    );
}