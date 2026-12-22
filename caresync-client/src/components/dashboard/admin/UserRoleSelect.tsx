"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { changeUserRoleAction } from "@/lib/actions/admin/admin.actions";
import type { UserRole } from "@/types/admin.types";

const ROLES: UserRole[] = ["Admin", "Operator", "Patient"];

interface UserRoleSelectProps {
    userId: string;
    currentRole: UserRole;
}

export default function UserRoleSelect({
    userId,
    currentRole,
}: UserRoleSelectProps) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();

    function handleChange(role: UserRole) {
        startTransition(async () => {
            try {
                const res = await changeUserRoleAction(userId, role);
                toast.success(res.message ?? `User role updated to ${role}.`);
                router.refresh();
            } catch (error) {
                toast.error(
                    error instanceof Error
                        ? error.message
                        : "Failed to update user role."
                );
            }
        });
    }

    return (
        <select
            value={currentRole}
            disabled={isPending}
            onChange={(e) => handleChange(e.target.value as UserRole)}
            className="rounded border px-2 py-1 text-xs disabled:opacity-50"
        >
            {ROLES.map((role) => (
                <option key={role} value={role}>
                    {role}
                </option>
            ))}
        </select>
    );
}