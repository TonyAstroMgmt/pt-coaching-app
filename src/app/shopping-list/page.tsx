"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { MealPlan, ShoppingListItem } from "@/types";
import { generateShoppingList } from "@/lib/shopping-list";

export default function ShoppingListPage() {
  const [items, setItems] = useState<ShoppingListItem[]>([]);
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());
  const [hasPlan, setHasPlan] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem("mealPlan");
    if (stored) {
      const plan: MealPlan = JSON.parse(stored);
      setItems(generateShoppingList(plan));
      setHasPlan(true);
    }
  }, []);

  function toggleItem(name: string) {
    const next = new Set(checkedItems);
    next.has(name) ? next.delete(name) : next.add(name);
    setCheckedItems(next);
  }

  if (!hasPlan) return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center">
      <h1 className="text-2xl font-bold text-[var(--text-primary)]">Shopping List</h1>
      <p className="mt-2 text-[var(--text-muted)]">Generate a meal plan first to get your shopping list.</p>
      <Link href="/meal-plan" className="neon-btn mt-4 inline-block rounded-lg px-6 py-2 text-sm">Go to Meal Plans</Link>
    </div>
  );

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[var(--text-primary)]">Shopping List</h1>
          <p className="mt-1 text-[var(--text-secondary)]">{items.length} items for your weekly meal plan</p>
        </div>
        <span className="text-sm text-[var(--text-muted)]">{checkedItems.size}/{items.length} done</span>
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)]">
        {items.map((item, i) => (
          <div key={item.ingredientName}
            className={`flex items-center gap-3 px-4 py-3 ${i < items.length - 1 ? "border-b border-[var(--border)]" : ""}`}>
            <button onClick={() => toggleItem(item.ingredientName)}
              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border transition ${
                checkedItems.has(item.ingredientName) ? "border-[var(--accent)] bg-[var(--accent)]" : "border-[var(--border-light)]"
              }`}>
              {checkedItems.has(item.ingredientName) && (
                <svg className="h-3 w-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              )}
            </button>
            <div className="min-w-0 flex-1">
              <span className={`font-medium ${checkedItems.has(item.ingredientName) ? "text-[var(--text-muted)] line-through" : "text-[var(--text-primary)]"}`}>
                {item.ingredientName}
              </span>
              <div className="text-xs text-[var(--text-muted)]">Used in {item.mealCount} meal{item.mealCount > 1 ? "s" : ""}</div>
            </div>
            <div className="text-right text-sm text-[var(--text-secondary)] font-medium">{item.quantity}</div>
          </div>
        ))}
      </div>

      <div className="mt-6">
        <Link href="/meal-plan"
          className="block w-full rounded-lg border border-[var(--border-light)] py-3 text-center text-sm font-semibold text-[var(--text-secondary)] transition hover:border-[var(--accent)] hover:text-[var(--accent-text)]">
          Back to Meal Plan
        </Link>
      </div>
    </div>
  );
}
