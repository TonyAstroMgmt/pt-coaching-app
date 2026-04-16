"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type IngredientRow = { name: string; quantity: string };

type MealFormProps = {
  initialData?: {
    id?: string;
    name: string;
    description: string;
    imageUrl: string;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    category: string;
    ingredients: IngredientRow[];
  };
};

export default function MealForm({ initialData }: MealFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [name, setName] = useState(initialData?.name ?? "");
  const [description, setDescription] = useState(initialData?.description ?? "");
  const [calories, setCalories] = useState(initialData?.calories ?? 0);
  const [protein, setProtein] = useState(initialData?.protein ?? 0);
  const [carbs, setCarbs] = useState(initialData?.carbs ?? 0);
  const [fat, setFat] = useState(initialData?.fat ?? 0);
  const [category, setCategory] = useState(initialData?.category ?? "dinner");
  const [imageUrl, setImageUrl] = useState(initialData?.imageUrl ?? "");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState(initialData?.imageUrl ?? "");
  const [ingredients, setIngredients] = useState<IngredientRow[]>(
    initialData?.ingredients ?? [{ name: "", quantity: "" }]
  );

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  }

  function addIngredient() {
    setIngredients([...ingredients, { name: "", quantity: "" }]);
  }

  function removeIngredient(index: number) {
    setIngredients(ingredients.filter((_, i) => i !== index));
  }

  function updateIngredient(index: number, field: "name" | "quantity", value: string) {
    const updated = [...ingredients];
    updated[index][field] = value;
    setIngredients(updated);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      let finalImageUrl = imageUrl;

      if (imageFile) {
        const formData = new FormData();
        formData.append("file", imageFile);
        const uploadRes = await fetch("/api/upload", { method: "POST", body: formData });
        if (!uploadRes.ok) {
          const err = await uploadRes.json();
          throw new Error(err.error || "Failed to upload image");
        }
        const { url } = await uploadRes.json();
        finalImageUrl = url;
      }

      const body = {
        name, description, imageUrl: finalImageUrl,
        calories, protein, carbs, fat, category,
        ingredients: ingredients.filter((i) => i.name.trim()),
      };

      const url = initialData?.id ? `/api/meals/${initialData.id}` : "/api/meals";
      const method = initialData?.id ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to save meal");
      }

      const meal = await res.json();
      router.push(`/meals/${meal.id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  const inputClass = "w-full rounded-lg border neon-input px-3 py-2";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-lg bg-red-500/10 p-4 text-sm text-red-400">{error}</div>
      )}

      <div>
        <label className="mb-1 block text-sm font-medium text-[var(--text-secondary)]">Meal Name *</label>
        <input type="text" required value={name} onChange={(e) => setName(e.target.value)}
          className={inputClass} placeholder="e.g. Chicken & Rice Bowl" />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-[var(--text-secondary)]">Description</label>
        <textarea value={description} onChange={(e) => setDescription(e.target.value)}
          rows={3} className={inputClass} placeholder="A brief description of the meal..." />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-[var(--text-secondary)]">Category</label>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputClass}>
          <option value="breakfast">Breakfast</option>
          <option value="lunch">Lunch</option>
          <option value="dinner">Dinner</option>
          <option value="snack">Snack</option>
        </select>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-[var(--text-secondary)]">Meal Photo</label>
        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageChange}
          className="w-full text-sm text-[var(--text-secondary)] file:mr-4 file:rounded-lg file:border-0 file:bg-[var(--accent-soft)] file:px-4 file:py-2 file:text-sm file:font-medium file:text-[var(--accent-text)] hover:file:bg-[var(--accent-soft)]" />
        {imagePreview && (
          <img src={imagePreview} alt="Preview" className="mt-2 h-48 w-full rounded-lg object-cover" />
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: "Calories *", value: calories, set: setCalories, step: "1" },
          { label: "Protein (g) *", value: protein, set: setProtein, step: "0.1" },
          { label: "Carbs (g) *", value: carbs, set: setCarbs, step: "0.1" },
          { label: "Fat (g) *", value: fat, set: setFat, step: "0.1" },
        ].map((field) => (
          <div key={field.label}>
            <label className="mb-1 block text-sm font-medium text-[var(--text-secondary)]">{field.label}</label>
            <input type="number" required min="0" step={field.step}
              value={field.value || ""}
              onChange={(e) => field.set(parseFloat(e.target.value) || 0)}
              className={inputClass} />
          </div>
        ))}
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-[var(--text-secondary)]">Ingredients</label>
        <div className="space-y-2">
          {ingredients.map((ing, i) => (
            <div key={i} className="flex gap-2">
              <input type="text" value={ing.name}
                onChange={(e) => updateIngredient(i, "name", e.target.value)}
                placeholder="Ingredient name" className={`flex-1 ${inputClass} text-sm`} />
              <input type="text" value={ing.quantity}
                onChange={(e) => updateIngredient(i, "quantity", e.target.value)}
                placeholder="e.g. 200g" className={`w-32 ${inputClass} text-sm`} />
              {ingredients.length > 1 && (
                <button type="button" onClick={() => removeIngredient(i)}
                  className="rounded-lg px-2 text-[var(--text-muted)] hover:text-red-400">
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          ))}
        </div>
        <button type="button" onClick={addIngredient}
          className="mt-2 text-sm font-medium text-[var(--accent-text)] hover:text-[var(--accent-text)]">
          + Add Ingredient
        </button>
      </div>

      <button type="submit" disabled={loading}
        className="neon-btn w-full rounded-lg py-3 text-sm disabled:opacity-50">
        {loading ? "Saving..." : initialData?.id ? "Update Meal" : "Add Meal"}
      </button>
    </form>
  );
}
