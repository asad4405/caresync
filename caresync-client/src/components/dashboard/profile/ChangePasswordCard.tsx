"use client";

import { useState } from "react";
import { Eye, EyeOff, KeyRound, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { changePassword } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";

export default function ChangePasswordCard() {
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [revokeOtherSessions, setRevokeOtherSessions] = useState(true);
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError(null);

        if (!currentPassword) {
            const msg = "Please enter your current password.";
            setError(msg);
            toast.error(msg);
            return;
        }

        const strongPassword = /^(?=.*[a-z])(?=.*[A-Z]).{6,}$/.test(newPassword);
        if (!strongPassword) {
            const msg =
                "New password must be at least 6 characters with 1 uppercase and 1 lowercase letter.";
            setError(msg);
            toast.error(msg);
            return;
        }

        if (newPassword !== confirmPassword) {
            const msg = "New password and confirmation do not match.";
            setError(msg);
            toast.error(msg);
            return;
        }

        if (newPassword === currentPassword) {
            const msg = "New password must be different from your current password.";
            setError(msg);
            toast.error(msg);
            return;
        }

        setIsSubmitting(true);
        try {
            const { error: apiError } = await changePassword({
                currentPassword,
                newPassword,
                revokeOtherSessions,
            });

            if (apiError) {
                const msg =
                    apiError.message ||
                    "Failed to update password. Please verify your current password.";
                setError(msg);
                toast.error(msg);
                return;
            }

            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
            toast.success("Password updated successfully!");
        } catch (err) {
            const msg =
                err instanceof Error
                    ? err.message
                    : "Network error while updating password.";
            setError(msg);
            toast.error(msg);
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <section className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-xs">
            <div className="flex items-center gap-2 border-b border-border pb-3">
                <KeyRound className="h-4 w-4 text-teal-600" />
                <div>
                    <h3 className="text-sm font-semibold text-foreground">
                        Change Password
                    </h3>
                    <p className="text-xs text-muted-foreground">
                        Update your account password securely. Google-only accounts cannot change a password here.
                    </p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                        <label
                            htmlFor="current-password"
                            className="mb-1.5 block text-xs font-medium text-muted-foreground"
                        >
                            Current Password *
                        </label>
                        <div className="relative">
                            <input
                                id="current-password"
                                type={showCurrent ? "text" : "password"}
                                required
                                autoComplete="current-password"
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                placeholder="Enter current password"
                                className="h-10 w-full rounded-xl border border-input bg-background pr-10 pl-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                            />
                            <button
                                type="button"
                                onClick={() => setShowCurrent((prev) => !prev)}
                                aria-label={
                                    showCurrent
                                        ? "Hide current password"
                                        : "Show current password"
                                }
                                className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-muted-foreground transition hover:text-foreground"
                            >
                                {showCurrent ? (
                                    <EyeOff className="h-4 w-4" />
                                ) : (
                                    <Eye className="h-4 w-4" />
                                )}
                            </button>
                        </div>
                    </div>

                    <div>
                        <label
                            htmlFor="new-password"
                            className="mb-1.5 block text-xs font-medium text-muted-foreground"
                        >
                            New Password *
                        </label>
                        <div className="relative">
                            <input
                                id="new-password"
                                type={showNew ? "text" : "password"}
                                required
                                minLength={6}
                                autoComplete="new-password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                placeholder="Min 6 chars, 1 upper & 1 lower"
                                className="h-10 w-full rounded-xl border border-input bg-background pr-10 pl-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                            />
                            <button
                                type="button"
                                onClick={() => setShowNew((prev) => !prev)}
                                aria-label={
                                    showNew ? "Hide new password" : "Show new password"
                                }
                                className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-muted-foreground transition hover:text-foreground"
                            >
                                {showNew ? (
                                    <EyeOff className="h-4 w-4" />
                                ) : (
                                    <Eye className="h-4 w-4" />
                                )}
                            </button>
                        </div>
                    </div>

                    <div>
                        <label
                            htmlFor="confirm-password"
                            className="mb-1.5 block text-xs font-medium text-muted-foreground"
                        >
                            Confirm New Password *
                        </label>
                        <div className="relative">
                            <input
                                id="confirm-password"
                                type={showConfirm ? "text" : "password"}
                                required
                                minLength={6}
                                autoComplete="new-password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="Re-enter new password"
                                className="h-10 w-full rounded-xl border border-input bg-background pr-10 pl-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                            />
                            <button
                                type="button"
                                onClick={() => setShowConfirm((prev) => !prev)}
                                aria-label={
                                    showConfirm
                                        ? "Hide confirm password"
                                        : "Show confirm password"
                                }
                                className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-muted-foreground transition hover:text-foreground"
                            >
                                {showConfirm ? (
                                    <EyeOff className="h-4 w-4" />
                                ) : (
                                    <Eye className="h-4 w-4" />
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
                    <input
                        type="checkbox"
                        checked={revokeOtherSessions}
                        onChange={(e) => setRevokeOtherSessions(e.target.checked)}
                        className="h-4 w-4 rounded border-input accent-teal-600"
                    />
                    Sign out other active devices after changing password
                </label>

                {error && (
                    <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-400">
                        {error}
                    </p>
                )}

                <div className="flex justify-end">
                    <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="h-10 cursor-pointer rounded-xl bg-teal-600 px-5 text-white hover:bg-teal-700"
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Updating Password...
                            </>
                        ) : (
                            <>
                                <ShieldCheck className="mr-2 h-4 w-4" />
                                Update Password
                            </>
                        )}
                    </Button>
                </div>
            </form>
        </section>
    );
}
