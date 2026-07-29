import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { Customer } from "@/lib/supabase/types";
import CustomerForm from "./CustomerForm";
import CustomerRow from "./CustomerRow";
import { createCustomer } from "./actions";

export const dynamic = "force-dynamic";

const BUCKET = "customer-photos";
const SIGNED_URL_TTL_SECONDS = 60 * 60;

export default async function CustomersPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("customers")
    .select("*")
    .order("created_at", { ascending: false });

  const customers: Customer[] = (data as Customer[]) ?? [];

  const photoUrls = new Map<string, string | null>();
  const paths = customers
    .map((c) => c.photo_path)
    .filter((p): p is string => Boolean(p));
  if (paths.length > 0) {
    const { data: signed } = await supabase.storage
      .from(BUCKET)
      .createSignedUrls(paths, SIGNED_URL_TTL_SECONDS);
    signed?.forEach((s) => {
      if (s.path) photoUrls.set(s.path, s.signedUrl);
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">CRM Customer information</h1>
        <p className="text-sm text-zinc-500">
          Store contact info and a foot photo for every customer.
        </p>
      </div>

      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
        <h2 className="font-medium mb-3">Add customer</h2>
        <CustomerForm action={createCustomer} submitLabel="Add" />
      </div>

      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 dark:bg-zinc-900/60 text-left text-xs uppercase text-zinc-500">
              <tr>
                <th className="px-3 py-2">Foot</th>
                <th className="px-3 py-2">Name</th>
                <th className="px-3 py-2">Email</th>
                <th className="px-3 py-2">Phone</th>
                <th className="px-3 py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-3 py-8 text-center text-zinc-500"
                  >
                    No customers yet.
                  </td>
                </tr>
              )}
              {customers.map((c) => (
                <CustomerRow
                  key={c.id}
                  customer={c}
                  photoUrl={c.photo_path ? photoUrls.get(c.photo_path) ?? null : null}
                />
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
