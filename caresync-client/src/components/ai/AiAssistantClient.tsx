"use client";

import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import {
    AlertTriangle,
    ArrowRight,
    Bot,
    Building2,
    Loader2,
    MapPin,
    RotateCcw,
    Send,
    ShieldCheck,
    Sparkles,
    Star,
    Stethoscope,
    UserRound,
} from "lucide-react";
import { toast } from "sonner";
import {
    askAiTriageAction,
    type AiTriageResult,
    type TriageChatMessage,
    type TriageUrgency,
} from "@/lib/actions/ai/ai.actions";
import { Badge } from "@/components/ui/badge";

interface ChatTurn {
    id: string;
    role: "user" | "assistant";
    content: string;
    triage?: AiTriageResult;
}

const STARTER_PROMPTS = [
    "I have had mild chest tightness and fatigue since yesterday.",
    "Frequent throbbing headache with sensitivity to light for 3 days.",
    "My 6-year-old child has a fever of 101°F and a cough.",
    "Itchy red skin rash on both arms for the past week.",
    "Sharp lower back and knee pain after lifting something heavy.",
];

const URGENCY_STYLES: Record<
    TriageUrgency,
    { label: string; badgeClass: string }
> = {
    routine: {
        label: "Routine Care",
        badgeClass:
            "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
    },
    soon: {
        label: "Consult Soon",
        badgeClass:
            "bg-amber-500/15 text-amber-700 dark:text-amber-300",
    },
    urgent: {
        label: "Urgent Attention",
        badgeClass:
            "bg-rose-500/15 text-rose-700 dark:text-rose-300",
    },
};

export default function AiAssistantClient() {
    const [messages, setMessages] = useState<ChatTurn[]>([]);
    const [input, setInput] = useState("");
    const [isPending, startTransition] = useTransition();
    const turnCounterRef = useRef(0);

    const nextTurnId = (prefix: "u" | "a") => {
        turnCounterRef.current += 1;
        return `${prefix}-${turnCounterRef.current}`;
    };

    const sendMessage = (rawText: string) => {
        const text = rawText.trim();
        if (text.length < 2 || isPending) return;

        const userTurn: ChatTurn = {
            id: nextTurnId("u"),
            role: "user",
            content: text,
        };

        const history: TriageChatMessage[] = messages.map((m) => ({
            role: m.role,
            content: m.content,
        }));

        setMessages((prev) => [...prev, userTurn]);
        setInput("");

        startTransition(async () => {
            const res = await askAiTriageAction({ message: text, history });
            if (!res.success || !res.data) {
                toast.error(
                    res.message || "AI Health Assistant is temporarily unavailable."
                );
                return;
            }

            const assistantTurn: ChatTurn = {
                id: nextTurnId("a"),
                role: "assistant",
                content: res.data.reply,
                triage: res.data,
            };

            setMessages((prev) => [...prev, assistantTurn]);
        });
    };

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        sendMessage(input);
    };

    const handleReset = () => {
        setMessages([]);
        setInput("");
    };

    return (
        <div className="space-y-6">
            {/* Safety Disclaimer Banner */}
            <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-900 dark:text-amber-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <p>
                    <strong className="font-semibold">
                        Medical Safety Disclaimer:
                    </strong>{" "}
                    This AI Health Assistant offers preliminary informational triage and
                    department guidance only. It does <strong>not</strong> provide a
                    medical diagnosis, prescribe medication, or replace professional
                    clinical advice. For emergencies (chest pain, trouble breathing,
                    unconsciousness), call <strong>999</strong> or go to the nearest
                    emergency room immediately.
                </p>
            </div>

            {/* Chat Workspace */}
            <div className="flex flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
                {/* Chat Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-muted/30 px-5 py-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white">
                            <Bot className="h-5 w-5" />
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h2 className="text-sm font-semibold text-foreground">
                                    CareSync AI Triage Guide
                                </h2>
                                <Badge
                                    variant="outline"
                                    className="border-teal-500/30 bg-teal-500/10 text-[10px] text-teal-700 dark:text-teal-300"
                                >
                                    Powered by Gemini
                                </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Describe your symptoms to get department guidance &amp; verified specialists
                            </p>
                        </div>
                    </div>

                    {messages.length > 0 && (
                        <button
                            type="button"
                            onClick={handleReset}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                        >
                            <RotateCcw className="h-3.5 w-3.5" />
                            New Chat
                        </button>
                    )}
                </div>

                {/* Messages Feed */}
                <div className="min-h-[380px] max-h-[600px] space-y-5 overflow-y-auto p-5">
                    {messages.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-8 text-center">
                            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-500/10 text-teal-600 dark:text-teal-400">
                                <Sparkles className="h-6 w-6" />
                            </div>
                            <h3 className="text-base font-semibold text-foreground">
                                How are you feeling today?
                            </h3>
                            <p className="mt-1 max-w-md text-xs text-muted-foreground">
                                Share your symptoms, duration, or health concern below—or pick
                                a quick example to start.
                            </p>

                            <div className="mt-5 flex max-w-2xl flex-wrap justify-center gap-2">
                                {STARTER_PROMPTS.map((prompt) => (
                                    <button
                                        key={prompt}
                                        type="button"
                                        disabled={isPending}
                                        onClick={() => sendMessage(prompt)}
                                        className="cursor-pointer rounded-xl border border-border bg-background px-3 py-2 text-left text-xs text-foreground transition hover:border-teal-400 hover:bg-muted/50"
                                    >
                                        {prompt}
                                    </button>
                                ))}
                            </div>
                        </div>
                    ) : (
                        messages.map((turn) => {
                            if (turn.role === "user") {
                                return (
                                    <div
                                        key={turn.id}
                                        className="flex items-start justify-end gap-2.5"
                                    >
                                        <div className="max-w-xl rounded-2xl rounded-tr-sm bg-teal-600 px-4 py-3 text-sm text-white shadow-xs">
                                            {turn.content}
                                        </div>
                                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
                                            <UserRound className="h-4 w-4" />
                                        </div>
                                    </div>
                                );
                            }

                            const triage = turn.triage;
                            const urgencyMeta = triage
                                ? URGENCY_STYLES[triage.urgency]
                                : null;

                            return (
                                <div
                                    key={turn.id}
                                    className="flex items-start gap-2.5"
                                >
                                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-teal-500/15 text-teal-700 dark:text-teal-300">
                                        <Bot className="h-4 w-4" />
                                    </div>

                                    <div className="max-w-3xl flex-1 space-y-4 rounded-2xl rounded-tl-sm border border-border bg-background p-4 shadow-xs">
                                        {triage && (
                                            <div className="flex flex-wrap items-center gap-2">
                                                <Link
                                                    href={`/doctors?department=${encodeURIComponent(
                                                        triage.recommendedDepartment
                                                    )}`}
                                                    className="inline-flex items-center gap-1.5 rounded-full bg-teal-600 px-3 py-1 text-xs font-semibold text-white hover:bg-teal-700"
                                                >
                                                    <Stethoscope className="h-3.5 w-3.5" />
                                                    Recommended:{" "}
                                                    {triage.recommendedDepartment}
                                                </Link>
                                                {urgencyMeta && (
                                                    <span
                                                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${urgencyMeta.badgeClass}`}
                                                    >
                                                        {urgencyMeta.label}
                                                    </span>
                                                )}
                                            </div>
                                        )}

                                        <p className="text-sm leading-relaxed text-foreground">
                                            {turn.content}
                                        </p>

                                        {triage && triage.redFlags.length > 0 && (
                                            <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-3 text-xs">
                                                <p className="font-semibold text-rose-700 dark:text-rose-300">
                                                    Seek immediate care if you notice:
                                                </p>
                                                <ul className="mt-1 list-disc space-y-0.5 pl-4 text-muted-foreground">
                                                    {triage.redFlags.map((flag) => (
                                                        <li key={flag}>{flag}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}

                                        {triage &&
                                            triage.suggestedDoctors.length > 0 && (
                                                <div className="space-y-2.5 border-t border-border pt-3">
                                                    <div className="flex items-center justify-between">
                                                        <p className="text-xs font-semibold text-foreground">
                                                            Available Specialists on CareSync
                                                        </p>
                                                        <Link
                                                            href={`/doctors?department=${encodeURIComponent(
                                                                triage.recommendedDepartment
                                                            )}`}
                                                            className="text-xs font-medium text-teal-600 hover:underline dark:text-teal-400"
                                                        >
                                                            View all →
                                                        </Link>
                                                    </div>

                                                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                                        {triage.suggestedDoctors.map(
                                                            (doc) => (
                                                                <div
                                                                    key={doc._id}
                                                                    className="flex flex-col justify-between rounded-xl border border-border bg-card p-3 text-xs"
                                                                >
                                                                    <div className="space-y-1.5">
                                                                        <div className="flex items-start justify-between gap-2">
                                                                            <p className="font-semibold text-foreground">
                                                                                {doc.name}
                                                                            </p>
                                                                            {doc.verified && (
                                                                                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                                                                            )}
                                                                        </div>
                                                                        <p className="text-[11px] text-teal-700 dark:text-teal-400">
                                                                            {doc.department}
                                                                        </p>
                                                                        <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
                                                                            <Building2 className="h-3 w-3 shrink-0" />
                                                                            <span className="truncate">
                                                                                {doc.clinicName}
                                                                            </span>
                                                                        </p>
                                                                        <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
                                                                            <MapPin className="h-3 w-3 shrink-0" />
                                                                            {doc.location}
                                                                        </p>
                                                                    </div>

                                                                    <div className="mt-3 flex items-center justify-between border-t border-border pt-2">
                                                                        <div className="flex items-center gap-2">
                                                                            <span className="font-bold text-foreground">
                                                                                ৳
                                                                                {Number(
                                                                                    doc.consultationFee ||
                                                                                        0
                                                                                ).toLocaleString()}
                                                                            </span>
                                                                            {doc.rating !==
                                                                                undefined && (
                                                                                <span className="inline-flex items-center gap-0.5 text-amber-600">
                                                                                    <Star className="h-3 w-3 fill-current" />
                                                                                    {doc.rating.toFixed(
                                                                                        1
                                                                                    )}
                                                                                </span>
                                                                            )}
                                                                        </div>
                                                                        <Link
                                                                            href={`/doctors/${doc._id}`}
                                                                            className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-teal-700"
                                                                        >
                                                                            Book
                                                                            <ArrowRight className="h-3 w-3" />
                                                                        </Link>
                                                                    </div>
                                                                </div>
                                                            )
                                                        )}
                                                    </div>
                                                </div>
                                            )}

                                        {triage &&
                                            triage.followUpQuestions.length > 0 && (
                                                <div className="space-y-1.5 border-t border-border pt-3">
                                                    <p className="text-[11px] font-medium text-muted-foreground">
                                                        Follow-up questions you can answer:
                                                    </p>
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {triage.followUpQuestions.map(
                                                            (q) => (
                                                                <button
                                                                    key={q}
                                                                    type="button"
                                                                    disabled={isPending}
                                                                    onClick={() =>
                                                                        setInput(
                                                                            `${q} `
                                                                        )
                                                                    }
                                                                    className="cursor-pointer rounded-lg border border-border bg-muted/40 px-2.5 py-1 text-left text-[11px] text-foreground hover:bg-muted"
                                                                >
                                                                    {q}
                                                                </button>
                                                            )
                                                        )}
                                                    </div>
                                                </div>
                                            )}

                                        {triage?.disclaimer && (
                                            <p className="text-[11px] text-muted-foreground">
                                                {triage.disclaimer}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            );
                        })
                    )}

                    {isPending && (
                        <div className="flex items-center gap-2.5">
                            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-teal-500/15 text-teal-600">
                                <Loader2 className="h-4 w-4 animate-spin" />
                            </div>
                            <div className="rounded-2xl border border-border bg-background px-4 py-2.5 text-xs text-muted-foreground">
                                Analyzing symptoms and matching CareSync specialists...
                            </div>
                        </div>
                    )}
                </div>

                {/* Input Bar */}
                <form
                    onSubmit={handleFormSubmit}
                    className="flex items-center gap-2 border-t border-border bg-muted/20 p-4"
                >
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Describe your symptoms, duration, or health question..."
                        disabled={isPending}
                        className="h-11 flex-1 rounded-xl border border-input bg-background px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                    />
                    <button
                        type="submit"
                        disabled={isPending || input.trim().length < 2}
                        className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-teal-600 px-5 text-sm font-medium text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {isPending ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                            <Send className="h-4 w-4" />
                        )}
                        <span className="hidden sm:inline">Ask AI</span>
                    </button>
                </form>
            </div>
        </div>
    );
}
