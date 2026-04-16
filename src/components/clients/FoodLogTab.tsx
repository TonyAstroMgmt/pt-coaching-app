"use client";

import { useState, useEffect } from "react";
import { FoodEntryData } from "@/types";
import BarcodeScanner from "./BarcodeScanner";

type Props = { clientId: string };
type SavedFood = { id: string; name: string; brand: string | null; calories: number; protein: number; carbs: number; fat: number; servingSize: string | null; barcode: string | null };
type AddMode = "search" | "scan" | "manual";

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function FoodLogTab({ clientId }: Props) {
  const [selectedDate, setSelectedDate] = useState(todayStr());
  const [entries, setEntries] = useState<FoodEntryData[]>([]);
  const [loading, setLoading] = useState(true);

  // Current meal being built (uncommitted items)
  const [currentMeal, setCurrentMeal] = useState<FoodEntryData[]>([]);
  const [mealCount, setMealCount] = useState(0);

  // Add modal
  const [showAdd, setShowAdd] = useState(false);
  const [addMode, setAddMode] = useState<AddMode>("search");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SavedFood[]>([]);
  const [searching, setSearching] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [lookupResult, setLookupResult] = useState<{ name: string; brand: string | null; calories: number; protein: number; carbs: number; fat: number; imageUrl: string | null } | null>(null);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [scannedBarcode, setScannedBarcode] = useState<string | null>(null);
  const [manualName, setManualName] = useState("");
  const [manualBrand, setManualBrand] = useState("");
  const [manualCal, setManualCal] = useState("");
  const [manualP, setManualP] = useState("");
  const [manualC, setManualC] = useState("");
  const [manualF, setManualF] = useState("");
  const [saveToDb, setSaveToDb] = useState(true);
  const [adding, setAdding] = useState(false);

  useEffect(() => { fetchEntries(); }, [selectedDate]); // eslint-disable-line react-hooks/exhaustive-deps

  async function fetchEntries() {
    setLoading(true);
    const res = await fetch(`/api/clients/${clientId}/food?date=${selectedDate}`);
    const data = await res.json();
    const all = Array.isArray(data) ? data : [];
    setEntries(all);
    // Count existing meals
    const mealTypes = new Set(all.map((e: FoodEntryData) => e.mealType));
    setMealCount(mealTypes.size);
    setLoading(false);
  }

  function resetAdd() { setSearchQuery(""); setSearchResults([]); setLookupResult(null); setScannedBarcode(null); setManualName(""); setManualBrand(""); setManualCal(""); setManualP(""); setManualC(""); setManualF(""); }

  async function searchFoods(q: string) {
    setSearchQuery(q);
    if (q.trim().length < 2) { setSearchResults([]); return; }
    setSearching(true);
    const res = await fetch(`/api/saved-foods?search=${encodeURIComponent(q)}`);
    setSearchResults(await res.json());
    setSearching(false);
  }

  async function addFoodToCurrentMeal(food: { name: string; brand?: string | null; calories: number; protein: number; carbs: number; fat: number; barcode?: string | null; imageUrl?: string | null }) {
    setAdding(true);
    const mealType = `meal_${mealCount + 1}`;
    const res = await fetch(`/api/clients/${clientId}/food`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: food.name, brand: food.brand ?? null, calories: food.calories, protein: food.protein, carbs: food.carbs, fat: food.fat, imageUrl: food.imageUrl ?? null, servingSize: null, quantity: 1, mealType, source: "database", barcode: food.barcode ?? null, date: selectedDate }),
    });
    if (res.ok) {
      const entry = await res.json();
      setCurrentMeal(prev => [...prev, entry]);
    }
    setAdding(false); setShowAdd(false); fetchEntries();
  }

  async function addFromSaved(food: SavedFood) { await addFoodToCurrentMeal(food); }

  async function addFromLookup() {
    if (!lookupResult) return;
    if (saveToDb) { await fetch("/api/saved-foods", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...lookupResult, barcode: scannedBarcode, servingSize: "per 100g" }) }).catch(() => {}); }
    await addFoodToCurrentMeal({ ...lookupResult, barcode: scannedBarcode });
    setLookupResult(null); setScannedBarcode(null);
  }

  async function addManual() {
    if (!manualName.trim()) return;
    const food = { name: manualName, brand: manualBrand || null, calories: parseFloat(manualCal) || 0, protein: parseFloat(manualP) || 0, carbs: parseFloat(manualC) || 0, fat: parseFloat(manualF) || 0 };
    if (saveToDb) { await fetch("/api/saved-foods", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(food) }).catch(() => {}); }
    await addFoodToCurrentMeal(food);
    resetAdd();
  }

  async function handleBarcodeScan(barcode: string) {
    setShowScanner(false); setScannedBarcode(barcode); setLookupLoading(true);
    const localRes = await fetch(`/api/saved-foods?barcode=${barcode}`);
    const localData = await localRes.json();
    if (Array.isArray(localData) && localData.length > 0) { await addFromSaved(localData[0]); setLookupLoading(false); return; }
    const res = await fetch(`/api/food/lookup?barcode=${barcode}`);
    const data = await res.json();
    if (data.found) { setLookupResult(data.product); } else { setAddMode("manual"); }
    setLookupLoading(false);
  }

  function completeMeal() {
    setCurrentMeal([]);
    setMealCount(prev => prev + 1);
  }

  async function deleteEntry(id: string) {
    await fetch(`/api/clients/${clientId}/food/${id}`, { method: "DELETE" });
    setCurrentMeal(prev => prev.filter(e => e.id !== id));
    fetchEntries();
  }

  // Group entries by mealType
  const grouped = new Map<string, FoodEntryData[]>();
  for (const e of entries) {
    if (!grouped.has(e.mealType)) grouped.set(e.mealType, []);
    grouped.get(e.mealType)!.push(e);
  }
  const completedMeals = Array.from(grouped.entries())
    .filter(([key]) => !currentMeal.some(c => c.mealType === key) || currentMeal.length === 0)
    .sort(([a], [b]) => a.localeCompare(b));

  const totals = entries.reduce((acc, e) => ({ calories: acc.calories + e.calories, protein: acc.protein + e.protein, carbs: acc.carbs + e.carbs, fat: acc.fat + e.fat }), { calories: 0, protein: 0, carbs: 0, fat: 0 });
  const currentMealTotals = currentMeal.reduce((acc, e) => ({ calories: acc.calories + e.calories, protein: acc.protein + e.protein, carbs: acc.carbs + e.carbs, fat: acc.fat + e.fat }), { calories: 0, protein: 0, carbs: 0, fat: 0 });

  function prevDay() { const d = new Date(selectedDate); d.setDate(d.getDate() - 1); setSelectedDate(d.toISOString().split("T")[0]); setCurrentMeal([]); }
  function nextDay() { const d = new Date(selectedDate); d.setDate(d.getDate() + 1); setSelectedDate(d.toISOString().split("T")[0]); setCurrentMeal([]); }

  function mealLabel(key: string) {
    const num = key.replace("meal_", "");
    return `Meal ${num}`;
  }

  return (
    <>
      <div>
        {/* Date */}
        <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-4 py-3 mb-4">
          <button onClick={prevDay} className="text-xs text-[var(--text-muted)] hover:text-[var(--accent-text)]">&larr; Prev</button>
          <span className="text-sm font-medium text-[var(--text-primary)]">{new Date(selectedDate + "T12:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}</span>
          <button onClick={nextDay} className="text-xs text-[var(--text-muted)] hover:text-[var(--accent-text)]">Next &rarr;</button>
        </div>

        {/* Day totals */}
        <div className="grid grid-cols-4 gap-3 mb-4">
          {[
            { label: "Calories", value: Math.round(totals.calories), color: "text-[var(--accent-text)]" },
            { label: "Protein", value: `${Math.round(totals.protein)}g`, color: "text-blue-400" },
            { label: "Carbs", value: `${Math.round(totals.carbs)}g`, color: "text-yellow-300" },
            { label: "Fat", value: `${Math.round(totals.fat)}g`, color: "text-red-400" },
          ].map(t => (
            <div key={t.label} className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-3 text-center">
              <div className={`text-lg font-bold ${t.color}`}>{t.value}</div>
              <div className="text-[10px] text-[var(--text-muted)]">{t.label}</div>
            </div>
          ))}
        </div>

        {/* Current meal being built */}
        {currentMeal.length > 0 && (
          <div className="mb-4 rounded-xl border-2 border-[var(--accent)] bg-[var(--accent-soft)] p-4">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-sm font-bold text-[var(--accent-text)]">Current Meal</h3>
                <p className="text-[10px] text-[var(--text-muted)]">{currentMeal.length} item{currentMeal.length !== 1 ? "s" : ""} · {Math.round(currentMealTotals.calories)} kcal</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => { setShowAdd(true); setAddMode("search"); resetAdd(); }}
                  className="rounded-lg border border-[var(--accent)] px-3 py-1.5 text-[10px] font-medium text-[var(--accent-text)] hover:bg-[var(--accent)] hover:text-white transition">
                  + Add More
                </button>
                <button onClick={completeMeal} className="neon-btn rounded-lg px-4 py-1.5 text-[10px] font-medium">
                  ✓ Complete Meal
                </button>
              </div>
            </div>
            {currentMeal.map(item => (
              <div key={item.id} className="flex items-center gap-3 rounded-lg bg-[var(--bg-card)] px-3 py-2 mb-1">
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-medium text-[var(--text-primary)]">{item.name}</div>
                </div>
                <div className="text-[10px] text-[var(--text-muted)]">{Math.round(item.calories)} kcal</div>
                <button onClick={() => deleteEntry(item.id)} className="text-[10px] text-[var(--text-faint)] hover:text-red-400">×</button>
              </div>
            ))}
          </div>
        )}

        {/* Log Food button */}
        {currentMeal.length === 0 && (
          <button onClick={() => { setShowAdd(true); setAddMode("search"); resetAdd(); }}
            className="neon-btn w-full rounded-xl py-3 text-sm mb-4">
            + Log Food
          </button>
        )}

        {/* Completed meals */}
        {loading ? (
          <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="h-16 animate-pulse rounded-xl bg-[var(--bg-surface)]" />)}</div>
        ) : completedMeals.length > 0 ? (
          <div className="space-y-3">
            {completedMeals.map(([mealType, items]) => {
              const mealCals = items.reduce((s, e) => s + e.calories, 0);
              const mealP = items.reduce((s, e) => s + e.protein, 0);
              const mealC = items.reduce((s, e) => s + e.carbs, 0);
              const mealF = items.reduce((s, e) => s + e.fat, 0);
              return (
                <div key={mealType} className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)]">
                    <h3 className="text-xs font-bold text-[var(--text-primary)]">{mealLabel(mealType)}</h3>
                    <div className="flex gap-3 text-[10px] text-[var(--text-muted)]">
                      <span>{Math.round(mealCals)} kcal</span>
                      <span className="text-blue-400">P:{Math.round(mealP)}g</span>
                      <span className="text-yellow-300">C:{Math.round(mealC)}g</span>
                      <span className="text-red-400">F:{Math.round(mealF)}g</span>
                    </div>
                  </div>
                  {items.map(item => (
                    <div key={item.id} className="flex items-center gap-3 px-4 py-2 border-b border-[var(--border)] last:border-0">
                      <div className="flex-1 min-w-0">
                        <div className="text-xs text-[var(--text-primary)]">{item.name}</div>
                        {item.brand && <div className="text-[10px] text-[var(--text-faint)]">{item.brand}</div>}
                      </div>
                      <div className="text-[10px] text-[var(--text-muted)]">{Math.round(item.calories)} kcal</div>
                      <button onClick={() => deleteEntry(item.id)} className="text-[10px] text-[var(--text-faint)] hover:text-red-400">×</button>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        ) : entries.length === 0 && currentMeal.length === 0 ? (
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-8 text-center">
            <p className="text-sm text-[var(--text-muted)]">No food logged today</p>
            <p className="mt-1 text-xs text-[var(--text-faint)]">Click &quot;Log Food&quot; to start tracking</p>
          </div>
        ) : null}
      </div>

      {/* Add Food Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ backgroundColor: "var(--overlay)" }} onClick={() => setShowAdd(false)}>
          <div className="w-full max-w-md max-h-[85vh] overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg-card)] shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-3">
              <h2 className="text-sm font-bold text-[var(--text-primary)]">Add Food</h2>
              <button onClick={() => setShowAdd(false)} className="text-[var(--text-muted)] hover:text-[var(--text-primary)]">
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="flex border-b border-[var(--border)]">
              {([["search","Search"],["scan","Scan"],["manual","New Food"]] as [AddMode,string][]).map(([m,l]) => (
                <button key={m} onClick={() => setAddMode(m)} className={`flex-1 py-2 text-[10px] font-medium transition ${addMode === m ? "text-[var(--accent-text)] border-b-2 border-[var(--accent)]" : "text-[var(--text-muted)]"}`}>{l}</button>
              ))}
            </div>
            <div className="overflow-y-auto p-4" style={{ maxHeight: "calc(85vh - 90px)" }}>
              {addMode === "search" && (
                <div>
                  <input type="text" value={searchQuery} onChange={e => searchFoods(e.target.value)} placeholder="Search saved foods..."
                    className="neon-input w-full rounded-lg border border-[var(--border)] px-3 py-2 text-sm mb-2" autoFocus />
                  {searching && <p className="text-[10px] text-[var(--text-muted)]">Searching...</p>}
                  <div className="space-y-0.5 max-h-52 overflow-y-auto">
                    {searchResults.map(f => (
                      <button key={f.id} onClick={() => addFromSaved(f)} disabled={adding}
                        className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left hover:bg-[var(--bg-hover)] transition disabled:opacity-50">
                        <div><div className="text-xs text-[var(--text-primary)]">{f.name}</div>{f.brand && <div className="text-[10px] text-[var(--text-faint)]">{f.brand}</div>}</div>
                        <div className="text-[10px] text-[var(--text-muted)]">{f.calories} kcal</div>
                      </button>
                    ))}
                  </div>
                  {searchQuery.length >= 2 && searchResults.length === 0 && !searching && (
                    <div className="py-3 text-center"><p className="text-[10px] text-[var(--text-muted)]">Not found</p>
                      <button onClick={() => { setManualName(searchQuery); setAddMode("manual"); }} className="text-[10px] text-[var(--accent-text)]">Add as new food</button></div>
                  )}
                </div>
              )}
              {addMode === "scan" && !lookupResult && !lookupLoading && (
                <div className="text-center py-6"><button onClick={() => setShowScanner(true)} className="neon-btn rounded-lg px-6 py-3 text-sm">Open Scanner</button></div>
              )}
              {lookupLoading && <div className="flex justify-center py-8"><div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--border)] border-t-[var(--accent)]" /></div>}
              {lookupResult && (
                <div className="space-y-3">
                  <div className="flex gap-3">{lookupResult.imageUrl && <img src={lookupResult.imageUrl} alt="" className="h-14 w-14 rounded-lg object-cover" />}<div><div className="text-sm font-medium text-[var(--text-primary)]">{lookupResult.name}</div>{lookupResult.brand && <div className="text-[10px] text-[var(--text-muted)]">{lookupResult.brand}</div>}</div></div>
                  <div className="grid grid-cols-4 gap-1.5 text-center text-[10px]">
                    <div className="rounded bg-[var(--bg-surface)] p-1.5"><div className="font-bold text-[var(--accent-text)]">{lookupResult.calories}</div>kcal</div>
                    <div className="rounded bg-[var(--bg-surface)] p-1.5"><div className="font-bold text-blue-400">{lookupResult.protein}g</div>P</div>
                    <div className="rounded bg-[var(--bg-surface)] p-1.5"><div className="font-bold text-yellow-300">{lookupResult.carbs}g</div>C</div>
                    <div className="rounded bg-[var(--bg-surface)] p-1.5"><div className="font-bold text-red-400">{lookupResult.fat}g</div>F</div>
                  </div>
                  <label className="flex items-center gap-2 text-[10px] text-[var(--text-secondary)]"><input type="checkbox" checked={saveToDb} onChange={e => setSaveToDb(e.target.checked)} className="accent-[var(--accent)]" />Save to food database</label>
                  <button onClick={addFromLookup} disabled={adding} className="neon-btn w-full rounded-lg py-2 text-xs disabled:opacity-50">{adding ? "..." : "Add"}</button>
                </div>
              )}
              {addMode === "manual" && (
                <div className="space-y-3">
                  <div><label className="mb-1 block text-[10px] text-[var(--text-muted)]">Name *</label><input type="text" value={manualName} onChange={e => setManualName(e.target.value)} className="neon-input w-full rounded-lg border border-[var(--border)] px-3 py-2 text-sm" placeholder="e.g. Chicken breast 100g" /></div>
                  <div><label className="mb-1 block text-[10px] text-[var(--text-muted)]">Brand</label><input type="text" value={manualBrand} onChange={e => setManualBrand(e.target.value)} className="neon-input w-full rounded-lg border border-[var(--border)] px-3 py-2 text-sm" /></div>
                  <div className="grid grid-cols-4 gap-2">
                    {[["Cals",manualCal,setManualCal],["Protein",manualP,setManualP],["Carbs",manualC,setManualC],["Fat",manualF,setManualF]].map(([l,v,s]) => (
                      <div key={l as string}><label className="mb-1 block text-[10px] text-[var(--text-muted)]">{l as string}</label><input type="number" value={v as string} onChange={e => (s as (v:string)=>void)(e.target.value)} className="neon-input w-full rounded border border-[var(--border)] px-2 py-1.5 text-xs" /></div>
                    ))}
                  </div>
                  <label className="flex items-center gap-2 text-[10px] text-[var(--text-secondary)]"><input type="checkbox" checked={saveToDb} onChange={e => setSaveToDb(e.target.checked)} className="accent-[var(--accent)]" />Save to food database</label>
                  <button onClick={addManual} disabled={adding || !manualName.trim()} className="neon-btn w-full rounded-lg py-2 text-xs disabled:opacity-50">{adding ? "..." : "Add"}</button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      <BarcodeScanner isOpen={showScanner} onClose={() => setShowScanner(false)} onScan={handleBarcodeScan} />
    </>
  );
}
