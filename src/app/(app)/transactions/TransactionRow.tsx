"use client";

import { useState, useTransition } from "react";
import type { Transaction } from "@/lib/supabase/types";
import TransactionForm from "./TransactionForm";
import { deleteTransaction, updateTransaction } from "./actions";

function formatAmount(amount: number, type: Transaction["type"]) {
  const sign = type === "income" ? "+" : "-";
  return `${sign}${new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
  }).format(amount)}`;
}

export default function TransactionRow({ tx }: { tx: Transaction }) {
  const [editing, setEditing] = useState(false);
  const [pending, startTransition] = useTransition();

  if (editing) {
    return (
      <tr className="border-t border-zinc-200 dark:border-zinc-800">
        <td colSpan={6} className="p-3">
          <TransactionForm
            action={updateTransaction.bind(null, tx.id)}
            initial={tx}
            submitLabel="Save"
            onDone={() => setEditing(false)}
          />
        </td>
      </tr>
    );
  }

  return (
    <tr className="border-t border-zinc-200 dark:border-zinc-800">
      <td className="px-3 py-2 whitespace-nowrap">{tx.date}</td>
      <td className="px-3 py-2">
        <span
          className={
            tx.type === "income"
              ? "rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 px-2 py-0.5 text-xs uppercase"
              : "rounded-full bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300 px-2 py-0.5 text-xs uppercase"
          }
        >
          {tx.type}
        </span>
      </td>
      <td
        className={`px-3 py-2 text-right font-medium ${
          tx.type === "income" ? "text-emerald-600" : "text-rose-600"
        }`}
      >
        {formatAmount(tx.amount, tx.type)}
      </td>
      <td className="px-3 py-2">{tx.category}</td>
      <td className="px-3 py-2 text-zinc-500">{tx.note}</td>
      <td className="px-3 py-2 text-right">
        <div className="inline-flex gap-2">
          <button
            onClick={() => setEditing(true)}
            className="text-sm underline"
          >
            Edit
          </button>
          <button
            disabled={pending}
            onClick={() => {
              if (!confirm("Delete this transaction?")) return;
              startTransition(() => deleteTransaction(tx.id));
            }}
            className="text-sm underline text-rose-600 disabled:opacity-50"
          >
            {pending ? "Deleting…" : "Delete"}
          </button>
        </div>
      </td>
    </tr>
  );
}
