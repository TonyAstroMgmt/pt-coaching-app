"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ProgramWithDetails, ClientData } from "@/types";

export default function ProgramDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [program, setProgram] = useState<ProgramWithDetails | null>(null);
  const [loading, setLoading] = useState(true);

  // Assign to client
  const [clients, setClients] = useState<ClientData[]>([]);
  const [selectedClientId, setSelectedClientId] = useState("");
  const [assigning, setAssigning] = useState(false);
  const [assignSuccess, setAssignSuccess] = useState("");

  useEffect(() => {
    Promise.all([
      fetch(`/api/programs/${params.id}`).then((r) => r.json()),
      fetch("/api/clients").then((r) => r.json()),
    ]).then(([prog, cls]) => {
      setProgram(prog);
      setClients(Array.isArray(cls) ? cls : []);
      setLoading(false);
    });
  }, [params.id]);

  async function handleDelete() {
    if (!confirm("Delete this program?")) return;
    await fetch(`/api/programs/${params.id}`, { method: "DELETE" });
    router.push("/programs");
  }

  async function handleAssignToClient() {
    if (!selectedClientId) return;
    setAssigning(true);
    setAssignSuccess("");
    try {
      const res = await fetch(`/api/clients/${selectedClientId}/programs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ programId: params.id }),
      });
      if (res.ok) {
        const client = clients.find((c) => c.id === selectedClientId);
        setAssignSuccess(`Assigned to ${client?.firstName} ${client?.lastName}`);
        setSelectedClientId("");
        setTimeout(() => setAssignSuccess(""), 4000);
      } else {
        const err = await res.json();
        setAssignSuccess(`Error: ${err.error || "Failed"}`);
      }
    } catch {
      setAssignSuccess("Failed to assign");
    } finally {
      setAssigning(false);
    }
  }

  if (loading) return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="h-8 w-64 animate-pulse rounded bg-[var(--bg-surface)]" />
      <div className="mt-4 h-64 animate-pulse rounded-xl bg-[var(--bg-surface)]" />
    </div>
  );

  if (!program) return (
    <div className="mx-auto max-w-4xl px-4 py-20 text-center">
      <p className="text-lg text-[var(--text-muted)]">Program not found.</p>
      <Link href="/programs" className="mt-4 inline-block text-sm text-[var(--accent-text)]">&larr; Back to programs</Link>
    </div>
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Link href="/programs" className="mb-4 inline-block text-sm text-[var(--text-muted)] hover:text-[var(--accent-text)]">&larr; Back to programs</Link>

      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[var(--text-primary)]">{program.name}</h1>
          {program.description && <p className="mt-2 text-[var(--text-secondary)]">{program.description}</p>}
        </div>
        <button onClick={handleDelete} className="text-sm text-red-400 hover:text-red-400">Delete</button>
      </div>

      {/* Assign to client */}
      <div className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5">
        <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">Assign to Client</h3>
        <div className="flex gap-2">
          <select value={selectedClientId} onChange={(e) => setSelectedClientId(e.target.value)}
            className="neon-input flex-1 rounded-lg border border-[var(--border)] px-3 py-2.5 text-sm">
            <option value="">Select a client...</option>
            {clients.filter((c) => c.inviteStatus === "ACCEPTED" || c.inviteStatus === "SENT").map((c) => (
              <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>
            ))}
          </select>
          <button onClick={handleAssignToClient} disabled={!selectedClientId || assigning}
            className="neon-btn rounded-lg px-5 py-2.5 text-sm disabled:opacity-50">
            {assigning ? "..." : "Assign"}
          </button>
        </div>
        {assignSuccess && (
          <p className={`mt-2 text-sm ${assignSuccess.startsWith("Error") ? "text-red-400" : "text-[var(--accent-text)]"}`}>
            {assignSuccess}
          </p>
        )}
      </div>

      {/* Days */}
      <div className="mt-6 space-y-6">
        {program.days.map((day) => (
          <div key={day.id} className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5">
            <h3 className="mb-4 text-lg font-semibold text-[var(--text-primary)]">{day.name}</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[var(--border)] text-left text-xs uppercase tracking-wide text-[var(--text-muted)]">
                    <th className="pb-2 pr-4">#</th>
                    <th className="pb-2 pr-4">Exercise</th>
                    <th className="pb-2 pr-4">Sets</th>
                    <th className="pb-2 pr-4">Reps</th>
                    <th className="pb-2 pr-4">Rest</th>
                    <th className="pb-2">Notes</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--text-secondary)]">
                  {day.exercises.map((ex, i) => (
                    <tr key={ex.id} className="border-b border-[var(--border)]/50 last:border-0">
                      <td className="py-2 pr-4 text-[var(--text-muted)]">{i + 1}</td>
                      <td className="py-2 pr-4 font-medium text-[var(--text-primary)]">{ex.exerciseName}</td>
                      <td className="py-2 pr-4">{ex.sets}</td>
                      <td className="py-2 pr-4">{ex.reps}</td>
                      <td className="py-2 pr-4">{ex.restSeconds ? `${ex.restSeconds}s` : "-"}</td>
                      <td className="py-2 text-[var(--text-muted)]">{ex.notes || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
