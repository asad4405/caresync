"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import type { DashboardRole } from "@/components/dashboard/DashboardNav";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { useSession } from "@/lib/auth-client";

function resolveRole(pathname: string): DashboardRole {
    if (pathname.startsWith("/dashboard/admin")) return "Admin";
    if (pathname.startsWith("/dashboard/operator")) return "Operator";
    return "Patient";
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();
    const { data: sessionData, isPending } = useSession();
    const role = resolveRole(pathname);
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => {
        if (isPending) return;

        const user = sessionData?.user as
            | { role?: string; status?: string }
            | undefined;

        if (!user) {
            router.replace("/login");
            return;
        }

        const actualRole: DashboardRole =
            user.role === "Admin"
                ? "Admin"
                : user.role === "Operator"
                    ? "Operator"
                    : "Patient";

        if (actualRole !== role) {
            router.replace(
                actualRole === "Admin"
                    ? "/dashboard/admin"
                    : actualRole === "Operator"
                        ? "/dashboard/operator"
                        : "/dashboard/patient"
            );
        }
    }, [isPending, role, router, sessionData]);

    if (isPending) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-muted/25">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-teal-600 border-t-transparent" />
            </div>
        );
    }

    if (!sessionData?.user) return null;

    const actualRole: DashboardRole =
        (sessionData.user as { role?: string }).role === "Admin"
            ? "Admin"
            : (sessionData.user as { role?: string }).role === "Operator"
                ? "Operator"
                : "Patient";

    if (actualRole !== role) return null;

    return (
        <div className="grid min-h-[calc(100vh-12rem)] gap-6 py-3 md:grid-cols-12 md:py-6">
            <div className="hidden md:col-span-3 md:block">
                <DashboardSidebar
                    role={role}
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