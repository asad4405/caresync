"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Bookmark, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { toggleSavedDoctorAction } from "@/lib/actions/web/web.actions";

interface SaveDoctorButtonProps {
    doctorId: string;
    initialSaved?: boolean;
    variant?: "icon" | "pill";
}

export default function SaveDoctorButton({
    doctorId,
    initialSaved = false,
    variant = "icon",
}: SaveDoctorButtonProps) {
    const router = useRouter();
    const [saved, setSaved] = useState(initialSaved);
    const [isPending, startTransition] = useTransition();

    const handleToggle = () => {
        startTransition(async () => {
            const res = await toggleSavedDoctorAction(doctorId);

            if (res.requiresAuth) {
                toast.error(res.message);
                router.push("/login");
                return;
            }

            if (!res.success) {
                toast.error(res.message);
                return;
            }

            const nextSaved = Boolean(res.saved);
            setSaved(nextSaved);
            toast.success(res.message);
            router.refresh();
        });
    };

    if (variant === "pill") {
        return (
            <button
                type="button"
                disabled={isPending}
                onClick={handleToggle}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-neutral-200 px-3 py-1.5 text-xs font-medium text-neutral-700 transition hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800"
            >
                {isPending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-teal-600" />
                ) : (
                    <Bookmark
                        className={`h-3.5 w-3.5 ${
                            saved ? "fill-teal-600 text-teal-600" : ""
                        }`}
                    />
                )}
                {saved ? "Saved" : "Save"}
            </button>
        );
    }

    return (
        <button
            type="button"
            disabled={isPending}
            onClick={handleToggle}
            aria-label={saved ? "Remove from saved specialists" : "Save specialist"}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-white/95 text-neutral-700 shadow-sm transition hover:text-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
            {isPending ? (
                <Loader2 className="h-4 w-4 animate-spin text-teal-600" />
            ) : (
                <Bookmark
                    className={`h-4 w-4 ${saved ? "fill-teal-600 text-teal-600" : ""}`}
                />
            )}
        </button>
    );
}
