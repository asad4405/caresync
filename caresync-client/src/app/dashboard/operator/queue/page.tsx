import { Suspense } from "react";
import PatientsQueueTable from "@/components/dashboard/operator/PatientsQueueTable";
import { getOperatorAppointmentsAction } from "@/lib/actions/operator/operator.actions";

async function OperatorQueueContent() {
    const queueRes = await getOperatorAppointmentsAction();
    return <PatientsQueueTable appointments={queueRes.data} />;
}

export default function OperatorQueuePage() {
    return (
        <div className="space-y-6 p-6">
            <div>
                <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
                    Patients Queue
                </h1>
                <p className="text-sm text-neutral-500 dark:text-neutral-400">
                    Track patient attendance, update consultation status, and issue digital prescriptions.
                </p>
            </div>

            <Suspense
                fallback={
                    <div className="h-64 animate-pulse rounded-2xl border border-border bg-card" />
                }
            >
                <OperatorQueueContent />
            </Suspense>
        </div>
    );
}
