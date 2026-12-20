import { Stethoscope } from "lucide-react";

export default function Loading() {
    return (
        <div
            className="mx-auto flex min-h-[70vh] max-w-7xl flex-col justify-between px-4 py-10 md:px-6 md:py-16"
            role="status"
            aria-live="polite"
            aria-label="Loading CareSync"
        >
            <div className="grid items-center gap-10 lg:grid-cols-12">
                <div className="space-y-5 lg:col-span-7">
                    <div className="h-6 w-48 animate-pulse rounded-full bg-teal-500/15" />
                    <div className="space-y-3">
                        <div className="h-11 w-full max-w-xl animate-pulse rounded-xl bg-muted" />
                        <div className="h-11 w-4/5 max-w-md animate-pulse rounded-xl bg-teal-500/10" />
                    </div>
                    <div className="space-y-2">
                        <div className="h-4 w-full max-w-lg animate-pulse rounded-md bg-muted" />
                        <div className="h-4 w-3/4 max-w-md animate-pulse rounded-md bg-muted" />
                    </div>

                    <div className="grid gap-2 rounded-2xl border border-border bg-card p-2 sm:grid-cols-12">
                        <div className="h-11 animate-pulse rounded-xl bg-muted sm:col-span-5" />
                        <div className="h-11 animate-pulse rounded-xl bg-muted sm:col-span-4" />
                        <div className="h-11 animate-pulse rounded-xl bg-teal-600/25 sm:col-span-3" />
                    </div>
                </div>
                <div className="lg:col-span-5">
                    <div className="space-y-4 rounded-3xl border border-border bg-card p-6">
                        <div className="flex items-center justify-between">
                            <div className="h-5 w-36 animate-pulse rounded-md bg-muted" />
                            <div className="h-6 w-20 animate-pulse rounded-full bg-emerald-500/15" />
                        </div>
                        <div className="space-y-3">
                            {[1, 2, 3].map((item) => (
                                <div
                                    key={item}
                                    className="flex items-center gap-3 rounded-2xl border border-border/60 bg-background p-3.5"
                                >
                                    <div className="h-11 w-11 shrink-0 animate-pulse rounded-xl bg-muted" />
                                    <div className="flex-1 space-y-2">
                                        <div className="h-4 w-36 animate-pulse rounded bg-muted" />
                                        <div className="h-3 w-48 animate-pulse rounded bg-muted/70" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <div className="mt-10 flex items-center justify-center gap-2.5 text-sm text-muted-foreground">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-600/15 text-teal-600 dark:text-teal-400">
                    <Stethoscope className="h-4 w-4 animate-pulse" />
                </span>
                <span className="font-medium">Preparing CareSync...</span>
            </div>
        </div>
    );
}