"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
    createOperatorSlotAction,
    deleteOperatorSlotAction,
} from "@/lib/actions/operator/operator.actions";
import type { ConsultationSlot, SlotMode } from "@/types/operator.types";

interface SlotManagerProps {
    initialSlots: ConsultationSlot[];
}

export default function SlotManager({ initialSlots }: SlotManagerProps) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();

    const [date, setDate] = useState("");
    const [startTime, setStartTime] = useState("10:00");
    const [endTime, setEndTime] = useState("10:30");
    const [fee, setFee] = useState("500");
    const [mode, setMode] = useState<SlotMode>("Online");
    const [clinicName, setClinicName] = useState("");

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        const numericFee = Number(fee);

        if (!date || Number.isNaN(numericFee) || numericFee < 0) {
            toast.error("Please enter a valid date and consultation fee.");
            return;
        }

        startTransition(async () => {
            const res = await createOperatorSlotAction({
                date,
                startTime,
                endTime,
                fee: numericFee,
                mode,
                clinicName: clinicName || undefined,
            });

            if (!res.success) {
                toast.error(res.message ?? "Could not create slot.");
                return;
            }

            toast.success("Consultation slot created.");
            setClinicName("");
            router.refresh();
        });
    };

    const handleDelete = (slotId: string) => {
        startTransition(async () => {
            const res = await deleteOperatorSlotAction(slotId);
            if (!res.success) {
                toast.error(res.message ?? "Could not delete slot.");
                return;
            }
            toast.success("Slot removed.");
            router.refresh();
        });
    };

    return (
        <div className="space-y-6">
            <form
                onSubmit={handleCreate}
                className="grid gap-3 rounded-xl border border-neutral-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-6 dark:border-neutral-800 dark:bg-neutral-900"
            >
                <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    className="rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm dark:border-neutral-700"
                />
                <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    required
                    className="rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm dark:border-neutral-700"
                />
                <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    required
                    className="rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm dark:border-neutral-700"
                />
                <input
                    type="number"
                    min={0}
                    value={fee}
                    onChange={(e) => setFee(e.target.value)}
                    placeholder="Fee (BDT)"
                    required
                    className="rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm dark:border-neutral-700"
                />
                <select
                    value={mode}
                    onChange={(e) => setMode(e.target.value as SlotMode)}
                    className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900"
                >
                    <option value="Online">Online</option>
                    <option value="In-Person">In-Person</option>
                </select>
                <button
                    type="submit"
                    disabled={isPending}
                    className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700 disabled:opacity-50"
                >
                    {isPending ? "Saving..." : "Add Slot"}
                </button>
                <input
                    type="text"
                    value={clinicName}
                    onChange={(e) => setClinicName(e.target.value)}
                    placeholder="Clinic / Chamber name (optional)"
                    className="rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm sm:col-span-2 lg:col-span-6 dark:border-neutral-700"
                />
            </form>

            <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-neutral-200 text-xs text-neutral-500 dark:border-neutral-800">
                        <tr>
                            <th className="px-4 py-3">Date</th>
                            <th className="px-4 py-3">Time</th>
                            <th className="px-4 py-3">Mode</th>
                            <th className="px-4 py-3">Fee</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                        {initialSlots.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="px-4 py-6 text-center text-neutral-500">
                                    No consultation slots added yet.
                                </td>
                            </tr>
                        ) : (
                            initialSlots.map((slot) => (
                                <tr key={slot._id}>
                                    <td className="px-4 py-3">{slot.date}</td>
                                    <td className="px-4 py-3">
                                        {slot.startTime} - {slot.endTime}
                                    </td>
                                    <td className="px-4 py-3">{slot.mode}</td>
                                    <td className="px-4 py-3">৳{slot.fee}</td>
                                    <td className="px-4 py-3">
                                        <span
                                            className={`rounded-full px-2.5 py-0.5 text-xs ${slot.isBooked
                                                    ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                                                    : "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                                                }`}
                                        >
                                            {slot.isBooked ? "Booked" : "Available"}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <button
                                            type="button"
                                            disabled={isPending || slot.isBooked}
                                            onClick={() => handleDelete(slot._id)}
                                            className="rounded-md border border-rose-200 px-2.5 py-1 text-xs text-rose-600 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-rose-900 dark:text-rose-400"
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}