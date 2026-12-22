"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import type { DashboardRole } from "@/components/dashboard/DashboardNav";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { useSession } from "@/lib/auth-client";

type SessionUser = {
    role?: string;
    status?: string;
    isVerified?: boolean;
};

function resolveRole(pathname: string): DashboardRole | "SHARED" {
    if (pathname.startsWith("/dashboard/profile")) return "SHARED";
    if (pathname.startsWith("/dashboard/admin")) return "Admin";
    if (pathname.startsWith("/dashboard/operator")) return "Operator";
    return "Patient";
}

function getActualRole(role?: string): DashboardRole {
    if (role === "Admin") return "Admin";
    if (role === "Operator") return "Operator";
    return "Patient";
}

function getRoleHome(role: DashboardRole): string {
    if (role === "Admin") return "/dashboard/admin";
    if (role === "Operator") return "/dashboard/operator";
    return "/dashboard/patient";
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();
    const { data: sessionData, isPending, isRefetching } = useSession();
    const routeRole = resolveRole(pathname);
    const [mobileOpen, setMobileOpen] = useState(false);

    const user = sessionData?.user as SessionUser | undefined;
    const actualRole = getActualRole(user?.role);
    const status = user?.status;
    const isBlockedOperator =
        actualRole === "Operator" &&
        (status !== "active" || user?.isVerified === false);
    const isBlockedAccount = Boolean(status && status !== "active");

    useEffect(() => {
        if (isPending || (isRefetching && !user)) return;

        if (!user) {
            router.replace("/login");
            return;
        }

        if (isBlockedAccount || isBlockedOperator) {
            router.replace(`/account-status?status=${status ?? "pending"}`);
            return;
        }

        if (routeRole !== "SHARED" && actualRole !== routeRole) {
            router.replace(getRoleHome(actualRole));
        }
    }, [
        actualRole,
        isBlockedAccount,
        isBlockedOperator,
        isPending,
        isRefetching,
        routeRole,
        router,
        status,
        user,
    ]);

    if (isPending || (isRefetching && !user)) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-muted/25">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-teal-600 border-t-transparent" />
            </div>
        );
    }

    if (!user || isBlockedAccount || isBlockedOperator) return null;
    if (routeRole !== "SHARED" && actualRole !== routeRole) return null;

    return (
        <div className="grid min-h-[calc(100vh-12rem)] gap-6 py-3 md:grid-cols-12 md:py-6">
            <div className="hidden md:col-span-3 md:block">
                <DashboardSidebar
                    role={actualRole}
                    mobileOpen={mobileOpen}
                    onMobileOpenChange={setMobileOpen}
                />
            </div>

            <div className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-background md:col-span-9">
                <main className="flex-1 p-4 md:p-6">
                    <button
                        type="button"
                        onClick={() => setMobileOpen(true)}
                        aria-label="Open dashboard menu"
                        className="mb-4 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-input bg-background hover:bg-muted md:hidden"
                    >
                        <Menu className="h-5 w-5" />
                    </button>
                    {children}
                </main>
            </div>
        </div>
    );
}