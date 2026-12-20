import Link from "next/link";
import {
    Stethoscope,
    Menu,
    LayoutDashboard,
    CalendarClock,
    Settings,
    LogOut,
    Sparkles,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/common/ThemeToggle";

type UserRole = "Admin" | "Operator" | "Patient";

interface NavbarUser {
    name: string;
    email: string;
    role: UserRole;
    image?: string;
}

const navLinks = [
    { label: "Home", href: "/" },
    { label: "Find Specialists", href: "/doctors" },
    { label: "Clinics & Departments", href: "/#departments" },
    { label: "How It Works", href: "/#how-it-works" },
    { label: "AI Health Assistant", href: "/ai-assistant", highlight: true },
];

const dashboardRouteByRole: Record<UserRole, string> = {
    Admin: "/dashboard/admin",
    Operator: "/dashboard/operator",
    Patient: "/dashboard/patient",
};

const roleBadgeStyles: Record<UserRole, string> = {
    Admin: "bg-rose-500/10 text-rose-600 border-rose-200 dark:text-rose-400",
    Operator: "bg-teal-500/10 text-teal-600 border-teal-200 dark:text-teal-400",
    Patient: "bg-sky-500/10 text-sky-600 border-sky-200 dark:text-sky-400",
};

interface NavbarProps {
    user?: NavbarUser | null;
}

export default function Navbar({ user = null }: NavbarProps) {
    return (
        <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/85 backdrop-blur-md">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-6">
                {/* Brand Identity */}
                <Link
                    href="/"
                    className="flex items-center gap-2.5 font-semibold tracking-tight"
                >
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600 text-white shadow-sm">
                        <Stethoscope className="h-5 w-5" />
                    </div>
                    <div className="flex flex-col leading-none">
                        <span className="text-lg font-bold text-foreground">
                            Care<span className="text-teal-600">Sync</span>
                        </span>
                        <span className="text-[10px] font-medium text-muted-foreground">
                            Telehealth &amp; Care
                        </span>
                    </div>
                </Link>

                {/* Desktop Navigation Links */}
                <nav className="hidden items-center gap-1 lg:flex">
                    {navLinks.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-muted hover:text-foreground ${
                                link.highlight
                                    ? "text-teal-700 dark:text-teal-400"
                                    : "text-muted-foreground"
                            }`}
                        >
                            {link.highlight && <Sparkles className="h-3.5 w-3.5" />}
                            {link.label}
                        </Link>
                    ))}
                </nav>

                {/* Right Side Actions (Desktop) */}
                <div className="hidden items-center gap-3 md:flex">
                    <ThemeToggle />

                    {user ? (
                        <DropdownMenu>
                            <DropdownMenuTrigger className="flex cursor-pointer items-center gap-2.5 rounded-full border border-border/70 bg-card py-1 pl-1 pr-3 text-left transition hover:bg-muted/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500">
                                <Avatar className="h-8 w-8">
                                    <AvatarImage src={user.image} alt={user.name} />
                                    <AvatarFallback className="bg-teal-100 text-xs font-semibold text-teal-700">
                                        {user.name
                                            .split(" ")
                                            .map((n) => n[0])
                                            .join("")
                                            .slice(0, 2)
                                            .toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="flex flex-col">
                                    <span className="max-w-30 truncate text-xs font-semibold leading-tight text-foreground">
                                        {user.name}
                                    </span>
                                    <Badge
                                        variant="outline"
                                        className={`mt-0.5 h-4 w-fit px-1.5 text-[10px] font-medium ${roleBadgeStyles[user.role]}`}
                                    >
                                        {user.role}
                                    </Badge>
                                </div>
                            </DropdownMenuTrigger>

                            <DropdownMenuContent align="end" className="w-56">
                                <DropdownMenuLabel className="font-normal">
                                    <div className="flex flex-col space-y-1">
                                        <p className="text-sm font-medium leading-none">{user.name}</p>
                                        <p className="text-xs leading-none text-muted-foreground">
                                            {user.email}
                                        </p>
                                    </div>
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem className="p-0">
                                    <Link
                                        href={dashboardRouteByRole[user.role]}
                                        className="flex w-full cursor-pointer items-center gap-2 px-2 py-1.5"
                                    >
                                        <LayoutDashboard className="h-4 w-4" />
                                        Dashboard ({user.role})
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem className="p-0">
                                    <Link
                                        href={
                                            user.role === "Operator"
                                                ? "/dashboard/operator"
                                                : "/dashboard/patient"
                                        }
                                        className="flex w-full cursor-pointer items-center gap-2 px-2 py-1.5"
                                    >
                                        <CalendarClock className="h-4 w-4" />
                                        {user.role === "Operator"
                                            ? "Schedule Queue"
                                            : "My Appointments"}
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem className="p-0">
                                    <Link
                                        href="/profile"
                                        className="flex w-full cursor-pointer items-center gap-2 px-2 py-1.5"
                                    >
                                        <Settings className="h-4 w-4" />
                                        Profile Settings
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem className="flex cursor-pointer items-center gap-2 text-rose-600 focus:text-rose-600">
                                    <LogOut className="h-4 w-4" />
                                    Logout
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    ) : (
                        <>
                            <Link
                                href="/login"
                                className="inline-flex h-9 cursor-pointer items-center justify-center rounded-md px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                            >
                                Login
                            </Link>
                            <Link
                                href="/register"
                                className="inline-flex h-9 cursor-pointer items-center justify-center rounded-md bg-teal-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-700"
                            >
                                Register
                            </Link>
                        </>
                    )}
                </div>

                {/* Mobile Actions & Menu */}
                <div className="flex items-center gap-2 md:hidden">
                    <ThemeToggle />

                    <Sheet>
                        <SheetTrigger
                            aria-label="Open menu"
                            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-input bg-background text-foreground shadow-xs transition-colors hover:bg-accent hover:text-accent-foreground"
                        >
                            <Menu className="h-5 w-5" />
                        </SheetTrigger>
                        <SheetContent side="right" className="flex w-72 flex-col">
                            <SheetHeader className="text-left">
                                <SheetTitle className="flex items-center gap-2">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-600 text-white">
                                        <Stethoscope className="h-4 w-4" />
                                    </div>
                                    Care<span className="text-teal-600">Sync</span>
                                </SheetTitle>
                            </SheetHeader>

                            <nav className="mt-6 flex flex-col gap-1">
                                {navLinks.map((link) => (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        className={`flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-muted ${
                                            link.highlight
                                                ? "text-teal-700 dark:text-teal-400"
                                                : "text-foreground"
                                        }`}
                                    >
                                        {link.highlight && <Sparkles className="h-4 w-4" />}
                                        {link.label}
                                    </Link>
                                ))}
                            </nav>

                            <div className="mt-auto flex flex-col gap-2 border-t pt-4">
                                {user ? (
                                    <>
                                        <div className="mb-2 flex items-center gap-2.5 px-1">
                                            <Avatar className="h-9 w-9">
                                                <AvatarImage src={user.image} alt={user.name} />
                                                <AvatarFallback className="bg-teal-100 text-xs font-semibold text-teal-700">
                                                    {user.name.slice(0, 2).toUpperCase()}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <p className="text-sm font-semibold">{user.name}</p>
                                                <Badge
                                                    variant="outline"
                                                    className={`mt-0.5 h-4 px-1.5 text-[10px] ${roleBadgeStyles[user.role]}`}
                                                >
                                                    {user.role}
                                                </Badge>
                                            </div>
                                        </div>
                                        <Link
                                            href={dashboardRouteByRole[user.role]}
                                            className="inline-flex h-9 w-full cursor-pointer items-center justify-start rounded-md border border-input bg-background px-3 text-sm font-medium transition-colors hover:bg-accent"
                                        >
                                            <LayoutDashboard className="mr-2 h-4 w-4" />
                                            Dashboard
                                        </Link>
                                        <Link
                                            href="/profile"
                                            className="inline-flex h-9 w-full cursor-pointer items-center justify-start rounded-md border border-input bg-background px-3 text-sm font-medium transition-colors hover:bg-accent"
                                        >
                                            <Settings className="mr-2 h-4 w-4" />
                                            Profile Settings
                                        </Link>
                                        <button
                                            type="button"
                                            className="inline-flex h-9 w-full cursor-pointer items-center justify-start rounded-md px-3 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50 hover:text-rose-700"
                                        >
                                            <LogOut className="mr-2 h-4 w-4" />
                                            Logout
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <Link
                                            href="/login"
                                            className="inline-flex h-9 w-full cursor-pointer items-center justify-center rounded-md border border-input bg-background px-4 text-sm font-medium transition-colors hover:bg-accent"
                                        >
                                            Login
                                        </Link>
                                        <Link
                                            href="/register"
                                            className="inline-flex h-9 w-full cursor-pointer items-center justify-center rounded-md bg-teal-600 px-4 text-sm font-medium text-white transition-colors hover:bg-teal-700"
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