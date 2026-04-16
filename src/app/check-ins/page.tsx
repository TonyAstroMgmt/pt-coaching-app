"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { CheckInTemplateData } from "@/types";

type TemplateWithSubmissions = CheckInTemplateData & {
  submissions: { id: string; submittedAt: string }[];
};

export default function CheckInsPage() {
  const [templates, setTemplates] = useState<TemplateWithSubmissions[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/check-ins").then((r) => r.json()).then((data) => {
      setTemplates(data);
      setLoading(false);
    });
  }, []);

  const fieldTypeLabels: Record<string, string> = {
    TEXT: "Text",
    NUMBER: "Number",
    SCALE: "Scale (1-10)",
    IMAGE: "Photo",
    TEXTAREA: "Long Text",
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[var(--text-primary)]">Check-In Forms</h1>
          <p className="mt-1 text-[var(--text-secondary)]">Create custom check-in templates and track submissions</p>
        </div>
        <Link href="/check-ins/new" className="neon-btn inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm">
          + New Template
        </Link>
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(3)].map((_, i) => <div key={i} className="h-48 animate-pulse rounded-xl bg-[var(--bg-surface)]" />)}
        </div>
      ) : templates.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-lg text-[var(--text-muted)]">No check-in templates yet.</p>
          <Link href="/check-ins/new" className="mt-4 inline-block text-sm font-medium text-[var(--accent-text)]">
            Create your first template &rarr;
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map((tmpl) => (
            <div key={tmpl.id} className="glow-card rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-6 transition">
              <h3 className="text-lg font-semibold text-[var(--text-primary)]">{tmpl.name}</h3>
              {tmpl.description && <p className="mt-1 text-sm text-[var(--text-muted)]">{tmpl.description}</p>}

              <div className="mt-3 flex flex-wrap gap-1.5">
                {tmpl.fields.slice(0, 4).map((f) => (
                  <span key={f.id} className="rounded bg-[var(--bg-surface)] px-2 py-0.5 text-xs text-[var(--text-secondary)]">
                    {fieldTypeLabels[f.fieldType] || f.fieldType}
                  </span>
                ))}
                {tmpl.fields.length > 4 && (
                  <span className="text-xs text-[var(--text-muted)]">+{tmpl.fields.length - 4} more</span>
                )}
              </div>

              <div className="mt-1 text-xs text-[var(--text-muted)]">
                {tmpl.submissions.length} submission{tmpl.submissions.length !== 1 ? "s" : ""}
              </div>

              <div className="mt-4">
                <Link href={`/check-ins/${tmpl.id}/submissions`}
                  className="block w-full rounded-lg border border-[var(--border-light)] py-2 text-center text-xs text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent-text)] transition">
                  View Submissions
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
