import type { GlobalAnalytics } from "@/types/admin.types";

interface AnalyticsBreakdownCardsProps {
    analytics: GlobalAnalytics | null;
}

export default function AnalyticsBreakdownCards({
    analytics,
}: AnalyticsBreakdownCardsProps) {
    const metrics = [
        {
            label: "Total Operators",
            value: analytics?.totalOperators ?? 0,
            hint: "Registered service providers",
        },
        {
            label: "Pending Verifications",
            value: analytics?.pendingOperators ?? 0,
            hint: "Awaiting admin approval",
        },
        {
            label: "Completed Transactions",
            value: analytics?.completedTransactions ?? 0,
            hint: "Settled payments",
        },
    ];

    return (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {metrics.map((item) => (
                <div
                    key={item.label}
                    className="rounded border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900/60"
                >
                    <p className="text-xs uppercase text-neutral-500 dark:text-neutral-400">
                        {item.label}
                    </p>
                    <p className="mt-1 text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
                        {item.value}
                    </p>
                    <p className="mt-1 text-xs text-neutral-400 dark:text-neutral-500">
                        {item.hint}
                    </p>
                </div>
            ))}
        </section>
    );
}