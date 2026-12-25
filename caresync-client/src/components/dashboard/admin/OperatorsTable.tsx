import type { AdminUser } from "@/types/admin.types";
import LicenseInspectButton from "./LicenseInspectButton";
import OperatorActionButtons from "./OperatorActionButtons";
import UserRoleSelect from "./UserRoleSelect";

interface OperatorsTableProps {
    operators: AdminUser[];
}

export default function OperatorsTable({ operators }: OperatorsTableProps) {
    return (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
            <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-muted/60 text-muted-foreground">
                    <tr>
                        <th className="p-3 font-medium">User</th>
                        <th className="p-3 font-medium">Department</th>
                        <th className="p-3 font-medium">License</th>
                        <th className="p-3 font-medium">Status</th>
                        <th className="p-3 font-medium">Role</th>
                        <th className="p-3 text-right font-medium">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-border bg-card text-card-foreground">
                    {operators.map((op) => (
                        <tr
                            key={op._id}
                            className="transition-colors hover:bg-muted/40"
                        >
                            <td className="p-3">
                                <p className="font-medium text-foreground">
                                    {op.name || op.email}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    {op.email}
                                </p>
                            </td>
                            <td className="p-3 text-foreground">
                                {op.department || "-"}
                            </td>
                            <td className="p-3">
                                <LicenseInspectButton operator={op} />
                            </td>
                            <td className="p-3 capitalize text-foreground">
                                {op.status}
                            </td>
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
                            <td
                                colSpan={6}
                                className="p-5 text-center text-muted-foreground"
                            >
                                No operators found for this filter.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}