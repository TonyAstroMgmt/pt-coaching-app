"use client";

import { useState, useEffect } from "react";
import { ProgramWithDetails, ClientProgramData } from "@/types";

type AssignProgramProps = {
  clientId: string;
};

export default function AssignProgram({ clientId }: AssignProgramProps) {
  const [allPrograms, setAllPrograms] = useState<ProgramWithDetails[]>([]);
  const [assigned, setAssigned] = useState<ClientProgramData[]>([]);
  const [selectedProgramId, setSelectedProgramId] = useState("");
  const [loading, setLoading] = useState(true);
  const [assigning, setAssigning] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [progsRes, assignedRes] = await Promise.all([
          fetch("/api/programs"),
          fetch(`/api/clients/${clientId}/programs`),
        ]);
        if (progsRes.ok) setAllPrograms(await progsRes.json());
        if (assignedRes.ok) setAssigned(await assignedRes.json());
      } catch {
        // silently ignore
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [clientId]);

  async function handleAssign() {
    if (!selectedProgramId) return;
    setAssigning(true);
    try {
      const res = await fetch(`/api/clients/${clientId}/programs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ programId: selectedProgramId }),
      });
      if (res.ok) {
        const newAssignment = await res.json();
        setAssigned((prev) => [...prev, newAssignment]);
        setSelectedProgramId("");
      }
    } catch {
      // silently ignore
    } finally {
      setAssigning(false);
    }
  }

  async function handleRemove(clientProgramId: string) {
    try {
      const res = await fetch(`/api/clients/${clientId}/programs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "remove", clientProgramId }),
      });
      if (res.ok) {
        setAssigned((prev) => prev.filter((a) => a.id !== clientProgramId));
      }
    } catch {
      // silently ignore
    }
  }

  // Programs not yet assigned
  const assignedIds = new Set(assigned.map((a) => a.programId));
  const available = allPrograms.filter((p) => !assignedIds.has(p.id));

  if (loading) {
    return (
      <div className="glow-card rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-6">
        <h3 className="mb-4 text-sm font-medium uppercase tracking-wide text-[var(--text-muted)]">Assigned Programs</h3>
        <div className="flex items-center justify-center py-8 text-[var(--text-muted)]">Loading...</div>
      </div>
    );
  }

  return (
    <div className="glow-card rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-6">
      <h3 className="mb-4 text-sm font-medium uppercase tracking-wide text-[var(--text-muted)]">Assigned Programs</h3>

      {/* Assigned programs list */}
      {assigned.length === 0 ? (
        <div className="mb-4 text-sm text-[var(--text-muted)]">No programs assigned yet</div>
      ) : (
        <div className="mb-4 space-y-3">
          {assigned.map((a) => (
            <div
              key={a.id}
              className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--bg-hover)] p-3"
            >
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">{a.program?.name || "Unknown Program"}</p>
                {a.program?.days && (
                  <p className="text-xs text-[var(--text-muted)]">{a.program.days.length} day{a.program.days.length !== 1 ? "s" : ""}</p>
                )}
              </div>
              <button
                onClick={() => handleRemove(a.id)}
                className="rounded-lg px-3 py-1.5 text-xs font-medium text-red-400 transition hover:bg-red-400/10"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Assign new program */}
      {available.length > 0 ? (
        <div className="flex gap-2">
          <select
            value={selectedProgramId}
            onChange={(e) => setSelectedProgramId(e.target.value)}
            className="neon-input flex-1 rounded-lg border border-[var(--border)] bg-[var(--bg-hover)] px-4 py-2.5 text-sm text-[var(--text-primary)] outline-none transition focus:border-[var(--accent)]"
          >
            <option value="">Select a program...</option>
            {available.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.days?.length ?? 0} days)
              </option>
            ))}
          </select>
          <button
            onClick={handleAssign}
            disabled={!selectedProgramId || assigning}
            className="neon-btn rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--accent-hover)] disabled:opacity-50"
          >
            {assigning ? "..." : "Assign"}
          </button>
        </div>
      ) : allPrograms.length === 0 ? (
        <p className="text-sm text-[var(--text-muted)]">No programs created yet. <a href="/programs/new" className="text-[var(--accent-text)] hover:underline">Create one</a></p>
      ) : (
        <p className="text-sm text-[var(--text-muted)]">All programs already assigned</p>
      )}
    </div>
  );
}
