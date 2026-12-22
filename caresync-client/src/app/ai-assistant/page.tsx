import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import AiAssistantClient from "@/components/ai/AiAssistantClient";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
    title: "AI Health Assistant | CareSync",
    description:
        "Get preliminary symptom triage guidance and verified specialist recommendations powered by CareSync AI.",
};

export default function AiAssistantPage() {
    return (
        <main className="mx-auto max-w-5xl space-y-6 px-4 py-10">
            <div className="space-y-2">
                <Badge
                    variant="outline"
                    className="gap-1.5 rounded-full border-teal-200 bg-teal-50 px-3.5 py-1 text-xs font-medium text-teal-700 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-300"
                >
                    <Sparkles className="h-3.5 w-3.5" />
                    AI Health Assistant
                </Badge>
                <h1 className="text-3xl font-bold tracking-tight text-foreground">
                    Smart Symptom Triage &amp; Specialist Guidance
                </h1>
                <p className="max-w-2xl text-sm text-muted-foreground">
                    Describe what you are experiencing to receive preliminary department
                    recommendations, urgency tips, and direct booking links to verified
                    CareSync doctors.
                </p>
            </div>

            <AiAssistantClient />
        </main>
    );
}
