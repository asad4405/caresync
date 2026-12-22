import AdminStatsGrid from "@/components/dashboard/admin/AdminStatsGrid";
import AnalyticsBreakdownCards from "@/components/dashboard/admin/AnalyticsBreakdownCards";
import { getGlobalAnalyticsAction } from "@/lib/actions/admin/admin.actions";

export default async function AdminAnalyticsPage() {
    const analyticsRes = await getGlobalAnalyticsAction();

    return (
        <div className="space-y-6 p-6">
            <div>
                <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
                    Global Analytics
                </h1>
                <p className="text-sm text-neutral-500 dark:text-neutral-400">
                    Platform-wide revenue, user growth, and verification metrics.
                </p>
            </div>

            <AdminStatsGrid analytics={analyticsRes.data} />
            <AnalyticsBreakdownCards analytics={analyticsRes.data} />
        </div>
    );
}