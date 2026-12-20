import Link from "next/link";
import {
    Home,
    Search,
    Sparkles,
    FileQuestion,
    ArrowLeft,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function NotFound() {
    return (
        <section className="relative mx-auto flex min-h-[70vh] max-w-4xl flex-col items-center justify-center overflow-hidden px-4 py-16 text-center md:px-6">
            
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -z-10 h-72 w-72 rounded-full bg-teal-500/10 blur-3xl dark:bg-teal-400/10"
            />

            <div className="w-full rounded-3xl border border-border bg-card p-8 shadow-sm sm:p-12">
                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-500/10 text-teal-600 dark:text-teal-400">
                    <FileQuestion className="h-8 w-8" />
                </div>

                <Badge
                    variant="outline"
                    className="mb-3 rounded-full border-teal-200 bg-teal-50 px-3.5 py-1 text-xs font-semibold text-teal-700 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-300"
                >
                    Error 404
                </Badge>

                <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                    Page Not Found
                </h1>

                <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
                    The page, specialist profile, or appointment link you are looking for
                    doesn&apos;t exist or may have been moved.
                </p>

                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                    <Button
                        size="lg"
                        className="rounded-xl bg-teal-600 px-6 font-semibold text-white hover:bg-teal-700"
                    >
                        <Link href="/" className="flex items-center gap-2">
                            <Home className="h-4 w-4" />
                            Back to Home
                        </Link>
                    </Button>

                    <Button variant="outline" size="lg" className="rounded-xl">
                        <Link href="/doctors" className="flex items-center gap-2">
                            <Search className="h-4 w-4" />
                            Find Specialists
                        </Link>
                    </Button>

                    <Button variant="ghost" size="lg" className="rounded-xl">
                        <Link href="/ai-assistant" className="flex items-center gap-2">
                            <Sparkles className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                            AI Assistant
                        </Link>
                    </Button>
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-border/70 pt-6 text-xs text-muted-foreground">
                    <Link
                        href="/#departments"
                        className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Departments
                    </Link>
                    <Link
                        href="/#how-it-works"
                        className="transition-colors hover:text-foreground"
                    >
                        How It Works
                    </Link>
                    <Link
                        href="/contact"
                        className="transition-colors hover:text-foreground"
                    >
                        Contact Support
                    </Link>
                </div>
            </div>
        </section>
    );
}