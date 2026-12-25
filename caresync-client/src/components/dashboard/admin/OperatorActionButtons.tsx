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
        <div className="space-x-2 text-right">
            {currentStatus !== "active" && (
                <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleVerify("active")}
                    className="rounded bg-emerald-600 px-2.5 py-1 text-xs text-white disabled:opacity-50"
                >
                    Approve
                </button>
            )}
            {currentStatus !== "suspended" && (
                <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleVerify("suspended")}
                    className="rounded bg-amber-600 px-2.5 py-1 text-xs text-white disabled:opacity-50"
                >
                    Suspend
                </button>
            )}
            {currentStatus !== "rejected" && (
                <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleVerify("rejected")}
                    className="rounded bg-red-600 px-2.5 py-1 text-xs text-white disabled:opacity-50"
                >
                    Reject
                </button>
            )}
        </div>
    );
}