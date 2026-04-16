"use client";

import { useEffect, useState } from "react";

type Props = {
  barcode: string | null;
  clientId: string;
  onClose: () => void;
  onAdded: () => void;
  onManualEntry: () => void;
};

type ProductData = {
  name: string;
  brand: string | null;
  imageUrl: string | null;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

const MEAL_TYPES = ["breakfast", "lunch", "dinner", "snack"] as const;

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function FoodLookupModal({
  barcode,
  clientId,
  onClose,
  onAdded,
  onManualEntry,
}: Props) {
  const [loading, setLoading] = useState(false);
  const [product, setProduct] = useState<ProductData | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [mealType, setMealType] = useState<string>("snack");
  const [date, setDate] = useState(todayStr());
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!barcode) return;

    setLoading(true);
    setProduct(null);
    setNotFound(false);
    setQuantity(1);
    setMealType("snack");
    setDate(todayStr());

    fetch(`/api/food/lookup?barcode=${encodeURIComponent(barcode)}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.found && data.product) {
          setProduct(data.product);
        } else {
          setNotFound(true);
        }
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [barcode]);

  if (!barcode) return null;

  const displayCals = product ? Math.round(product.calories * quantity) : 0;
  const displayProtein = product ? Math.round(product.protein * quantity * 10) / 10 : 0;
  const displayCarbs = product ? Math.round(product.carbs * quantity * 10) / 10 : 0;
  const displayFat = product ? Math.round(product.fat * quantity * 10) / 10 : 0;

  async function handleAdd() {
    if (!product) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/clients/${clientId}/food`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: product.name,
          brand: product.brand,
          imageUrl: product.imageUrl,
          calories: displayCals,
          protein: displayProtein,
          carbs: displayCarbs,
          fat: displayFat,
          servingSize: "per 100g",
          quantity,
          mealType,
          source: "barcode",
          barcode,
          date,
        }),
      });
      if (res.ok) {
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

        <h2 className="mb-4 text-lg font-bold text-[var(--text-primary)]">Product Lookup</h2>

        {loading && (
          <div className="flex flex-col items-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--accent)] border-t-transparent" />
            <p className="mt-3 text-sm text-[var(--text-muted)]">Looking up product...</p>
          </div>
        )}

        {notFound && !loading && (
          <div className="py-8 text-center">
            <p className="text-[var(--text-secondary)]">Product not found</p>
            <p className="mt-1 text-sm text-[var(--text-muted)]">Barcode: {barcode}</p>
            <button
              onClick={onManualEntry}
              className="neon-btn mt-4 rounded-lg px-6 py-2 text-sm"
            >
              Add Manually
            </button>
          </div>
        )}

        {product && !loading && (
          <div className="space-y-4">
            {/* Product info */}
            <div className="flex gap-4">
              {product.imageUrl && (
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="h-20 w-20 rounded-lg object-cover"
                />
              )}
              <div>
                <h3 className="font-semibold text-[var(--text-primary)]">{product.name}</h3>
                {product.brand && (
                  <p className="text-sm text-[var(--text-muted)]">{product.brand}</p>
                )}
                <p className="mt-1 text-xs text-[var(--text-muted)]">Per 100g</p>
              </div>
            </div>

            {/* Macros */}
            <div className="grid grid-cols-4 gap-2">
              <div className="rounded-lg bg-[var(--bg-surface)] p-3 text-center">
                <div className="text-lg font-bold text-[var(--accent-text)]">{displayCals}</div>
                <div className="text-xs text-[var(--text-muted)]">kcal</div>
              </div>
              <div className="rounded-lg bg-[var(--bg-surface)] p-3 text-center">
                <div className="text-lg font-bold text-[var(--text-primary)]">{displayProtein}g</div>
                <div className="text-xs text-[var(--text-muted)]">Protein</div>
              </div>
              <div className="rounded-lg bg-[var(--bg-surface)] p-3 text-center">
                <div className="text-lg font-bold text-[var(--text-primary)]">{displayCarbs}g</div>
                <div className="text-xs text-[var(--text-muted)]">Carbs</div>
              </div>
              <div className="rounded-lg bg-[var(--bg-surface)] p-3 text-center">
                <div className="text-lg font-bold text-[var(--text-primary)]">{displayFat}g</div>
                <div className="text-xs text-[var(--text-muted)]">Fat</div>
              </div>
            </div>

            {/* Quantity */}
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-muted)]">
                Quantity (servings)
              </label>
              <input
                type="number"
                min="0.1"
                step="0.1"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value) || 1)}
                className="neon-input w-full rounded-lg px-3 py-2 text-sm"
              />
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

            {/* Add button */}
            <button
              onClick={handleAdd}
              disabled={saving}
              className="neon-btn w-full rounded-lg py-3 text-sm font-medium disabled:opacity-50"
            >
              {saving ? "Adding..." : "Add to Food Log"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
