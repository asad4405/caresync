"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    CalendarCheck,
    CreditCard,
    Clock,
    Users,
    BarChart3,
    ShieldCheck,
    Receipt,
    UserCog,
    Sparkles,
    Bookmark,
    FolderKanban,
    Home,
    type LucideIcon,
} from "lucide-react";

export type DashboardRole = "Admin" | "Operator" | "Patient";

export interface DashboardNavItem {
    label: string;
    href: string;
    icon: LucideIcon;
}

export const DASHBOARD_NAV_BY_ROLE: Record<DashboardRole, DashboardNavItem[]> = {
    Patient: [
        { label: "Overview", href: "/dashboard/patient", icon: LayoutDashboard },
        { label: "My Appointments", href: "/dashboard/patient/appointments", icon: CalendarCheck },
        { label: "Saved Specialists", href: "/dashboard/patient/saved", icon: Bookmark },
        { label: "Payment History", href: "/dashboard/patient/payments", icon: CreditCard },
        { label: "AI Health Assistant", href: "/ai-assistant", icon: Sparkles },
        { label: "Profile Settings", href: "/dashboard/patient/profile", icon: UserCog },
    ],
    Operator: [
        { label: "Overview", href: "/dashboard/operator", icon: LayoutDashboard },
        { label: "Schedule & Slots", href: "/dashboard/operator/slots", icon: Clock },
        { label: "Patients Queue", href: "/dashboard/operator/queue", icon: Users },
        { label: "Analytics & Earnings", href: "/dashboard/operator/analytics", icon: BarChart3 },
        { label: "Profile Settings", href: "/dashboard/operator/profile", icon: UserCog },
    ],
    Admin: [
        { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
        { label: "Doctor Verification", href: "/dashboard/admin/verification", icon: ShieldCheck },
        { label: "Departments & Bookings", href: "/dashboard/admin/operations", icon: FolderKanban },
        { label: "Global Analytics", href: "/dashboard/admin/analytics", icon: BarChart3 },
        { label: "Transaction Audit", href: "/dashboard/admin/transactions", icon: Receipt },
        { label: "Profile Settings", href: "/dashboard/admin/profile", icon: UserCog },
    ],
};

interface DashboardNavProps {
    role: DashboardRole;
    onNavigate?: () => void;
}

export function DashboardNav({ role, onNavigate }: DashboardNavProps) {
    const pathname = usePathname();
    const items = DASHBOARD_NAV_BY_ROLE[role];

    return (
        <nav className="space-y-1">
            {items.map((item) => {
                const Icon = item.icon;
                const baseHref = item.href.split("#")[0];
                const isActive = pathname === baseHref && !item.href.includes("#");

                return (
                    <Link
                        key={item.href}
                        href={item.href}
                        onClick={onNavigate}
                        className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${isActive
                            ? "bg-teal-600 text-white shadow-xs"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                            }`}
                    >
                        <Icon className="h-4 w-4" />
                        <span>{item.label}</span>
                    </Link>
                );
            })}

            <div className="mt-4 border-t border-border pt-3">
                <Link
                    href="/doctors"
                    onClick={onNavigate}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                    <Home className="h-4 w-4" />
                    <span>Browse Specialists</span>
                </Link>
            </div>
        </nav>
    );
}