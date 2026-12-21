import type { TransactionItem } from "@/types/admin.types";

interface TransactionsTableProps {
    transactions: TransactionItem[];
}

export default function TransactionsTable({
    transactions,
}: TransactionsTableProps) {
    return (
        <div className="overflow-x-auto rounded border">
            <table className="w-full text-left text-sm">
                <thead className="border-b bg-neutral-50">
                    <tr>
                        <th className="p-3">ID</th>
                        <th className="p-3">Amount</th>
                        <th className="p-3">Status</th>
                        <th className="p-3">Provider</th>
                        <th className="p-3">Date</th>
                    </tr>
                </thead>
                <tbody className="divide-y">
                    {transactions.map((tx) => (
                        <tr key={tx._id}>
                            <td className="p-3 font-mono text-xs">{tx._id}</td>
                            <td className="p-3">
                                {tx.amount} {tx.currency ?? "BDT"}
                            </td>
                            <td className="p-3">{tx.status}</td>
                            <td className="p-3">{tx.provider ?? "-"}</td>
                            <td className="p-3 text-xs text-neutral-500">
                                {new Date(tx.createdAt).toLocaleDateString()}
                            </td>
                        </tr>
                    ))}
                    {transactions.length === 0 && (
                        <tr>
                            <td colSpan={5} className="p-4 text-center text-neutral-500">
                                No transactions found.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}