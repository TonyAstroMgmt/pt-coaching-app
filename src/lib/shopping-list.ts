import { MealPlan, ShoppingListItem } from "@/types";

/**
 * Parse a quantity string like "200g", "2 tbsp", "1/2", "1 large" into
 * a numeric amount and a unit. Returns null if unparseable.
 */
function parseQuantity(q: string): { amount: number; unit: string } | null {
  const trimmed = q.trim().toLowerCase();

  // Handle fractions like "1/2"
  const fractionMatch = trimmed.match(/^(\d+)\/(\d+)\s*(.*)$/);
  if (fractionMatch) {
    const amount = parseInt(fractionMatch[1]) / parseInt(fractionMatch[2]);
    const unit = fractionMatch[3].trim() || "x";
    return { amount, unit };
  }

  // Handle "1 1/2" mixed fractions
  const mixedMatch = trimmed.match(/^(\d+)\s+(\d+)\/(\d+)\s*(.*)$/);
  if (mixedMatch) {
    const whole = parseInt(mixedMatch[1]);
    const frac = parseInt(mixedMatch[2]) / parseInt(mixedMatch[3]);
    const unit = mixedMatch[4].trim() || "x";
    return { amount: whole + frac, unit };
  }

  // Handle standard "200g", "2 tbsp", "100ml", "3 rashers"
  const standardMatch = trimmed.match(/^([\d.]+)\s*(.+)$/);
  if (standardMatch) {
    const amount = parseFloat(standardMatch[1]);
    const unit = standardMatch[2].trim();
    if (!isNaN(amount)) return { amount, unit };
  }

  // Handle just a number like "2" or "6"
  const justNumber = trimmed.match(/^(\d+)$/);
  if (justNumber) {
    return { amount: parseInt(justNumber[1]), unit: "x" };
  }

  return null;
}

/**
 * Normalise unit names so "g" and "grams" merge, etc.
 */
function normaliseUnit(unit: string): string {
  const u = unit.toLowerCase().trim();
  const map: Record<string, string> = {
    gram: "g", grams: "g",
    ml: "ml", millilitres: "ml", milliliters: "ml",
    tbsp: "tbsp", tablespoon: "tbsp", tablespoons: "tbsp",
    tsp: "tsp", teaspoon: "tsp", teaspoons: "tsp",
    cup: "cup", cups: "cup",
    tin: "tin", tins: "tin",
    slice: "slice", slices: "slice",
    rasher: "rasher", rashers: "rasher",
    clove: "clove", cloves: "clove",
    spray: "spray", sprays: "spray",
  };
  return map[u] ?? u;
}

/**
 * Format a combined quantity nicely.
 */
function formatQuantity(amount: number, unit: string): string {
  // Clean up the number: show integer if whole, otherwise 1 decimal
  const numStr = Number.isInteger(amount) ? String(amount) : amount.toFixed(1);

  if (unit === "x") return numStr;
  if (unit === "to taste") return "to taste";

  // Add space between number and unit for readability
  const needsSpace = !["g", "ml", "kg", "l"].includes(unit);
  return needsSpace ? `${numStr} ${unit}` : `${numStr}${unit}`;
}

export function generateShoppingList(plan: MealPlan): ShoppingListItem[] {
  const ingredientMap = new Map<
    string,
    {
      parsed: Map<string, number>; // unit -> total amount
      unparsed: string[];          // quantities we couldn't parse
      mealNames: Set<string>;
    }
  >();

  for (const day of plan.days) {
    for (const { meal } of day.meals) {
      for (const mi of meal.ingredients) {
        const name = mi.ingredient.name.toLowerCase();

        if (!ingredientMap.has(name)) {
          ingredientMap.set(name, {
            parsed: new Map(),
            unparsed: [],
            mealNames: new Set(),
          });
        }

        const entry = ingredientMap.get(name)!;
        entry.mealNames.add(meal.name);

        const qty = parseQuantity(mi.quantity);
        if (qty) {
          const normUnit = normaliseUnit(qty.unit);
          entry.parsed.set(normUnit, (entry.parsed.get(normUnit) ?? 0) + qty.amount);
        } else {
          // Can't parse — store as-is (e.g. "to taste", "handful")
          if (!entry.unparsed.includes(mi.quantity.toLowerCase())) {
            entry.unparsed.push(mi.quantity.toLowerCase());
          }
        }
      }
    }
  }

  const items: ShoppingListItem[] = [];
  for (const [ingredientName, data] of ingredientMap) {
    // Build a single condensed quantity string
    const parts: string[] = [];

    for (const [unit, amount] of data.parsed) {
      parts.push(formatQuantity(amount, unit));
    }
    for (const u of data.unparsed) {
      parts.push(u);
    }

    items.push({
      ingredientName: ingredientName.charAt(0).toUpperCase() + ingredientName.slice(1),
      quantity: parts.join(", "),
      mealCount: data.mealNames.size,
    });
  }

  items.sort((a, b) => a.ingredientName.localeCompare(b.ingredientName));
  return items;
}
