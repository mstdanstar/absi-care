"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import type { TransactionType } from "@/lib/supabase/types";

function parseForm(formData: FormData) {
  const date = String(formData.get("date") ?? "");
  const type = String(formData.get("type") ?? "") as TransactionType;
  const amount = Number(formData.get("amount") ?? 0);
  const category = String(formData.get("category") ?? "").trim();
  const noteRaw = String(formData.get("note") ?? "").trim();
  const note = noteRaw.length > 0 ? noteRaw : null;

  if (!date) throw new Error("Date is required.");
  if (type !== "income" && type !== "expense") throw new Error("Invalid type.");
  if (!Number.isFinite(amount) || amount < 0) throw new Error("Amount must be a non-negative number.");
  if (!category) throw new Error("Category is required.");

  return { date, type, amount, category, note };
}

export async function createTransaction(formData: FormData) {
  await requireAdmin();
  const values = parseForm(formData);
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { error } = await supabase
    .from("transactions")
    .insert({ ...values, created_by: user?.id ?? null });
  if (error) throw new Error(error.message);
  revalidatePath("/transactions");
}

export async function updateTransaction(id: string, formData: FormData) {
  await requireAdmin();
  const values = parseForm(formData);
  const supabase = await createClient();
  const { error } = await supabase
    .from("transactions")
    .update(values)
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/transactions");
}

export async function deleteTransaction(id: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.from("transactions").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/transactions");
}
