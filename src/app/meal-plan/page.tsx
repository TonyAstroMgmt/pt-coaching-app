"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ClientData } from "@/types";

type SavedPlan = {
  id: string; name: string; calories: number; protein: number; carbs: number; fat: number;
  createdAt: string;
  assignments: { id: string; client: { id: string; firstName: string; lastName: string } }[];
};

export default function MealPlansPage() {
  const [plans, setPlans] = useState<SavedPlan[]>([]);
  const [clients, setClients] = useState<ClientData[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionMenuId, setActionMenuId] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");

  // Assign modal
  const [assignModalPlan, setAssignModalPlan] = useState<SavedPlan | null>(null);
  const [selectedClients, setSelectedClients] = useState<Set<string>>(new Set());
  const [assigning, setAssigning] = useState(false);

  useEffect(() => {
    fetchPlans();
    fetch("/api/clients").then(r => r.json()).then(d => setClients(Array.isArray(d) ? d : [])).catch(() => {});
  }, []);

  async function fetchPlans() {
    try {
      const res = await fetch("/api/saved-meal-plans");
      const data = await res.json();
      setPlans(Array.isArray(data) ? data : []);
    } catch {} finally { setLoading(false); }
  }

  async function handleDuplicate(id: string) {
    await fetch(`/api/saved-meal-plans/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "duplicate" }) });
    setActionMenuId(null); fetchPlans();
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this meal plan?")) return;
    await fetch(`/api/saved-meal-plans/${id}`, { method: "DELETE" });
    setActionMenuId(null); fetchPlans();
  }

  async function handleRename(id: string) {
    if (!renameValue.trim()) return;
    await fetch(`/api/saved-meal-plans/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: renameValue }) });
    setRenamingId(null); setRenameValue(""); fetchPlans();
  }

  function openAssignModal(plan: SavedPlan) {
    setAssignModalPlan(plan);
    setSelectedClients(new Set(plan.assignments.map(a => a.client.id)));
    setActionMenuId(null);
  }

  async function handleAssignSubmit() {
    if (!assignModalPlan) return;
    setAssigning(true);
    const currentlyAssigned = new Set(assignModalPlan.assignments.map(a => a.client.id));
    const toAssign = [...selectedClients].filter(id => !currentlyAssigned.has(id));

    for (const clientId of toAssign) {
      await fetch(`/api/saved-meal-plans/${assignModalPlan.id}`, {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "assign", clientId }),
      });
    }

    setAssigning(false); setAssignModalPlan(null); setSelectedClients(new Set()); fetchPlans();
  }

  function toggleClientSelect(clientId: string) {
    setSelectedClients(prev => {
      const next = new Set(prev);
      next.has(clientId) ? next.delete(clientId) : next.add(clientId);
      return next;
    });
  }

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Meal Plans</h1>
          <p className="text-sm text-[var(--text-muted)]">{plans.length} saved plan{plans.length !== 1 ? "s" : ""}</p>
        </div>
        <Link href="/meal-plan/generate" className="neon-btn rounded-lg px-4 py-2 text-sm">+ Generate New Plan</Link>
      </div>

      {loading ? (
        <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="h-16 animate-pulse rounded-xl bg-[var(--bg-surface)]" />)}</div>
      ) : plans.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-lg text-[var(--text-muted)]">No saved meal plans yet</p>
          <Link href="/meal-plan/generate" className="mt-4 inline-block text-sm font-medium text-[var(--accent-text)]">Generate your first plan &rarr;</Link>
        </div>
      ) : (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)]">
          <div className="grid grid-cols-12 gap-2 border-b border-[var(--border)] bg-[var(--bg)] px-4 py-3 rounded-t-xl">
            <div className="col-span-3 text-[10px] font-bold uppercase tracking-wider text-[var(--text-faint)]">Name</div>
            <div className="col-span-1 text-[10px] font-bold uppercase tracking-wider text-[var(--text-faint)] text-center">Calories</div>
            <div className="col-span-1 text-[10px] font-bold uppercase tracking-wider text-[var(--text-faint)] text-center">Protein</div>
            <div className="col-span-1 text-[10px] font-bold uppercase tracking-wider text-[var(--text-faint)] text-center">Carbs</div>
            <div className="col-span-1 text-[10px] font-bold uppercase tracking-wider text-[var(--text-faint)] text-center">Fat</div>
            <div className="col-span-2 text-[10px] font-bold uppercase tracking-wider text-[var(--text-faint)]">Assigned To</div>
            <div className="col-span-1 text-[10px] font-bold uppercase tracking-wider text-[var(--text-faint)]">Created</div>
            <div className="col-span-2 text-[10px] font-bold uppercase tracking-wider text-[var(--text-faint)] text-right">Actions</div>
          </div>

          {plans.map((plan) => (
            <div key={plan.id} className="grid grid-cols-12 gap-2 items-center border-b border-[var(--border)] last:border-0 px-4 py-3 hover:bg-[var(--bg-hover)] transition">
              <div className="col-span-3">
                {renamingId === plan.id ? (
                  <div className="flex gap-1.5">
                    <input type="text" value={renameValue} onChange={(e) => setRenameValue(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleRename(plan.id)}
                      className="neon-input flex-1 rounded border border-[var(--border)] px-2 py-1 text-xs" autoFocus />
                    <button onClick={() => handleRename(plan.id)} className="text-[10px] text-[var(--accent-text)]">Save</button>
                    <button onClick={() => setRenamingId(null)} className="text-[10px] text-[var(--text-muted)]">×</button>
                  </div>
                ) : (
                  <span className="text-sm font-medium text-[var(--text-primary)]">{plan.name}</span>
                )}
              </div>
              <div className="col-span-1 text-center text-sm font-bold text-[var(--accent-text)]">{plan.calories}</div>
              <div className="col-span-1 text-center text-sm font-medium text-blue-400">{plan.protein}g</div>
              <div className="col-span-1 text-center text-sm font-medium text-yellow-300">{plan.carbs}g</div>
              <div className="col-span-1 text-center text-sm font-medium text-red-400">{plan.fat}g</div>
              <div className="col-span-2">
                {plan.assignments.length > 0 ? (
                  <div className="flex flex-wrap gap-1">
                    {plan.assignments.map((a) => (
                      <Link key={a.id} href={`/clients/${a.client.id}`}
                        className="rounded bg-[var(--accent-soft)] px-1.5 py-0.5 text-[10px] text-[var(--accent-text)] hover:bg-[var(--accent)]/15">
                        {a.client.firstName} {a.client.lastName.charAt(0)}.
                      </Link>
                    ))}
                  </div>
                ) : <span className="text-[10px] text-[var(--text-faint)]">None</span>}
              </div>
              <div className="col-span-1 text-xs text-[var(--text-muted)]">
                {new Date(plan.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
              </div>
              <div className="col-span-2 flex justify-end">
                <div className="relative">
                  <button onClick={() => setActionMenuId(actionMenuId === plan.id ? null : plan.id)}
                    className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent-text)] transition">
                    Actions ▾
                  </button>
                  {actionMenuId === plan.id && (
                    <div className="absolute right-0 top-full mt-1 z-50 w-48 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] py-1 shadow-2xl">
                      <button onClick={() => { setRenamingId(plan.id); setRenameValue(plan.name); setActionMenuId(null); }}
                        className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]">
                        <svg className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z" /></svg>
                        Rename
                      </button>
                      <button onClick={() => openAssignModal(plan)}
                        className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]">
                        <svg className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM3 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 019.374 21c-2.331 0-4.512-.645-6.374-1.766z" /></svg>
                        Assign to Clients
                      </button>
                      <button onClick={() => handleDuplicate(plan.id)}
                        className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]">
                        <svg className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 01-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 011.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 00-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 01-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 00-3.375-3.375h-1.5a1.125 1.125 0 01-1.125-1.125v-1.5a3.375 3.375 0 00-3.375-3.375H9.75" /></svg>
                        Duplicate
                      </button>
                      <button onClick={() => handleDelete(plan.id)}
                        className="flex w-full items-center gap-2.5 border-t border-[var(--border)] px-3 py-2 text-left text-xs text-red-400 hover:bg-red-500/10">
                        <svg className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Assign Modal */}
      {assignModalPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--bg)]/80 backdrop-blur-sm" onClick={() => setAssignModalPlan(null)}>
          <div className="w-full max-w-md rounded-xl border border-[var(--border)] bg-[var(--bg-card)] shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
              <div>
                <h2 className="text-lg font-bold text-[var(--text-primary)]">Assign to Clients</h2>
                <p className="text-xs text-[var(--text-muted)]">{assignModalPlan.name}</p>
              </div>
              <button onClick={() => setAssignModalPlan(null)} className="rounded-lg p-2 text-[var(--text-muted)] hover:text-[var(--text-primary)]">
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto px-5 py-4">
              <p className="mb-3 text-xs text-[var(--text-muted)]">Select clients to assign this meal plan to:</p>
              <div className="space-y-1">
                {clients.map((c) => {
                  const isSelected = selectedClients.has(c.id);
                  const alreadyAssigned = assignModalPlan.assignments.some(a => a.client.id === c.id);
                  return (
                    <button key={c.id} onClick={() => !alreadyAssigned && toggleClientSelect(c.id)}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition ${
                        alreadyAssigned ? "opacity-40 cursor-not-allowed" :
                        isSelected ? "bg-[var(--accent-soft)] border border-[var(--accent)]" : "hover:bg-[var(--bg-surface)] border border-transparent"
                      }`}>
                      <div className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border transition ${
                        isSelected || alreadyAssigned ? "border-[var(--accent)] bg-[var(--accent)]" : "border-[var(--border-light)]"
                      }`}>
                        {(isSelected || alreadyAssigned) && (
                          <svg className="h-3 w-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-medium text-[var(--text-primary)]">{c.firstName} {c.lastName}</div>
                        <div className="text-[10px] text-[var(--text-muted)]">{c.email}</div>
                      </div>
                      {alreadyAssigned && <span className="text-[10px] text-[var(--text-muted)]">Already assigned</span>}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[var(--border)] px-5 py-4">
              <span className="text-xs text-[var(--text-muted)]">
                {selectedClients.size - assignModalPlan.assignments.filter(a => selectedClients.has(a.client.id)).length} new assignment{selectedClients.size !== 1 ? "s" : ""}
              </span>
              <div className="flex gap-2">
                <button onClick={() => setAssignModalPlan(null)} className="rounded-lg border border-[var(--border)] px-4 py-2 text-xs text-[var(--text-secondary)]">Cancel</button>
                <button onClick={handleAssignSubmit} disabled={assigning}
                  className="neon-btn rounded-lg px-4 py-2 text-xs disabled:opacity-50">
                  {assigning ? "Assigning..." : "Assign"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
