"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
    createDepartmentAction,
    deleteDepartmentAction,
} from "@/lib/actions/admin/admin.actions";
import type { DepartmentItem } from "@/types/admin.types";

interface DepartmentManagerProps {
    initialDepartments: DepartmentItem[];
}

export default function DepartmentManager({
    initialDepartments,
}: DepartmentManagerProps) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        if (name.trim().length < 2) {
            toast.error("Department name must be at least 2 characters.");
            return;
        }

        startTransition(async () => {
            try {
                await createDepartmentAction({
                    name: name.trim(),
                    description: description.trim(),
                });
                toast.success("Department added.");
                setName("");
                setDescription("");
                router.refresh();
            } catch (error) {
                toast.error(
                    error instanceof Error
                        ? error.message
                        : "Failed to create department."
                );
            }
        });
    };

    const handleDelete = (id: string, deptName: string) => {
        startTransition(async () => {
            try {
                await deleteDepartmentAction(id);
                toast.success(`Removed ${deptName}.`);
                router.refresh();
            } catch (error) {
                toast.error(
                    error instanceof Error
                        ? error.message
                        : "Failed to delete department."
                );
            }
        });
    };

    return (
        <div className="space-y-4">
            <form
                onSubmit={handleCreate}
                className="grid gap-3 rounded-2xl border border-border bg-card p-4 sm:grid-cols-12"
            >
                <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Department name (e.g. Psychiatry)"
                    className="h-10 rounded-xl border border-input bg-background px-3 text-sm sm:col-span-4"
                />
                <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Short clinical description..."
                    className="h-10 rounded-xl border border-input bg-background px-3 text-sm sm:col-span-6"
                />
                <button
                    type="submit"
                    disabled={isPending}
                    className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-teal-600 px-4 text-xs font-medium text-white hover:bg-teal-700 disabled:opacity-50 sm:col-span-2"
                >
                    <Plus className="h-4 w-4" />
                    Add
                </button>
            </form>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {initialDepartments.map((dept) => (
                    <div
                        key={dept._id}
                        className="flex items-start justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-xs"
                    >
                        <div>
                            <h3 className="text-sm font-semibold text-foreground">
                                {dept.name}
                            </h3>
                            <p className="mt-1 text-xs text-muted-foreground">
                                {dept.description || "Clinical specialty department"}
                            </p>
                        </div>
                        <button
                            type="button"
                            disabled={isPending}
                            onClick={() => handleDelete(dept._id, dept.name)}
                            aria-label={`Delete ${dept.name}`}
                            className="cursor-pointer rounded-lg p-1.5 text-rose-600 hover:bg-rose-500/10 disabled:opacity-40"
                        >
                            <Trash2 className="h-4 w-4" />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
