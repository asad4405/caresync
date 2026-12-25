"use client";

import { useState, useTransition, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
    Clock,
    ExternalLink,
    FileCheck2,
    Loader2,
    ShieldAlert,
    ShieldCheck,
    Upload,
    X,
} from "lucide-react";
import { toast } from "sonner";
import { uploadImageToImgBB } from "@/lib/upload-imgbb";
import {
    updateMyProfileAction,
    type UserProfile,
} from "@/lib/actions/profile/profile.actions";
import { Button } from "@/components/ui/button";

interface LicenseVerificationCardProps {
    initialProfile: UserProfile;
}

export default function LicenseVerificationCard({
    initialProfile,
}: LicenseVerificationCardProps) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [uploading, setUploading] = useState(false);
    const [licenseDocumentUrl, setLicenseDocumentUrl] = useState(
        initialProfile.licenseDocumentUrl ?? ""
    );
    const [savedUrl, setSavedUrl] = useState(
        initialProfile.licenseDocumentUrl ?? ""
    );
    const [isVerified, setIsVerified] = useState(Boolean(initialProfile.verified));

    async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            toast.error(
                "Please select a valid image of your medical license (JPG, PNG, WebP)."
            );
            return;
        }

        const maxSizeMb = 5;
        if (file.size > maxSizeMb * 1024 * 1024) {
            toast.error(`File must be smaller than ${maxSizeMb}MB.`);
            return;
        }

        setUploading(true);
        try {
            const uploadedUrl = await uploadImageToImgBB(file);
            setLicenseDocumentUrl(uploadedUrl);
            toast.success("License image uploaded! Click Submit for Verification.");
        } catch (err) {
            toast.error(
                err instanceof Error
                    ? err.message
                    : "Failed to upload license image."
            );
        } finally {
            setUploading(false);
            e.target.value = "";
        }
    }

    function handleSubmitLicense(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (uploading) {
            toast.error("Please wait for the license upload to finish.");
            return;
        }

        const trimmed = licenseDocumentUrl.trim();
        if (!trimmed) {
            toast.error("Please upload your medical license or paste its URL first.");
            return;
        }

        try {
            const parsed = new URL(trimmed);
            if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
                toast.error("License URL must start with http:// or https://.");
                return;
            }
        } catch {
            toast.error("Please enter a valid License URL.");
            return;
        }

        startTransition(async () => {
            const res = await updateMyProfileAction({
                licenseDocumentUrl: trimmed,
            });
            if (!res.success || !res.data) {
                toast.error(res.message);
                return;
            }

            setSavedUrl(res.data.licenseDocumentUrl ?? trimmed);
            setIsVerified(Boolean(res.data.verified));
            toast.success(
                res.data.verified
                    ? "License document saved."
                    : "License submitted! Admin review is required for the Verified badge."
            );
            router.refresh();
        });
    }

    function handleRemoveLicense() {
        startTransition(async () => {
            const res = await updateMyProfileAction({ licenseDocumentUrl: "" });
            if (!res.success) {
                toast.error(res.message);
                return;
            }
            setLicenseDocumentUrl("");
            setSavedUrl("");
            setIsVerified(false);
            toast.success("License document removed. Verification badge cleared.");
            router.refresh();
        });
    }

    const hasSubmitted = Boolean(savedUrl.trim());
    const hasUnsavedChanges = licenseDocumentUrl.trim() !== savedUrl.trim();

    return (
        <section className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-xs">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-3">
                <div className="flex items-center gap-2">
                    <FileCheck2 className="h-4 w-4 text-teal-600" />
                    <div>
                        <h3 className="text-sm font-semibold text-foreground">
                            Medical License Verification
                        </h3>
                        <p className="text-xs text-muted-foreground">
                            Optional document upload to earn the public Verified Specialist badge after admin review.
                        </p>
                    </div>
                </div>

                {isVerified ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        License Verified
                    </span>
                ) : hasSubmitted ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                        <Clock className="h-3.5 w-3.5" />
                        Pending Admin Review
                    </span>
                ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                        <ShieldAlert className="h-3.5 w-3.5" />
                        Not Verified
                    </span>
                )}
            </div>

            <form onSubmit={handleSubmitLicense} className="space-y-4">
                <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <label
                            htmlFor="license-verification-url"
                            className="block text-xs font-medium text-muted-foreground"
                        >
                            BMDC Certificate / Medical License Image
                        </label>
                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-input bg-background px-3 py-1.5 text-xs font-medium transition hover:bg-muted">
                            {uploading ? (
                                <>
                                    <Loader2 className="h-3.5 w-3.5 animate-spin text-teal-600" />
                                    Uploading...
                                </>
                            ) : (
                                <>
                                    <Upload className="h-3.5 w-3.5 text-teal-600" />
                                    Upload License (ImgBB)
                                </>
                            )}
                            <input
                                type="file"
                                accept="image/*"
                                disabled={uploading || isPending}
                                onChange={handleFileChange}
                                className="sr-only"
                            />
                        </label>
                    </div>

                    <input
                        id="license-verification-url"
                        type="url"
                        value={licenseDocumentUrl}
                        onChange={(e) => setLicenseDocumentUrl(e.target.value)}
                        placeholder="https://i.ibb.co/... (upload image or paste certificate URL)"
                        className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                    />
                </div>

                {licenseDocumentUrl.trim() && (
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="font-medium text-muted-foreground">
                                License Preview
                            </span>
                            <div className="flex items-center gap-3">
                                <a
                                    href={licenseDocumentUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 font-medium text-teal-600 hover:underline"
                                >
                                    Open Original
                                    <ExternalLink className="h-3 w-3" />
                                </a>
                                <button
                                    type="button"
                                    disabled={isPending}
                                    onClick={() => setLicenseDocumentUrl("")}
                                    className="inline-flex cursor-pointer items-center gap-1 text-rose-600 hover:underline"
                                >
                                    <X className="h-3 w-3" />
                                    Clear
                                </button>
                            </div>
                        </div>

                        <div className="relative h-56 w-full overflow-hidden rounded-lg border border-border bg-background">
                            <Image
                                src={licenseDocumentUrl}
                                alt="Medical license certificate preview"
                                fill
                                sizes="600px"
                                unoptimized
                                className="object-contain"
                            />
                        </div>
                    </div>
                )}

                <p className="text-[11px] leading-relaxed text-muted-foreground">
                    Uploading a new or updated license resets the Verified badge until an Admin reviews and approves your certificate. Your approved Operator account stays active in the meantime.
                </p>

                <div className="flex flex-wrap items-center justify-end gap-2">
                    {hasSubmitted && (
                        <Button
                            type="button"
                            variant="outline"
                            disabled={isPending || uploading}
                            onClick={handleRemoveLicense}
                            className="h-10 cursor-pointer rounded-xl text-rose-600 hover:text-rose-700"
                        >
                            Remove License
                        </Button>
                    )}
                    <Button
                        type="submit"
                        disabled={
                            isPending ||
                            uploading ||
                            !licenseDocumentUrl.trim() ||
                            (!hasUnsavedChanges && hasSubmitted)
                        }
                        className="h-10 cursor-pointer rounded-xl bg-teal-600 px-5 text-white hover:bg-teal-700"
                    >
                        {isPending ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Submitting...
                            </>
                        ) : hasSubmitted && !hasUnsavedChanges ? (
                            "Submitted"
                        ) : (
                            <>
                                <FileCheck2 className="mr-2 h-4 w-4" />
                                Submit for Verification
                            </>
                        )}
                    </Button>
                </div>
            </form>
        </section>
    );
}
