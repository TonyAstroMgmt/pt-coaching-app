"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { CheckInSubmissionData } from "@/types";

export default function SubmissionsPage() {
  const params = useParams();
  const [submissions, setSubmissions] = useState<CheckInSubmissionData[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/check-ins/${params.templateId}/submissions`)
      .then((r) => r.json())
      .then((data) => { setSubmissions(data); setLoading(false); });
  }, [params.templateId]);

  const templateName = submissions[0]?.template?.name ?? "Check-In";

  if (loading) return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => <div key={i} className="h-20 animate-pulse rounded-xl bg-[var(--bg-surface)]" />)}
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link href="/check-ins" className="mb-4 inline-block text-sm text-[var(--text-muted)] hover:text-[var(--accent-text)]">&larr; Back</Link>

      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[var(--text-primary)]">{templateName}</h1>
          <p className="mt-1 text-[var(--text-secondary)]">{submissions.length} submission{submissions.length !== 1 ? "s" : ""}</p>
        </div>
        <Link href={`/check-ins/${params.templateId}/submit`}
          className="neon-btn rounded-lg px-4 py-2 text-sm">
          New Submission
        </Link>
      </div>

      {submissions.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-lg text-[var(--text-muted)]">No submissions yet.</p>
          <Link href={`/check-ins/${params.templateId}/submit`}
            className="mt-4 inline-block text-sm font-medium text-[var(--accent-text)]">
            Submit first check-in &rarr;
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {submissions.map((sub) => (
            <div key={sub.id} className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] transition">
              <button
                onClick={() => setExpanded(expanded === sub.id ? null : sub.id)}
                className="flex w-full items-center justify-between px-5 py-4 text-left"
              >
                <div>
                  <div className="font-medium text-[var(--text-primary)]">
                    {new Date(sub.submittedAt).toLocaleDateString("en-GB", {
                      weekday: "short", day: "numeric", month: "short", year: "numeric",
                    })}
                  </div>
                  <div className="text-xs text-[var(--text-muted)]">
                    {new Date(sub.submittedAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
                  </div>
                </div>
                <span className="text-[var(--text-muted)]">{expanded === sub.id ? "▲" : "▼"}</span>
              </button>

              {expanded === sub.id && (
                <div className="border-t border-[var(--border)] px-5 py-4 space-y-3">
                  {sub.responses.map((resp) => (
                    <div key={resp.id}>
                      <div className="text-xs font-medium text-[var(--text-muted)]">
                        {resp.field?.label ?? "Unknown field"}
                      </div>
                      {resp.imageUrl ? (
                        <img src={resp.imageUrl} alt="" className="mt-1 h-32 rounded-lg object-cover" />
                      ) : resp.field?.fieldType === "SCALE" ? (
                        <div className="mt-1 flex gap-1">
                          {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                            <div key={n}
                              className={`flex h-6 w-6 items-center justify-center rounded text-xs ${
                                parseInt(resp.value ?? "0") >= n
                                  ? "bg-[var(--accent)] text-white font-bold"
                                  : "bg-[var(--bg-surface)] text-[var(--text-muted)]"
                              }`}>
                              {n}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="mt-0.5 text-[var(--text-primary)]">{resp.value || "-"}</div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
