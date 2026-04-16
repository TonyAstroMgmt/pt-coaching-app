"use client";

import Link from "next/link";
import { MealWithIngredients } from "@/types";

export default function MealCard({ meal }: { meal: MealWithIngredients }) {
  return (
    <Link href={`/meals/${meal.id}`} className="group block">
      <div className="glow-card overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] shadow-sm transition">
        {meal.imageUrl ? (
          <div className="aspect-video w-full overflow-hidden bg-[var(--bg-surface)]">
            <img
              src={meal.imageUrl}
              alt={meal.name}
              className="h-full w-full object-cover transition group-hover:scale-105"
            />
          </div>
        ) : (
          <div className="flex aspect-video w-full items-center justify-center bg-[var(--bg-surface)]">
            <svg
              className="h-12 w-12 text-[var(--text-muted)]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5a2.25 2.25 0 002.25-2.25V5.25a2.25 2.25 0 00-2.25-2.25H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z"
              />
            </svg>
          </div>
        )}
        <div className="p-4">
          <h3 className="font-semibold text-[var(--text-primary)]">{meal.name}</h3>
          {meal.description && (
            <p className="mt-1 line-clamp-2 text-sm text-[var(--text-muted)]">
              {meal.description}
            </p>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="rounded-full bg-orange-500/10 px-2 py-0.5 text-xs font-medium text-orange-400">
              {meal.calories} kcal
            </span>
            <span className="rounded-full bg-blue-500/100/10 px-2 py-0.5 text-xs font-medium text-blue-400">
              P: {meal.protein}g
            </span>
            <span className="rounded-full bg-yellow-500/10 px-2 py-0.5 text-xs font-medium text-yellow-300">
              C: {meal.carbs}g
            </span>
            <span className="rounded-full bg-red-500/10 px-2 py-0.5 text-xs font-medium text-red-400">
              F: {meal.fat}g
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
