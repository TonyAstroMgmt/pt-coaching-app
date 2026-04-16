"use client";

import { useState, useEffect } from "react";

type MacroPlanData = {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  notes: string | null;
  active: boolean;
  createdAt: string;
};

type Props = { clientId: string };

function calcCalories(p: number, c: number, f: number) {
  return Math.round(p * 4 + c * 4 + f * 9);
}

export default function MacroPlan({ clientId }: Props) {
  const [plans, setPlans] = useState<MacroPlanData[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);

  // Form state — macros drive calories
  const [name, setName] = useState("Macro Plan");
  const [protein, setProtein] = useState(150);
  const [carbs, setCarbs] = useState(200);
  const [fat, setFat] = useState(65);
  const [notes, setNotes] = useState("");

  // Derived calories
  const calculatedCalories = calcCalories(protein, carbs, fat);

  // Percentage breakdown
  const totalCals = calculatedCalories || 1;
  const proteinPct = Math.round((protein * 4 / totalCals) * 100);
  const carbsPct = Math.round((carbs * 4 / totalCals) * 100);
  const fatPct = Math.round((fat * 9 / totalCals) * 100);

  useEffect(() => {
    fetch(`/api/clients/${clientId}/macro-plan`)
      .then((r) => r.json())
      .then((data) => { setPlans(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [clientId]);

  async function handleSave() {
    setSaving(true);
    try {
      const res = await fetch(`/api/clients/${clientId}/macro-plan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, calories: calculatedCalories, protein, carbs, fat, notes: notes || null }),
      });
      if (res.ok) {
        const newPlan = await res.json();
        // Mark all as inactive, add new as active
        setPlans((prev) => [newPlan, ...prev.map((p) => ({ ...p, active: false }))]);
        setShowForm(false);
      }
    } catch {} finally { setSaving(false); }
  }

  async function deletePlan(planId: string) {
    if (!confirm("Delete this macro plan?")) return;
    await fetch(`/api/clients/${clientId}/macro-plan`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ planId }),
    });
    setPlans((prev) => prev.filter((p) => p.id !== planId));
  }

  const activePlan = plans.find((p) => p.active);

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">Macro Targets</h3>
          <p className="mt-0.5 text-xs text-[var(--text-faint)]">Set macro goals without tying to specific meals</p>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${showForm ? "bg-[var(--border)] text-[var(--text-secondary)]" : "neon-btn"}`}>
          {showForm ? "Cancel" : activePlan ? "Update Plan" : "+ Set Macros"}
        </button>
      </div>

      {/* Active plan display */}
      {activePlan && !showForm && (
        <div className="mb-4">
          <div className="rounded-lg border border-[var(--accent)] bg-[var(--accent-soft)] p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-semibold text-[var(--text-primary)]">{activePlan.name}</span>
              <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-medium text-[var(--accent-text)]">Active</span>
            </div>

            {/* Big calorie number */}
            <div className="text-center mb-4">
              <div className="text-3xl font-bold text-[var(--accent-text)]">{activePlan.calories}</div>
              <div className="text-xs text-[var(--text-muted)]">kcal / day</div>
            </div>

            {/* Macro bars */}
            <div className="grid grid-cols-3 gap-3 mb-3">
              <div className="rounded-lg bg-blue-500/10 p-3 text-center">
                <div className="text-xl font-bold text-blue-400">{activePlan.protein}g</div>
                <div className="text-[10px] text-[var(--text-muted)]">Protein</div>
                <div className="text-[10px] text-blue-400/60">{Math.round((activePlan.protein * 4 / activePlan.calories) * 100)}%</div>
              </div>
              <div className="rounded-lg bg-yellow-500/10 p-3 text-center">
                <div className="text-xl font-bold text-yellow-300">{activePlan.carbs}g</div>
                <div className="text-[10px] text-[var(--text-muted)]">Carbs</div>
                <div className="text-[10px] text-yellow-300/60">{Math.round((activePlan.carbs * 4 / activePlan.calories) * 100)}%</div>
              </div>
              <div className="rounded-lg bg-red-500/10 p-3 text-center">
                <div className="text-xl font-bold text-red-400">{activePlan.fat}g</div>
                <div className="text-[10px] text-[var(--text-muted)]">Fat</div>
                <div className="text-[10px] text-red-400/60">{Math.round((activePlan.fat * 9 / activePlan.calories) * 100)}%</div>
              </div>
            </div>

            {/* Visual bar */}
            <div className="flex h-2 rounded-full overflow-hidden">
              <div className="bg-blue-400" style={{ width: `${Math.round((activePlan.protein * 4 / activePlan.calories) * 100)}%` }} />
              <div className="bg-yellow-300" style={{ width: `${Math.round((activePlan.carbs * 4 / activePlan.calories) * 100)}%` }} />
              <div className="bg-red-400" style={{ width: `${Math.round((activePlan.fat * 9 / activePlan.calories) * 100)}%` }} />
            </div>

            {activePlan.notes && (
              <p className="mt-3 text-xs text-[var(--text-muted)]">{activePlan.notes}</p>
            )}
          </div>
        </div>
      )}

      {/* Create/update form */}
      {showForm && (
        <div className="mb-4 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-4">
          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-xs text-[var(--text-muted)]">Plan Name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border neon-input px-3 py-2 text-sm" placeholder="e.g. Cut Phase, Maintenance" />
            </div>

            {/* Macro inputs with live calorie calculation */}
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="mb-1 block text-xs text-blue-400">Protein (g)</label>
                <input type="number" min="0" value={protein || ""}
                  onChange={(e) => setProtein(parseInt(e.target.value) || 0)}
                  className="w-full rounded-lg border neon-input px-3 py-2 text-sm" />
                <div className="mt-0.5 text-[10px] text-[var(--text-faint)]">{protein * 4} kcal · {proteinPct}%</div>
              </div>
              <div>
                <label className="mb-1 block text-xs text-yellow-300">Carbs (g)</label>
                <input type="number" min="0" value={carbs || ""}
                  onChange={(e) => setCarbs(parseInt(e.target.value) || 0)}
                  className="w-full rounded-lg border neon-input px-3 py-2 text-sm" />
                <div className="mt-0.5 text-[10px] text-[var(--text-faint)]">{carbs * 4} kcal · {carbsPct}%</div>
              </div>
              <div>
                <label className="mb-1 block text-xs text-red-400">Fat (g)</label>
                <input type="number" min="0" value={fat || ""}
                  onChange={(e) => setFat(parseInt(e.target.value) || 0)}
                  className="w-full rounded-lg border neon-input px-3 py-2 text-sm" />
                <div className="mt-0.5 text-[10px] text-[var(--text-faint)]">{fat * 9} kcal · {fatPct}%</div>
              </div>
            </div>

            {/* Calculated calories — large display */}
            <div className="rounded-lg bg-[var(--bg-card)] border border-[var(--accent)] p-4 text-center">
              <div className="text-xs text-[var(--text-muted)] mb-1">Total Daily Calories</div>
              <div className="text-3xl font-bold text-[var(--accent-text)]">{calculatedCalories}</div>
              <div className="text-[10px] text-[var(--text-faint)] mt-1">P:{protein * 4} + C:{carbs * 4} + F:{fat * 9} = {calculatedCalories} kcal</div>
            </div>

            {/* Visual split bar */}
            <div>
              <div className="mb-1 text-[10px] text-[var(--text-faint)]">Macro Split</div>
              <div className="flex h-3 rounded-full overflow-hidden">
                <div className="bg-blue-400 transition-all" style={{ width: `${proteinPct}%` }} />
                <div className="bg-yellow-300 transition-all" style={{ width: `${carbsPct}%` }} />
                <div className="bg-red-400 transition-all" style={{ width: `${fatPct}%` }} />
              </div>
              <div className="mt-1 flex justify-between text-[10px]">
                <span className="text-blue-400">P {proteinPct}%</span>
                <span className="text-yellow-300">C {carbsPct}%</span>
                <span className="text-red-400">F {fatPct}%</span>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs text-[var(--text-muted)]">Notes</label>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)}
                rows={2} className="w-full rounded-lg border neon-input px-3 py-2 text-sm"
                placeholder="e.g. Focus on high protein, training days add 50g carbs..." />
            </div>

            <button onClick={handleSave} disabled={saving || calculatedCalories < 500}
              className="neon-btn w-full rounded-lg py-2.5 text-sm disabled:opacity-50">
              {saving ? "Saving..." : "Set Macro Targets"}
            </button>
          </div>
        </div>
      )}

      {/* Plan history */}
      {plans.length > 1 && !showForm && (
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-faint)] mb-2">Previous Plans</div>
          <div className="space-y-1">
            {plans.filter((p) => !p.active).map((p) => (
              <div key={p.id} className="flex items-center justify-between rounded-lg bg-[var(--bg)] px-3 py-2">
                <div>
                  <span className="text-xs text-[var(--text-secondary)]">{p.name}</span>
                  <span className="ml-2 text-xs text-[var(--text-muted)]">{p.calories} kcal · P:{p.protein} C:{p.carbs} F:{p.fat}</span>
                </div>
                <button onClick={() => deletePlan(p.id)} className="text-[10px] text-[var(--text-faint)] hover:text-red-400">Delete</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {!activePlan && !showForm && !loading && (
        <div className="py-6 text-center text-sm text-[var(--text-faint)]">
          No macro plan set. Click &quot;+ Set Macros&quot; to create one.
        </div>
      )}
    </div>
  );
}
