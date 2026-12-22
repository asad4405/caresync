"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
    Building2,
    Calendar,
    CalendarCheck2,
    Clock,
    Loader2,
    Video,
} from "lucide-react";
import { toast } from "sonner";
import {
    submitAppointmentFormAction,
    type ConsultationSlot,
} from "@/lib/actions/web/web.actions";

interface SlotBookingPanelProps {
    doctorId: string;
    consultationFee: number;
    slots: ConsultationSlot[];
    errorMessage?: string;
}

export default function SlotBookingPanel({
    doctorId,
    consultationFee,
    slots,
    errorMessage,
}: SlotBookingPanelProps) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [localError, setLocalError] = useState<string | undefined>(errorMessage);

    const firstAvailableIndex = slots.findIndex(
        (s) => !s.isBooked && s.status !== "Booked"
    );

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLocalError(undefined);
        const formData = new FormData(e.currentTarget);

        startTransition(async () => {
            const res = await submitAppointmentFormAction(formData);

            if (res.requiresAuth) {
                toast.error(res.message);
                router.push("/login");
                return;
            }

            if (!res.success) {
                setLocalError(res.message);
                toast.error(res.message);
                return;
            }

            toast.success(res.message);
            if (res.checkoutUrl) {
                window.location.assign(res.checkoutUrl);
                return;
            }
            if (res.redirectTo) {
                router.push(res.redirectTo);
            }
            router.refresh();
        });
    };

    const activeError = localError || errorMessage;

    return (
        <aside className="rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900 lg:sticky lg:top-24">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-4 dark:border-neutral-800">
                <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
                    Book Consultation Slot
                </h2>
                <span className="text-lg font-bold text-teal-700 dark:text-teal-400">
                    ৳{Number(consultationFee || 0).toLocaleString()}
                </span>
            </div>

            {activeError && (
                <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
                    {activeError}
                </div>
            )}

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                <input type="hidden" name="doctorId" value={doctorId} />

                <div>
                    <p className="mb-2 text-xs font-medium text-neutral-600 dark:text-neutral-300">
                        Select Available Date & Time
                    </p>

                    {slots.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-neutral-200 p-5 text-center text-xs text-neutral-500">
                            No slots available right now.
                        </div>
                    ) : (
                        <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
                            {slots.map((slot, idx) => {
                                const isBooked = Boolean(slot.isBooked) || slot.status === "Booked";
                                const isDefault = idx === firstAvailableIndex;

                                return (
                                    <label
                                        key={slot._id}
                                        className={`flex items-center justify-between gap-2 rounded-xl border p-3 text-xs transition ${isBooked
                                                ? "cursor-not-allowed border-neutral-100 bg-neutral-50/70 opacity-75 dark:border-neutral-800 dark:bg-neutral-950/50"
                                                : "cursor-pointer border-neutral-200 hover:border-teal-500 has-[:checked]:border-teal-600 has-[:checked]:bg-teal-50/60 dark:border-neutral-700 dark:has-[:checked]:bg-teal-950/30"
                                            }`}
                                    >
                                        <div className="space-y-1.5">
                                            <div className="flex items-center gap-2 font-medium text-neutral-800 dark:text-neutral-200">
                                                <input
                                                    type="radio"
                                                    name="slotId"
                                                    value={slot._id}
                                                    disabled={isBooked}
                                                    defaultChecked={isDefault}
                                                    className="accent-teal-600"
                                                />
                                                <span className="inline-flex items-center gap-1">
                                                    <Calendar className="h-3.5 w-3.5 text-teal-600" />
                                                    {slot.date}
                                                </span>
                                                <span className="inline-flex items-center gap-1 text-neutral-500">
                                                    <Clock className="h-3.5 w-3.5" />
                                                    {slot.startTime} - {slot.endTime}
                                                </span>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-2 pl-5 text-[11px]">
                                                <span className="inline-flex items-center gap-1 rounded-md bg-teal-50 px-2 py-0.5 font-medium text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
                                                    <Video className="h-3 w-3" />
                                                    {slot.mode}
                                                </span>
                                                <span className="font-semibold text-teal-700 dark:text-teal-400">
                                                    ৳{Number(slot.fee || consultationFee).toLocaleString()}
                                                </span>
                                                {slot.clinicName && (
                                                    <span className="inline-flex items-center gap-1 text-neutral-500">
                                                        <Building2 className="h-3 w-3" />
                                                        {slot.clinicName}
                                                    </span>
                                                )}
                                            </div>

                                            <input
                                                type="hidden"
                                                name={`slot_${slot._id}`}
                                                value={JSON.stringify({
                                                    date: slot.date,
                                                    startTime: slot.startTime,
                                                    endTime: slot.endTime,
                                                    fee: slot.fee ?? consultationFee,
                                                    mode: slot.mode,
                                                })}
                                            />
                                        </div>

                                        <span
                                            className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${isBooked
                                                    ? "bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300"
                                                    : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300"
                                                }`}
                                        >
                                            {isBooked ? "Booked" : "Available"}
                                        </span>
                                    </label>
                                );
                            })}
                        </div>
                    )}
                </div>

                <div>
                    <label className="mb-1 block text-xs font-medium text-neutral-600 dark:text-neutral-300">
                        Contact Phone
                    </label>
                    <input
                        type="tel"
                        name="contactPhone"
                        placeholder="+880 1XXX-XXXXXX"
                        className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-teal-600 dark:border-neutral-700 dark:bg-neutral-950"
                    />
                </div>

                <div>
                    <label className="mb-1 block text-xs font-medium text-neutral-600 dark:text-neutral-300">
                        Primary Symptoms / Reason for Visit *
                    </label>
                    <textarea
                        name="symptoms"
                        rows={3}
                        required
                        placeholder="Describe your symptoms or consultation reason..."
                        className="w-full rounded-xl border border-neutral-200 p-3 text-sm outline-none focus:border-teal-600 dark:border-neutral-700 dark:bg-neutral-950"
                    />
                </div>

                <div>
                    <label className="mb-1 block text-xs font-medium text-neutral-600 dark:text-neutral-300">
                        Relevant Medical History (Optional)
                    </label>
                    <input
                        type="text"
                        name="medicalHistory"
                        placeholder="Existing conditions, allergies, current meds..."
                        className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-teal-600 dark:border-neutral-700 dark:bg-neutral-950"
                    />
                </div>

                <button
                    type="submit"
                    disabled={firstAvailableIndex === -1 || isPending}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-teal-600 py-3 text-sm font-medium text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {isPending ? (
                        <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Securing Slot &amp; Opening Stripe...
                        </>
                    ) : firstAvailableIndex !== -1 ? (
                        <>
                            <CalendarCheck2 className="h-4 w-4" />
                            Book &amp; Pay with Stripe
                        </>
                    ) : (
                        "No Slots Available"
                    )}
                </button>
            </form>
        </aside>
    );
}