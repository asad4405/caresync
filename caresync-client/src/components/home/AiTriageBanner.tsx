import Link from "next/link";
import {
    Sparkles,
    ArrowRight,
    Bot,
    ShieldCheck,
    Clock,
    MessageSquareHeart,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const highlights = [
    { icon: Clock, text: "Instant symptom guidance" },
    { icon: ShieldCheck, text: "Matched to verified specialists" },
    { icon: MessageSquareHeart, text: "Private & secure triage" },
];

export default function AiTriageBanner() {
    return (
        <section className="py-12 md:py-16">
            <div className="relative overflow-hidden rounded-3xl border border-teal-200/80 from-teal-50 via-card to-sky-50 p-6 shadow-sm sm:p-10 lg:p-12 dark:border-teal-900/70 dark:from-teal-950/50 dark:via-card dark:to-sky-950/40">
                
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-teal-500/15 blur-3xl dark:bg-teal-400/10"
                />

                <div className="relative grid items-center gap-8 lg:grid-cols-12">
                    
                    <div className="min-w-0 flex flex-col items-start gap-5 lg:col-span-7">
                        <Badge
                            variant="outline"
                            className="gap-1.5 rounded-full border-teal-300 bg-background/80 px-3.5 py-1 text-xs font-medium text-teal-700 dark:border-teal-800 dark:text-teal-300"
                        >
                            <Sparkles className="h-3.5 w-3.5" />
                            AI Health Assistant
                        </Badge>

                        <h2 className="text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl">
                            Not Sure Which Specialist You Need?{" "}
                            <span className="text-teal-600 dark:text-teal-400">
                                Ask Our AI First.
                            </span>
                        </h2>

                        <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                            Describe your symptoms in plain language and get instant department
                            recommendations, urgency tips, and direct links to available
                            CareSync doctors.
                        </p>

                        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                            {highlights.map(({ icon: Icon, text }) => (
                                <div
                                    key={text}
                                    className="flex items-center gap-2 text-xs font-medium text-foreground/80 sm:text-sm"
                                >
                                    <Icon className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                                    <span>{text}</span>
                                </div>
                            ))}
                        </div>

                        <div className="flex flex-wrap items-center gap-3 pt-1">
                            <Button
                                size="lg"
                                className="rounded-xl bg-teal-600 px-6 font-semibold text-white hover:bg-teal-700"
                            >
                                <Link href="/ai-assistant" className="flex items-center gap-2">
                                    <Sparkles className="h-4 w-4" />
                                    Start AI Triage
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                            </Button>
                            <span className="text-xs text-muted-foreground">
                                Free to use &middot; No account required to preview
                            </span>
                        </div>
                    </div>

                    <div className="min-w-0 lg:col-span-5">
                        <div className="rounded-2xl border border-border bg-card/90 p-5 shadow-xs backdrop-blur-sm">
                            <div className="mb-4 flex items-center gap-3 border-b border-border pb-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white">
                                    <Bot className="h-5 w-5" />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-foreground">
                                        CareSync AI Triage
                                    </p>
                                    <p className="text-xs text-emerald-600 dark:text-emerald-400">
                                        Online &middot; Ready to help
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-3 text-sm">
                                <div className="ml-6 rounded-2xl rounded-tr-sm bg-muted px-4 py-2.5 text-foreground">
                                    &ldquo;I&apos;ve had a persistent migraine and blurry vision
                                    for 2 days.&rdquo;
                                </div>
                                <div className="mr-4 rounded-2xl rounded-tl-sm border border-teal-200/80 bg-teal-50/70 px-4 py-3 text-foreground dark:border-teal-900 dark:bg-teal-950/50">
                                    <p className="font-medium text-teal-800 dark:text-teal-300">
                                        Recommended: Neurology Specialist
                                    </p>
                                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                        Based on your symptoms, consulting a neurologist is advised.
                                        4 verified specialists have slots open today.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}