"use client";

import { useState, useEffect } from "react";
import { CheckInTemplateData, CheckInSubmissionData } from "@/types";

type Props = { clientId: string };

export default function ClientCheckInTab({ clientId }: Props) {
  const [templates, setTemplates] = useState<CheckInTemplateData[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<CheckInTemplateData | null>(null);
  const [submissions, setSubmissions] = useState<CheckInSubmissionData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/check-ins").then(r => r.json()).then(data => {
      const tmps = Array.isArray(data) ? data : [];
      setTemplates(tmps);
      // Auto-select if only one template
      if (tmps.length === 1) selectTemplate(tmps[0]);
      setLoading(false);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function selectTemplate(tmpl: CheckInTemplateData) {
    setSelectedTemplate(tmpl);
    fetch(`/api/check-ins/${tmpl.id}/submissions`).then(r => r.json()).then(data => {
      const filtered = Array.isArray(data)
        ? data.filter((s: CheckInSubmissionData & { clientId?: string }) => {
            const sub = s as Record<string, unknown>;
            return sub.clientId === clientId;
          })
        : [];
      setSubmissions(filtered);
    }).catch(() => setSubmissions([]));
  }

  if (loading) return (
    <div className="flex items-center justify-center py-12">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--border)] border-t-[var(--accent)]" />
    </div>
  );

  if (templates.length === 0) return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-8 text-center">
      <p className="text-[var(--text-secondary)]">No check-in templates yet.</p>
      <p className="mt-2 text-sm text-[var(--text-muted)]">Create a template in the Forms section first.</p>
    </div>
  );

  // Template selector
  if (!selectedTemplate) return (
    <div>
      <h2 className="mb-4 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">Select a Check-In Template</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {templates.map(tmpl => (
          <button key={tmpl.id} onClick={() => selectTemplate(tmpl)}
            className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5 text-left transition hover:border-[var(--accent)]">
            <h3 className="font-medium text-[var(--text-primary)]">{tmpl.name}</h3>
            {tmpl.description && <p className="mt-1 text-xs text-[var(--text-muted)]">{tmpl.description}</p>}
            <p className="mt-2 text-[10px] text-[var(--text-faint)]">{tmpl.fields.length} fields</p>
          </button>
        ))}
      </div>
    </div>
  );

  // Field headers from the template
  const fields = selectedTemplate.fields;
  const totalSubmissions = submissions.length;

  return (
    <div>
      {templates.length > 1 && (
        <button onClick={() => { setSelectedTemplate(null); setSubmissions([]); }}
          className="mb-4 text-xs text-[var(--text-muted)] hover:text-[var(--accent-text)]">&larr; Change template</button>
      )}

      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-bold text-[var(--text-primary)]">{selectedTemplate.name}</h2>
          <p className="text-xs text-[var(--text-muted)]">{totalSubmissions} check-in{totalSubmissions !== 1 ? "s" : ""} submitted</p>
        </div>
      </div>

      {submissions.length === 0 ? (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-8 text-center">
          <p className="text-[var(--text-muted)]">No check-ins submitted yet</p>
          <p className="mt-1 text-xs text-[var(--text-faint)]">Check-ins will appear here once the client submits them</p>
        </div>
      ) : (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--bg)]">
                <th className="sticky left-0 bg-[var(--bg)] px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-[var(--text-faint)] min-w-[100px]">#</th>
                <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-[var(--text-faint)] min-w-[120px]">Date</th>
                {fields.map(f => (
                  <th key={f.id} className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-[var(--text-faint)] min-w-[120px]">
                    {f.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {submissions.map((sub, idx) => {
                const checkInNumber = totalSubmissions - idx;
                const responseMap = new Map(sub.responses?.map(r => [r.fieldId, r]) ?? []);

                return (
                  <tr key={sub.id} className="hover:bg-[var(--bg-hover)] transition">
                    {/* Check-in number */}
                    <td className="sticky left-0 bg-[var(--bg-card)] px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--accent-soft)] text-xs font-bold text-[var(--accent-text)]">
                          {checkInNumber}
                        </span>
                      </div>
                    </td>

                    {/* Date */}
                    <td className="px-4 py-3">
                      <div className="text-xs font-medium text-[var(--text-primary)]">
                        {new Date(sub.submittedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                      </div>
                      <div className="text-[10px] text-[var(--text-faint)]">
                        {new Date(sub.submittedAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
                      </div>
                    </td>

                    {/* Field values */}
                    {fields.map(f => {
                      const resp = responseMap.get(f.id);
                      return (
                        <td key={f.id} className="px-4 py-3">
                          {!resp ? (
                            <span className="text-xs text-[var(--text-faint)]">—</span>
                          ) : resp.imageUrl ? (
                            <img src={resp.imageUrl} alt="" className="h-12 w-12 rounded-lg object-cover" />
                          ) : f.fieldType === "SCALE" ? (
                            <div>
                              <span className="text-sm font-bold text-[var(--accent-text)]">{resp.value ?? "—"}</span>
                              <span className="text-[10px] text-[var(--text-faint)]">/10</span>
                              <div className="mt-1 flex gap-0.5 w-20">
                                {Array.from({ length: 10 }, (_, n) => (
                                  <div key={n} className={`h-1 flex-1 rounded-full ${parseInt(resp.value ?? "0") > n ? "bg-[var(--accent)]" : "bg-[var(--bg-surface)]"}`} />
                                ))}
                              </div>
                            </div>
                          ) : f.fieldType === "NUMBER" ? (
                            <span className="text-sm font-bold text-[var(--text-primary)]">{resp.value ?? "—"}</span>
                          ) : (
                            <span className="text-xs text-[var(--text-secondary)] line-clamp-2">{resp.value ?? "—"}</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
