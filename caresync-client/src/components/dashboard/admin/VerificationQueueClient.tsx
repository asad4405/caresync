"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ExternalLink, FileCheck2, ShieldCheck, X } from "lucide-react";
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
    const [inspectedOp, setInspectedOp] = useState<AdminUser | null>(null);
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
                        verifyOperatorAction(
                            id,
                            status === "active"
                                ? { status }
                                : { status, isVerified: false }
                        )
                    )
                );
                const msg = `Updated ${ids.length} record(s) to ${status}.`;
                setSelectedIds((prev) => prev.filter((id) => !ids.includes(id)));
                setFeedback(msg);
                setInspectedOp(null);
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

    function applyLicenseVerification(op: AdminUser, isVerified: boolean) {
        setFeedback(null);
        startTransition(async () => {
            try {
                await verifyOperatorAction(op._id, {
                    status: op.status,
                    isVerified,
                });
                const msg = isVerified
                    ? `License verified for ${op.name || op.email}.`
                    : `Verification revoked for ${op.name || op.email}.`;
                setFeedback(msg);
                setInspectedOp((prev) =>
                    prev && prev._id === op._id ? { ...prev, isVerified } : prev
                );
                toast.success(msg);
                router.refresh();
            } catch (error) {
                toast.error(
                    error instanceof Error
                        ? error.message
                        : "Failed to update license verification."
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
                        className="cursor-pointer rounded bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                        Approve Selected
                    </button>
                    <button
                        type="button"
                        disabled={isPending || selectedIds.length === 0}
                        onClick={() => applyStatus(selectedIds, "suspended")}
                        className="cursor-pointer rounded bg-amber-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-700 disabled:opacity-50"
                    >
                        Suspend Selected
                    </button>
                    <button
                        type="button"
                        disabled={isPending || selectedIds.length === 0}
                        onClick={() => applyStatus(selectedIds, "rejected")}
                        className="cursor-pointer rounded bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50"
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
                            <th className="p-3">Department &amp; Reg</th>
                            <th className="p-3">Credentials</th>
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
                                    <div className="flex items-center gap-2">
                                        <p className="font-medium text-neutral-900 dark:text-neutral-100">
                                            {op.name || op.email}
                                        </p>
                                        {op.isVerified && (
                                            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                                        )}
                                    </div>
                                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                                        {op.email}
                                    </p>
                                </td>
                                <td className="p-3 text-xs text-neutral-700 dark:text-neutral-300">
                                    <p>{op.department || "-"}</p>
                                    <p className="text-neutral-500">
                                        BMDC: {op.bmdcReg || "Not submitted"}
                                    </p>
                                </td>
                                <td className="p-3">
                                    <div className="flex flex-col items-start gap-1.5">
                                        {op.isVerified ? (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                                                <ShieldCheck className="h-3 w-3" />
                                                Verified
                                            </span>
                                        ) : op.licenseDocumentUrl ? (
                                            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                                                License Uploaded
                                            </span>
                                        ) : (
                                            <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400">
                                                No License
                                            </span>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => setInspectedOp(op)}
                                            className="inline-flex cursor-pointer items-center gap-1 rounded border border-neutral-300 px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800"
                                        >
                                            <FileCheck2 className="h-3.5 w-3.5 text-teal-600" />
                                            Inspect License
                                        </button>
                                    </div>
                                </td>
                                <td className="p-3 capitalize text-neutral-700 dark:text-neutral-300">
                                    {op.status}
                                </td>
                                <td className="space-x-2 p-3 text-right">
                                    {op.status !== "active" && (
                                        <button
                                            type="button"
                                            disabled={isPending}
                                            onClick={() => applyStatus([op._id], "active")}
                                            className="cursor-pointer rounded bg-emerald-600 px-2.5 py-1 text-xs text-white hover:bg-emerald-700 disabled:opacity-50"
                                        >
                                            Approve
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        disabled={isPending}
                                        onClick={() => applyStatus([op._id], "rejected")}
                                        className="cursor-pointer rounded bg-red-600 px-2.5 py-1 text-xs text-white hover:bg-red-700 disabled:opacity-50"
                                    >
                                        Reject
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {operators.length === 0 && (
                            <tr>
                                <td
                                    colSpan={6}
                                    className="p-5 text-center text-neutral-500 dark:text-neutral-400"
                                >
                                    No pending or matching verification requests.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Medical License & Credentials Inspection Modal */}
            {inspectedOp && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
                    onClick={() => setInspectedOp(null)}
                >
                    <div
                        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-start justify-between border-b border-border pb-3">
                            <div>
                                <h3 className="text-lg font-semibold text-foreground">
                                    {inspectedOp.name || inspectedOp.email}
                                </h3>
                                <p className="text-xs text-muted-foreground">
                                    {inspectedOp.email} &middot;{" "}
                                    {inspectedOp.department || "General"}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setInspectedOp(null)}
                                className="cursor-pointer rounded-lg p-1 text-muted-foreground hover:bg-muted"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <div className="mt-4 space-y-3 text-xs">
                            <div className="grid grid-cols-2 gap-3 rounded-xl border border-border bg-muted/30 p-3.5">
                                <div>
                                    <p className="text-muted-foreground">BMDC Reg No.</p>
                                    <p className="font-semibold text-foreground">
                                        {inspectedOp.bmdcReg || "Not provided"}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-muted-foreground">Clinic / Chamber</p>
                                    <p className="font-semibold text-foreground">
                                        {inspectedOp.clinicName || "Not provided"}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-muted-foreground">Location</p>
                                    <p className="font-semibold text-foreground">
                                        {inspectedOp.location || "Not provided"}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-muted-foreground">Consultation Fee</p>
                                    <p className="font-semibold text-foreground">
                                        {inspectedOp.consultationFee !== undefined
                                            ? `৳${inspectedOp.consultationFee}`
                                            : "Not set"}
                                    </p>
                                </div>
                            </div>

                            {inspectedOp.bio && (
                                <div className="rounded-xl border border-border p-3">
                                    <p className="font-semibold text-muted-foreground">
                                        Clinical Bio
                                    </p>
                                    <p className="mt-1 text-sm text-foreground">
                                        {inspectedOp.bio}
                                    </p>
                                </div>
                            )}

                            <div className="rounded-xl border border-border p-3">
                                <div className="flex items-center justify-between">
                                    <p className="font-semibold text-muted-foreground">
                                        Medical License / Certificate Document
                                    </p>
                                    {inspectedOp.licenseDocumentUrl && (
                                        <a
                                            href={inspectedOp.licenseDocumentUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center gap-1 font-medium text-teal-600 hover:underline"
                                        >
                                            Open Original
                                            <ExternalLink className="h-3 w-3" />
                                        </a>
                                    )}
                                </div>

                                {inspectedOp.licenseDocumentUrl ? (
                                    <div className="relative mt-2 h-64 w-full overflow-hidden rounded-lg border border-border bg-muted/30">
                                        <Image
                                            src={inspectedOp.licenseDocumentUrl}
                                            alt="Medical license certificate"
                                            fill
                                            sizes="500px"
                                            unoptimized
                                            className="object-contain"
                                        />
                                    </div>
                                ) : (
                                    <p className="mt-2 text-muted-foreground">
                                        No license certificate image uploaded yet. The operator can upload one in Profile Settings.
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
                            <div className="flex flex-wrap gap-2">
                                {inspectedOp.isVerified ? (
                                    <button
                                        type="button"
                                        disabled={isPending}
                                        onClick={() =>
                                            applyLicenseVerification(inspectedOp, false)
                                        }
                                        className="cursor-pointer rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700 hover:bg-rose-100 disabled:opacity-50 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300"
                                    >
                                        Revoke Verification
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        disabled={
                                            isPending || !inspectedOp.licenseDocumentUrl
                                        }
                                        title={
                                            inspectedOp.licenseDocumentUrl
                                                ? "Mark specialist license as verified"
                                                : "Operator has not uploaded a license document yet"
                                        }
                                        onClick={() =>
                                            applyLicenseVerification(inspectedOp, true)
                                        }
                                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        <ShieldCheck className="h-3.5 w-3.5" />
                                        Verify License
                                    </button>
                                )}
                            </div>

                            <div className="flex flex-wrap gap-2">
                                {inspectedOp.status !== "active" && (
                                    <button
                                        type="button"
                                        disabled={isPending}
                                        onClick={() =>
                                            applyStatus([inspectedOp._id], "active")
                                        }
                                        className="cursor-pointer rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                                    >
                                        Approve Account
                                    </button>
                                )}
                                <button
                                    type="button"
                                    disabled={isPending}
                                    onClick={() =>
                                        applyStatus([inspectedOp._id], "suspended")
                                    }
                                    className="cursor-pointer rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-amber-700 disabled:opacity-50"
                                >
                                    Suspend
                                </button>
                                <button
                                    type="button"
                                    disabled={isPending}
                                    onClick={() =>
                                        applyStatus([inspectedOp._id], "rejected")
                                    }
                                    className="cursor-pointer rounded-xl bg-red-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50"
                                >
                                    Reject
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
