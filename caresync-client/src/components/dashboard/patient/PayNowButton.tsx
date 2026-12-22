"use client";

import { useTransition } from "react";
import { CreditCard, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createCheckoutSessionAction } from "@/lib/actions/patient/payment.actions";

interface PayNowButtonProps {
    appointmentId: string;
    amount: number;
}

export default function PayNowButton({
    appointmentId,
    amount,
}: PayNowButtonProps) {
    const [isPending, startTransition] = useTransition();

    const handlePay = () => {
        startTransition(async () => {
            const res = await createCheckoutSessionAction(appointmentId);
            if (!res.success || !res.url) {
                toast.error(res.message ?? "Could not start Stripe checkout.");
                return;
            }
            toast.success("Redirecting to Stripe checkout...");
            window.location.assign(res.url);
        });
    };

    return (
        <button
            type="button"
            disabled={isPending}
            onClick={handlePay}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
            {isPending ? (
                <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Opening Stripe...
                </>
            ) : (
                <>
                    <CreditCard className="h-3.5 w-3.5" />
                    Pay ৳{amount.toLocaleString()}
                </>
            )}
        </button>
    );
}
