"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import type { OperatorStatus } from "@/types/admin.types";

const STATUS_FILTERS: Array<"all" | OperatorStatus> = [
    "all",
    "pending",
    "active",
    "suspended",
    "rejected",
];

export default function OperatorFilterBar() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [isPending, startTransition] = useTransition();

    const current = searchParams.get("status") ?? "all";

    function handleSelect(status: "all" | OperatorStatus) {
        startTransition(() => {
            const params = new URLSearchParams(searchParams.toString());
            if (status === "all") {
                params.delete("status");
            } else {
                params.set("status", status);
            }
            const query = params.toString();
            router.push(query ? `/dashboard/admin?${query}` : "/dashboard/admin");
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
                    className={`rounded border px-3 py-1 text-xs capitalize disabled:opacity-50 ${
                        current === status
                            ? "bg-neutral-900 text-white"
                            : "hover:bg-neutral-100"
                    }`}
                >
                    {status}
                </button>
            ))}
        </div>
    );
}