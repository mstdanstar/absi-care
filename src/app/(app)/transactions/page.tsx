import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { Transaction } from "@/lib/supabase/types";
import TransactionForm from "./TransactionForm";
import TransactionRow from "./TransactionRow";
import { createTransaction } from "./actions";

export const dynamic = "force-dynamic";

export default async function TransactionsPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("transactions")
    .select("*")
    .order("date", { ascending: false })
    .order("created_at", { ascending: false });

  const rows: Transaction[] = (data as Transaction[]) ?? [];

  const income = rows
    .filter((r) => r.type === "income")
    .reduce((s, r) => s + Number(r.amount), 0);
  const expense = rows
    .filter((r) => r.type === "expense")
    .reduce((s, r) => s + Number(r.amount), 0);
  const net = income - expense;
  const fmt = (n: number) =>
    new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: "USD",
    }).format(n);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Transactions</h1>
        <p className="text-sm text-zinc-500">
          Add, edit, or remove incomes and expenses.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
          <div className="text-xs uppercase text-zinc-500">Income</div>
          <div className="text-lg font-semibold text-emerald-600">
            {fmt(income)}
          </div>
        </div>
        <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
          <div className="text-xs uppercase text-zinc-500">Expense</div>
          <div className="text-lg font-semibold text-rose-600">
            {fmt(expense)}
          </div>
        </div>
        <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
          <div className="text-xs uppercase text-zinc-500">Net</div>
          <div
            className={`text-lg font-semibold ${
              net >= 0 ? "text-emerald-600" : "text-rose-600"
            }`}
          >
            {fmt(net)}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
        <h2 className="font-medium mb-3">Add transaction</h2>
        <TransactionForm action={createTransaction} submitLabel="Add" />
      </div>

      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 dark:bg-zinc-900/60 text-left text-xs uppercase text-zinc-500">
              <tr>
                <th className="px-3 py-2">Date</th>
                <th className="px-3 py-2">Type</th>
                <th className="px-3 py-2 text-right">Amount</th>
                <th className="px-3 py-2">Category</th>
                <th className="px-3 py-2">Note</th>
                <th className="px-3 py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-3 py-8 text-center text-zinc-500"
                  >
                    No transactions yet.
                  </td>
                </tr>
              )}
              {rows.map((tx) => (
                <TransactionRow key={tx.id} tx={tx} />
              ))}
            </tbody>
          </table>
        </div>
        {error && (
          <p className="p-3 text-sm text-red-600">{error.message}</p>
        )}
      </div>
    </div>
  );
}
