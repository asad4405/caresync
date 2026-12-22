import { Suspense } from "react";
import OperatorStatsGrid from "@/components/dashboard/operator/OperatorStatsGrid";
import { getOperatorAnalyticsAction } from "@/lib/actions/operator/operator.actions";

async function OperatorAnalyticsContent() {
    const analyticsRes = await getOperatorAnalyticsAction();
    const { summary, monthlyVolume } = analyticsRes.data;

    return (
        <>
            <OperatorStatsGrid analytics={analyticsRes.data} />

            <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-neutral-200 text-xs text-neutral-500 dark:border-neutral-800">
                        <tr>
                            <th className="px-4 py-3">Month</th>
                            <th className="px-4 py-3">Appointments</th>
                            <th className="px-4 py-3 text-right">Revenue</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                        {monthlyVolume.length === 0 ? (
                            <tr>
                                <td colSpan={3} className="px-4 py-6 text-center text-neutral-500">
                                    No monthly analytics data available yet.
                                </td>
                            </tr>
                        ) : (
                            monthlyVolume.map((row) => (
                                <tr key={row.month}>
                                    <td className="px-4 py-3 font-medium">{row.month}</td>
                                    <td className="px-4 py-3">{row.appointments}</td>
                                    <td className="px-4 py-3 text-right text-teal-600 dark:text-teal-400">
                                        ৳{row.revenue.toLocaleString()}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <div className="rounded-xl border border-neutral-200 bg-white p-4 text-xs text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400">
                Completion rate:{" "}
                <span className="font-semibold text-neutral-900 dark:text-neutral-100">
                    {summary.totalAppointments > 0
                        ? Math.round(
                            (summary.completedAppointments / summary.totalAppointments) * 100
                        )
                        : 0}
                    %
                </span>
            </div>
        </>
    );
}

export default function OperatorAnalyticsPage() {
    return (
        <div className="space-y-6 p-6">
            <div>
                <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
                    Analytics &amp; Earnings
                </h1>
                <p className="text-sm text-neutral-500 dark:text-neutral-400">
                    MongoDB aggregation breakdown of revenue, completed visits, monthly volume, and ratings.
                </p>
            </div>

            <Suspense
                fallback={
                    <div className="h-64 animate-pulse rounded-2xl border border-border bg-card" />
                }
            >
                <OperatorAnalyticsContent />
            </Suspense>
        </div>
    );
}
