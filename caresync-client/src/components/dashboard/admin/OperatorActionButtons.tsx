"use client";

import { useTransition } from "react";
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
    const [isPending, startTransition] = useTransition();

    function handleVerify(status: OperatorStatus) {
        startTransition(async () => {
            await verifyOperatorAction(operatorId, {
                status,
                isVerified: status === "active",
            });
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