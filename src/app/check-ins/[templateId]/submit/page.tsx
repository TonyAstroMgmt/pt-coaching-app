"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { CheckInTemplateData } from "@/types";

export default function SubmitCheckInPage() {
  const params = useParams();
  const router = useRouter();
  const [template, setTemplate] = useState<CheckInTemplateData | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [values, setValues] = useState<Record<string, string>>({});
  const [imageUrls, setImageUrls] = useState<Record<string, string>>({});

  useEffect(() => {
    fetch(`/api/check-ins/${params.templateId}`)
      .then((r) => r.json())
      .then((data) => { setTemplate(data); setLoading(false); });
  }, [params.templateId]);

  function setValue(fieldId: string, val: string) {
    setValues({ ...values, [fieldId]: val });
  }

  async function handleImageUpload(fieldId: string, file: File) {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: formData });
    if (res.ok) {
      const { url } = await res.json();
      setImageUrls({ ...imageUrls, [fieldId]: url });
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!template) return;
    setSubmitting(true); setError("");

    try {
      const responses = template.fields.map((field) => ({
        fieldId: field.id,
        value: values[field.id] ?? null,
        imageUrl: imageUrls[field.id] ?? null,
      }));

      const res = await fetch(`/api/check-ins/${params.templateId}/submissions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ responses }),
      });

      if (!res.ok) throw new Error("Failed to submit");
      router.push(`/check-ins/${params.templateId}/submissions`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="h-64 animate-pulse rounded-xl bg-[var(--bg-surface)]" />
    </div>
  );

  if (!template) return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center">
      <p className="text-lg text-[var(--text-muted)]">Template not found.</p>
      <Link href="/check-ins" className="mt-4 inline-block text-sm text-[var(--accent-text)]">&larr; Back</Link>
    </div>
  );

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <Link href="/check-ins" className="mb-4 inline-block text-sm text-[var(--text-muted)] hover:text-[var(--accent-text)]">&larr; Back</Link>

      <h1 className="mb-2 text-3xl font-bold text-[var(--text-primary)]">{template.name}</h1>
      {template.description && <p className="mb-6 text-[var(--text-secondary)]">{template.description}</p>}

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && <div className="rounded-lg bg-red-500/10 p-4 text-sm text-red-400">{error}</div>}

        {template.fields.map((field) => (
          <div key={field.id} className="rounded-lg border border-[var(--border)] bg-[var(--bg-card)] p-4">
            <label className="mb-2 block text-sm font-medium text-[var(--text-secondary)]">
              {field.label} {field.required && <span className="text-[var(--accent-text)]">*</span>}
            </label>

            {field.fieldType === "TEXT" && (
              <input type="text" required={field.required}
                value={values[field.id] ?? ""}
                onChange={(e) => setValue(field.id, e.target.value)}
                className="w-full rounded-lg border neon-input px-3 py-2" />
            )}

            {field.fieldType === "NUMBER" && (
              <input type="number" required={field.required} step="any"
                value={values[field.id] ?? ""}
                onChange={(e) => setValue(field.id, e.target.value)}
                className="w-full rounded-lg border neon-input px-3 py-2" />
            )}

            {field.fieldType === "TEXTAREA" && (
              <textarea required={field.required} rows={3}
                value={values[field.id] ?? ""}
                onChange={(e) => setValue(field.id, e.target.value)}
                className="w-full rounded-lg border neon-input px-3 py-2" />
            )}

            {field.fieldType === "SCALE" && (
              <div className="flex gap-1">
                {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                  <button key={n} type="button"
                    onClick={() => setValue(field.id, String(n))}
                    className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-medium transition ${
                      values[field.id] === String(n)
                        ? "bg-[var(--accent)] text-white"
                        : "bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--accent-text)] hover:bg-[var(--bg-hover)]"
                    }`}>
                    {n}
                  </button>
                ))}
              </div>
            )}

            {field.fieldType === "IMAGE" && (
              <div>
                <input type="file" accept="image/*"
                  onChange={(e) => e.target.files?.[0] && handleImageUpload(field.id, e.target.files[0])}
                  className="w-full text-sm text-[var(--text-secondary)] file:mr-4 file:rounded-lg file:border-0 file:bg-[var(--accent-soft)] file:px-4 file:py-2 file:text-sm file:font-medium file:text-[var(--accent-text)]" />
                {imageUrls[field.id] && (
                  <img src={imageUrls[field.id]} alt="Upload" className="mt-2 h-32 rounded-lg object-cover" />
                )}
              </div>
            )}
          </div>
        ))}

        <button type="submit" disabled={submitting}
          className="neon-btn w-full rounded-lg py-3 text-sm disabled:opacity-50">
          {submitting ? "Submitting..." : "Submit Check-In"}
        </button>
      </form>
    </div>
  );
}
