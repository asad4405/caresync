import { Suspense } from "react";
import ChangePasswordCard from "@/components/dashboard/profile/ChangePasswordCard";
import LicenseVerificationCard from "@/components/dashboard/profile/LicenseVerificationCard";
import ProfileSettingsForm from "@/components/dashboard/profile/ProfileSettingsForm";
import { getMyProfileAction } from "@/lib/actions/profile/profile.actions";

async function DashboardProfileContent() {
    const res = await getMyProfileAction();

    if (!res.success || !res.data) {
        return (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-400">
                {res.message ?? "Could not load your profile."}
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <ProfileSettingsForm initialProfile={res.data} />
            {res.data.role === "Operator" && (
                <LicenseVerificationCard initialProfile={res.data} />
            )}
            <ChangePasswordCard />
        </div>
    );
}

export default function DashboardProfileView() {
    return (
        <div className="space-y-6 p-2 md:p-4">
            <div>
                <h1 className="text-2xl font-semibold text-foreground">
                    Profile Settings
                </h1>
                <p className="text-sm text-muted-foreground">
                    Manage your personal details, avatar, medical license verification, and account password.
                </p>
            </div>

            <Suspense
                fallback={
                    <div className="h-72 animate-pulse rounded-2xl border border-border bg-card" />
                }
            >
                <DashboardProfileContent />
            </Suspense>
        </div>
    );
}
