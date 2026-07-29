"use client";

import { useState, useTransition } from "react";
import type { Customer } from "@/lib/supabase/types";
import CustomerForm from "./CustomerForm";
import { deleteCustomer, updateCustomer } from "./actions";

export default function CustomerRow({
  customer,
  photoUrl,
}: {
  customer: Customer;
  photoUrl: string | null;
}) {
  const [editing, setEditing] = useState(false);
  const [pending, startTransition] = useTransition();

  if (editing) {
    return (
      <tr className="border-t border-zinc-200 dark:border-zinc-800">
        <td colSpan={5} className="p-3">
          <CustomerForm
            action={updateCustomer.bind(null, customer.id)}
            initial={customer}
            currentPhotoUrl={photoUrl}
            submitLabel="Save"
            onDone={() => setEditing(false)}
          />
        </td>
      </tr>
    );
  }

  return (
    <tr className="border-t border-zinc-200 dark:border-zinc-800">
      <td className="px-3 py-2">
        {photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photoUrl}
            alt={`${customer.name} foot`}
            className="h-12 w-12 rounded-md object-cover border border-zinc-200 dark:border-zinc-700"
          />
        ) : (
          <div className="h-12 w-12 rounded-md border border-dashed border-zinc-300 dark:border-zinc-700 flex items-center justify-center text-xs text-zinc-400">
            —
          </div>
        )}
      </td>
      <td className="px-3 py-2 font-medium">{customer.name}</td>
      <td className="px-3 py-2 text-zinc-600 dark:text-zinc-300">
        {customer.email ?? <span className="text-zinc-400">—</span>}
      </td>
      <td className="px-3 py-2 text-zinc-600 dark:text-zinc-300">
        {customer.phone ?? <span className="text-zinc-400">—</span>}
      </td>
      <td className="px-3 py-2 text-right">
        <div className="inline-flex gap-3">
          <button
            onClick={() => setEditing(true)}
            className="text-sm underline"
          >
            Edit
          </button>
          <button
            disabled={pending}
            onClick={() => {
              if (!confirm(`Delete customer "${customer.name}"?`)) return;
              startTransition(() => deleteCustomer(customer.id));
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
