"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ExternalLink, FileCheck2, ShieldCheck, X } from "lucide-react";
import { toast } from "sonner";
import { verifyOperatorAction } from "@/lib/actions/admin/admin.actions";
import type { AdminUser } from "@/types/admin.types";

interface LicenseInspectButtonProps {
    operator: AdminUser;
}

export default function LicenseInspectButton({
    operator,
}: LicenseInspectButtonProps) {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [verifiedOverride, setVerifiedOverride] = useState<boolean | null>(null);
    const [isPending, startTransition] = useTransition();

    function handleToggleVerify(nextVerified: boolean) {
        startTransition(async () => {
            try {
                await verifyOperatorAction(operator._id, {
                    status: operator.status,
                    isVerified: nextVerified,
                });
                setVerifiedOverride(nextVerified);
                toast.success(
                    nextVerified
                        ? `License verified for ${operator.name || operator.email}.`
                        : `Verification revoked for ${operator.name || operator.email}.`
                );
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

    const currentVerified = verifiedOverride ?? Boolean(operator.isVerified);

    return (
        <>
            <div className="flex flex-col items-start gap-1">
                {currentVerified ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                        <ShieldCheck className="h-3 w-3" />
                        Verified
                    </span>
                ) : operator.licenseDocumentUrl ? (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                        Pending Review
                    </span>
                ) : (
                    <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                        No License
                    </span>
                )}

                <button
                    type="button"
                    onClick={() => setOpen(true)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border bg-background px-2 py-1 text-[11px] font-medium text-foreground transition hover:bg-muted"
                >
                    <FileCheck2 className="h-3 w-3 text-teal-600 dark:text-teal-400" />
                    {operator.licenseDocumentUrl ? "Inspect / Verify" : "View Details"}
                </button>
            </div>

            {open && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
                    onClick={() => setOpen(false)}
                >
                    <div
                        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-start justify-between border-b border-border pb-3">
                            <div>
                                <h3 className="text-lg font-semibold text-foreground">
                                    {operator.name || operator.email}
                                </h3>
                                <p className="text-xs text-muted-foreground">
                                    {operator.email} &middot;{" "}
                                    {operator.department || "General"}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                className="cursor-pointer rounded-lg p-1 text-muted-foreground hover:bg-muted"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <div className="mt-4 space-y-3 text-xs">
                            <div className="grid grid-cols-2 gap-3 rounded-xl border border-border bg-muted/40 p-3.5">
                                <div>
                                    <p className="text-muted-foreground">BMDC Reg No.</p>
                                    <p className="font-semibold text-foreground">
                                        {operator.bmdcReg || "Not provided"}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-muted-foreground">Clinic / Chamber</p>
                                    <p className="font-semibold text-foreground">
                                        {operator.clinicName || "Not provided"}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-muted-foreground">Location</p>
                                    <p className="font-semibold text-foreground">
                                        {operator.location || "Not provided"}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-muted-foreground">Consultation Fee</p>
                                    <p className="font-semibold text-foreground">
                                        {operator.consultationFee !== undefined
                                            ? `৳${operator.consultationFee}`
                                            : "Not set"}
                                    </p>
                                </div>
                            </div>

                            <div className="rounded-xl border border-border bg-background p-3">
                                <div className="flex items-center justify-between gap-2">
                                    <p className="font-semibold text-muted-foreground">
                                        Medical License / Certificate
                                    </p>
                                    {operator.licenseDocumentUrl && (
                                        <a
                                            href={operator.licenseDocumentUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center gap-1 font-medium text-teal-600 hover:underline dark:text-teal-400"
                                        >
                                            Open Original
                                            <ExternalLink className="h-3 w-3" />
                                        </a>
                                    )}
                                </div>

                                {operator.licenseDocumentUrl ? (
                                    <div className="relative mt-2 h-64 w-full overflow-hidden rounded-lg border border-border bg-muted/30">
                                        <Image
                                            src={operator.licenseDocumentUrl}
                                            alt="Medical license certificate"
                                            fill
                                            sizes="500px"
                                            unoptimized
                                            className="object-contain"
                                        />
                                    </div>
                                ) : (
                                    <p className="mt-2 text-muted-foreground">
                                        No license certificate uploaded yet. The operator can upload one in Profile Settings.
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
                            <span className="text-xs text-muted-foreground">
                                Account status:{" "}
                                <strong className="capitalize text-foreground">
                                    {operator.status}
                                </strong>
                            </span>

                            <div className="flex flex-wrap gap-2">
                                {currentVerified ? (
                                    <button
                                        type="button"
                                        disabled={isPending}
                                        onClick={() => handleToggleVerify(false)}
                                        className="cursor-pointer rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700 hover:bg-rose-100 disabled:opacity-50 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-950/70"
                                    >
                                        Revoke Verification
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        disabled={isPending || !operator.licenseDocumentUrl}
                                        title={
                                            operator.licenseDocumentUrl
                                                ? "Mark specialist license as verified"
                                                : "Operator has not uploaded a license document yet"
                                        }
                                        onClick={() => handleToggleVerify(true)}
                                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        <ShieldCheck className="h-3.5 w-3.5" />
                                        Verify License
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={() => setOpen(false)}
                                    className="cursor-pointer rounded-xl border border-border px-3.5 py-2 text-xs font-medium text-foreground hover:bg-muted"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
