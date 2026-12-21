import type { AdminUser } from "@/types/admin.types";
import OperatorActionButtons from "./OperatorActionButtons";
import UserRoleSelect from "./UserRoleSelect";

interface OperatorsTableProps {
    operators: AdminUser[];
}

export default function OperatorsTable({ operators }: OperatorsTableProps) {
    return (
        <div className="overflow-x-auto rounded border">
            <table className="w-full text-left text-sm">
                <thead className="border-b bg-neutral-50">
                    <tr>
                        <th className="p-3">User</th>
                        <th className="p-3">Department</th>
                        <th className="p-3">Status</th>
                        <th className="p-3">Role</th>
                        <th className="p-3 text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y">
                    {operators.map((op) => (
                        <tr key={op._id}>
                            <td className="p-3">
                                <p className="font-medium">{op.name || op.email}</p>
                                <p className="text-xs text-neutral-500">{op.email}</p>
                            </td>
                            <td className="p-3">{op.department || "-"}</td>
                            <td className="p-3 capitalize">{op.status}</td>
                            <td className="p-3">
                                <UserRoleSelect userId={op._id} currentRole={op.role} />
                            </td>
                            <td className="p-3">
                                <OperatorActionButtons
                                    operatorId={op._id}
                                    currentStatus={op.status}
                                />
                            </td>
                        </tr>
                    ))}
                    {operators.length === 0 && (
                        <tr>
                            <td colSpan={5} className="p-4 text-center text-neutral-500">
                                No operators found for this filter.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}