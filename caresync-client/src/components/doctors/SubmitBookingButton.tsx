"use client";

import { useFormStatus } from "react-dom";
import { CalendarCheck2, Loader2 } from "lucide-react";

interface SubmitBookingButtonProps {
    hasAvailableSlot: boolean;
}

export default function SubmitBookingButton({
    hasAvailableSlot,
}: SubmitBookingButtonProps) {
    const { pending } = useFormStatus();

    return (
        <button
            type="submit"
            disabled={!hasAvailableSlot || pending}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-teal-600 py-3 text-sm font-medium text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
            {pending ? (
                <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Securing Slot...
                </>
            ) : hasAvailableSlot ? (
                <>
                    <CalendarCheck2 className="h-4 w-4" />
                    Confirm Consultation Booking
                </>
            ) : (
                "No Slots Available"
            )}
        </button>
    );
}
