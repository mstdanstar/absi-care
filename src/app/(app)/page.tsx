import Link from "next/link";
import { requireUser } from "@/lib/auth";

export default async function DashboardPage() {
  const profile = await requireUser();
  const isAdmin = profile.role === "admin";
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-semibold">Welcome</h1>
        <p className="text-zinc-500 mt-1">Signed in as {profile.email}.</p>
      </div>
      {isAdmin ? (
        <div className="grid gap-4 sm:grid-cols-3">
          <Link
            href="/customers"
            className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 hover:shadow-sm"
          >
            <h2 className="font-medium mb-1">CRM Costumer information</h2>
            <p className="text-sm text-zinc-500">
              Contact info and foot photos.
            </p>
          </Link>
          <Link
            href="/transactions"
            className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 hover:shadow-sm"
          >
            <h2 className="font-medium mb-1">Transactions</h2>
            <p className="text-sm text-zinc-500">
              Track incomes and expenses.
            </p>
          </Link>
          <Link
            href="/admin/users"
            className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 hover:shadow-sm"
          >
            <h2 className="font-medium mb-1">Users</h2>
            <p className="text-sm text-zinc-500">
              Manage roles across accounts.
            </p>
          </Link>
        </div>
      ) : (
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6">
          <p className="text-zinc-600 dark:text-zinc-300">
            You&apos;re all set. There&apos;s nothing else here yet.
          </p>
        </div>
      )}
    </div>
  );
}
