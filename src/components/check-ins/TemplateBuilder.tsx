"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckInFieldType } from "@/types";

type FieldRow = { label: string; fieldType: CheckInFieldType; required: boolean };

const FIELD_TYPES: { value: CheckInFieldType; label: string; icon: string }[] = [
  { value: "TEXT", label: "Short Text", icon: "Aa" },
  { value: "NUMBER", label: "Number", icon: "#" },
  { value: "SCALE", label: "Scale (1-10)", icon: "S" },
  { value: "IMAGE", label: "Photo Upload", icon: "I" },
  { value: "TEXTAREA", label: "Long Text", icon: "T" },
];

const PRESETS: FieldRow[] = [
  { label: "Current Weight", fieldType: "NUMBER", required: true },
  { label: "Sleep Quality", fieldType: "SCALE", required: false },
  { label: "Energy Level", fieldType: "SCALE", required: false },
  { label: "Mood", fieldType: "SCALE", required: false },
  { label: "Nutrition Adherence", fieldType: "SCALE", required: false },
  { label: "Training Adherence", fieldType: "SCALE", required: false },
  { label: "Progress Photos", fieldType: "IMAGE", required: false },
  { label: "Notes / How are you feeling?", fieldType: "TEXTAREA", required: false },
];

export default function TemplateBuilder() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [fields, setFields] = useState<FieldRow[]>([]);
  const [showTypeSelector, setShowTypeSelector] = useState(false);

  function addField(fieldType: CheckInFieldType) {
    setFields([...fields, { label: "", fieldType, required: false }]);
    setShowTypeSelector(false);
  }

  function removeField(idx: number) {
    setFields(fields.filter((_, i) => i !== idx));
  }

  function updateField(idx: number, key: keyof FieldRow, val: string | boolean) {
    const updated = [...fields];
    (updated[idx] as Record<string, string | boolean>)[key] = val;
    setFields(updated);
  }

  function moveField(idx: number, dir: -1 | 1) {
    const newIdx = idx + dir;
    if (newIdx < 0 || newIdx >= fields.length) return;
    const updated = [...fields];
    [updated[idx], updated[newIdx]] = [updated[newIdx], updated[idx]];
    setFields(updated);
  }

  function loadPreset() {
    setFields([...PRESETS]);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || fields.length === 0) return;
    setLoading(true); setError("");

    try {
      const body = {
        name, description,
        fields: fields.map((f, i) => ({
          label: f.label,
          fieldType: f.fieldType,
          order: i + 1,
          required: f.required,
        })),
      };

      const res = await fetch("/api/check-ins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) throw new Error("Failed to create template");
      router.push("/check-ins");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  const inputClass = "w-full rounded-lg border neon-input px-3 py-2";
  const typeLabel = (ft: CheckInFieldType) => FIELD_TYPES.find(t => t.value === ft)?.label ?? ft;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && <div className="rounded-lg bg-red-500/10 p-4 text-sm text-red-400">{error}</div>}

      <div>
        <label className="mb-1 block text-sm font-medium text-[var(--text-secondary)]">Template Name *</label>
        <input type="text" required value={name} onChange={(e) => setName(e.target.value)}
          className={inputClass} placeholder="e.g. Weekly Check-In" />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-[var(--text-secondary)]">Description</label>
        <textarea value={description} onChange={(e) => setDescription(e.target.value)}
          rows={2} className={inputClass} placeholder="Instructions for the client..." />
      </div>

      {/* Preset button */}
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-[var(--text-secondary)]">Fields ({fields.length})</label>
        <button type="button" onClick={loadPreset}
          className="text-sm text-[var(--accent-text)] hover:text-[var(--accent-text)]">
          Load Standard Preset
        </button>
      </div>

      {/* Field list */}
      <div className="space-y-2">
        {fields.map((field, i) => (
          <div key={i} className="flex items-center gap-2 rounded-lg bg-[var(--bg-surface)]/50 p-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded bg-[var(--accent-soft)] text-xs font-bold text-[var(--accent-text)]">
              {FIELD_TYPES.find(t => t.value === field.fieldType)?.icon}
            </span>
            <div className="min-w-0 flex-1">
              <input type="text" value={field.label}
                onChange={(e) => updateField(i, "label", e.target.value)}
                placeholder={`${typeLabel(field.fieldType)} field label`}
                className="w-full rounded border neon-input px-2 py-1 text-sm" />
              <div className="mt-1 flex items-center gap-3">
                <span className="text-xs text-[var(--text-muted)]">{typeLabel(field.fieldType)}</span>
                <label className="flex items-center gap-1">
                  <input type="checkbox" checked={field.required}
                    onChange={(e) => updateField(i, "required", e.target.checked)}
                    className="accent-[var(--accent)]" />
                  <span className="text-xs text-[var(--text-muted)]">Required</span>
                </label>
              </div>
            </div>
            <div className="flex flex-col gap-0.5">
              <button type="button" onClick={() => moveField(i, -1)} className="text-[var(--text-muted)] hover:text-[var(--accent-text)] text-xs">&#9650;</button>
              <button type="button" onClick={() => moveField(i, 1)} className="text-[var(--text-muted)] hover:text-[var(--accent-text)] text-xs">&#9660;</button>
            </div>
            <button type="button" onClick={() => removeField(i)} className="text-[var(--text-muted)] hover:text-red-400">&times;</button>
          </div>
        ))}
      </div>

      {/* Add field */}
      {showTypeSelector ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {FIELD_TYPES.map((ft) => (
            <button key={ft.value} type="button" onClick={() => addField(ft.value)}
              className="rounded-lg border border-[var(--border-light)] bg-[var(--bg-surface)] p-3 text-center text-sm text-[var(--text-secondary)] transition hover:border-[var(--accent)] hover:text-[var(--accent-text)]">
              <div className="mb-1 text-lg font-bold">{ft.icon}</div>
              {ft.label}
            </button>
          ))}
        </div>
      ) : (
        <button type="button" onClick={() => setShowTypeSelector(true)}
          className="w-full rounded-lg border border-dashed border-[var(--border-light)] py-3 text-sm text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent-text)] transition">
          + Add Field
        </button>
      )}

      <button type="submit" disabled={loading || fields.length === 0}
        className="neon-btn w-full rounded-lg py-3 text-sm disabled:opacity-50">
        {loading ? "Creating..." : "Create Template"}
      </button>
    </form>
  );
}
