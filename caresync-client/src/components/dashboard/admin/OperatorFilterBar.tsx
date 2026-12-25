"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import type { OperatorStatus } from "@/types/admin.types";

const STATUS_FILTERS: Array<"all" | OperatorStatus> = [
    "all",
    "pending",
    "active",
    "suspended",
    "rejected",
];

interface OperatorFilterBarProps {
    defaultStatus?: "all" | OperatorStatus;
}

export default function OperatorFilterBar({
    defaultStatus = "all",
}: OperatorFilterBarProps) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const [isPending, startTransition] = useTransition();

    const current = searchParams.get("status") ?? defaultStatus;

    function handleSelect(status: "all" | OperatorStatus) {
        startTransition(() => {
            const params = new URLSearchParams(searchParams.toString());
            if (status === "all") {
                params.set("status", "all");
            } else {
                params.set("status", status);
            }
            const query = params.toString();
            const targetPath = pathname || "/dashboard/admin";
            router.push(query ? `${targetPath}?${query}` : targetPath);
        });
    }

    return (
        <div className="flex flex-wrap gap-2">
            {STATUS_FILTERS.map((status) => (
                <button
                    key={status}
                    type="button"
                    disabled={isPending}
                    onClick={() => handleSelect(status)}
                    className={`cursor-pointer rounded-md border px-3 py-1 text-xs font-medium capitalize transition-colors disabled:opacity-50 ${
                        current === status
                            ? "border-teal-600 bg-teal-600 text-white dark:border-teal-500 dark:bg-teal-600 dark:text-white"
                            : "border-border bg-card text-foreground hover:bg-muted"
                    }`}
                >
                    {status}
                </button>
            ))}
        </div>
    );
}