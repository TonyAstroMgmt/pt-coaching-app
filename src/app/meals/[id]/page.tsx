"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { MealWithIngredients } from "@/types";

export default function MealDetailPage() {
  const params = useParams();
  const [meal, setMeal] = useState<MealWithIngredients | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchMeal() {
      const res = await fetch(`/api/meals/${params.id}`);
      if (res.ok) setMeal(await res.json());
      setLoading(false);
    }
    fetchMeal();
  }, [params.id]);

  if (loading) return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="h-64 animate-pulse rounded-xl bg-[var(--bg-surface)]" />
      <div className="mt-4 h-8 w-1/2 animate-pulse rounded bg-[var(--bg-surface)]" />
    </div>
  );

  if (!meal) return (
    <div className="mx-auto max-w-3xl px-4 py-20 text-center">
      <p className="text-lg text-[var(--text-muted)]">Meal not found.</p>
      <Link href="/meals" className="mt-4 inline-block text-sm text-[var(--accent-text)]">&larr; Back to meals</Link>
    </div>
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link href="/meals" className="mb-4 inline-block text-sm text-[var(--text-muted)] hover:text-[var(--accent-text)]">
        &larr; Back to meals
      </Link>

      {meal.imageUrl && (
        <img src={meal.imageUrl} alt={meal.name} className="mb-6 h-72 w-full rounded-xl object-cover" />
      )}

      <h1 className="text-3xl font-bold text-[var(--text-primary)]">{meal.name}</h1>
      {meal.description && <p className="mt-2 text-[var(--text-secondary)]">{meal.description}</p>}

      <div className="mt-2 inline-block rounded-full bg-[var(--accent-soft)] px-3 py-0.5 text-xs font-medium capitalize text-[var(--accent-text)]">
        {meal.category}
      </div>

      <div className="mt-6 grid grid-cols-4 gap-4">
        {[
          { label: "Calories", value: meal.calories, unit: "kcal", bg: "bg-orange-500/10", text: "text-orange-400" },
          { label: "Protein", value: meal.protein, unit: "g", bg: "bg-blue-500/100/10", text: "text-blue-400" },
          { label: "Carbs", value: meal.carbs, unit: "g", bg: "bg-yellow-500/10", text: "text-yellow-300" },
          { label: "Fat", value: meal.fat, unit: "g", bg: "bg-red-500/10", text: "text-red-400" },
        ].map((macro) => (
          <div key={macro.label} className={`rounded-lg ${macro.bg} p-4 text-center`}>
            <div className={`text-2xl font-bold ${macro.text}`}>{macro.value}</div>
            <div className="mt-0.5 text-xs text-[var(--text-muted)]">{macro.unit} {macro.label}</div>
          </div>
        ))}
      </div>

      {meal.ingredients.length > 0 && (
        <div className="mt-8">
          <h2 className="mb-3 text-lg font-semibold text-[var(--text-primary)]">Ingredients</h2>
          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-card)]">
            {meal.ingredients.map((mi, i) => (
              <div key={mi.id}
                className={`flex items-center justify-between px-4 py-3 ${
                  i < meal.ingredients.length - 1 ? "border-b border-[var(--border)]" : ""
                }`}>
                <span className="capitalize text-[var(--text-secondary)]">{mi.ingredient.name}</span>
                <span className="text-sm text-[var(--text-muted)]">{mi.quantity}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
