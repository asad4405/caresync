import type { GlobalAnalytics } from "@/types/admin.types";

interface AdminStatsGridProps {
    analytics: GlobalAnalytics | null;
}

export default function AdminStatsGrid({ analytics }: AdminStatsGridProps) {
    return (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-border bg-card p-4 text-card-foreground">
                <p className="text-xs uppercase text-muted-foreground">
                    Total Revenue
                </p>
                <p className="mt-1 text-2xl font-semibold text-foreground">
                    {analytics?.totalRevenue ?? 0}
                </p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4 text-card-foreground">
                <p className="text-xs uppercase text-muted-foreground">
                    Total Users
                </p>
                <p className="mt-1 text-2xl font-semibold text-foreground">
                    {analytics?.totalUsers ?? 0}
                </p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4 text-card-foreground">
                <p className="text-xs uppercase text-muted-foreground">
                    Active Appointments
                </p>
                <p className="mt-1 text-2xl font-semibold text-foreground">
                    {analytics?.activeAppointments ?? 0}
                </p>
            </div>
        </section>
    );
}