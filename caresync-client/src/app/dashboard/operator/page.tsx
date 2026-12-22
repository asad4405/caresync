import OperatorStatsGrid from "@/components/dashboard/operator/OperatorStatsGrid";
import PatientsQueueTable from "@/components/dashboard/operator/PatientsQueueTable";
import SlotManager from "@/components/dashboard/operator/SlotManager";
import {
    getOperatorAnalyticsAction,
    getOperatorAppointmentsAction,
    getOperatorSlotsAction,
} from "@/lib/actions/operator/operator.actions";

export default async function OperatorDashboardPage() {
    const [analyticsRes, slotsRes, queueRes] = await Promise.all([
        getOperatorAnalyticsAction(),
        getOperatorSlotsAction(),
        getOperatorAppointmentsAction(),
    ]);

    const loadError =
        (!analyticsRes.success && analyticsRes.message) ||
        (!slotsRes.success && slotsRes.message) ||
        (!queueRes.success && queueRes.message) ||
        null;

    return (
        <div className="space-y-8 p-6">
            <div>
                <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
                    Operator Dashboard
                </h1>
                <p className="text-sm text-neutral-500 dark:text-neutral-400">
                    Manage consultation slots, patient queue, digital prescriptions, and revenue analytics.
                </p>
            </div>

            {loadError && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-400">
                    {loadError}
                </div>
            )}

            <OperatorStatsGrid analytics={analyticsRes.data} />

            <section className="space-y-3">
                <h2 className="text-lg font-medium text-neutral-900 dark:text-neutral-100">
                    Schedule & Slots
                </h2>
                <SlotManager initialSlots={slotsRes.data} />
            </section>

            <section className="space-y-3">
                <h2 className="text-lg font-medium text-neutral-900 dark:text-neutral-100">
                    My Patients Queue
                </h2>
                <PatientsQueueTable appointments={queueRes.data} />
            </section>
        </div>
    );
}