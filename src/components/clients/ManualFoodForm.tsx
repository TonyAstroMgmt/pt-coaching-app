"use client";

import { useState } from "react";

type Props = {
  clientId: string;
  isOpen: boolean;
  onClose: () => void;
  onAdded: () => void;
  initialBarcode?: string;
};

const MEAL_TYPES = ["breakfast", "lunch", "dinner", "snack"] as const;

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function ManualFoodForm({
  clientId,
  isOpen,
  onClose,
  onAdded,
  initialBarcode,
}: Props) {
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [calories, setCalories] = useState("");
  const [protein, setProtein] = useState("");
  const [carbs, setCarbs] = useState("");
  const [fat, setFat] = useState("");
  const [servingSize, setServingSize] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [mealType, setMealType] = useState<string>("snack");
  const [date, setDate] = useState(todayStr());
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !calories.trim()) return;

    setSaving(true);
    try {
      const res = await fetch(`/api/clients/${clientId}/food`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          brand: brand.trim() || null,
          calories: Number(calories) || 0,
          protein: Number(protein) || 0,
          carbs: Number(carbs) || 0,
          fat: Number(fat) || 0,
          servingSize: servingSize.trim() || null,
          quantity: Number(quantity) || 1,
          mealType,
          source: "manual",
          barcode: initialBarcode || null,
          date,
        }),
      });

      if (res.ok) {
        // Reset form
        setName("");
        setBrand("");
        setCalories("");
        setProtein("");
        setCarbs("");
        setFat("");
        setServingSize("");
        setQuantity("1");
        setMealType("snack");
        setDate(todayStr());
        onAdded();
      }
    } catch {
      // error silently
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--bg)]/90">
      <div className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-6">
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <h2 className="mb-4 text-lg font-bold text-[var(--text-primary)]">Add Food Manually</h2>

        <form onSubmit={handleSubmit} className="space-y-3">
          {/* Name */}
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-muted)]">
              Food Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="e.g. Chicken Breast"
              className="neon-input w-full rounded-lg px-3 py-2 text-sm"
            />
          </div>

          {/* Brand */}
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-muted)]">Brand</label>
            <input
              type="text"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              placeholder="Optional"
              className="neon-input w-full rounded-lg px-3 py-2 text-sm"
            />
          </div>

          {/* Macros row */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-muted)]">
                Calories *
              </label>
              <input
                type="number"
                min="0"
                value={calories}
                onChange={(e) => setCalories(e.target.value)}
                required
                placeholder="kcal"
                className="neon-input w-full rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-muted)]">
                Protein (g)
              </label>
              <input
                type="number"
                min="0"
                step="0.1"
                value={protein}
                onChange={(e) => setProtein(e.target.value)}
                placeholder="0"
                className="neon-input w-full rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-muted)]">
                Carbs (g)
              </label>
              <input
                type="number"
                min="0"
                step="0.1"
                value={carbs}
                onChange={(e) => setCarbs(e.target.value)}
                placeholder="0"
                className="neon-input w-full rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-muted)]">Fat (g)</label>
              <input
                type="number"
                min="0"
                step="0.1"
                value={fat}
                onChange={(e) => setFat(e.target.value)}
                placeholder="0"
                className="neon-input w-full rounded-lg px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Serving & Quantity */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-muted)]">
                Serving Size
              </label>
              <input
                type="text"
                value={servingSize}
                onChange={(e) => setServingSize(e.target.value)}
                placeholder="e.g. 100g"
                className="neon-input w-full rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-muted)]">
                Quantity
              </label>
              <input
                type="number"
                min="0.1"
                step="0.1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="neon-input w-full rounded-lg px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Meal type */}
          <div>
            <label className="mb-2 block text-xs font-medium text-[var(--text-muted)]">
              Meal Type
            </label>
            <div className="grid grid-cols-4 gap-2">
              {MEAL_TYPES.map((mt) => (
                <button
                  key={mt}
                  type="button"
                  onClick={() => setMealType(mt)}
                  className={`rounded-lg px-3 py-2 text-xs font-medium capitalize transition-colors ${
                    mealType === mt
                      ? "bg-[var(--accent)] text-white"
                      : "bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {mt}
                </button>
              ))}
            </div>
          </div>

          {/* Date */}
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-muted)]">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="neon-input w-full rounded-lg px-3 py-2 text-sm"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={saving || !name.trim() || !calories.trim()}
            className="neon-btn w-full rounded-lg py-3 text-sm font-medium disabled:opacity-50"
          >
            {saving ? "Adding..." : "Add to Food Log"}
          </button>
        </form>
      </div>
    </div>
  );
}
