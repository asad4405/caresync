import type { TransactionItem } from "@/types/admin.types";

interface TransactionsTableProps {
    transactions: TransactionItem[];
}

export default function TransactionsTable({
    transactions,
}: TransactionsTableProps) {
    return (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
            <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-muted/60 text-muted-foreground">
                    <tr>
                        <th className="p-3 font-medium">ID</th>
                        <th className="p-3 font-medium">Amount</th>
                        <th className="p-3 font-medium">Status</th>
                        <th className="p-3 font-medium">Provider</th>
                        <th className="p-3 font-medium">Date</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-border bg-card text-card-foreground">
                    {transactions.map((tx) => (
                        <tr
                            key={tx._id}
                            className="transition-colors hover:bg-muted/40"
                        >
                            <td className="p-3 font-mono text-xs text-foreground">
                                {tx._id}
                            </td>
                            <td className="p-3 text-foreground">
                                {tx.amount} {tx.currency ?? "BDT"}
                            </td>
                            <td className="p-3 capitalize text-foreground">
                                {tx.status}
                            </td>
                            <td className="p-3 text-foreground">
                                {tx.provider ?? "-"}
                            </td>
                            <td className="p-3 text-xs text-muted-foreground">
                                {new Date(tx.createdAt).toLocaleDateString()}
                            </td>
                        </tr>
                    ))}
                    {transactions.length === 0 && (
                        <tr>
                            <td
                                colSpan={5}
                                className="p-5 text-center text-muted-foreground"
                            >
                                No transactions found.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}