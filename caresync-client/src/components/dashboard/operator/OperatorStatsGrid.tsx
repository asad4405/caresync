import type { OperatorAnalyticsData } from "@/types/operator.types";

interface OperatorStatsGridProps {
    analytics: OperatorAnalyticsData;
}

export default function OperatorStatsGrid({ analytics }: OperatorStatsGridProps) {
    const { summary, monthlyVolume } = analytics;

    const cards = [
        {
            label: "Total Appointments",
            value: summary.totalAppointments,
            hint: `${summary.completedAppointments} completed`,
        },
        {
            label: "Revenue Earned",
            value: `৳${summary.totalRevenue.toLocaleString()}`,
            hint: "From paid bookings",
        },
        {
            label: "Average Rating",
            value: summary.averageRating ? `${summary.averageRating} / 5` : "N/A",
            hint: "Patient feedback",
        },
        {
            label: "Active Months",
            value: monthlyVolume.length,
            hint: "Aggregation buckets",
        },
    ];

    return (
        <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {cards.map((card) => (
                    <div
                        key={card.label}
                        className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900"
                    >
                        <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                            {card.label}
                        </p>
                        <p className="mt-1 text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
                            {card.value}
                        </p>
                        <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                            {card.hint}
                        </p>
                    </div>
                ))}
            </div>

            {monthlyVolume.length > 0 && (
                <div className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
                    <h3 className="mb-3 text-sm font-medium text-neutral-900 dark:text-neutral-100">
                        Monthly Volume & Revenue
                    </h3>
                    <div className="flex flex-wrap gap-2">
                        {monthlyVolume.map((row) => (
                            <div
                                key={row.month}
                                className="rounded-lg border border-neutral-200 px-3 py-2 text-xs dark:border-neutral-800"
                            >
                                <span className="font-medium text-neutral-900 dark:text-neutral-100">
                                    {row.month}
                                </span>
                                <span className="mx-2 text-neutral-400">•</span>
                                <span className="text-neutral-600 dark:text-neutral-300">
                                    {row.appointments} appts
                                </span>
                                <span className="mx-2 text-neutral-400">•</span>
                                <span className="text-teal-600 dark:text-teal-400">
                                    ৳{row.revenue.toLocaleString()}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}