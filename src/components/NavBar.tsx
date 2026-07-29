import Image from "next/image";
import Link from "next/link";
import { getProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

async function signOut() {
  "use server";
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export default async function NavBar() {
  const profile = await getProfile();
  if (!profile) return null;
  const isAdmin = profile.role === "admin";
  return (
    <header className="border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
      <div className="mx-auto max-w-5xl px-4 py-3 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2">
          <Image
            src="/logo.png"
            alt="ABSI Care"
            width={140}
            height={97}
            priority
            className="h-9 w-auto"
          />
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/" className="hover:underline">Dashboard</Link>
          {isAdmin && (
            <>
              <Link href="/customers" className="hover:underline">
                CRM
              </Link>
              <Link href="/transactions" className="hover:underline">
                Transactions
              </Link>
              <Link href="/admin/users" className="hover:underline">
                Users
              </Link>
            </>
          )}
          <span className="text-zinc-500 hidden sm:inline">{profile.email}</span>
          <span className="rounded-full bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 text-xs uppercase tracking-wide">
            {profile.role}
          </span>
          <form action={signOut}>
            <button
              type="submit"
              className="rounded-md border border-zinc-300 dark:border-zinc-700 px-3 py-1 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              Sign out
            </button>
          </form>
        </nav>
      </div>
    </header>
  );
}
