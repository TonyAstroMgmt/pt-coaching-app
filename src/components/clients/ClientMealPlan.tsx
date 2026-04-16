"use client";

import { useState, useEffect } from "react";
import { MealPlan, ShoppingListItem } from "@/types";
import { generateShoppingList } from "@/lib/shopping-list";

type ClientMealPlanProps = { clientId: string };

export default function ClientMealPlan({ clientId }: ClientMealPlanProps) {
  const [plan, setPlan] = useState<MealPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [expandedDay, setExpandedDay] = useState<number | null>(null);

  const [protein, setProtein] = useState("150");
  const [carbs, setCarbs] = useState("200");
  const [fat, setFat] = useState("65");
  const calculatedCalories = (parseInt(protein) || 0) * 4 + (parseInt(carbs) || 0) * 4 + (parseInt(fat) || 0) * 9;

  const [dietaryFilter, setDietaryFilter] = useState("");
  const [excludedIngredients, setExcludedIngredients] = useState<string[]>([]);
  const [excludeInput, setExcludeInput] = useState("");
  const [showPreferences, setShowPreferences] = useState(false);

  // Shopping list modal
  const [showShopping, setShowShopping] = useState(false);
  const [shoppingItems, setShoppingItems] = useState<ShoppingListItem[]>([]);
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());

  useEffect(() => { fetchPlan(); }, [clientId]); // eslint-disable-line react-hooks/exhaustive-deps

  async function fetchPlan() {
    setLoading(true);
    try {
      const res = await fetch(`/api/clients/${clientId}/meal-plan`);
      if (!res.ok) { setLoading(false); return; }
      const data = await res.json();
      if (data && data.planData) {
        const planData = typeof data.planData === "string" ? JSON.parse(data.planData) : data.planData;
        setPlan(planData);
      }
    } catch {} finally { setLoading(false); }
  }

  async function handleGenerate() {
    setGenerating(true); setError(""); setShowShopping(false);
    try {
      const res = await fetch(`/api/clients/${clientId}/meal-plan`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ calories: calculatedCalories, protein, carbs, fat, excludedIngredients, dietaryFilter }),
      });
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setPlan(data.planData);
      setShowForm(false);
    } catch { setError("Failed to generate. Make sure meals exist."); }
    finally { setGenerating(false); }
  }

  function openShoppingList() {
    if (!plan) return;
    setShoppingItems(generateShoppingList(plan));
    setCheckedItems(new Set());
    setShowShopping(true);
  }

  if (loading) return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5">
      <div className="flex items-center justify-center py-6">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-[var(--border)] border-t-[var(--accent)]" />
      </div>
    </div>
  );

  return (
    <>
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">Meal Plan</h3>
          <div className="flex gap-2">
            {plan && (
              <button onClick={openShoppingList} className="rounded-lg border border-[var(--border)] px-3 py-1 text-[10px] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent-text)] transition">
                Shopping List
              </button>
            )}
            <button onClick={() => setShowForm(!showForm)}
              className={`rounded-lg px-3 py-1 text-[10px] font-medium transition ${showForm ? "bg-[var(--bg-surface)] text-[var(--text-secondary)]" : "neon-btn text-xs"}`}>
              {showForm ? "Cancel" : plan ? "Regenerate" : "Generate Plan"}
            </button>
          </div>
        </div>

        {error && <div className="mb-3 rounded-lg bg-red-500/10 p-2 text-xs text-red-400">{error}</div>}

        {/* Generate form — collapsible */}
        {showForm && (
          <div className="mb-4 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
            <div className="grid gap-3 sm:grid-cols-4">
              {[
                { label: "Protein (g)", val: protein, set: setProtein },
                { label: "Carbs (g)", val: carbs, set: setCarbs },
                { label: "Fat (g)", val: fat, set: setFat },
              ].map((f) => (
                <div key={f.label}>
                  <label className="mb-1 block text-[10px] text-[var(--text-muted)]">{f.label}</label>
                  <input type="number" required min="0" value={f.val} onChange={(e) => f.set(e.target.value)}
                    className="neon-input w-full rounded-lg border border-[var(--border)] px-3 py-2 text-sm" />
                </div>
              ))}
              <div>
                <label className="mb-1 block text-[10px] text-[var(--text-muted)]">Calories</label>
                <div className="flex h-[42px] items-center rounded-lg border border-[var(--accent)] bg-[var(--accent-soft)] px-3 text-sm font-bold text-[var(--accent-text)]">
                  {calculatedCalories} kcal
                </div>
              </div>
            </div>

            <button type="button" onClick={() => setShowPreferences(!showPreferences)}
              className="flex items-center gap-2 text-[10px] text-[var(--text-muted)] hover:text-[var(--accent-text)]">
              <span>{showPreferences ? "▾" : "▸"}</span>Preferences
            </button>
            {showPreferences && (
              <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-card)] p-3 space-y-2">
                <div className="flex flex-wrap gap-1">
                  {["", "vegetarian", "vegan", "dairy-free", "gluten-free"].map((d) => (
                    <button key={d} type="button" onClick={() => setDietaryFilter(d)}
                      className={`rounded-full px-2 py-0.5 text-[10px] font-medium transition ${dietaryFilter === d ? "bg-[var(--accent)] text-white" : "bg-[var(--bg-surface)] text-[var(--text-secondary)]"}`}>{d || "None"}</button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input type="text" value={excludeInput} onChange={(e) => setExcludeInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); const v = excludeInput.trim().toLowerCase(); if (v && !excludedIngredients.includes(v)) { setExcludedIngredients([...excludedIngredients, v]); setExcludeInput(""); } } }}
                    placeholder="Exclude ingredient..." className="neon-input flex-1 rounded border border-[var(--border)] px-2 py-1 text-[10px]" />
                </div>
                {excludedIngredients.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {excludedIngredients.map((ing) => (
                      <span key={ing} className="inline-flex items-center gap-1 rounded-full bg-red-500/10 px-2 py-0.5 text-[10px] text-red-400">
                        {ing} <button onClick={() => setExcludedIngredients(excludedIngredients.filter(i => i !== ing))}>&times;</button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            <button onClick={handleGenerate} disabled={generating} className="neon-btn w-full rounded-lg py-2 text-xs disabled:opacity-50">
              {generating ? "Generating..." : "Generate Plan"}
            </button>
          </div>
        )}

        {/* Plan display — accordion style */}
        {plan && plan.days.length > 0 && (
          <div>
            {/* Summary bar */}
            <div className="mb-3 grid grid-cols-4 gap-2 text-center text-xs">
              <div><span className="font-bold text-[var(--text-primary)]">{plan.weeklyAverage.calories}</span> <span className="text-[var(--text-muted)]">kcal</span></div>
              <div><span className="font-bold text-blue-400">{plan.weeklyAverage.protein}g</span> <span className="text-[var(--text-muted)]">P</span></div>
              <div><span className="font-bold text-yellow-300">{plan.weeklyAverage.carbs}g</span> <span className="text-[var(--text-muted)]">C</span></div>
              <div><span className="font-bold text-red-400">{plan.weeklyAverage.fat}g</span> <span className="text-[var(--text-muted)]">F</span></div>
            </div>

            {/* Days as accordion */}
            <div className="space-y-1">
              {plan.days.map((day) => (
                <div key={day.dayNumber} className="rounded-lg border border-[var(--border)] overflow-hidden">
                  <button onClick={() => setExpandedDay(expandedDay === day.dayNumber ? null : day.dayNumber)}
                    className="flex w-full items-center justify-between px-3 py-2.5 text-left hover:bg-[var(--bg-hover)] transition">
                    <span className="text-xs font-medium text-[var(--text-primary)]">{day.dayName}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] text-[var(--text-muted)]">{day.totals.calories} kcal</span>
                      <svg className={`h-3 w-3 text-[var(--text-faint)] transition ${expandedDay === day.dayNumber ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </button>
                  {expandedDay === day.dayNumber && (
                    <div className="border-t border-[var(--border)] bg-[var(--bg)] px-3 py-2 space-y-1.5">
                      {day.meals.map((m, mi) => (
                        <div key={`${m.slot}-${mi}`} className="flex items-center justify-between rounded bg-[var(--bg-card)] px-2.5 py-1.5">
                          <div>
                            <span className="text-[9px] font-medium uppercase text-[var(--accent-text)]">{m.slot}</span>
                            <div className="text-xs text-[var(--text-primary)]">{m.meal.name}</div>
                          </div>
                          <div className="text-[10px] text-[var(--text-muted)] text-right">
                            {m.meal.calories} kcal
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {!plan && !showForm && !loading && (
          <div className="py-4 text-center text-xs text-[var(--text-muted)]">No meal plan set. Click &quot;Generate Plan&quot; to create one.</div>
        )}
      </div>

      {/* Shopping list modal */}
      {showShopping && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ backgroundColor: "var(--overlay)" }} onClick={() => setShowShopping(false)}>
          <div className="w-full max-w-lg max-h-[80vh] overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg-card)] shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
              <div>
                <h2 className="text-lg font-bold text-[var(--text-primary)]">Shopping List</h2>
                <p className="text-xs text-[var(--text-muted)]">{shoppingItems.length} items · {checkedItems.size} done</p>
              </div>
              <button onClick={() => setShowShopping(false)} className="rounded-lg p-2 text-[var(--text-muted)] hover:text-[var(--text-primary)]">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="overflow-y-auto" style={{ maxHeight: "calc(80vh - 70px)" }}>
              {shoppingItems.map((item, i) => (
                <div key={item.ingredientName}
                  className={`flex items-center gap-3 px-5 py-3 ${i < shoppingItems.length - 1 ? "border-b border-[var(--border)]" : ""}`}>
                  <button onClick={() => {
                    const next = new Set(checkedItems);
                    next.has(item.ingredientName) ? next.delete(item.ingredientName) : next.add(item.ingredientName);
                    setCheckedItems(next);
                  }}
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border transition ${checkedItems.has(item.ingredientName) ? "border-[var(--accent)] bg-[var(--accent)]" : "border-[var(--border)]"}`}>
                    {checkedItems.has(item.ingredientName) && (
                      <svg className="h-3 w-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                    )}
                  </button>
                  <div className="flex-1 min-w-0">
                    <span className={`text-sm font-medium capitalize ${checkedItems.has(item.ingredientName) ? "text-[var(--text-muted)] line-through" : "text-[var(--text-primary)]"}`}>
                      {item.ingredientName}
                    </span>
                    <div className="text-[10px] text-[var(--text-muted)]">Used in {item.mealCount} meal{item.mealCount > 1 ? "s" : ""}</div>
                  </div>
                  <span className="text-xs font-medium text-[var(--text-secondary)]">{item.quantity}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
