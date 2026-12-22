"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    Stethoscope,
    Menu,
    LayoutDashboard,
    CalendarClock,
    Settings,
    LogOut,
    Sparkles,
    ChevronDown,
} from "lucide-react";
import { toast } from "sonner";

import { useSession, signOut } from "@/lib/auth-client";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/common/ThemeToggle";

const navLinks = [
    { label: "Home", href: "/" },
    { label: "Find Specialists", href: "/doctors" },
    { label: "Clinics & Departments", href: "/#departments" },
    { label: "How It Works", href: "/#how-it-works" },
    { label: "AI Health Assistant", href: "/ai-assistant", highlight: true },
];

export default function Navbar() {
    const router = useRouter();
    const { data: sessionData } = useSession();
    const [menuOpen, setMenuOpen] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    const user = sessionData?.user;
    const role =
        (user as { role?: string } | undefined)?.role === "Admin"
            ? "Admin"
            : (user as { role?: string } | undefined)?.role === "Operator"
                ? "Operator"
                : "Patient";

    const dashboardHref =
        role === "Admin"
            ? "/dashboard/admin"
            : role === "Operator"
                ? "/dashboard/operator"
                : "/dashboard/patient";

    const scheduleHref =
        role === "Operator" ? "/dashboard/operator" : "/dashboard/patient";

    const profileHref =
        role === "Admin"
            ? "/dashboard/admin/profile"
            : role === "Operator"
                ? "/dashboard/operator/profile"
                : "/dashboard/patient/profile";

    useEffect(() => {
        function handleOutsideClick(e: MouseEvent) {
            if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
                setMenuOpen(false);
            }
        }
        document.addEventListener("mousedown", handleOutsideClick);
        return () => document.removeEventListener("mousedown", handleOutsideClick);
    }, []);

    async function handleLogout() {
        await signOut();
        setMenuOpen(false);
        setMobileOpen(false);
        toast.success("Logged out");
        router.push("/login");
        router.refresh();
    }

    const initials = (user?.name || "U")
        .split(" ")
        .map((s) => s[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

    return (
        <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/85 backdrop-blur-md">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-6">
                <Link href="/" className="flex items-center gap-2.5 font-semibold">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600 text-white">
                        <Stethoscope className="h-5 w-5" />
                    </div>
                    <span className="text-lg font-bold">
                        Care<span className="text-teal-600">Sync</span>
                    </span>
                </Link>

                <nav className="hidden items-center gap-1 lg:flex">
                    {navLinks.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted ${link.highlight
                                    ? "text-teal-700 dark:text-teal-400"
                                    : "text-muted-foreground"
                                }`}
                        >
                            {link.highlight && <Sparkles className="h-3.5 w-3.5" />}
                            {link.label}
                        </Link>
                    ))}
                </nav>

                <div className="hidden items-center gap-3 md:flex">
                    <ThemeToggle />

                    {user ? (
                        <div ref={menuRef} className="relative">
                            <button
                                type="button"
                                onClick={() => setMenuOpen((prev) => !prev)}
                                className="flex cursor-pointer items-center gap-2 rounded-full border border-border bg-card py-1 pr-3 pl-1 text-left hover:bg-muted/70"
                            >
                                <Avatar className="h-8 w-8">
                                    {user.image && (
                                        <AvatarImage src={user.image} alt={user.name} />
                                    )}
                                    <AvatarFallback className="bg-teal-100 text-xs font-semibold text-teal-700">
                                        {initials}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="flex flex-col">
                                    <span className="max-w-28 truncate text-xs font-semibold">
                                        {user.name}
                                    </span>
                                    <Badge
                                        variant="outline"
                                        className="mt-0.5 h-4 w-fit px-1.5 text-[10px]"
                                    >
                                        {role}
                                    </Badge>
                                </div>
                                <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                            </button>

                            {menuOpen && (
                                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-lg">
                                    <div className="border-b border-border px-2.5 py-2">
                                        <p className="text-sm font-medium">{user.name}</p>
                                        <p className="truncate text-xs text-muted-foreground">
                                            {user.email}
                                        </p>
                                    </div>

                                    <Link
                                        href={dashboardHref}
                                        onClick={() => setMenuOpen(false)}
                                        className="mt-1 flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm hover:bg-muted"
                                    >
                                        <LayoutDashboard className="h-4 w-4" />
                                        Dashboard ({role})
                                    </Link>

                                    <Link
                                        href={scheduleHref}
                                        onClick={() => setMenuOpen(false)}
                                        className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm hover:bg-muted"
                                    >
                                        <CalendarClock className="h-4 w-4" />
                                        {role === "Operator"
                                            ? "Schedule Queue"
                                            : "My Appointments"}
                                    </Link>

                                    <Link
                                        href={profileHref}
                                        onClick={() => setMenuOpen(false)}
                                        className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm hover:bg-muted"
                                    >
                                        <Settings className="h-4 w-4" />
                                        Profile Settings
                                    </Link>

                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        className="mt-1 flex w-full cursor-pointer items-center gap-2 rounded-lg border-t border-border px-2.5 py-2 text-sm text-rose-600 hover:bg-rose-500/10"
                                    >
                                        <LogOut className="h-4 w-4" />
                                        Logout
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <>
                            <Link
                                href="/login"
                                className="inline-flex h-9 items-center justify-center rounded-md px-4 text-sm font-medium hover:bg-muted"
                            >
                                Login
                            </Link>
                            <Link
                                href="/register"
                                className="inline-flex h-9 items-center justify-center rounded-md bg-teal-600 px-4 text-sm font-medium text-white hover:bg-teal-700"
                            >
                                Register
                            </Link>
                        </>
                    )}
                </div>

                <div className="flex items-center gap-2 md:hidden">
                    <ThemeToggle />
                    <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                        <SheetTrigger
                            aria-label="Open menu"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-input"
                        >
                            <Menu className="h-5 w-5" />
                        </SheetTrigger>
                        <SheetContent side="right" className="flex w-72 flex-col">
                            <SheetHeader className="text-left">
                                <SheetTitle>CareSync</SheetTitle>
                            </SheetHeader>

                            <nav className="mt-4 flex flex-col gap-1">
                                {navLinks.map((link) => (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        onClick={() => setMobileOpen(false)}
                                        className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted"
                                    >
                                        {link.label}
                                    </Link>
                                ))}
                            </nav>

                            <div className="mt-auto flex flex-col gap-2 border-t pt-4">
                                {user ? (
                                    <>
                                        <Link
                                            href={dashboardHref}
                                            onClick={() => setMobileOpen(false)}
                                            className="rounded-md border px-3 py-2 text-sm font-medium"
                                        >
                                            Dashboard ({role})
                                        </Link>
                                        <Link
                                            href={profileHref}
                                            onClick={() => setMobileOpen(false)}
                                            className="rounded-md border px-3 py-2 text-sm font-medium"
                                        >
                                            Profile Settings
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={handleLogout}
                                            className="cursor-pointer rounded-md px-3 py-2 text-left text-sm font-medium text-rose-600 hover:bg-rose-500/10"
                                        >
                                            Logout
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <Link
                                            href="/login"
                                            onClick={() => setMobileOpen(false)}
                                            className="rounded-md border px-4 py-2 text-center text-sm font-medium"
                                        >
                                            Login
                                        </Link>
                                        <Link
                                            href="/register"
                                            onClick={() => setMobileOpen(false)}
                                            className="rounded-md bg-teal-600 px-4 py-2 text-center text-sm font-medium text-white"
                                        >
                                            Register
                                        </Link>
                                    </>
                                )}
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>
            </div>
        </header>
    );
}