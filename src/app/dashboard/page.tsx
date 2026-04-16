"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { MealWithIngredients, ExerciseData, ProgramWithDetails, CheckInTemplateData, ClientData } from "@/types";

type Tab = "meals" | "exercises" | "programs" | "check-ins" | "clients";

export default function DashboardPage() {
  const [tab, setTab] = useState<Tab>("meals");
  const [meals, setMeals] = useState<MealWithIngredients[]>([]);
  const [exercises, setExercises] = useState<ExerciseData[]>([]);
  const [programs, setPrograms] = useState<ProgramWithDetails[]>([]);
  const [templates, setTemplates] = useState<CheckInTemplateData[]>([]);
  const [clients, setClients] = useState<ClientData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const fetchers: Record<Tab, () => Promise<void>> = {
      meals: async () => {
        const res = await fetch("/api/meals?limit=200");
        const data = await res.json();
        setMeals(data.meals ?? []);
      },
      exercises: async () => {
        const res = await fetch("/api/exercises");
        setExercises(await res.json());
      },
      programs: async () => {
        const res = await fetch("/api/programs");
        setPrograms(await res.json());
      },
      "check-ins": async () => {
        const res = await fetch("/api/check-ins");
        setTemplates(await res.json());
      },
      clients: async () => {
        const res = await fetch("/api/clients");
        setClients(await res.json());
      },
    };
    fetchers[tab]().finally(() => setLoading(false));
  }, [tab]);

  async function deleteItem(type: string, id: string) {
    if (!confirm(`Delete this ${type}?`)) return;
    const urls: Record<string, string> = {
      meal: `/api/meals/${id}`,
      exercise: `/api/exercises/${id}`,
      program: `/api/programs/${id}`,
      template: `/api/check-ins/${id}`,
      client: `/api/clients/${id}`,
    };
    await fetch(urls[type], { method: "DELETE" });
    if (type === "meal") setMeals((prev) => prev.filter((m) => m.id !== id));
    if (type === "exercise") setExercises((prev) => prev.filter((e) => e.id !== id));
    if (type === "program") setPrograms((prev) => prev.filter((p) => p.id !== id));
    if (type === "template") setTemplates((prev) => prev.filter((t) => t.id !== id));
    if (type === "client") setClients((prev) => prev.filter((c) => c.id !== id));
  }

  const tabs: { key: Tab; label: string; count: number; addHref: string; addLabel: string }[] = [
    { key: "meals", label: "Meals", count: meals.length, addHref: "/meals/new", addLabel: "+ Add Meal" },
    { key: "exercises", label: "Exercises", count: exercises.length, addHref: "/exercises/new", addLabel: "+ Add Exercise" },
    { key: "programs", label: "Programs", count: programs.length, addHref: "/programs/new", addLabel: "+ Create Program" },
    { key: "check-ins", label: "Check-Ins", count: templates.length, addHref: "/check-ins/new", addLabel: "+ New Template" },
    { key: "clients", label: "Clients", count: clients.length, addHref: "/clients/new", addLabel: "+ Add Client" },
  ];

  const activeTab = tabs.find((t) => t.key === tab)!;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-[var(--text-primary)]">Manage Content</h1>
        <p className="mt-1 text-[var(--text-secondary)]">View, edit, and delete all your content in one place</p>
      </div>

      {/* Tab bar */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                tab === t.key ? "bg-[var(--accent)] text-white" : "bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--accent-text)]"
              }`}>
              {t.label}
            </button>
          ))}
        </div>
        <Link href={activeTab.addHref} className="neon-btn rounded-lg px-4 py-2 text-center text-sm">
          {activeTab.addLabel}
        </Link>
      </div>

      {/* Content */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => <div key={i} className="h-14 animate-pulse rounded-lg bg-[var(--bg-surface)]" />)}
        </div>
      ) : (
        <>
          {/* Meals tab */}
          {tab === "meals" && (
            meals.length === 0 ? (
              <EmptyState label="meals" href="/meals/new" />
            ) : (
              <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg-card)]">
                <table className="w-full">
                  <thead className="border-b border-[var(--border)] bg-[var(--bg-surface)]/50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">Name</th>
                      <th className="hidden px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-[var(--text-muted)] sm:table-cell">Category</th>
                      <th className="hidden px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-[var(--text-muted)] md:table-cell">Calories</th>
                      <th className="hidden px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-[var(--text-muted)] lg:table-cell">P / C / F</th>
                      <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {meals.map((meal) => (
                      <tr key={meal.id} className="hover:bg-[var(--bg-surface)]/50 transition">
                        <td className="px-4 py-3">
                          <Link href={`/meals/${meal.id}`} className="font-medium text-[var(--text-primary)] hover:text-[var(--accent-text)]">{meal.name}</Link>
                        </td>
                        <td className="hidden px-4 py-3 text-sm capitalize text-[var(--text-muted)] sm:table-cell">{meal.category}</td>
                        <td className="hidden px-4 py-3 text-sm text-[var(--text-muted)] md:table-cell">{meal.calories} kcal</td>
                        <td className="hidden px-4 py-3 text-sm text-[var(--text-muted)] lg:table-cell">{meal.protein}g / {meal.carbs}g / {meal.fat}g</td>
                        <td className="px-4 py-3 text-right">
                          <button onClick={() => deleteItem("meal", meal.id)} className="text-sm text-red-400 hover:text-red-400">Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          )}

          {/* Exercises tab */}
          {tab === "exercises" && (
            exercises.length === 0 ? (
              <EmptyState label="exercises" href="/exercises/new" />
            ) : (
              <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg-card)]">
                <table className="w-full">
                  <thead className="border-b border-[var(--border)] bg-[var(--bg-surface)]/50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">Name</th>
                      <th className="hidden px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-[var(--text-muted)] sm:table-cell">Tags</th>
                      <th className="hidden px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-[var(--text-muted)] md:table-cell">Video</th>
                      <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {exercises.map((ex) => (
                      <tr key={ex.id} className="hover:bg-[var(--bg-surface)]/50 transition">
                        <td className="px-4 py-3">
                          <Link href={`/exercises/${ex.id}`} className="font-medium text-[var(--text-primary)] hover:text-[var(--accent-text)]">{ex.name}</Link>
                        </td>
                        <td className="hidden px-4 py-3 sm:table-cell">
                          <div className="flex flex-wrap gap-1">
                            {ex.tags.slice(0, 3).map((tag) => (
                              <span key={tag} className="rounded bg-[var(--accent-soft)] px-1.5 py-0.5 text-xs capitalize text-[var(--accent-text)]">{tag}</span>
                            ))}
                            {ex.tags.length > 3 && <span className="text-xs text-[var(--text-muted)]">+{ex.tags.length - 3}</span>}
                          </div>
                        </td>
                        <td className="hidden px-4 py-3 text-sm text-[var(--text-muted)] md:table-cell">
                          {ex.videoUrl || ex.videoFile ? (
                            <span className="text-[var(--accent-text)]">Yes</span>
                          ) : (
                            <span className="text-[var(--text-muted)]">No</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button onClick={() => deleteItem("exercise", ex.id)} className="text-sm text-red-400 hover:text-red-400">Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          )}

          {/* Programs tab */}
          {tab === "programs" && (
            programs.length === 0 ? (
              <EmptyState label="programs" href="/programs/new" />
            ) : (
              <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg-card)]">
                <table className="w-full">
                  <thead className="border-b border-[var(--border)] bg-[var(--bg-surface)]/50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">Name</th>
                      <th className="hidden px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-[var(--text-muted)] sm:table-cell">Days</th>
                      <th className="hidden px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-[var(--text-muted)] lg:table-cell">Exercises</th>
                      <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {programs.map((prog) => {
                      const totalDays = prog.days.length;
                      const totalEx = prog.days.reduce((s, d) => s + d.exercises.length, 0);
                      return (
                        <tr key={prog.id} className="hover:bg-[var(--bg-surface)]/50 transition">
                          <td className="px-4 py-3">
                            <Link href={`/programs/${prog.id}`} className="font-medium text-[var(--text-primary)] hover:text-[var(--accent-text)]">{prog.name}</Link>
                          </td>
                          <td className="hidden px-4 py-3 text-sm text-[var(--text-muted)] sm:table-cell">{totalDays} days</td>
                          <td className="hidden px-4 py-3 text-sm text-[var(--text-muted)] lg:table-cell">{totalEx} exercises</td>
                          <td className="px-4 py-3 text-right">
                            <button onClick={() => deleteItem("program", prog.id)} className="text-sm text-red-400 hover:text-red-400">Delete</button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )
          )}

          {/* Check-ins tab */}
          {tab === "check-ins" && (
            templates.length === 0 ? (
              <EmptyState label="check-in templates" href="/check-ins/new" />
            ) : (
              <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg-card)]">
                <table className="w-full">
                  <thead className="border-b border-[var(--border)] bg-[var(--bg-surface)]/50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">Name</th>
                      <th className="hidden px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-[var(--text-muted)] sm:table-cell">Fields</th>
                      <th className="hidden px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-[var(--text-muted)] md:table-cell">Description</th>
                      <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {templates.map((tmpl) => (
                      <tr key={tmpl.id} className="hover:bg-[var(--bg-surface)]/50 transition">
                        <td className="px-4 py-3">
                          <Link href={`/check-ins/${tmpl.id}/submissions`} className="font-medium text-[var(--text-primary)] hover:text-[var(--accent-text)]">{tmpl.name}</Link>
                        </td>
                        <td className="hidden px-4 py-3 text-sm text-[var(--text-muted)] sm:table-cell">{tmpl.fields.length} fields</td>
                        <td className="hidden px-4 py-3 text-sm text-[var(--text-muted)] md:table-cell">
                          <span className="line-clamp-1">{tmpl.description || "-"}</span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button onClick={() => deleteItem("template", tmpl.id)} className="text-sm text-red-400 hover:text-red-400">Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          )}

          {/* Clients tab */}
          {tab === "clients" && (
            clients.length === 0 ? (
              <EmptyState label="clients" href="/clients/new" />
            ) : (
              <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg-card)]">
                <table className="w-full">
                  <thead className="border-b border-[var(--border)] bg-[var(--bg-surface)]/50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">Name</th>
                      <th className="hidden px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-[var(--text-muted)] sm:table-cell">Email</th>
                      <th className="hidden px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-[var(--text-muted)] md:table-cell">Status</th>
                      <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {clients.map((client) => (
                      <tr key={client.id} className="hover:bg-[var(--bg-surface)]/50 transition">
                        <td className="px-4 py-3">
                          <Link href={`/clients/${client.id}`} className="font-medium text-[var(--text-primary)] hover:text-[var(--accent-text)]">
                            {client.firstName} {client.lastName}
                          </Link>
                        </td>
                        <td className="hidden px-4 py-3 text-sm text-[var(--text-muted)] sm:table-cell">{client.email}</td>
                        <td className="hidden px-4 py-3 text-sm md:table-cell">
                          <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                            client.inviteStatus === "ACCEPTED" ? "bg-[var(--accent-soft)] text-[var(--accent-text)]" :
                            client.inviteStatus === "SENT" ? "bg-blue-500/100/10 text-blue-400" :
                            "bg-yellow-500/10 text-yellow-300"
                          }`}>
                            {client.inviteStatus === "ACCEPTED" ? "Active" : client.inviteStatus === "SENT" ? "Invited" : "Pending"}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button onClick={() => deleteItem("client", client.id)} className="text-sm text-red-400 hover:text-red-400">Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          )}
        </>
      )}
    </div>
  );
}

function EmptyState({ label, href }: { label: string; href: string }) {
  return (
    <div className="py-20 text-center">
      <p className="text-lg text-[var(--text-muted)]">No {label} yet.</p>
      <Link href={href} className="mt-4 inline-block text-sm font-medium text-[var(--accent-text)]">
        Add your first one &rarr;
      </Link>
    </div>
  );
}
