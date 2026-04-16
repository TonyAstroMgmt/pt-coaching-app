"use client";

import { useState } from "react";
import Link from "next/link";
import { calculateTDEE } from "@/lib/tdee";
import { TDEEResult } from "@/types";

export default function CalculatorPage() {
  const [age, setAge] = useState<number>(25);
  const [gender, setGender] = useState<"male" | "female">("male");
  const [heightCm, setHeightCm] = useState<number>(175);
  const [weightKg, setWeightKg] = useState<number>(75);
  const [activityLevel, setActivityLevel] = useState("moderate");
  const [goal, setGoal] = useState("maintain");
  const [useImperial, setUseImperial] = useState(false);
  const [result, setResult] = useState<TDEEResult | null>(null);
  const [heightFt, setHeightFt] = useState(5);
  const [heightIn, setHeightIn] = useState(9);
  const [weightLbs, setWeightLbs] = useState(165);

  function handleCalculate(e: React.FormEvent) {
    e.preventDefault();
    let h = heightCm, w = weightKg;
    if (useImperial) {
      h = heightFt * 30.48 + heightIn * 2.54;
      w = weightLbs / 2.205;
    }
    setResult(calculateTDEE(age, h, w, gender, activityLevel, goal));
  }

  const inputClass = "w-full rounded-lg border neon-input px-3 py-2";

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-2 text-3xl font-bold text-[var(--text-primary)]">TDEE Calculator</h1>
      <p className="mb-6 text-[var(--text-secondary)]">Calculate your Total Daily Energy Expenditure and recommended macros</p>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-6">
        <form onSubmit={handleCalculate} className="space-y-5">
          <div className="flex gap-2">
            {[false, true].map((imp) => (
              <button key={String(imp)} type="button" onClick={() => setUseImperial(imp)}
                className={`rounded-lg px-4 py-1.5 text-sm font-medium transition ${
                  useImperial === imp ? "bg-[var(--accent)] text-white" : "bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--accent-text)]"
                }`}>
                {imp ? "Imperial (lbs/ft)" : "Metric (kg/cm)"}
              </button>
            ))}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-[var(--text-secondary)]">Gender</label>
            <div className="flex gap-4">
              {(["male", "female"] as const).map((g) => (
                <label key={g} className="flex items-center gap-2">
                  <input type="radio" name="gender" value={g} checked={gender === g}
                    onChange={() => setGender(g)} className="text-[var(--accent-text)] accent-[var(--accent)]" />
                  <span className="text-sm capitalize text-[var(--text-secondary)]">{g}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-[var(--text-secondary)]">Age</label>
            <input type="number" required min="10" max="100" value={age}
              onChange={(e) => setAge(parseInt(e.target.value) || 0)} className={inputClass} />
          </div>

          {useImperial ? (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-[var(--text-secondary)]">Height (ft)</label>
                <input type="number" required min="3" max="8" value={heightFt}
                  onChange={(e) => setHeightFt(parseInt(e.target.value) || 0)} className={inputClass} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-[var(--text-secondary)]">Height (in)</label>
                <input type="number" required min="0" max="11" value={heightIn}
                  onChange={(e) => setHeightIn(parseInt(e.target.value) || 0)} className={inputClass} />
              </div>
            </div>
          ) : (
            <div>
              <label className="mb-1 block text-sm font-medium text-[var(--text-secondary)]">Height (cm)</label>
              <input type="number" required min="100" max="250" value={heightCm}
                onChange={(e) => setHeightCm(parseInt(e.target.value) || 0)} className={inputClass} />
            </div>
          )}

          <div>
            <label className="mb-1 block text-sm font-medium text-[var(--text-secondary)]">Weight ({useImperial ? "lbs" : "kg"})</label>
            <input type="number" required min="30" max="500"
              value={useImperial ? weightLbs : weightKg}
              onChange={(e) => useImperial ? setWeightLbs(parseInt(e.target.value) || 0) : setWeightKg(parseInt(e.target.value) || 0)}
              className={inputClass} />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-[var(--text-secondary)]">Activity Level</label>
            <select value={activityLevel} onChange={(e) => setActivityLevel(e.target.value)} className={inputClass}>
              <option value="sedentary">Sedentary (little or no exercise)</option>
              <option value="light">Lightly Active (1-3 days/week)</option>
              <option value="moderate">Moderately Active (3-5 days/week)</option>
              <option value="active">Very Active (6-7 days/week)</option>
              <option value="extra">Extra Active (very hard exercise/physical job)</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-[var(--text-secondary)]">Goal</label>
            <div className="flex gap-4">
              {[{ value: "cut", label: "Cut (-20%)" }, { value: "maintain", label: "Maintain" }, { value: "bulk", label: "Bulk (+15%)" }].map((g) => (
                <label key={g.value} className="flex items-center gap-2">
                  <input type="radio" name="goal" value={g.value} checked={goal === g.value}
                    onChange={() => setGoal(g.value)} className="accent-[var(--accent)]" />
                  <span className="text-sm text-[var(--text-secondary)]">{g.label}</span>
                </label>
              ))}
            </div>
          </div>

          <button type="submit" className="neon-btn w-full rounded-lg py-3 text-sm">Calculate</button>
        </form>
      </div>

      {result && (
        <div className="mt-8 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-6">
          <h2 className="mb-4 text-xl font-bold text-[var(--text-primary)]">Your Results</h2>
          <div className="mb-6 grid grid-cols-2 gap-4">
            <div className="rounded-lg bg-[var(--bg-surface)] p-4 text-center">
              <div className="text-sm text-[var(--text-muted)]">BMR</div>
              <div className="text-2xl font-bold text-[var(--text-primary)]">{result.bmr}</div>
              <div className="text-xs text-[var(--text-muted)]">kcal/day</div>
            </div>
            <div className="glow-border rounded-lg bg-[var(--accent-soft)] p-4 text-center">
              <div className="text-sm text-[var(--accent-text)]">Daily Target</div>
              <div className="text-2xl font-bold text-[var(--accent-text)]">{result.adjustedCalories}</div>
              <div className="text-xs text-[var(--text-muted)]">kcal/day</div>
            </div>
          </div>

          <h3 className="mb-3 text-sm font-medium uppercase tracking-wide text-[var(--text-muted)]">Recommended Macros</h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="rounded-lg bg-blue-500/100/10 p-4 text-center">
              <div className="text-2xl font-bold text-blue-400">{result.protein}g</div>
              <div className="text-xs text-[var(--text-muted)]">Protein</div>
            </div>
            <div className="rounded-lg bg-yellow-500/10 p-4 text-center">
              <div className="text-2xl font-bold text-yellow-300">{result.carbs}g</div>
              <div className="text-xs text-[var(--text-muted)]">Carbs</div>
            </div>
            <div className="rounded-lg bg-red-500/10 p-4 text-center">
              <div className="text-2xl font-bold text-red-400">{result.fat}g</div>
              <div className="text-xs text-[var(--text-muted)]">Fat</div>
            </div>
          </div>

          <Link href={`/meal-plan?calories=${result.adjustedCalories}&protein=${result.protein}&carbs=${result.carbs}&fat=${result.fat}`}
            className="neon-btn mt-6 block w-full rounded-lg py-3 text-center text-sm">
            Generate Meal Plan with These Macros
          </Link>
        </div>
      )}
    </div>
  );
}
