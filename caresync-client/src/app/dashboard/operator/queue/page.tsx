import PatientsQueueTable from "@/components/dashboard/operator/PatientsQueueTable";
import { getOperatorAppointmentsAction } from "@/lib/actions/operator/operator.actions";

export default async function OperatorQueuePage() {
    const queueRes = await getOperatorAppointmentsAction();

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

            <PatientsQueueTable appointments={queueRes.data} />
        </div>
    );
}