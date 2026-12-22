import TransactionsTable from "./TransactionsTable";
import type { TransactionItem } from "@/types/admin.types";

interface TransactionAuditTableProps {
    transactions: TransactionItem[];
    statusFilter?: string;
}

export default function TransactionAuditTable({
    transactions,
    statusFilter,
}: TransactionAuditTableProps) {
    const filtered =
        statusFilter && statusFilter !== "all"
            ? transactions.filter(
                (tx) => tx.status.toLowerCase() === statusFilter.toLowerCase()
            )
            : transactions;

    const totalAmount = filtered.reduce((sum, tx) => sum + (tx.amount || 0), 0);

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-300">
                <span>
                    Records:{" "}
                    <strong className="text-neutral-900 dark:text-neutral-100">
                        {filtered.length}
                    </strong>
                </span>
                <span>
                    Sum:{" "}
                    <strong className="text-neutral-900 dark:text-neutral-100">
                        {totalAmount}
                    </strong>
                </span>
            </div>

            <TransactionsTable transactions={filtered} />
        </div>
    );
}