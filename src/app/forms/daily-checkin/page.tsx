"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

type Template = { id: string; name: string; description: string | null; fields: { id: string; label: string; fieldType: string }[] };

export default function DailyCheckInPage() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/check-ins").then((r) => r.json()).then((data) => {
      setTemplates(Array.isArray(data) ? data.filter((t: Template) => t.name.toLowerCase().includes("daily") && t.name.toLowerCase().includes("check")) : []);
      setLoading(false);
    });
  }, []);

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Daily Check-In Forms</h1>
          <p className="text-sm text-[var(--text-muted)]">Create forms for clients to fill in daily</p>
        </div>
        <Link href="/check-ins/new" className="neon-btn rounded-lg px-4 py-2 text-sm">+ New Form</Link>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(2)].map((_, i) => <div key={i} className="h-32 animate-pulse rounded-xl bg-[var(--bg-surface)]" />)}
        </div>
      ) : templates.length === 0 ? (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-8 text-center">
          <p className="text-[var(--text-muted)]">No daily check-in forms yet</p>
          <p className="mt-1 text-xs text-[var(--text-faint)]">Create a form with &quot;Daily Check-In&quot; in the name and it will appear here</p>
          <Link href="/check-ins/new" className="neon-btn mt-4 inline-block rounded-lg px-4 py-2 text-sm">Create Form</Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {templates.map((t) => (
            <div key={t.id} className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">{t.name}</h3>
              {t.description && <p className="mt-1 text-xs text-[var(--text-muted)]">{t.description}</p>}
              <div className="mt-3 flex flex-wrap gap-1">
                {t.fields.slice(0, 4).map((f) => (
                  <span key={f.id} className="rounded bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] text-[var(--text-secondary)]">{f.fieldType}</span>
                ))}
              </div>
              <Link href={`/check-ins/${t.id}/submissions`}
                className="mt-3 block rounded-lg border border-[var(--border-light)] py-1.5 text-center text-xs text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent-text)] transition">
                View Submissions
              </Link>
            </div>
          ))}
        </div>
      )}

      <div className="mt-8 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-5">
        <h3 className="text-sm font-semibold text-[var(--text-secondary)] mb-2">What are Daily Check-Ins?</h3>
        <p className="text-xs text-[var(--text-muted)] leading-relaxed">
          Daily check-in forms are short forms that clients fill out each day. They typically include things like mood, energy levels, sleep quality, and adherence. Create a form template, assign it to a client via their dashboard, and they&apos;ll be able to submit it daily.
        </p>
      </div>
    </div>
  );
}
