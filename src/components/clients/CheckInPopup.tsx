"use client";

import { useState, useEffect } from "react";
import { CheckInTemplateData } from "@/types";

type Props = { clientId: string; onClose: () => void };

export default function CheckInPopup({ clientId, onClose }: Props) {
  const [templates, setTemplates] = useState<CheckInTemplateData[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<CheckInTemplateData | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [imageUrls, setImageUrls] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/check-ins").then(r => r.json()).then(data => {
      const tmps = Array.isArray(data) ? data : [];
      setTemplates(tmps);
      if (tmps.length === 1) setSelectedTemplate(tmps[0]);
      setLoading(false);
    });
  }, []);

  async function handleImageUpload(fieldId: string, file: File) {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: formData });
    if (res.ok) {
      const { url } = await res.json();
      setImageUrls(prev => ({ ...prev, [fieldId]: url }));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedTemplate) return;
    setSubmitting(true);
    try {
      const responses = selectedTemplate.fields.map(f => ({
        fieldId: f.id,
        value: values[f.id] ?? null,
        imageUrl: imageUrls[f.id] ?? null,
      }));
      const res = await fetch(`/api/check-ins/${selectedTemplate.id}/submissions`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ responses, clientId }),
      });
      if (res.ok) setSuccess(true);
    } catch {} finally { setSubmitting(false); }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ backgroundColor: "var(--overlay)" }} onClick={onClose}>
      <div className="w-full max-w-lg max-h-[85vh] overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg-card)] shadow-2xl" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
          <h2 className="text-lg font-bold text-[var(--text-primary)]">Weekly Check-In</h2>
          <button onClick={onClose} className="rounded-lg p-2 text-[var(--text-muted)] hover:text-[var(--text-primary)]">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-4" style={{ maxHeight: "calc(85vh - 70px)" }}>
          {loading && <div className="flex justify-center py-8"><div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--border)] border-t-[var(--accent)]" /></div>}

          {/* Success state */}
          {success && (
            <div className="py-8 text-center">
              <div className="text-4xl mb-3">✓</div>
              <h3 className="text-lg font-bold text-[var(--text-primary)]">Check-In Submitted!</h3>
              <p className="mt-1 text-sm text-[var(--text-muted)]">Great work keeping on track</p>
              <button onClick={onClose} className="neon-btn mt-4 rounded-lg px-6 py-2 text-sm">Close</button>
            </div>
          )}

          {/* Template selector (if multiple) */}
          {!success && !loading && !selectedTemplate && templates.length > 1 && (
            <div className="space-y-2">
              <p className="text-sm text-[var(--text-muted)] mb-3">Select a check-in form:</p>
              {templates.map(t => (
                <button key={t.id} onClick={() => setSelectedTemplate(t)}
                  className="block w-full rounded-lg border border-[var(--border)] p-4 text-left hover:border-[var(--accent)] transition">
                  <div className="text-sm font-medium text-[var(--text-primary)]">{t.name}</div>
                  {t.description && <p className="mt-0.5 text-xs text-[var(--text-muted)]">{t.description}</p>}
                </button>
              ))}
            </div>
          )}

          {!success && !loading && templates.length === 0 && (
            <div className="py-8 text-center">
              <p className="text-[var(--text-muted)]">No check-in forms available</p>
              <p className="mt-1 text-xs text-[var(--text-faint)]">Create a check-in template first</p>
            </div>
          )}

          {/* Form */}
          {!success && selectedTemplate && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <p className="text-xs text-[var(--text-muted)]">{selectedTemplate.name}</p>

              {selectedTemplate.fields.map(field => (
                <div key={field.id}>
                  <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
                    {field.label} {field.required && <span className="text-[var(--accent-text)]">*</span>}
                  </label>

                  {field.fieldType === "TEXT" && (
                    <input type="text" required={field.required} value={values[field.id] ?? ""}
                      onChange={e => setValues({ ...values, [field.id]: e.target.value })}
                      className="neon-input w-full rounded-lg border border-[var(--border)] px-3 py-2 text-sm" />
                  )}
                  {field.fieldType === "NUMBER" && (
                    <input type="number" required={field.required} step="any" value={values[field.id] ?? ""}
                      onChange={e => setValues({ ...values, [field.id]: e.target.value })}
                      className="neon-input w-full rounded-lg border border-[var(--border)] px-3 py-2 text-sm" />
                  )}
                  {field.fieldType === "TEXTAREA" && (
                    <textarea required={field.required} rows={3} value={values[field.id] ?? ""}
                      onChange={e => setValues({ ...values, [field.id]: e.target.value })}
                      className="neon-input w-full rounded-lg border border-[var(--border)] px-3 py-2 text-sm" />
                  )}
                  {field.fieldType === "SCALE" && (
                    <div className="flex gap-1">
                      {Array.from({ length: 10 }, (_, i) => i + 1).map(n => (
                        <button key={n} type="button" onClick={() => setValues({ ...values, [field.id]: String(n) })}
                          className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-medium transition ${
                            values[field.id] === String(n)
                              ? "bg-[var(--accent)] text-white"
                              : "bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--accent-text)]"
                          }`}>{n}</button>
                      ))}
                    </div>
                  )}
                  {field.fieldType === "IMAGE" && (
                    <div>
                      <input type="file" accept="image/*"
                        onChange={e => e.target.files?.[0] && handleImageUpload(field.id, e.target.files[0])}
                        className="w-full text-sm text-[var(--text-secondary)] file:mr-4 file:rounded-lg file:border-0 file:bg-[var(--accent-soft)] file:px-4 file:py-2 file:text-sm file:font-medium file:text-[var(--accent-text)]" />
                      {imageUrls[field.id] && <img src={imageUrls[field.id]} alt="" className="mt-2 h-24 rounded-lg object-cover" />}
                    </div>
                  )}
                </div>
              ))}

              <button type="submit" disabled={submitting} className="neon-btn w-full rounded-lg py-3 text-sm disabled:opacity-50">
                {submitting ? "Submitting..." : "Submit Check-In"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
