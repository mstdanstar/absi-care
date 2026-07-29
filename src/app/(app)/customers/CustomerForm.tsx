"use client";

import { useRef, useState, useTransition } from "react";
import type { Customer } from "@/lib/supabase/types";

type Props = {
  action: (formData: FormData) => Promise<void>;
  initial?: Customer;
  currentPhotoUrl?: string | null;
  submitLabel: string;
  onDone?: () => void;
};

export default function CustomerForm({
  action,
  initial,
  currentPhotoUrl,
  submitLabel,
  onDone,
}: Props) {
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [newPreview, setNewPreview] = useState<string | null>(null);

  return (
    <form
      ref={formRef}
      className="grid gap-3 sm:grid-cols-6 items-start"
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        const fd = new FormData(e.currentTarget);
        if (removePhoto) fd.set("remove_photo", "1");
        startTransition(async () => {
          try {
            await action(fd);
            if (!initial) {
              formRef.current?.reset();
              setNewPreview(null);
            }
            setRemovePhoto(false);
            onDone?.();
          } catch (err) {
            setError(err instanceof Error ? err.message : "Something went wrong.");
          }
        });
      }}
    >
      <label className="flex flex-col gap-1 text-xs sm:col-span-2">
        <span className="text-zinc-500">Name *</span>
        <input
          name="name"
          type="text"
          required
          defaultValue={initial?.name ?? ""}
          className="rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent px-2 py-1.5 text-sm"
        />
      </label>
      <label className="flex flex-col gap-1 text-xs sm:col-span-2">
        <span className="text-zinc-500">Email</span>
        <input
          name="email"
          type="email"
          defaultValue={initial?.email ?? ""}
          className="rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent px-2 py-1.5 text-sm"
        />
      </label>
      <label className="flex flex-col gap-1 text-xs sm:col-span-2">
        <span className="text-zinc-500">Phone</span>
        <input
          name="phone"
          type="tel"
          defaultValue={initial?.phone ?? ""}
          className="rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent px-2 py-1.5 text-sm"
        />
      </label>

      <div className="flex flex-col gap-2 sm:col-span-4">
        <span className="text-xs text-zinc-500">Foot photo</span>
        <div className="flex items-center gap-3">
          {(newPreview || (currentPhotoUrl && !removePhoto)) && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={newPreview ?? currentPhotoUrl ?? ""}
              alt="Foot preview"
              className="h-16 w-16 rounded-md object-cover border border-zinc-200 dark:border-zinc-700"
            />
          )}
          <label className="inline-flex items-center gap-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 px-3 py-1.5 text-sm cursor-pointer">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            <span>{newPreview ? "Change photo" : "Upload photo"}</span>
            <input
              name="photo"
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  setNewPreview(URL.createObjectURL(f));
                  setRemovePhoto(false);
                } else {
                  setNewPreview(null);
                }
              }}
            />
          </label>
          {newPreview && (
            <span className="text-xs text-zinc-500">Photo selected</span>
          )}
          {initial?.photo_path && !removePhoto && !newPreview && (
            <button
              type="button"
              onClick={() => setRemovePhoto(true)}
              className="text-xs text-rose-600 underline"
            >
              Remove photo
            </button>
          )}
          {removePhoto && (
            <span className="text-xs text-rose-600">
              Photo will be removed on save.{" "}
              <button
                type="button"
                onClick={() => setRemovePhoto(false)}
                className="underline"
              >
                Undo
              </button>
            </span>
          )}
        </div>
      </div>

      <div className="flex gap-2 sm:col-span-2 sm:justify-end sm:items-end">
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-4 py-1.5 text-sm font-medium disabled:opacity-50"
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

      {error && <p className="text-xs text-red-600 sm:col-span-6">{error}</p>}
    </form>
  );
}
