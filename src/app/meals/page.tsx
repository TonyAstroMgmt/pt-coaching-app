"use client";

import { useState, useEffect } from "react";
import MealCard from "@/components/meals/MealCard";
import { MealWithIngredients } from "@/types";
import Link from "next/link";

export default function MealsPage() {
  const [meals, setMeals] = useState<MealWithIngredients[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<string>("");

  useEffect(() => {
    async function fetchMeals() {
      setLoading(true);
      const params = new URLSearchParams();
      if (category) params.set("category", category);
      const res = await fetch(`/api/meals?${params}`);
      const data = await res.json();
      setMeals(data.meals ?? []);
      setLoading(false);
    }
    fetchMeals();
  }, [category]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[var(--text-primary)]">Meal Prep Ideas</h1>
          <p className="mt-1 text-[var(--text-secondary)]">Browse meals with full macros and ingredients</p>
        </div>
        <Link href="/meals/new"
          className="neon-btn inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm">
          + Add Meal
        </Link>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {["", "breakfast", "lunch", "dinner", "snack"].map((cat) => (
          <button key={cat} onClick={() => setCategory(cat)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              category === cat
                ? "bg-[var(--accent)] text-white"
                : "bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--accent-text)] hover:bg-[var(--bg-hover)]"
            }`}>
            {cat ? cat.charAt(0).toUpperCase() + cat.slice(1) : "All"}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-72 animate-pulse rounded-xl bg-[var(--bg-surface)]" />
          ))}
        </div>
      ) : meals.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-lg text-[var(--text-muted)]">No meals found.</p>
          <Link href="/meals/new" className="mt-4 inline-block text-sm font-medium text-[var(--accent-text)] hover:text-[var(--accent-text)]">
            Add your first meal &rarr;
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {meals.map((meal) => <MealCard key={meal.id} meal={meal} />)}
        </div>
      )}
    </div>
  );
}
