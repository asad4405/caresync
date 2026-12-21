import type { GlobalAnalytics } from "@/types/admin.types";

interface AdminStatsGridProps {
    analytics: GlobalAnalytics | null;
}

export default function AdminStatsGrid({ analytics }: AdminStatsGridProps) {
    return (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded border p-4">
                <p className="text-xs uppercase text-neutral-500">Total Revenue</p>
                <p className="mt-1 text-2xl font-semibold">
                    {analytics?.totalRevenue ?? 0}
                </p>
            </div>
            <div className="rounded border p-4">
                <p className="text-xs uppercase text-neutral-500">Total Users</p>
                <p className="mt-1 text-2xl font-semibold">
                    {analytics?.totalUsers ?? 0}
                </p>
            </div>
            <div className="rounded border p-4">
                <p className="text-xs uppercase text-neutral-500">Active Appointments</p>
                <p className="mt-1 text-2xl font-semibold">
                    {analytics?.activeAppointments ?? 0}
                </p>
            </div>
        </section>
    );
}