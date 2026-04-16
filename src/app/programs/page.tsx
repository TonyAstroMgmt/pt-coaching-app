"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ProgramWithDetails } from "@/types";

export default function ProgramsPage() {
  const [programs, setPrograms] = useState<ProgramWithDetails[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/programs").then((r) => r.json()).then((data) => {
      setPrograms(data);
      setLoading(false);
    });
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[var(--text-primary)]">Programs</h1>
          <p className="mt-1 text-[var(--text-secondary)]">Build and manage workout programs</p>
        </div>
        <Link href="/programs/new" className="neon-btn inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm">
          + Create Program
        </Link>
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(3)].map((_, i) => <div key={i} className="h-48 animate-pulse rounded-xl bg-[var(--bg-surface)]" />)}
        </div>
      ) : programs.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-lg text-[var(--text-muted)]">No programs yet.</p>
          <Link href="/programs/new" className="mt-4 inline-block text-sm font-medium text-[var(--accent-text)]">
            Create your first program &rarr;
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {programs.map((program) => {
            const totalDays = program.days.length;
            const totalExercises = program.days.reduce((s, d) => s + d.exercises.length, 0);

            return (
              <Link key={program.id} href={`/programs/${program.id}`}
                className="glow-card group rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-6 transition">
                <h3 className="text-lg font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-text)] transition">
                  {program.name}
                </h3>
                {program.description && (
                  <p className="mt-1 line-clamp-2 text-sm text-[var(--text-muted)]">{program.description}</p>
                )}
                <div className="mt-4 flex gap-3">
                  <span className="rounded-full bg-blue-500/10 px-2.5 py-0.5 text-xs font-medium text-blue-400">
                    {totalDays} days
                  </span>
                  <span className="rounded-full bg-purple-500/10 px-2.5 py-0.5 text-xs font-medium text-purple-400">
                    {totalExercises} exercises
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
