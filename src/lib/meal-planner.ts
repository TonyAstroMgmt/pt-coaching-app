import { MealWithIngredients, MealPlan, DayPlan } from "@/types";

const DAY_NAMES = [
  "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday",
];

type Slot = string;

type LockedMeal = {
  slot: string;
  mealId: string;
};

function getMealsForSlot(meals: MealWithIngredients[], slot: string): MealWithIngredients[] {
  // For named slots (breakfast/lunch/dinner/snack), filter by category
  const categorySlots = ["breakfast", "lunch", "dinner", "snack"];
  if (categorySlots.includes(slot)) {
    const filtered = meals.filter((m) => m.category === slot);
    return filtered.length >= 2 ? filtered : meals;
  }
  // For numbered slots (Meal 1, Meal 2...), use all meals
  return meals;
}

/**
 * Build a day of meals to hit a calorie target.
 * Locked meals are placed first, then remaining calories are filled.
 */
function buildDay(
  allMeals: MealWithIngredients[],
  dailyCalories: number,
  usedRecently: Map<string, number>,
  dayIndex: number,
  lockedMeals: LockedMeal[],
  likedIngredients: string[] = [],
  mealsPerDay: number = 3
): DayPlan["meals"] {
  const result: DayPlan["meals"] = [];
  const usedToday = new Set<string>();
  let remaining = dailyCalories;
  const likedLower = likedIngredients.map(i => i.toLowerCase());

  // Score bonus for meals containing liked ingredients
  function likeBonus(meal: MealWithIngredients): number {
    if (likedLower.length === 0) return 0;
    const ings = meal.ingredients.map(i => i.ingredient.name.toLowerCase());
    let bonus = 0;
    for (const liked of likedLower) {
      if (ings.some(i => i.includes(liked))) bonus -= 100; // negative = better score
    }
    return bonus;
  }

  // 1. Place locked meals first
  for (const locked of lockedMeals) {
    const meal = allMeals.find((m) => m.id === locked.mealId);
    if (meal) {
      result.push({ slot: locked.slot, meal });
      usedToday.add(meal.id);
      remaining -= meal.calories;
    }
  }

  // 2. Build slot config based on mealsPerDay
  const lockedSlots = new Set(lockedMeals.map((l) => l.slot));
  let mainSlots: { slot: string; fraction: number }[];
  if (mealsPerDay <= 2) {
    mainSlots = [
      { slot: "Meal 1", fraction: 0.5 },
      { slot: "Meal 2", fraction: 0.5 },
    ];
  } else if (mealsPerDay === 3) {
    mainSlots = [
      { slot: "breakfast", fraction: 0.25 },
      { slot: "lunch", fraction: 0.35 },
      { slot: "dinner", fraction: 0.35 },
    ];
  } else {
    // 4+ meals: use numbered slots with equal fractions, leave room for snacks
    const snackFraction = 0.1;
    const mainFraction = (1 - snackFraction) / mealsPerDay;
    mainSlots = Array.from({ length: mealsPerDay }, (_, i) => ({
      slot: `Meal ${i + 1}`,
      fraction: mainFraction,
    }));
  }

  for (const { slot, fraction } of mainSlots) {
    if (lockedSlots.has(slot)) continue;

    const targetCal = dailyCalories * fraction;
    const candidates = getMealsForSlot(allMeals, slot);

    const scored = candidates
      .map((meal) => {
        let score = Math.abs(meal.calories - targetCal);
        if (usedToday.has(meal.id)) score += 5000;
        const lastDay = usedRecently.get(meal.id);
        if (lastDay !== undefined && dayIndex - lastDay <= 1) score += 150;
        score += likeBonus(meal);
        return { meal, score };
      })
      .sort((a, b) => a.score - b.score);

    const pick = scored[0].meal;
    result.push({ slot, meal: pick });
    usedToday.add(pick.id);
    usedRecently.set(pick.id, dayIndex);
    remaining -= pick.calories;
  }

  // 3. Fill remaining calories with snacks (unless snack is locked)
  if (!lockedSlots.has("snack")) {
    const snackCandidates = getMealsForSlot(allMeals, "snack");
    let snackCount = 0;

    while (remaining > 100 && snackCount < 4) {
      const scored = snackCandidates
        .map((meal) => {
          let score = Math.abs(meal.calories - remaining);
          if (meal.calories > remaining + 100) score += 500;
          if (usedToday.has(meal.id)) score += 300;
          return { meal, score };
        })
        .sort((a, b) => a.score - b.score);

      const pick = scored[0].meal;
      if (pick.calories > remaining + 200 && snackCount > 0) break;

      result.push({ slot: "snack", meal: pick });
      usedToday.add(pick.id);
      usedRecently.set(pick.id, dayIndex);
      remaining -= pick.calories;
      snackCount++;
    }
  }

  // 4. If still 300+ under, add an extra main meal
  if (remaining > 300) {
    const extras = [...getMealsForSlot(allMeals, "lunch"), ...getMealsForSlot(allMeals, "dinner")];
    const scored = extras
      .map((meal) => {
        let score = Math.abs(meal.calories - remaining);
        if (usedToday.has(meal.id)) score += 1000;
        return { meal, score };
      })
      .sort((a, b) => a.score - b.score);

    result.push({ slot: "snack", meal: scored[0].meal });
  }

  return result;
}

export function generateMealPlan(
  meals: MealWithIngredients[],
  dailyCalories: number,
  dailyProtein: number,
  dailyCarbs: number,
  dailyFat: number,
  lockedMeals: LockedMeal[] = [],
  excludedIngredients: string[] = [],
  excludedMealIds: string[] = [],
  dietaryFilter: string = "",
  likedIngredients: string[] = [],
  mealsPerDay: number = 3 // 2, 3, 4, or 5
): MealPlan {
  // Filter meals based on exclusions
  const excludedIngredientsLower = excludedIngredients.map((i) => i.toLowerCase().trim()).filter(Boolean);
  const excludedMealIdSet = new Set(excludedMealIds);

  // Dietary filter ingredient exclusions
  const dietaryExclusions: Record<string, string[]> = {
    vegetarian: ["chicken", "beef", "turkey", "lamb", "pork", "bacon", "sausage", "mince", "steak", "cod", "salmon", "tuna", "prawns", "fish"],
    vegan: ["chicken", "beef", "turkey", "lamb", "pork", "bacon", "sausage", "mince", "steak", "cod", "salmon", "tuna", "prawns", "fish", "egg", "eggs", "milk", "cheese", "yoghurt", "yogurt", "cream", "butter", "whey", "casein", "honey"],
    "dairy-free": ["milk", "cheese", "yoghurt", "yogurt", "cream", "butter", "cream cheese", "mozzarella", "cheddar", "sour cream", "whey", "casein"],
    "gluten-free": ["bread", "pasta", "spaghetti", "penne", "wrap", "bagel", "couscous", "crackers", "flour", "oats"],
  };

  const allExcludedIngredients = [
    ...excludedIngredientsLower,
    ...(dietaryFilter && dietaryExclusions[dietaryFilter] ? dietaryExclusions[dietaryFilter] : []),
  ];

  let filteredMeals = meals.filter((meal) => {
    // Exclude by meal ID
    if (excludedMealIdSet.has(meal.id)) return false;

    // Exclude by ingredient name
    if (allExcludedIngredients.length > 0) {
      const mealIngredients = meal.ingredients.map((i) => i.ingredient.name.toLowerCase());
      for (const excluded of allExcludedIngredients) {
        if (mealIngredients.some((ing) => ing.includes(excluded))) return false;
      }
    }

    return true;
  });

  if (filteredMeals.length === 0) {
    return { days: [], weeklyAverage: { calories: 0, protein: 0, carbs: 0, fat: 0 } };
  }

  const usedRecently = new Map<string, number>();
  const days: DayPlan[] = [];

  for (let day = 0; day < 7; day++) {
    let bestMeals: DayPlan["meals"] = [];
    let bestDiff = Infinity;

    for (let attempt = 0; attempt < 3; attempt++) {
      const candidate = buildDay(filteredMeals, dailyCalories, new Map(usedRecently), day, lockedMeals, likedIngredients, mealsPerDay);
      const totalCal = candidate.reduce((s, m) => s + m.meal.calories, 0);
      const diff = Math.abs(totalCal - dailyCalories);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestMeals = candidate;
      }
    }

    for (const m of bestMeals) {
      usedRecently.set(m.meal.id, day);
    }

    // Sort: breakfast, lunch, dinner, snacks
    const slotOrder: Slot[] = ["breakfast", "lunch", "dinner", "snack"];
    bestMeals.sort((a, b) => slotOrder.indexOf(a.slot) - slotOrder.indexOf(b.slot));

    const dayTotals = bestMeals.reduce(
      (acc, m) => ({
        calories: acc.calories + m.meal.calories,
        protein: acc.protein + m.meal.protein,
        carbs: acc.carbs + m.meal.carbs,
        fat: acc.fat + m.meal.fat,
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );

    days.push({
      dayNumber: day + 1,
      dayName: DAY_NAMES[day],
      meals: bestMeals,
      totals: {
        calories: Math.round(dayTotals.calories),
        protein: Math.round(dayTotals.protein),
        carbs: Math.round(dayTotals.carbs),
        fat: Math.round(dayTotals.fat),
      },
    });
  }

  const weeklyAverage = {
    calories: Math.round(days.reduce((s, d) => s + d.totals.calories, 0) / 7),
    protein: Math.round(days.reduce((s, d) => s + d.totals.protein, 0) / 7),
    carbs: Math.round(days.reduce((s, d) => s + d.totals.carbs, 0) / 7),
    fat: Math.round(days.reduce((s, d) => s + d.totals.fat, 0) / 7),
  };

  return { days, weeklyAverage };
}
