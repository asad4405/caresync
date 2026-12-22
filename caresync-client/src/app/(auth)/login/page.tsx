"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Stethoscope } from "lucide-react";
import { toast } from "sonner";
import { authClient, signIn, useSession } from "@/lib/auth-client";
import GoogleSignInButton from "@/components/auth/GoogleSignInButton";
import { Button } from "@/components/ui/button";

type AuthFormState = {
    error: string | null;
};

const initialState: AuthFormState = { error: null };

type SessionUser = {
    role?: string;
    status?: string;
};

function getDashboardRoute(role?: string): string {
    if (role === "Admin") return "/dashboard/admin";
    if (role === "Operator") return "/dashboard/operator";
    return "/dashboard/patient";
}

export default function LoginPage() {
    const router = useRouter();
    const { data: sessionData, isPending: isSessionPending } = useSession();
    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
        if (isSessionPending) return;
        const activeUser = sessionData?.user as SessionUser | undefined;
        if (!activeUser) return;

        const role = activeUser.role ?? "Patient";
        const status = activeUser.status ?? "active";
        if (status !== "active") return;

        router.replace(getDashboardRoute(role));
    }, [isSessionPending, router, sessionData]);

    const [state, formAction, isPending] = useActionState(
        async (_prev: AuthFormState, formData: FormData): Promise<AuthFormState> => {
            const email = String(formData.get("email") ?? "").trim();
            const password = String(formData.get("password") ?? "");

            const { data, error } = await signIn.email({
                email,
                password,
            });

            if (error) {
                const message = error.message || "Invalid email or password.";
                toast.error(message);
                return { error: message };
            }

            let user = (data?.user as SessionUser | undefined) ?? undefined;

            if (!user?.role || !user?.status) {
                const sessionRes = await authClient.getSession();
                user = (sessionRes?.data?.user as SessionUser | undefined) ?? user;
            }

            const role = user?.role ?? "Patient";
            const status = user?.status ?? "active";

            if (role === "Operator" && status === "pending") {
                await authClient.signOut();
                const message =
                    "Your Operator (Doctor/Clinic) account is pending admin approval.";
                toast.error(message);
                return { error: message };
            }

            if (status === "suspended") {
                await authClient.signOut();
                const message = "Your account has been suspended. Contact support.";
                toast.error(message);
                return { error: message };
            }

            toast.success("Logged in successfully!");

            const target = getDashboardRoute(role);
            await authClient.getSession({
                query: { disableCookieCache: true },
            });
            window.location.assign(target);
            return { error: null };
        },
        initialState
    );

    return (
        <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-md items-center justify-center py-10">
            <div className="w-full rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-sm md:p-8">
                <div className="mb-6 flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600 text-white">
                        <Stethoscope className="h-5 w-5" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold">Welcome Back</h1>
                        <p className="text-xs text-muted-foreground">
                            Sign in to CareSync
                        </p>
                    </div>
                </div>

                <form action={formAction} className="space-y-4">
                    <div>
                        <label
                            htmlFor="email"
                            className="mb-1.5 block text-sm font-medium"
                        >
                            Email
                        </label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            required
                            placeholder="you@example.com"
                            className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="password"
                            className="mb-1.5 block text-sm font-medium"
                        >
                            Password
                        </label>
                        <div className="relative">
                            <input
                                id="password"
                                name="password"
                                type={showPassword ? "text" : "password"}
                                required
                                placeholder="••••••••"
                                className="h-10 w-full rounded-lg border border-input bg-background pr-10 pl-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((prev) => !prev)}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                                className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-muted-foreground transition-colors hover:text-foreground"
                            >
                                {showPassword ? (
                                    <EyeOff className="h-4 w-4" />
                                ) : (
                                    <Eye className="h-4 w-4" />
                                )}
                            </button>
                        </div>
                    </div>

                    {state.error && (
                        <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-400">
                            {state.error}
                        </p>
                    )}

                    <Button
                        type="submit"
                        disabled={isPending}
                        className="h-10 w-full cursor-pointer bg-teal-600 text-white hover:bg-teal-700"
                    >
                        {isPending ? "Signing in..." : "Login"}
                    </Button>
                </form>

                <div className="my-5 flex items-center gap-3">
                    <div className="h-px flex-1 bg-border" />
                    <span className="text-xs uppercase text-muted-foreground">or</span>
                    <div className="h-px flex-1 bg-border" />
                </div>

                <GoogleSignInButton label="Continue with Google" />

                <p className="mt-5 text-center text-sm text-muted-foreground">
                    New to CareSync?{" "}
                    <Link
                        href="/register"
                        className="font-medium text-teal-600 hover:underline dark:text-teal-400"
                    >
                        Register
                    </Link>
                </p>
            </div>
        </div>
    );
}