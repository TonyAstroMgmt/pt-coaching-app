"use client";

import { useState, useEffect } from "react";
import { WeeklyAuditData, ScheduleBlock, ScheduleDay } from "@/types";

type AuditFormProps = {
  clientId: string;
  clientGoals: string | null;
};

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function emptySchedule(): ScheduleDay[] {
  return DAYS.map((day) => ({ day, blocks: [] }));
}

export default function AuditForm({ clientId, clientGoals }: AuditFormProps) {
  const [schedule, setSchedule] = useState<ScheduleDay[]>(emptySchedule());
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [recommendation, setRecommendation] = useState("");
  const [pastAudits, setPastAudits] = useState<WeeklyAuditData[]>([]);
  const [expandedAudit, setExpandedAudit] = useState<string | null>(null);
  const [loadingAudits, setLoadingAudits] = useState(true);

  useEffect(() => {
    fetchAudits();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clientId]);

  async function fetchAudits() {
    setLoadingAudits(true);
    try {
      const res = await fetch(`/api/clients/${clientId}/audit`);
      if (res.ok) {
        const data: WeeklyAuditData[] = await res.json();
        setPastAudits(data);
      }
    } catch {
      // silently fail
    } finally {
      setLoadingAudits(false);
    }
  }

  function addBlock(dayIndex: number) {
    const updated = [...schedule];
    updated[dayIndex] = {
      ...updated[dayIndex],
      blocks: [...updated[dayIndex].blocks, { label: "", startTime: "09:00", endTime: "17:00" }],
    };
    setSchedule(updated);
  }

  function removeBlock(dayIndex: number, blockIndex: number) {
    const updated = [...schedule];
    updated[dayIndex] = {
      ...updated[dayIndex],
      blocks: updated[dayIndex].blocks.filter((_, i) => i !== blockIndex),
    };
    setSchedule(updated);
  }

  function updateBlock(dayIndex: number, blockIndex: number, field: keyof ScheduleBlock, value: string) {
    const updated = [...schedule];
    const blocks = [...updated[dayIndex].blocks];
    blocks[blockIndex] = { ...blocks[blockIndex], [field]: value };
    updated[dayIndex] = { ...updated[dayIndex], blocks };
    setSchedule(updated);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setRecommendation("");

    try {
      const res = await fetch(`/api/clients/${clientId}/audit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scheduleInput: JSON.stringify(schedule) }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to create audit");
      }

      const audit: WeeklyAuditData = await res.json();
      setRecommendation(audit.recommendation);
      setPastAudits((prev) => [audit, ...prev]);
      setSchedule(emptySchedule());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate audit. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Audit form */}
      <div className="glow-card rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-6">
        <h3 className="mb-1 text-sm font-medium uppercase tracking-wide text-[var(--text-muted)]">Weekly Schedule Audit</h3>
        {clientGoals && (
          <p className="mb-4 text-xs text-[var(--text-muted)]">Goals: {clientGoals}</p>
        )}

        {error && (
          <div className="mb-4 rounded-lg bg-red-500/10 p-3 text-sm text-red-400">{error}</div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            {schedule.map((dayData, dayIndex) => (
              <div key={dayData.day} className="rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] p-4">
                <div className="mb-2 flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-[var(--text-primary)]">{dayData.day}</h4>
                  <button
                    type="button"
                    onClick={() => addBlock(dayIndex)}
                    className="text-xs font-medium text-[var(--accent-text)] transition hover:text-[var(--accent-text)]/80"
                  >
                    + Add Block
                  </button>
                </div>

                {dayData.blocks.length === 0 && (
                  <p className="text-xs text-[var(--text-muted)]">No blocks added</p>
                )}

                <div className="space-y-2">
                  {dayData.blocks.map((block, blockIndex) => (
                    <div key={blockIndex} className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="e.g. Work"
                        value={block.label}
                        onChange={(e) => updateBlock(dayIndex, blockIndex, "label", e.target.value)}
                        className="neon-input min-w-0 flex-1 rounded-lg px-2.5 py-1.5 text-sm"
                        required
                      />
                      <input
                        type="time"
                        value={block.startTime}
                        onChange={(e) => updateBlock(dayIndex, blockIndex, "startTime", e.target.value)}
                        className="neon-input w-[110px] rounded-lg px-2.5 py-1.5 text-sm"
                        required
                      />
                      <span className="text-xs text-[var(--text-muted)]">to</span>
                      <input
                        type="time"
                        value={block.endTime}
                        onChange={(e) => updateBlock(dayIndex, blockIndex, "endTime", e.target.value)}
                        className="neon-input w-[110px] rounded-lg px-2.5 py-1.5 text-sm"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => removeBlock(dayIndex, blockIndex)}
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] transition hover:bg-red-500/10 hover:text-red-400"
                      >
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="neon-btn mt-4 w-full rounded-lg py-2.5 text-sm disabled:opacity-50"
          >
            {submitting ? (
              <span className="flex items-center justify-center gap-2">
                <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-[var(--border)] border-t-[var(--text-primary)]" />
                Analyzing Schedule...
              </span>
            ) : (
              "Generate Audit Recommendation"
            )}
          </button>
        </form>

        {/* Current recommendation */}
        {recommendation && (
          <div className="mt-4 rounded-lg border border-[var(--accent)] bg-[var(--accent-soft)] p-4">
            <h4 className="mb-2 text-sm font-semibold text-[var(--accent-text)]">AI Recommendation</h4>
            <div className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--text-secondary)]">{recommendation}</div>
          </div>
        )}
      </div>

      {/* Past audits */}
      <div className="glow-card rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-6">
        <h3 className="mb-4 text-sm font-medium uppercase tracking-wide text-[var(--text-muted)]">Previous Audits</h3>

        {loadingAudits && (
          <div className="flex items-center justify-center py-6">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-[var(--border)] border-t-[var(--accent)]" />
          </div>
        )}

        {!loadingAudits && pastAudits.length === 0 && (
          <p className="text-sm text-[var(--text-muted)]">No previous audits</p>
        )}

        {!loadingAudits && pastAudits.length > 0 && (
          <div className="space-y-2">
            {pastAudits.map((audit) => (
              <div key={audit.id} className="rounded-lg border border-[var(--border)] bg-[var(--bg-surface)]">
                <button
                  onClick={() => setExpandedAudit(expandedAudit === audit.id ? null : audit.id)}
                  className="flex w-full items-center justify-between px-4 py-3 text-left transition hover:bg-[var(--bg-hover)]/50"
                >
                  <span className="text-sm font-medium text-[var(--text-primary)]">
                    {new Date(audit.createdAt).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                  <svg
                    className={`h-4 w-4 text-[var(--text-muted)] transition ${expandedAudit === audit.id ? "rotate-180" : ""}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {expandedAudit === audit.id && (
                  <div className="border-t border-[var(--border)] px-4 py-3">
                    <div className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--text-secondary)]">
                      {audit.recommendation}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
