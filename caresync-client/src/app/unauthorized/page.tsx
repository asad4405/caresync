import { Suspense } from "react";
import Link from "next/link";
import { ShieldAlert, ArrowLeft, LogIn } from "lucide-react";

const STATUS_CONTENT: Record<
    string,
    { title: string; badge: string; description: string }
> = {
    pending: {
        title: "Account Pending Approval",
        badge: "Pending Verification",
        description:
            "Your account is currently awaiting admin verification. You will be able to access the dashboard once approved.",
    },
    rejected: {
        title: "Verification Rejected",
        badge: "Rejected",
        description:
            "Your account verification request was rejected by an administrator. Please contact support for assistance.",
    },
    suspended: {
        title: "Account Suspended",
        badge: "Suspended",
        description:
            "Your account has been suspended and dashboard access is currently restricted.",
    },
    forbidden: {
        title: "Access Denied",
        badge: "Unauthorized",
        description:
            "You do not have permission to view this page with your current account role.",
    },
};

interface UnauthorizedPageProps {
    searchParams: Promise<{ status?: string }>;
}

async function UnauthorizedContent({ searchParams }: UnauthorizedPageProps) {
    const { status } = await searchParams;
    const content =
        STATUS_CONTENT[status?.toLowerCase() ?? ""] ?? STATUS_CONTENT.forbidden;

    return (
        <div className="w-full max-w-md space-y-6 rounded-2xl border border-neutral-200 bg-white p-8 text-center shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-400">
                <ShieldAlert className="h-7 w-7" />
            </div>

            <div className="space-y-2">
                <span className="inline-block rounded-full border border-red-200 bg-red-50 px-3 py-0.5 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
                    {content.badge}
                </span>
                <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
                    {content.title}
                </h1>
                <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                    {content.description}
                </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Link
                    href="/"
                    className="inline-flex items-center gap-2 rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-700"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Go Home
                </Link>
                <Link
                    href="/login"
                    className="inline-flex items-center gap-2 rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200"
                >
                    <LogIn className="h-4 w-4" />
                    Back to Login
                </Link>
            </div>
        </div>
    );
}

export default function UnauthorizedPage({
    searchParams,
}: UnauthorizedPageProps) {
    return (
        <div className="flex min-h-[calc(100vh-10rem)] items-center justify-center px-4 py-12">
            <Suspense
                fallback={
                    <div className="h-72 w-full max-w-md animate-pulse rounded-2xl border border-border bg-card" />
                }
            >
                <UnauthorizedContent searchParams={searchParams} />
            </Suspense>
        </div>
    );
}
