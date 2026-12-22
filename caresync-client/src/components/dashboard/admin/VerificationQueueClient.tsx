"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { verifyOperatorAction } from "@/lib/actions/admin/admin.actions";
import type { AdminUser, OperatorStatus } from "@/types/admin.types";

interface VerificationQueueClientProps {
    operators: AdminUser[];
}

export default function VerificationQueueClient({
    operators,
}: VerificationQueueClientProps) {
    const router = useRouter();
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [feedback, setFeedback] = useState<string | null>(null);
    const [isPending, startTransition] = useTransition();

    const allSelected =
        operators.length > 0 && selectedIds.length === operators.length;

    function toggleAll() {
        setSelectedIds(allSelected ? [] : operators.map((item) => item._id));
    }

    function toggleOne(id: string) {
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    }

    function applyStatus(ids: string[], status: OperatorStatus) {
        if (ids.length === 0) return;
        setFeedback(null);
        startTransition(async () => {
            try {
                await Promise.all(
                    ids.map((id) =>
                        verifyOperatorAction(id, {
                            status,
                            isVerified: status === "active",
                        })
                    )
                );
                const msg = `Updated ${ids.length} record(s) to ${status}.`;
                setSelectedIds((prev) => prev.filter((id) => !ids.includes(id)));
                setFeedback(msg);
                toast.success(msg);
                router.refresh();
            } catch (error) {
                toast.error(
                    error instanceof Error
                        ? error.message
                        : "Failed to update selected operators."
                );
            }
        });
    }

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-neutral-200 bg-neutral-50 p-3 dark:border-neutral-800 dark:bg-neutral-900/60">
                <span className="text-sm text-neutral-600 dark:text-neutral-300">
                    Selected:{" "}
                    <strong className="text-neutral-900 dark:text-neutral-100">
                        {selectedIds.length}
                    </strong>
                </span>
                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        disabled={isPending || selectedIds.length === 0}
                        onClick={() => applyStatus(selectedIds, "active")}
                        className="rounded bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                    >
                        Approve Selected
                    </button>
                    <button
                        type="button"
                        disabled={isPending || selectedIds.length === 0}
                        onClick={() => applyStatus(selectedIds, "suspended")}
                        className="rounded bg-amber-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-700 disabled:opacity-50 dark:bg-amber-600 dark:hover:bg-amber-500"
                    >
                        Suspend Selected
                    </button>
                    <button
                        type="button"
                        disabled={isPending || selectedIds.length === 0}
                        onClick={() => applyStatus(selectedIds, "rejected")}
                        className="rounded bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50 dark:bg-red-600 dark:hover:bg-red-500"
                    >
                        Reject Selected
                    </button>
                </div>
            </div>

            {feedback && (
                <p className="rounded border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                    {feedback}
                </p>
            )}

            <div className="overflow-x-auto rounded border border-neutral-200 dark:border-neutral-800">
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-neutral-200 bg-neutral-50 text-neutral-700 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300">
                        <tr>
                            <th className="p-3">
                                <input
                                    type="checkbox"
                                    checked={allSelected}
                                    onChange={toggleAll}
                                    aria-label="Select all operators"
                                    className="accent-neutral-900 dark:accent-neutral-100"
                                />
                            </th>
                            <th className="p-3">Doctor / Operator</th>
                            <th className="p-3">Department</th>
                            <th className="p-3">Status</th>
                            <th className="p-3 text-right">Quick Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200 bg-white dark:divide-neutral-800 dark:bg-neutral-950">
                        {operators.map((op) => (
                            <tr
                                key={op._id}
                                className="hover:bg-neutral-50 dark:hover:bg-neutral-900/50"
                            >
                                <td className="p-3">
                                    <input
                                        type="checkbox"
                                        checked={selectedIds.includes(op._id)}
                                        onChange={() => toggleOne(op._id)}
                                        aria-label={`Select ${op.email}`}
                                        className="accent-neutral-900 dark:accent-neutral-100"
                                    />
                                </td>
                                <td className="p-3">
                                    <p className="font-medium text-neutral-900 dark:text-neutral-100">
                                        {op.name || op.email}
                                    </p>
                                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                                        {op.email}
                                    </p>
                                </td>
                                <td className="p-3 text-neutral-700 dark:text-neutral-300">
                                    {op.department || "-"}
                                </td>
                                <td className="p-3 capitalize text-neutral-700 dark:text-neutral-300">
                                    {op.status}
                                </td>
                                <td className="space-x-2 p-3 text-right">
                                    <button
                                        type="button"
                                        disabled={isPending}
                                        onClick={() => applyStatus([op._id], "active")}
                                        className="rounded bg-emerald-600 px-2.5 py-1 text-xs text-white hover:bg-emerald-700 disabled:opacity-50 dark:hover:bg-emerald-500"
                                    >
                                        Verify
                                    </button>
                                    <button
                                        type="button"
                                        disabled={isPending}
                                        onClick={() => applyStatus([op._id], "rejected")}
                                        className="rounded bg-red-600 px-2.5 py-1 text-xs text-white hover:bg-red-700 disabled:opacity-50 dark:hover:bg-red-500"
                                    >
                                        Reject
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {operators.length === 0 && (
                            <tr>
                                <td
                                    colSpan={5}
                                    className="p-5 text-center text-neutral-500 dark:text-neutral-400"
                                >
                                    No pending or matching verification requests.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}