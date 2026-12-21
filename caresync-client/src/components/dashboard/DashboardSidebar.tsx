"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { signOut } from "@/lib/auth-client";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { DashboardNav, type DashboardRole } from "./DashboardNav";

interface DashboardSidebarProps {
    role: DashboardRole;
    mobileOpen: boolean;
    onMobileOpenChange: (open: boolean) => void;
}

const roleMeta: Record<DashboardRole, { title: string; badgeClass: string }> = {
    Admin: {
        title: "Admin Console",
        badgeClass: "bg-rose-500/10 text-rose-600 border-rose-500/20",
    },
    Operator: {
        title: "Specialist Portal",
        badgeClass: "bg-teal-500/10 text-teal-600 border-teal-500/20",
    },
    Patient: {
        title: "Patient Workspace",
        badgeClass: "bg-sky-500/10 text-sky-600 border-sky-500/20",
    },
};

export function DashboardSidebar({
    role,
    mobileOpen,
    onMobileOpenChange,
}: DashboardSidebarProps) {
    const router = useRouter();
    const meta = roleMeta[role];

    async function handleLogout() {
        await signOut();
        toast.success("Logged out successfully.");
        onMobileOpenChange(false);
        router.push("/login");
        router.refresh();
    }

    const sidebarBody = (
        <div className="flex h-full flex-col justify-between p-4">
            <div>
                <div className="mb-4 flex items-center justify-between rounded-xl border border-border bg-muted/40 px-3 py-2.5">
                    <span className="text-xs font-medium text-muted-foreground">
                        {meta.title}
                    </span>
                    <Badge variant="outline" className={meta.badgeClass}>
                        {role}
                    </Badge>
                </div>

                <DashboardNav role={role} onNavigate={() => onMobileOpenChange(false)} />
            </div>

            <button
                type="button"
                onClick={handleLogout}
                className="mt-4 flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-500/10"
            >
                <LogOut className="h-4 w-4" />
                Logout
            </button>
        </div>
    );

    return (
        <>
            <aside className="sticky top-20 hidden h-[calc(100vh-6rem)] w-full self-start md:block">
                <div className="h-full rounded-2xl border border-border bg-card">
                    {sidebarBody}
                </div>
            </aside>

            <Sheet open={mobileOpen} onOpenChange={onMobileOpenChange}>
                <SheetContent side="left" className="w-72 p-0">
                    <SheetHeader className="sr-only">
                        <SheetTitle>Dashboard Navigation</SheetTitle>
                    </SheetHeader>
                    {sidebarBody}
                </SheetContent>
            </Sheet>
        </>
    );
}