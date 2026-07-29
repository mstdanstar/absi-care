"use client";

import { useState, useTransition } from "react";
import type { UserRole } from "@/lib/supabase/types";
import { setUserRole } from "./actions";

export default function UserRoleToggle({
  userId,
  currentRole,
  disabled,
}: {
  userId: string;
  currentRole: UserRole;
  disabled?: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const next: UserRole = currentRole === "admin" ? "user" : "admin";

  return (
    <div className="flex items-center gap-2 justify-end">
      <button
        disabled={pending || disabled}
        onClick={() => {
          setError(null);
          startTransition(async () => {
            try {
              await setUserRole(userId, next);
            } catch (err) {
              setError(err instanceof Error ? err.message : "Failed.");
            }
          });
        }}
        className="rounded-md border border-zinc-300 dark:border-zinc-700 px-3 py-1 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-50"
      >
        {pending ? "Saving…" : `Make ${next}`}
      </button>
      {error && <span className="text-xs text-red-600">{error}</span>}
    </div>
  );
}
