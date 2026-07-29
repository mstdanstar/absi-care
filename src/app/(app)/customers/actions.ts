"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";

const BUCKET = "customer-photos";
const MAX_PHOTO_BYTES = 8 * 1024 * 1024; // 8 MB

function parseCustomer(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  if (!name) throw new Error("Name is required.");
  return {
    name,
    email: email.length > 0 ? email : null,
    phone: phone.length > 0 ? phone : null,
  };
}

async function uploadPhoto(file: File, customerId: string) {
  if (file.size === 0) return null;
  if (file.size > MAX_PHOTO_BYTES) {
    throw new Error("Photo must be under 8 MB.");
  }
  if (!file.type.startsWith("image/")) {
    throw new Error("Photo must be an image.");
  }
  const supabase = await createClient();
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
  const path = `${customerId}/${Date.now()}.${ext}`;
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, { upsert: false, contentType: file.type });
  if (error) throw new Error(`Photo upload failed: ${error.message}`);
  return path;
}

async function removePhoto(path: string | null) {
  if (!path) return;
  const supabase = await createClient();
  await supabase.storage.from(BUCKET).remove([path]);
}

export async function createCustomer(formData: FormData) {
  await requireAdmin();
  const values = parseCustomer(formData);
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: inserted, error } = await supabase
    .from("customers")
    .insert({ ...values, created_by: user?.id ?? null })
    .select("id")
    .single();
  if (error) throw new Error(error.message);

  const photo = formData.get("photo");
  if (photo instanceof File && photo.size > 0) {
    try {
      const path = await uploadPhoto(photo, inserted.id);
      if (path) {
        const { error: updErr } = await supabase
          .from("customers")
          .update({ photo_path: path })
          .eq("id", inserted.id);
        if (updErr) throw new Error(updErr.message);
      }
    } catch (err) {
      await supabase.from("customers").delete().eq("id", inserted.id);
      throw err;
    }
  }
  revalidatePath("/customers");
}

export async function updateCustomer(id: string, formData: FormData) {
  await requireAdmin();
  const values = parseCustomer(formData);
  const supabase = await createClient();

  const patch: Record<string, unknown> = { ...values, updated_at: new Date().toISOString() };

  const removeFlag = String(formData.get("remove_photo") ?? "") === "1";
  const photo = formData.get("photo");
  const hasNewPhoto = photo instanceof File && photo.size > 0;

  const { data: existing } = await supabase
    .from("customers")
    .select("photo_path")
    .eq("id", id)
    .single();

  if (hasNewPhoto) {
    const newPath = await uploadPhoto(photo as File, id);
    patch.photo_path = newPath;
    await removePhoto(existing?.photo_path ?? null);
  } else if (removeFlag) {
    await removePhoto(existing?.photo_path ?? null);
    patch.photo_path = null;
  }

  const { error } = await supabase.from("customers").update(patch).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/customers");
}

export async function deleteCustomer(id: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("customers")
    .select("photo_path")
    .eq("id", id)
    .single();
  const { error } = await supabase.from("customers").delete().eq("id", id);
  if (error) throw new Error(error.message);
  await removePhoto(existing?.photo_path ?? null);
  revalidatePath("/customers");
}
