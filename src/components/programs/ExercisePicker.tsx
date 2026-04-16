"use client";

import { useState, useEffect, useRef } from "react";
import { ExerciseData } from "@/types";

type Props = {
  value: string;
  exerciseId: string | null;
  onChange: (name: string, exerciseId: string | null) => void;
};

export default function ExercisePicker({ value, exerciseId, onChange }: Props) {
  const [query, setQuery] = useState(value);
  const [results, setResults] = useState<ExerciseData[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on click outside
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // Search exercises when query changes
  useEffect(() => {
    if (!open || query.length < 1) {
      setResults([]);
      return;
    }
    setLoading(true);
    const timeout = setTimeout(() => {
      fetch(`/api/exercises?search=${encodeURIComponent(query)}`)
        .then((r) => r.json())
        .then((data) => { setResults(data); setLoading(false); })
        .catch(() => setLoading(false));
    }, 200);
    return () => clearTimeout(timeout);
  }, [query, open]);

  // Also fetch all on initial open
  useEffect(() => {
    if (open && query.length === 0) {
      setLoading(true);
      fetch("/api/exercises")
        .then((r) => r.json())
        .then((data) => { setResults(data); setLoading(false); })
        .catch(() => setLoading(false));
    }
  }, [open, query.length]);

  function selectExercise(ex: ExerciseData) {
    setQuery(ex.name);
    onChange(ex.name, ex.id);
    setOpen(false);
  }

  function useCustomName() {
    onChange(query, null);
    setOpen(false);
  }

  return (
    <div ref={ref} className="relative">
      <input
        type="text"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          onChange(e.target.value, exerciseId);
          if (!open) setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        placeholder="Search exercises or type custom name"
        className="w-full rounded border neon-input px-2 py-1 text-sm"
      />

      {/* Linked indicator */}
      {exerciseId && (
        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-[var(--accent-text)]">linked</span>
      )}

      {open && (
        <div className="absolute left-0 top-full z-50 mt-1 max-h-60 w-full overflow-y-auto rounded-lg border border-[var(--border)] bg-[var(--bg-card)] shadow-lg">
          {loading && (
            <div className="px-3 py-2 text-xs text-[var(--text-muted)]">Searching...</div>
          )}

          {results.map((ex) => (
            <button
              key={ex.id}
              type="button"
              onClick={() => selectExercise(ex)}
              className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-[var(--bg-surface)] transition"
            >
              <div className="flex-1 min-w-0">
                <div className="font-medium text-[var(--text-primary)] truncate">{ex.name}</div>
                {ex.tags.length > 0 && (
                  <div className="flex gap-1 mt-0.5">
                    {ex.tags.slice(0, 3).map((tag) => (
                      <span key={tag} className="text-xs text-[var(--accent-text)] capitalize">{tag}</span>
                    ))}
                  </div>
                )}
              </div>
              {ex.videoUrl || ex.videoFile ? (
                <span className="text-xs text-[var(--text-muted)]">video</span>
              ) : null}
            </button>
          ))}

          {query.trim() && (
            <button
              type="button"
              onClick={useCustomName}
              className="flex w-full items-center gap-2 border-t border-[var(--border)] px-3 py-2 text-left text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--accent-text)] transition"
            >
              Use &quot;{query}&quot; as custom exercise
            </button>
          )}

          {!loading && results.length === 0 && !query.trim() && (
            <div className="px-3 py-2 text-xs text-[var(--text-muted)]">
              No exercises in library yet. Type a name to use as custom.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
