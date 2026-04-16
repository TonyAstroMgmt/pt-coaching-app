"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ExerciseData } from "@/types";

const ALL_TAGS = [
  "chest", "back", "shoulders", "biceps", "triceps", "forearms",
  "quads", "hamstrings", "glutes", "calves", "core", "full body",
  "compound", "isolation", "cardio", "stretching",
];

export default function ExercisesPage() {
  const [exercises, setExercises] = useState<ExerciseData[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeTag, setActiveTag] = useState("");

  useEffect(() => {
    async function fetchExercises() {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (activeTag) params.set("tag", activeTag);
      const res = await fetch(`/api/exercises?${params}`);
      const data = await res.json();
      setExercises(data);
      setLoading(false);
    }
    const timeout = setTimeout(fetchExercises, 300); // debounce search
    return () => clearTimeout(timeout);
  }, [search, activeTag]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[var(--text-primary)]">Exercise Library</h1>
          <p className="mt-1 text-[var(--text-secondary)]">Exercises with videos, descriptions, and muscle group tags</p>
        </div>
        <Link href="/exercises/new" className="neon-btn inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm">
          + Add Exercise
        </Link>
      </div>

      {/* Search */}
      <div className="mb-4">
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Search exercises..."
          className="w-full rounded-lg border neon-input px-4 py-2.5 sm:max-w-sm" />
      </div>

      {/* Tag filters */}
      <div className="mb-6 flex flex-wrap gap-2">
        <button onClick={() => setActiveTag("")}
          className={`rounded-full px-3 py-1 text-xs font-medium transition ${
            !activeTag ? "bg-[var(--accent)] text-white" : "bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--accent-text)]"
          }`}>
          All
        </button>
        {ALL_TAGS.map((tag) => (
          <button key={tag} onClick={() => setActiveTag(activeTag === tag ? "" : tag)}
            className={`rounded-full px-3 py-1 text-xs font-medium capitalize transition ${
              activeTag === tag ? "bg-[var(--accent)] text-white" : "bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--accent-text)]"
            }`}>
            {tag}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => <div key={i} className="h-48 animate-pulse rounded-xl bg-[var(--bg-surface)]" />)}
        </div>
      ) : exercises.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-lg text-[var(--text-muted)]">{search || activeTag ? "No exercises match your filters." : "No exercises yet."}</p>
          <Link href="/exercises/new" className="mt-4 inline-block text-sm font-medium text-[var(--accent-text)]">
            Add your first exercise &rarr;
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {exercises.map((ex) => (
            <Link key={ex.id} href={`/exercises/${ex.id}`}
              className="glow-card group rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5 transition">
              {/* Video thumbnail */}
              {ex.videoUrl ? (
                <div className="mb-3 aspect-video overflow-hidden rounded-lg bg-[var(--bg-surface)]">
                  {(() => {
                    const match = ex.videoUrl!.match(
                      /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
                    );
                    return match ? (
                      <img src={`https://img.youtube.com/vi/${match[1]}/mqdefault.jpg`}
                        alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[var(--text-muted)]">Video</div>
                    );
                  })()}
                </div>
              ) : ex.videoFile ? (
                <div className="mb-3 aspect-video overflow-hidden rounded-lg bg-[var(--bg-surface)]">
                  <video src={ex.videoFile} className="h-full w-full object-cover" muted />
                </div>
              ) : null}

              <h3 className="font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-text)] transition">{ex.name}</h3>
              {ex.description && (
                <p className="mt-1 line-clamp-2 text-sm text-[var(--text-muted)]">{ex.description}</p>
              )}
              {ex.tags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {ex.tags.map((tag) => (
                    <span key={tag} className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-xs font-medium capitalize text-[var(--accent-text)]">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
