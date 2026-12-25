"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { verifyOperatorAction } from "@/lib/actions/admin/admin.actions";
import type { OperatorStatus } from "@/types/admin.types";

interface OperatorActionButtonsProps {
    operatorId: string;
    currentStatus: OperatorStatus;
}

export default function OperatorActionButtons({
    operatorId,
    currentStatus,
}: OperatorActionButtonsProps) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();

    function handleVerify(status: OperatorStatus) {
        startTransition(async () => {
            try {
                const payload =
                    status === "active"
                        ? { status }
                        : { status, isVerified: false };
                const res = await verifyOperatorAction(operatorId, payload);
                toast.success(res.message ?? `Operator updated to ${status}.`);
                router.refresh();
            } catch (error) {
                toast.error(
                    error instanceof Error
                        ? error.message
                        : "Failed to update operator status."
                );
            }
        });
    }

    return (
        <div className="flex flex-wrap justify-end gap-2">
            {currentStatus !== "active" && (
                <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleVerify("active")}
                    className="cursor-pointer rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white transition hover:bg-emerald-700 disabled:opacity-50"
                >
                    Approve
                </button>
            )}
            {currentStatus !== "suspended" && (
                <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleVerify("suspended")}
                    className="cursor-pointer rounded-md bg-amber-600 px-2.5 py-1 text-xs font-medium text-white transition hover:bg-amber-700 disabled:opacity-50"
                >
                    Suspend
                </button>
            )}
            {currentStatus !== "rejected" && (
                <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleVerify("rejected")}
                    className="cursor-pointer rounded-md bg-red-600 px-2.5 py-1 text-xs font-medium text-white transition hover:bg-red-700 disabled:opacity-50"
                >
                    Reject
                </button>
            )}
        </div>
    );
}