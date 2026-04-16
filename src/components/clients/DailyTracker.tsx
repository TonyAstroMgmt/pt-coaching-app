"use client";

import { useState, useEffect } from "react";

type DailyTrackerProps = {
  clientId: string;
};

function todayDateString(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function DailyTracker({ clientId }: DailyTrackerProps) {
  const [steps, setSteps] = useState<string>("");
  const [waterL, setWaterL] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    async function fetchToday() {
      try {
        const res = await fetch(`/api/clients/${clientId}/daily-log`);
        if (!res.ok) return;
        const logs = await res.json();
        const today = todayDateString();
        const entry = logs.find((l: { date: string }) => l.date.startsWith(today));
        if (entry) {
          if (entry.steps != null) setSteps(String(entry.steps));
          if (entry.waterMl != null) setWaterL(String(entry.waterMl / 1000));
        }
      } catch {
        // silently ignore
      }
    }
    fetchToday();
  }, [clientId]);

  async function handleSave() {
    setSaving(true);
    setSaved(false);
    try {
      const res = await fetch(`/api/clients/${clientId}/daily-log`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: todayDateString(),
          steps: steps ? Number(steps) : null,
          waterMl: waterL ? Math.round(Number(waterL) * 1000) : null,
        }),
      });
      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      }
    } catch {
      // silently ignore
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">Daily Tracker</h3>
        {saved && <span className="text-xs text-[var(--accent-text)]">✓ Saved</span>}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-xs text-[var(--text-secondary)]">
            🚶 Steps
          </label>
          <input
            type="number"
            value={steps}
            onChange={(e) => setSteps(e.target.value)}
            placeholder="e.g. 10000"
            className="neon-input w-full rounded-lg border border-[var(--border)] bg-[var(--bg-hover)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] outline-none transition focus:border-[var(--accent)]"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-[var(--text-secondary)]">
            💧 Water (L)
          </label>
          <input
            type="number"
            step="0.1"
            value={waterL}
            onChange={(e) => setWaterL(e.target.value)}
            placeholder="e.g. 2.0"
            className="neon-input w-full rounded-lg border border-[var(--border)] bg-[var(--bg-hover)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] outline-none transition focus:border-[var(--accent)]"
          />
        </div>
      </div>
      <button
        onClick={handleSave}
        disabled={saving}
        className="neon-btn mt-3 w-full rounded-lg py-2 text-xs"
      >
        {saving ? "Saving..." : "Save"}
      </button>
    </div>
  );
}
