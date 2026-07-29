"use client";

import { useRef, useState, useTransition } from "react";
import type { Transaction } from "@/lib/supabase/types";

type Props = {
  action: (formData: FormData) => Promise<void>;
  initial?: Transaction;
  submitLabel: string;
  onDone?: () => void;
};

export default function TransactionForm({
  action,
  initial,
  submitLabel,
  onDone,
}: Props) {
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      ref={formRef}
      className="grid gap-3 sm:grid-cols-6 items-end"
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        const fd = new FormData(e.currentTarget);
        startTransition(async () => {
          try {
            await action(fd);
            if (!initial) formRef.current?.reset();
            onDone?.();
          } catch (err) {
            setError(err instanceof Error ? err.message : "Something went wrong.");
          }
        });
      }}
    >
      <label className="flex flex-col gap-1 text-xs sm:col-span-1">
        <span className="text-zinc-500">Date</span>
        <input
          name="date"
          type="date"
          required
          defaultValue={initial?.date ?? new Date().toISOString().slice(0, 10)}
          className="rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent px-2 py-1.5 text-sm"
        />
      </label>
      <label className="flex flex-col gap-1 text-xs sm:col-span-1">
        <span className="text-zinc-500">Type</span>
        <select
          name="type"
          defaultValue={initial?.type ?? "expense"}
          className="rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent px-2 py-1.5 text-sm"
        >
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs sm:col-span-1">
        <span className="text-zinc-500">Amount</span>
        <input
          name="amount"
          type="number"
          step="0.01"
          min="0"
          required
          defaultValue={initial?.amount ?? ""}
          className="rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent px-2 py-1.5 text-sm"
        />
      </label>
      <label className="flex flex-col gap-1 text-xs sm:col-span-1">
        <span className="text-zinc-500">Category</span>
        <input
          name="category"
          type="text"
          required
          defaultValue={initial?.category ?? ""}
          className="rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent px-2 py-1.5 text-sm"
        />
      </label>
      <label className="flex flex-col gap-1 text-xs sm:col-span-1">
        <span className="text-zinc-500">Note</span>
        <input
          name="note"
          type="text"
          defaultValue={initial?.note ?? ""}
          className="rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent px-2 py-1.5 text-sm"
        />
      </label>
      <div className="flex gap-2 sm:col-span-1">
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-3 py-1.5 text-sm font-medium disabled:opacity-50"
        >
          {pending ? "Saving…" : submitLabel}
        </button>
        {onDone && (
          <button
            type="button"
            onClick={onDone}
            className="rounded-md border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 text-sm"
          >
            Cancel
          </button>
        )}
      </div>
      {error && (
        <p className="text-xs text-red-600 sm:col-span-6">{error}</p>
      )}
    </form>
  );
}
