"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { cancelMyAppointmentAction } from "@/lib/actions/patient/patient.actions";

interface CancelAppointmentButtonProps {
    appointmentId: string;
}

export default function CancelAppointmentButton({
    appointmentId,
}: CancelAppointmentButtonProps) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();

    const handleCancel = () => {
        startTransition(async () => {
            const res = await cancelMyAppointmentAction(appointmentId);
            if (!res.success) {
                toast.error(res.message);
                return;
            }
            toast.success(res.message);
            router.refresh();
        });
    };

    return (
        <button
            type="button"
            disabled={isPending}
            onClick={handleCancel}
            className="cursor-pointer rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-rose-900 dark:text-rose-400 dark:hover:bg-rose-950/40"
        >
            {isPending ? "Cancelling..." : "Cancel Booking"}
        </button>
    );
}
