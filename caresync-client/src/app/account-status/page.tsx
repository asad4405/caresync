import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, LogIn, ShieldAlert } from "lucide-react";

const STATUS_CONTENT: Record<
    string,
    { title: string; badge: string; description: string }
> = {
    pending: {
        title: "Account Pending Approval",
        badge: "Pending Verification",
        description:
            "Your Specialist / Operator account is awaiting admin credential verification. Once approved, you will gain full access to your schedule and patient queue.",
    },
    rejected: {
        title: "Verification Rejected",
        badge: "Rejected",
        description:
            "Your verification request was declined by an administrator. Please contact CareSync support for clarification or re-submission.",
    },
    suspended: {
        title: "Account Suspended",
        badge: "Suspended",
        description:
            "Your account has been temporarily suspended and dashboard access is restricted. Contact CareSync support for assistance.",
    },
};

interface AccountStatusPageProps {
    searchParams: Promise<{ status?: string }>;
}

async function AccountStatusContent({ searchParams }: AccountStatusPageProps) {
    const { status } = await searchParams;
    const content =
        STATUS_CONTENT[status?.toLowerCase() ?? ""] ?? STATUS_CONTENT.pending;

    return (
        <div className="w-full max-w-md space-y-6 rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400">
                <ShieldAlert className="h-7 w-7" />
            </div>

            <div className="space-y-2">
                <span className="inline-block rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-300">
                    {content.badge}
                </span>
                <h1 className="text-2xl font-semibold text-foreground">
                    {content.title}
                </h1>
                <p className="text-sm leading-relaxed text-muted-foreground">
                    {content.description}
                </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Link
                    href="/"
                    className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition hover:bg-muted"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Go Home
                </Link>
                <Link
                    href="/contact"
                    className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition hover:bg-muted"
                >
                    Contact Support
                </Link>
                <Link
                    href="/login"
                    className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-700"
                >
                    <LogIn className="h-4 w-4" />
                    Back to Login
                </Link>
            </div>
        </div>
    );
}

export default function AccountStatusPage({
    searchParams,
}: AccountStatusPageProps) {
    return (
        <div className="flex min-h-[calc(100vh-12rem)] items-center justify-center px-4 py-12">
            <Suspense
                fallback={
                    <div className="h-72 w-full max-w-md animate-pulse rounded-2xl border border-border bg-card" />
                }
            >
                <AccountStatusContent searchParams={searchParams} />
            </Suspense>
        </div>
    );
}
