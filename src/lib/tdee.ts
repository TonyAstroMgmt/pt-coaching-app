import { TDEEResult } from "@/types";

const ACTIVITY_MULTIPLIERS: Record<string, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  extra: 1.9,
};

const GOAL_MULTIPLIERS: Record<string, number> = {
  cut: 0.8,
  maintain: 1.0,
  bulk: 1.15,
};

export function calculateTDEE(
  age: number,
  heightCm: number,
  weightKg: number,
  gender: "male" | "female",
  activityLevel: string,
  goal: string
): TDEEResult {
  // Mifflin-St Jeor equation
  const bmr =
    gender === "male"
      ? 10 * weightKg + 6.25 * heightCm - 5 * age + 5
      : 10 * weightKg + 6.25 * heightCm - 5 * age - 161;

  const activityMultiplier = ACTIVITY_MULTIPLIERS[activityLevel] ?? 1.55;
  const tdee = bmr * activityMultiplier;

  const goalMultiplier = GOAL_MULTIPLIERS[goal] ?? 1.0;
  const adjustedCalories = Math.round(tdee * goalMultiplier);

  // Protein: 2.2g per kg bodyweight
  const protein = Math.round(weightKg * 2.2);
  const proteinCalories = protein * 4;

  // Fat: 25% of adjusted calories
  const fatCalories = adjustedCalories * 0.25;
  const fat = Math.round(fatCalories / 9);

  // Carbs: remainder
  const carbCalories = adjustedCalories - proteinCalories - fatCalories;
  const carbs = Math.round(carbCalories / 4);

  return {
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    adjustedCalories,
    protein,
    carbs: Math.max(0, carbs),
    fat,
  };
}
