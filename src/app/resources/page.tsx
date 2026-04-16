"use client";

import Link from "next/link";

const resources = [
  { title: "Meal Prep Ideas", description: "Browse our curated collection of meal prep recipes with full macros and ingredients.", href: "/meals", color: "border-[var(--accent)] hover:border-[var(--accent)]" },
  { title: "TDEE Calculator", description: "Calculate your Total Daily Energy Expenditure and find out how many calories you need.", href: "/calculator", color: "border-blue-500/20 hover:border-blue-500/40" },
  { title: "Weekly Meal Plans", description: "Get a personalised 7-day meal plan that matches your calorie and macro targets.", href: "/meal-plan", color: "border-purple-500/20 hover:border-purple-500/40" },
  { title: "Shopping Lists", description: "Automatically generated shopping lists based on your weekly meal plan.", href: "/shopping-list", color: "border-orange-500/20 hover:border-orange-500/40" },
];

const tips = [
  { title: "Meal Prep Basics", content: "Set aside 2-3 hours on a Sunday to prep your meals for the week. Cook proteins in bulk, prepare grains, and chop vegetables ahead of time." },
  { title: "Hitting Your Protein Target", content: "Aim for a protein source at every meal. Good options include chicken breast, lean mince, Greek yoghurt, eggs, and protein powder." },
  { title: "Staying Hydrated", content: "Aim for at least 2-3 litres of water per day. More if you are active or training hard. Keep a water bottle with you throughout the day." },
  { title: "Sleep and Recovery", content: "Aim for 7-9 hours of quality sleep per night. Sleep is crucial for muscle recovery, hormone regulation, and overall health." },
  { title: "Tracking Your Progress", content: "Take progress photos, track your weight weekly, and monitor your strength in the gym. Use these data points to adjust your nutrition and training." },
  { title: "Consistency Over Perfection", content: "You do not need to be perfect every day. Aim for consistency over the week. An 80/20 approach is sustainable and effective long term." },
];

export default function ResourcesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-2 text-3xl font-bold text-[var(--text-primary)]">Resources</h1>
      <p className="mb-8 text-[var(--text-secondary)]">Helpful tools and information to support your fitness journey</p>

      <div className="mb-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {resources.map((r) => (
          <Link key={r.title} href={r.href}
            className={`glow-card rounded-xl border bg-[var(--bg-card)] p-5 transition ${r.color}`}>
            <h3 className="mb-2 font-semibold text-[var(--accent-text)]">{r.title}</h3>
            <p className="text-sm text-[var(--text-secondary)]">{r.description}</p>
          </Link>
        ))}
      </div>

      <h2 className="mb-6 text-2xl font-bold text-[var(--text-primary)]">Tips & Guidance</h2>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {tips.map((tip) => (
          <div key={tip.title} className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-6">
            <h3 className="mb-2 font-semibold text-[var(--text-primary)]">{tip.title}</h3>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{tip.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
