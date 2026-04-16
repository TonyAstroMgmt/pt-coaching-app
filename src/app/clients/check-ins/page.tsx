"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

type CheckInSub = {
  id: string;
  submittedAt: string;
  templateId: string;
  template?: { name: string } | null;
  client?: { firstName: string; lastName: string; id: string } | null;
  responses: { value: string | null; imageUrl: string | null; field: { label: string; fieldType: string } }[];
};

function formatDate(d: string) {
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}
function formatTime(d: string) {
  return new Date(d).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}
function timeAgo(d: string) {
  const diff = Date.now() - new Date(d).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(d);
}

export default function ClientCheckInsPage() {
  const [submissions, setSubmissions] = useState<CheckInSub[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/check-ins/submissions")
      .then((r) => r.json())
      .then((data) => { setSubmissions(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Client Check-Ins</h1>
        <p className="text-sm text-[var(--text-muted)]">All check-in submissions from your clients, newest first</p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => <div key={i} className="h-24 animate-pulse rounded-xl bg-[var(--bg-surface)]" />)}
        </div>
      ) : submissions.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-lg text-[var(--text-muted)]">No check-in submissions yet.</p>
          <p className="mt-1 text-sm text-[var(--text-faint)]">Clients will submit check-ins from their dashboard</p>
        </div>
      ) : (
        <div className="space-y-3">
          {submissions.map((sub) => (
            <div key={sub.id} className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] overflow-hidden">
              {/* Header — always visible */}
              <button onClick={() => setExpanded(expanded === sub.id ? null : sub.id)}
                className="flex w-full items-center justify-between px-5 py-4 text-left hover:bg-[var(--bg-hover)] transition">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent-soft)] text-sm font-bold text-[var(--accent-text)]">
                    {sub.client ? sub.client.firstName.charAt(0) : "?"}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      {sub.client ? (
                        <Link href={`/clients/${sub.client.id}`} onClick={(e) => e.stopPropagation()}
                          className="text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--accent-text)]">
                          {sub.client.firstName} {sub.client.lastName}
                        </Link>
                      ) : (
                        <span className="text-sm font-semibold text-[var(--text-primary)]">Unknown</span>
                      )}
                      <span className="rounded bg-[var(--bg-surface)] px-2 py-0.5 text-[10px] text-[var(--text-secondary)]">
                        {sub.template?.name ?? "Check-In"}
                      </span>
                    </div>
                    <div className="mt-0.5 text-xs text-[var(--text-muted)]">
                      {formatDate(sub.submittedAt)} at {formatTime(sub.submittedAt)}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-[var(--text-faint)]">{timeAgo(sub.submittedAt)}</span>
                  <svg className={`h-4 w-4 text-[var(--text-muted)] transition ${expanded === sub.id ? "rotate-180" : ""}`}
                    fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </button>

              {/* Expanded detail */}
              {expanded === sub.id && (
                <div className="border-t border-[var(--border)] px-5 py-4">
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {sub.responses.map((resp, i) => (
                      <div key={i} className="rounded-lg bg-[var(--bg)] px-3 py-2.5">
                        <div className="text-[10px] font-medium uppercase tracking-wider text-[var(--text-faint)]">{resp.field.label}</div>
                        {resp.imageUrl ? (
                          <img src={resp.imageUrl} alt="" className="mt-1.5 h-24 w-full rounded-lg object-cover" />
                        ) : resp.field.fieldType === "SCALE" ? (
                          <div className="mt-1.5">
                            <div className="flex items-center gap-2">
                              <span className="text-lg font-bold text-[var(--accent-text)]">{resp.value ?? "-"}</span>
                              <span className="text-xs text-[var(--text-muted)]">/ 10</span>
                            </div>
                            <div className="mt-1 flex gap-0.5">
                              {Array.from({ length: 10 }, (_, n) => n + 1).map((n) => (
                                <div key={n} className={`h-1.5 flex-1 rounded-full ${
                                  parseInt(resp.value ?? "0") >= n ? "bg-[var(--accent)]" : "bg-[var(--bg-surface)]"
                                }`} />
                              ))}
                            </div>
                          </div>
                        ) : resp.field.fieldType === "NUMBER" ? (
                          <div className="mt-1 text-lg font-bold text-[var(--text-primary)]">{resp.value ?? "-"}</div>
                        ) : (
                          <div className="mt-1 text-sm text-[var(--text-secondary)]">{resp.value || "-"}</div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
