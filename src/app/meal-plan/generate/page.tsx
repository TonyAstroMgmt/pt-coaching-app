"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { MealPlan, MealWithIngredients } from "@/types";

type LockedMeal = { slot: string; mealId: string };
type Mode = "auto" | "manual";

function GenerateContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [plan, setPlan] = useState<MealPlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lockedMeals, setLockedMeals] = useState<LockedMeal[]>([]);
  const [mode, setMode] = useState<Mode>("auto");

  // Save
  const [saveName, setSaveName] = useState("");
  const [showSaveForm, setShowSaveForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Macros
  const calories = searchParams.get("calories");
  const protein = searchParams.get("protein");
  const carbs = searchParams.get("carbs");
  const fat = searchParams.get("fat");
  const [manualProtein, setManualProtein] = useState(protein ?? "150");
  const [manualCarbs, setManualCarbs] = useState(carbs ?? "200");
  const [manualFat, setManualFat] = useState(fat ?? "65");
  const manualCalories = String(Math.round((parseInt(manualProtein) || 0) * 4 + (parseInt(manualCarbs) || 0) * 4 + (parseInt(manualFat) || 0) * 9));

  // Preferences
  const [dietaryFilter, setDietaryFilter] = useState("");
  const [excludedIngredients, setExcludedIngredients] = useState<string[]>([]);
  const [excludeInput, setExcludeInput] = useState("");
  const [likedIngredients, setLikedIngredients] = useState<string[]>([]);
  const [likeInput, setLikeInput] = useState("");
  const [mealsPerDay, setMealsPerDay] = useState("3");
  const [showPreferences, setShowPreferences] = useState(false);

  // Manual mode
  const [allMeals, setAllMeals] = useState<MealWithIngredients[]>([]);
  const [manualSlots, setManualSlots] = useState<{ slot: string; mealId: string; meal?: MealWithIngredients }[]>([]);
  const [mealSearch, setMealSearch] = useState("");
  const [dbIngredients, setDbIngredients] = useState<{ id: string; name: string }[]>([]);
  const [ingredientSearch, setIngredientSearch] = useState("");

  useEffect(() => {
    fetch("/api/meals?limit=200").then(r => r.json()).then(d => setAllMeals(d.meals ?? [])).catch(() => {});
    fetch("/api/ingredients").then(r => r.json()).then(d => setDbIngredients(Array.isArray(d) ? d : [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (calories && protein && carbs && fat) generatePlan(calories, protein, carbs, fat);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function generatePlan(cal: string, prot: string, carb: string, f: string) {
    setLoading(true); setError(""); setSaved(false);
    try {
      const res = await fetch("/api/meal-plan", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ calories: cal, protein: prot, carbs: carb, fat: f, lockedMeals, excludedIngredients, dietaryFilter, likedIngredients, mealsPerDay }),
      });
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      if (data.days.length === 0) { setError("No meals match your criteria."); setPlan(null); }
      else { setPlan(data); sessionStorage.setItem("mealPlan", JSON.stringify(data)); }
    } catch { setError("Failed to generate meal plan."); }
    finally { setLoading(false); }
  }

  async function handleSavePlan() {
    if (!plan || !saveName.trim()) return;
    setSaving(true);
    try {
      await fetch("/api/saved-meal-plans", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: saveName, planData: JSON.stringify(plan), calories: plan.weeklyAverage.calories, protein: plan.weeklyAverage.protein, carbs: plan.weeklyAverage.carbs, fat: plan.weeklyAverage.fat }),
      });
      setSaveName(""); setShowSaveForm(false); setSaved(true);
    } catch {} finally { setSaving(false); }
  }

  function addIngredient(list: string[], setList: (v: string[]) => void, input: string, setInput: (v: string) => void) {
    const v = input.trim().toLowerCase();
    if (v && !list.includes(v)) { setList([...list, v]); setInput(""); }
  }

  // Manual mode: add meal to a slot
  function addManualMeal(slot: string, meal: MealWithIngredients) {
    setManualSlots([...manualSlots, { slot, mealId: meal.id, meal }]);
  }
  function removeManualMeal(index: number) {
    setManualSlots(manualSlots.filter((_, i) => i !== index));
  }
  function buildManualPlan() {
    const dayMeals = manualSlots.map(s => ({ slot: s.slot as "breakfast" | "lunch" | "dinner" | "snack", meal: s.meal! }));
    const totals = dayMeals.reduce((acc, m) => ({
      calories: acc.calories + m.meal.calories, protein: acc.protein + m.meal.protein,
      carbs: acc.carbs + m.meal.carbs, fat: acc.fat + m.meal.fat,
    }), { calories: 0, protein: 0, carbs: 0, fat: 0 });

    const manualPlan: MealPlan = {
      days: [{ dayNumber: 1, dayName: "Daily Plan", meals: dayMeals, totals: { calories: Math.round(totals.calories), protein: Math.round(totals.protein), carbs: Math.round(totals.carbs), fat: Math.round(totals.fat) } }],
      weeklyAverage: { calories: Math.round(totals.calories), protein: Math.round(totals.protein), carbs: Math.round(totals.carbs), fat: Math.round(totals.fat) },
    };
    setPlan(manualPlan);
    sessionStorage.setItem("mealPlan", JSON.stringify(manualPlan));
  }

  function toggleLock(slot: string, mealId: string) {
    setLockedMeals((prev) => {
      const exists = prev.find((l) => l.slot === slot && l.mealId === mealId);
      if (exists) return prev.filter((l) => !(l.slot === slot && l.mealId === mealId));
      return [...prev, { slot, mealId }];
    });
  }
  function isLocked(slot: string, mealId: string) { return lockedMeals.some((l) => l.slot === slot && l.mealId === mealId); }

  const inputClass = "w-full rounded-lg border neon-input px-3 py-2";
  const filteredMeals = allMeals.filter(m => !mealSearch || m.name.toLowerCase().includes(mealSearch.toLowerCase()));
  const manualTotals = manualSlots.reduce((acc, s) => s.meal ? ({
    calories: acc.calories + s.meal.calories, protein: acc.protein + s.meal.protein,
    carbs: acc.carbs + s.meal.carbs, fat: acc.fat + s.meal.fat,
  }) : acc, { calories: 0, protein: 0, carbs: 0, fat: 0 });

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <Link href="/meal-plan" className="mb-4 inline-block text-sm text-[var(--text-muted)] hover:text-[var(--accent-text)]">&larr; Back to Meal Plans</Link>

      <h1 className="mb-2 text-2xl font-bold text-[var(--text-primary)]">Create Meal Plan</h1>
      <p className="mb-6 text-sm text-[var(--text-muted)]">Generate automatically or build manually</p>

      {/* Mode toggle */}
      <div className="mb-6 flex gap-2">
        {(["auto", "manual"] as Mode[]).map((m) => (
          <button key={m} onClick={() => setMode(m)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${mode === m ? "bg-[var(--accent)] text-white" : "bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--accent-text)]"}`}>
            {m === "auto" ? "Auto Generate" : "Build Manually"}
          </button>
        ))}
      </div>

      {/* ── Auto mode ── */}
      {mode === "auto" && (
        <div className="mb-6 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-6">
          <form onSubmit={(e) => { e.preventDefault(); generatePlan(manualCalories, manualProtein, manualCarbs, manualFat); }} className="space-y-4">
            {/* Macros */}
            <div className="grid gap-4 sm:grid-cols-4">
              {[
                { label: "Protein (g)", val: manualProtein, set: setManualProtein },
                { label: "Carbs (g)", val: manualCarbs, set: setManualCarbs },
                { label: "Fat (g)", val: manualFat, set: setManualFat },
              ].map((f) => (
                <div key={f.label}>
                  <label className="mb-1 block text-xs text-[var(--text-muted)]">{f.label}</label>
                  <input type="number" required min="0" value={f.val} onChange={(e) => f.set(e.target.value)} className={inputClass} />
                </div>
              ))}
              <div>
                <label className="mb-1 block text-xs text-[var(--text-muted)]">Calories</label>
                <div className="flex h-[42px] items-center rounded-lg border border-[var(--accent)] bg-[var(--accent-soft)] px-3 text-lg font-bold text-[var(--accent-text)]">
                  {manualCalories} <span className="ml-1 text-xs font-normal text-[var(--text-muted)]">kcal</span>
                </div>
                <div className="mt-0.5 text-[9px] text-[var(--text-faint)]">P:{(parseInt(manualProtein)||0)*4} + C:{(parseInt(manualCarbs)||0)*4} + F:{(parseInt(manualFat)||0)*9}</div>
              </div>
            </div>

            {/* Meals per day */}
            <div>
              <label className="mb-2 block text-xs font-medium text-[var(--text-muted)]">Meals per Day</label>
              <div className="flex gap-2">
                {["2", "3", "4", "5"].map((n) => (
                  <button key={n} type="button" onClick={() => setMealsPerDay(n)}
                    className={`rounded-lg px-4 py-2 text-sm font-medium transition ${mealsPerDay === n ? "bg-[var(--accent)] text-white" : "bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--accent-text)]"}`}>
                    {n} meals
                  </button>
                ))}
              </div>
            </div>

            {/* Likes & Dislikes + Dietary */}
            <div>
              <button type="button" onClick={() => setShowPreferences(!showPreferences)}
                className="flex items-center gap-2 text-xs text-[var(--text-muted)] hover:text-[var(--accent-text)] transition">
                <span>{showPreferences ? "▾" : "▸"}</span>Preferences & Dietary
                {(dietaryFilter || excludedIngredients.length > 0 || likedIngredients.length > 0) && <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] text-[var(--accent-text)]">Active</span>}
              </button>
              {showPreferences && (
                <div className="mt-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-4 space-y-4">
                  {/* Dietary filter */}
                  <div>
                    <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-[var(--text-faint)]">Dietary Requirement</label>
                    <div className="flex flex-wrap gap-1.5">
                      {["", "vegetarian", "vegan", "dairy-free", "gluten-free"].map((d) => (
                        <button key={d} type="button" onClick={() => setDietaryFilter(d)}
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium transition ${dietaryFilter === d ? "bg-[var(--accent)] text-white" : "bg-[var(--bg-surface)] text-[var(--text-secondary)]"}`}>{d || "None"}</button>
                      ))}
                    </div>
                  </div>

                  {/* Likes */}
                  <div>
                    <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-green-400">Likes (prefer these ingredients)</label>
                    {likedIngredients.length > 0 && (
                      <div className="mb-2 flex flex-wrap gap-1">
                        {likedIngredients.map((ing) => (
                          <span key={ing} className="inline-flex items-center gap-1 rounded-full bg-green-500/10 px-2.5 py-1 text-xs text-green-400 capitalize">
                            {ing} <button type="button" onClick={() => setLikedIngredients(likedIngredients.filter(i => i !== ing))} className="hover:text-green-300">&times;</button>
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="relative">
                      <input type="text" value={likeInput} onChange={(e) => setLikeInput(e.target.value)}
                        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addIngredient(likedIngredients, setLikedIngredients, likeInput, setLikeInput); } }}
                        placeholder="Search ingredients..." className="neon-input w-full rounded-lg border border-[var(--border)] px-3 py-2 text-xs" />
                      {likeInput.trim().length > 0 && (
                        <div className="absolute left-0 right-0 top-full z-50 mt-1 max-h-40 overflow-y-auto rounded-lg border border-[var(--border)] bg-[var(--bg-card)] py-1 shadow-xl">
                          {dbIngredients
                            .filter(i => !likedIngredients.includes(i.name) && !excludedIngredients.includes(i.name) && i.name.includes(likeInput.trim().toLowerCase()))
                            .slice(0, 10)
                            .map((ing) => (
                              <button key={ing.id} type="button" onClick={() => { setLikedIngredients([...likedIngredients, ing.name]); setLikeInput(""); }}
                                className="block w-full px-3 py-2 text-left text-xs capitalize text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-green-400 transition">
                                {ing.name}
                              </button>
                            ))}
                          {likeInput.trim() && !dbIngredients.some(i => i.name === likeInput.trim().toLowerCase()) && (
                            <button type="button" onClick={() => addIngredient(likedIngredients, setLikedIngredients, likeInput, setLikeInput)}
                              className="block w-full border-t border-[var(--border)] px-3 py-2 text-left text-xs text-[var(--text-muted)] hover:bg-[var(--bg-surface)] hover:text-green-400 transition">
                              Add &quot;{likeInput.trim()}&quot;
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Dislikes */}
                  <div>
                    <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-red-400">Dislikes (exclude these ingredients)</label>
                    {excludedIngredients.length > 0 && (
                      <div className="mb-2 flex flex-wrap gap-1">
                        {excludedIngredients.map((ing) => (
                          <span key={ing} className="inline-flex items-center gap-1 rounded-full bg-red-500/10 px-2.5 py-1 text-xs text-red-400 capitalize">
                            {ing} <button type="button" onClick={() => setExcludedIngredients(excludedIngredients.filter(i => i !== ing))} className="hover:text-red-300">&times;</button>
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="relative">
                      <input type="text" value={excludeInput} onChange={(e) => setExcludeInput(e.target.value)}
                        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addIngredient(excludedIngredients, setExcludedIngredients, excludeInput, setExcludeInput); } }}
                        placeholder="Search ingredients..." className="neon-input w-full rounded-lg border border-[var(--border)] px-3 py-2 text-xs" />
                      {excludeInput.trim().length > 0 && (
                        <div className="absolute left-0 right-0 top-full z-50 mt-1 max-h-40 overflow-y-auto rounded-lg border border-[var(--border)] bg-[var(--bg-card)] py-1 shadow-xl">
                          {dbIngredients
                            .filter(i => !excludedIngredients.includes(i.name) && !likedIngredients.includes(i.name) && i.name.includes(excludeInput.trim().toLowerCase()))
                            .slice(0, 10)
                            .map((ing) => (
                              <button key={ing.id} type="button" onClick={() => { setExcludedIngredients([...excludedIngredients, ing.name]); setExcludeInput(""); }}
                                className="block w-full px-3 py-2 text-left text-xs capitalize text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-red-400 transition">
                                {ing.name}
                              </button>
                            ))}
                          {excludeInput.trim() && !dbIngredients.some(i => i.name === excludeInput.trim().toLowerCase()) && (
                            <button type="button" onClick={() => addIngredient(excludedIngredients, setExcludedIngredients, excludeInput, setExcludeInput)}
                              className="block w-full border-t border-[var(--border)] px-3 py-2 text-left text-xs text-[var(--text-muted)] hover:bg-[var(--bg-surface)] hover:text-red-400 transition">
                              Add &quot;{excludeInput.trim()}&quot;
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button type="submit" disabled={loading} className="neon-btn w-full rounded-lg py-3 text-sm disabled:opacity-50">
              {loading ? "Generating..." : "Generate Meal Plan"}
            </button>
          </form>
        </div>
      )}

      {/* ── Manual mode ── */}
      {mode === "manual" && (
        <div className="mb-6 space-y-4">
          {/* Running totals */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-4">
            <div className="grid grid-cols-4 gap-4 text-center">
              <div><div className="text-lg font-bold text-[var(--text-primary)]">{Math.round(manualTotals.calories)}</div><div className="text-[10px] text-[var(--text-muted)]">kcal</div></div>
              <div><div className="text-lg font-bold text-blue-400">{Math.round(manualTotals.protein)}g</div><div className="text-[10px] text-[var(--text-muted)]">Protein</div></div>
              <div><div className="text-lg font-bold text-yellow-300">{Math.round(manualTotals.carbs)}g</div><div className="text-[10px] text-[var(--text-muted)]">Carbs</div></div>
              <div><div className="text-lg font-bold text-red-400">{Math.round(manualTotals.fat)}g</div><div className="text-[10px] text-[var(--text-muted)]">Fat</div></div>
            </div>
          </div>

          {/* Selected meals */}
          {manualSlots.length > 0 && (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-4 space-y-2">
              {manualSlots.map((s, i) => s.meal && (
                <div key={i} className="flex items-center gap-3 rounded-lg bg-[var(--bg)] p-3">
                  <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-medium text-[var(--accent-text)] capitalize">{s.slot}</span>
                  <div className="flex-1 min-w-0">
                    <div className="truncate text-sm text-[var(--text-primary)]">{s.meal.name}</div>
                    <div className="text-[10px] text-[var(--text-muted)]">{s.meal.calories} kcal · P:{s.meal.protein} C:{s.meal.carbs} F:{s.meal.fat}</div>
                  </div>
                  <button onClick={() => removeManualMeal(i)} className="text-xs text-red-400 hover:text-red-300">Remove</button>
                </div>
              ))}
              <button onClick={buildManualPlan} className="neon-btn w-full rounded-lg py-2.5 text-sm mt-3">
                Create Plan from Selection
              </button>
            </div>
          )}

          {/* Add meals */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-4">
            <div className="mb-3 flex items-center gap-3">
              <input type="text" value={mealSearch} onChange={(e) => setMealSearch(e.target.value)}
                placeholder="Search meals..." className="neon-input flex-1 rounded-lg border border-[var(--border)] px-3 py-2 text-sm" />
              <select id="addSlot" className="neon-input rounded-lg border border-[var(--border)] px-3 py-2 text-sm" defaultValue="lunch">
                <option value="breakfast">Breakfast</option>
                <option value="lunch">Lunch</option>
                <option value="dinner">Dinner</option>
                <option value="snack">Snack</option>
              </select>
            </div>
            <div className="max-h-64 overflow-y-auto space-y-1">
              {filteredMeals.slice(0, 20).map((meal) => (
                <button key={meal.id} onClick={() => {
                  const slot = (document.getElementById("addSlot") as HTMLSelectElement)?.value ?? "lunch";
                  addManualMeal(slot, meal);
                }}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left hover:bg-[var(--bg-hover)] transition">
                  <div className="min-w-0 flex-1">
                    <div className="text-sm text-[var(--text-primary)]">{meal.name}</div>
                    <div className="text-[10px] text-[var(--text-muted)]">{meal.calories} kcal · P:{meal.protein}g C:{meal.carbs}g F:{meal.fat}g</div>
                  </div>
                  <span className="rounded bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)] capitalize">{meal.category}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {error && <div className="mb-4 rounded-lg bg-red-500/10 p-4 text-sm text-red-400">{error}</div>}

      {/* ── Generated/built plan display ── */}
      {plan && plan.days.length > 0 && (
        <>
          <div className="mb-4 flex items-center gap-3 flex-wrap">
            {saved ? (
              <div className="flex items-center gap-2 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent)] px-4 py-2">
                <span className="text-sm text-[var(--accent-text)]">✓ Saved!</span>
                <button onClick={() => router.push("/meal-plan")} className="text-xs text-[var(--text-secondary)] hover:text-[var(--accent-text)]">View all plans &rarr;</button>
              </div>
            ) : showSaveForm ? (
              <div className="flex flex-1 items-center gap-2">
                <input type="text" value={saveName} onChange={(e) => setSaveName(e.target.value)}
                  placeholder="Plan name..." className="neon-input flex-1 rounded-lg border border-[var(--border)] px-3 py-2 text-sm" autoFocus />
                <button onClick={handleSavePlan} disabled={saving || !saveName.trim()} className="neon-btn rounded-lg px-4 py-2 text-xs disabled:opacity-50">{saving ? "..." : "Save"}</button>
                <button onClick={() => setShowSaveForm(false)} className="text-xs text-[var(--text-muted)]">Cancel</button>
              </div>
            ) : (
              <button onClick={() => setShowSaveForm(true)}
                className="rounded-lg border border-[var(--accent)] bg-[var(--accent-soft)] px-4 py-2 text-xs font-medium text-[var(--accent-text)] hover:bg-[var(--accent)]/10 transition">
                Save This Plan
              </button>
            )}
            <Link href="/shopping-list" className="rounded-lg border border-[var(--border)] px-4 py-2 text-xs text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent-text)] transition">Shopping List</Link>
            {mode === "auto" && (
              <button onClick={() => generatePlan(manualCalories, manualProtein, manualCarbs, manualFat)}
                className="rounded-lg border border-[var(--border)] px-4 py-2 text-xs text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent-text)] transition">Regenerate</button>
            )}
          </div>

          {lockedMeals.length > 0 && (
            <div className="mb-4 flex items-center gap-2 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent)] px-4 py-2">
              <span className="text-[var(--accent-text)]">🔒</span>
              <span className="text-xs text-[var(--text-secondary)]">{lockedMeals.length} locked</span>
              <button onClick={() => setLockedMeals([])} className="ml-auto text-[10px] text-[var(--text-muted)] hover:text-[var(--accent-text)]">Clear</button>
            </div>
          )}

          <div className="mb-4 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-4">
            <div className="grid grid-cols-4 gap-4 text-center">
              <div><div className="text-lg font-bold text-[var(--text-primary)]">{plan.weeklyAverage.calories}</div><div className="text-[10px] text-[var(--text-muted)]">kcal</div></div>
              <div><div className="text-lg font-bold text-blue-400">{plan.weeklyAverage.protein}g</div><div className="text-[10px] text-[var(--text-muted)]">Protein</div></div>
              <div><div className="text-lg font-bold text-yellow-300">{plan.weeklyAverage.carbs}g</div><div className="text-[10px] text-[var(--text-muted)]">Carbs</div></div>
              <div><div className="text-lg font-bold text-red-400">{plan.weeklyAverage.fat}g</div><div className="text-[10px] text-[var(--text-muted)]">Fat</div></div>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {plan.days.map((day) => (
              <div key={day.dayNumber} className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-4">
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">{day.dayName}</h3>
                  <span className="text-xs text-[var(--text-muted)]">{day.totals.calories} kcal</span>
                </div>
                <div className="space-y-2">
                  {day.meals.map((m, mi) => {
                    const locked = isLocked(m.slot, m.meal.id);
                    return (
                      <div key={`${m.slot}-${mi}`} className={`flex items-center gap-2 rounded-lg p-2 ${locked ? "bg-[var(--accent-soft)] border border-[var(--accent)]" : "bg-[var(--bg)]"}`}>
                        <div className="min-w-0 flex-1">
                          <div className="text-[10px] font-medium uppercase text-[var(--accent-text)]">{m.slot}</div>
                          <div className="truncate text-xs text-[var(--text-primary)]">{m.meal.name}</div>
                        </div>
                        <div className="text-right text-[10px] text-[var(--text-muted)]">
                          <div>{m.meal.calories} kcal</div>
                          <div>P:{m.meal.protein} C:{m.meal.carbs} F:{m.meal.fat}</div>
                        </div>
                        {mode === "auto" && (
                          <button onClick={() => toggleLock(m.slot, m.meal.id)}
                            className={`text-xs ${locked ? "text-[var(--accent-text)]" : "text-[var(--text-faint)] hover:text-[var(--accent-text)]"}`}>
                            {locked ? "🔒" : "🔓"}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function GenerateMealPlanPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center py-20"><div className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--border)] border-t-[var(--accent)]" /></div>}>
      <GenerateContent />
    </Suspense>
  );
}
