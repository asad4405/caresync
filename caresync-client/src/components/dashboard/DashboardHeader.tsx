"use client";

import { Menu, Bell } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import type { DashboardRole } from "./DashboardNav";

interface DashboardHeaderProps {
    role: DashboardRole;
    onOpenMobileMenu: () => void;
}

export function DashboardHeader({ role, onOpenMobileMenu }: DashboardHeaderProps) {
    const { data: sessionData } = useSession();
    const user = sessionData?.user;

    const name = user?.name || "CareSync User";
    const email = user?.email || "";
    const initials = name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

    return (
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/90 px-4 backdrop-blur-md md:px-6">
            <div className="flex items-center gap-3">
                <button
                    type="button"
                    onClick={onOpenMobileMenu}
                    aria-label="Open dashboard menu"
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-input bg-background hover:bg-muted md:hidden"
                >
                    <Menu className="h-5 w-5" />
                </button>
                <div>
                    <h1 className="text-sm font-semibold md:text-base">{role} Dashboard</h1>
                    <p className="hidden text-xs text-muted-foreground sm:block">
                        Manage schedules, records, and platform operations
                    </p>
                </div>
            </div>

            <div className="flex items-center gap-3">
                <button
                    type="button"
                    aria-label="Notifications"
                    className="relative inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-input bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                    <Bell className="h-4 w-4" />
                    <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-teal-600" />
                </button>

                <ThemeToggle />

                <div className="flex items-center gap-2.5 rounded-full border border-border bg-card py-1 pr-3 pl-1">
                    <Avatar className="h-8 w-8">
                        {user?.image && <AvatarImage src={user.image} alt={name} />}
                        <AvatarFallback className="bg-teal-100 text-xs font-semibold text-teal-700">
                            {initials}
                        </AvatarFallback>
                    </Avatar>
                    <div className="hidden leading-tight sm:block">
                        <p className="max-w-32 truncate text-xs font-semibold">{name}</p>
                        <div className="flex items-center gap-1.5">
                            <Badge variant="outline" className="h-4 px-1.5 text-[10px]">
                                {role}
                            </Badge>
                            {email && (
                                <span className="max-w-28 truncate text-[10px] text-muted-foreground">
                                    {email}
                                </span>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
}