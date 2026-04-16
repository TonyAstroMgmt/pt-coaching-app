"use client";

import { useState, useEffect, useCallback } from "react";
import { ClientProgramData, ProgramDayType } from "@/types";

type SetInput = {
  setNumber: number;
  weight: string;
  reps: string;
  completed: boolean;
};

type ExerciseInput = {
  exerciseName: string;
  exerciseId: string | null;
  order: number;
  sets: SetInput[];
  lastSession: string | null;
};

type WorkoutLoggerProps = {
  clientId: string;
  assignedPrograms: ClientProgramData[];
};

function todayDateString(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function WorkoutLogger({ clientId, assignedPrograms }: WorkoutLoggerProps) {
  const [selectedDayId, setSelectedDayId] = useState<string>("custom");
  const [workoutName, setWorkoutName] = useState("");
  const [date, setDate] = useState(todayDateString());
  const [exercises, setExercises] = useState<ExerciseInput[]>([]);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  // Build a flat list of program days
  const programDays: { day: ProgramDayType; programName: string }[] = [];
  for (const ap of assignedPrograms) {
    if (ap.program?.days) {
      for (const day of ap.program.days) {
        programDays.push({ day, programName: ap.program.name });
      }
    }
  }

  const fetchHistory = useCallback(async (exerciseName: string): Promise<string | null> => {
    try {
      const res = await fetch(
        `/api/clients/${clientId}/exercise-history?exerciseName=${encodeURIComponent(exerciseName)}`
      );
      if (!res.ok) return null;
      const data = await res.json();
      if (!data || data.length === 0) return null;
      // Use the most recent entry
      const latest = data[0];
      if (!latest.sets || latest.sets.length === 0) return null;
      const parts = latest.sets.map(
        (s: { weight: number | null; reps: number | null }) =>
          `${s.weight ?? 0}kg x ${s.reps ?? 0}`
      );
      return `Last: ${parts.join(", ")}`;
    } catch {
      return null;
    }
  }, [clientId]);

  // When a program day is selected, pre-populate exercises
  useEffect(() => {
    if (selectedDayId === "custom") {
      setExercises([]);
      setWorkoutName("");
      return;
    }

    const match = programDays.find((pd) => pd.day.id === selectedDayId);
    if (!match) return;

    setWorkoutName(`${match.programName} - ${match.day.name}`);

    async function populate() {
      if (!match) return;
      const exInputs: ExerciseInput[] = [];
      for (const ex of match.day.exercises) {
        const history = await fetchHistory(ex.exerciseName);
        const sets: SetInput[] = Array.from({ length: ex.sets }, (_, i) => ({
          setNumber: i + 1,
          weight: "",
          reps: "",
          completed: true,
        }));
        exInputs.push({
          exerciseName: ex.exerciseName,
          exerciseId: ex.exerciseId ?? null,
          order: ex.order,
          sets,
          lastSession: history,
        });
      }
      setExercises(exInputs);
    }
    populate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDayId]);

  function addExercise() {
    setExercises((prev) => [
      ...prev,
      {
        exerciseName: "",
        exerciseId: null,
        order: prev.length + 1,
        sets: [{ setNumber: 1, weight: "", reps: "", completed: true }],
        lastSession: null,
      },
    ]);
  }

  function addSet(exIdx: number) {
    setExercises((prev) =>
      prev.map((ex, i) =>
        i === exIdx
          ? {
              ...ex,
              sets: [
                ...ex.sets,
                { setNumber: ex.sets.length + 1, weight: "", reps: "", completed: true },
              ],
            }
          : ex
      )
    );
  }

  function updateExerciseName(exIdx: number, name: string) {
    setExercises((prev) => prev.map((ex, i) => (i === exIdx ? { ...ex, exerciseName: name } : ex)));
  }

  function updateSet(exIdx: number, setIdx: number, field: keyof SetInput, value: string | boolean) {
    setExercises((prev) =>
      prev.map((ex, i) =>
        i === exIdx
          ? {
              ...ex,
              sets: ex.sets.map((s, j) => (j === setIdx ? { ...s, [field]: value } : s)),
            }
          : ex
      )
    );
  }

  async function handleLog() {
    if (!workoutName.trim() || exercises.length === 0) return;
    setSaving(true);
    setSuccess(false);

    const payload = {
      name: workoutName.trim(),
      date,
      programDayId: selectedDayId === "custom" ? null : selectedDayId,
      notes: null,
      exercises: exercises.map((ex, i) => ({
        exerciseName: ex.exerciseName,
        exerciseId: ex.exerciseId,
        order: i + 1,
        sets: ex.sets.map((s, j) => ({
          setNumber: j + 1,
          weight: s.weight ? Number(s.weight) : null,
          reps: s.reps ? Number(s.reps) : null,
          completed: s.completed,
        })),
      })),
    };

    try {
      const res = await fetch(`/api/clients/${clientId}/workouts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        setSuccess(true);
        setExercises([]);
        setWorkoutName("");
        setSelectedDayId("custom");
        setTimeout(() => setSuccess(false), 4000);
      }
    } catch {
      // silently ignore
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="glow-card rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-6">
      <h3 className="mb-4 text-sm font-medium uppercase tracking-wide text-[var(--text-muted)]">Log Workout</h3>

      {success && (
        <div className="mb-4 rounded-lg border border-green-500/30 bg-green-500/10 p-3 text-center text-sm font-medium text-green-400">
          Workout logged!
        </div>
      )}

      {/* Source selection */}
      <div className="mb-4 space-y-3">
        <div>
          <label className="mb-1 block text-xs text-[var(--text-muted)]">Source</label>
          <select
            value={selectedDayId}
            onChange={(e) => setSelectedDayId(e.target.value)}
            className="neon-input w-full rounded-lg border border-[var(--border)] bg-[var(--bg-hover)] px-4 py-2.5 text-sm text-[var(--text-primary)] outline-none transition focus:border-[var(--accent)]"
          >
            <option value="custom">Custom Workout</option>
            {programDays.map((pd) => (
              <option key={pd.day.id} value={pd.day.id}>
                {pd.programName} - {pd.day.name}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs text-[var(--text-muted)]">Workout Name</label>
            <input
              type="text"
              value={workoutName}
              onChange={(e) => setWorkoutName(e.target.value)}
              placeholder="e.g. Push Day"
              className="neon-input w-full rounded-lg border border-[var(--border)] bg-[var(--bg-hover)] px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] outline-none transition focus:border-[var(--accent)]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[var(--text-muted)]">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="neon-input w-full rounded-lg border border-[var(--border)] bg-[var(--bg-hover)] px-4 py-2.5 text-sm text-[var(--text-primary)] outline-none transition focus:border-[var(--accent)]"
            />
          </div>
        </div>
      </div>

      {/* Exercises */}
      <div className="space-y-4">
        {exercises.map((ex, exIdx) => (
          <div key={exIdx} className="rounded-lg border border-[var(--border)] bg-[var(--bg-hover)] p-4">
            <div className="mb-2">
              {selectedDayId === "custom" ? (
                <input
                  type="text"
                  value={ex.exerciseName}
                  onChange={(e) => updateExerciseName(exIdx, e.target.value)}
                  placeholder="Exercise name"
                  className="w-full border-b border-[var(--border)] bg-transparent pb-1 text-sm font-semibold text-[var(--text-primary)] placeholder-[var(--text-muted)] outline-none focus:border-[var(--accent)]"
                />
              ) : (
                <p className="text-sm font-semibold text-[var(--accent-text)]">{ex.exerciseName}</p>
              )}
              {ex.lastSession && (
                <p className="mt-1 text-xs text-[var(--text-muted)]">{ex.lastSession}</p>
              )}
            </div>

            {/* Sets header */}
            <div className="mb-1 grid grid-cols-[40px_1fr_1fr_40px] gap-2 text-xs text-[var(--text-muted)]">
              <span>Set</span>
              <span>Weight (kg)</span>
              <span>Reps</span>
              <span className="text-center">{"\u2713"}</span>
            </div>

            {/* Sets */}
            {ex.sets.map((set, setIdx) => (
              <div key={setIdx} className="mb-1 grid grid-cols-[40px_1fr_1fr_40px] items-center gap-2">
                <span className="text-sm text-[var(--text-muted)]">{set.setNumber}</span>
                <input
                  type="number"
                  value={set.weight}
                  onChange={(e) => updateSet(exIdx, setIdx, "weight", e.target.value)}
                  placeholder="0"
                  className="rounded border border-[var(--border)] bg-[var(--bg-card)] px-2 py-1.5 text-sm text-[var(--text-primary)] placeholder-[var(--text-faint)] outline-none focus:border-[var(--accent)]"
                />
                <input
                  type="number"
                  value={set.reps}
                  onChange={(e) => updateSet(exIdx, setIdx, "reps", e.target.value)}
                  placeholder="0"
                  className="rounded border border-[var(--border)] bg-[var(--bg-card)] px-2 py-1.5 text-sm text-[var(--text-primary)] placeholder-[var(--text-faint)] outline-none focus:border-[var(--accent)]"
                />
                <div className="flex justify-center">
                  <input
                    type="checkbox"
                    checked={set.completed}
                    onChange={(e) => updateSet(exIdx, setIdx, "completed", e.target.checked)}
                    className="h-4 w-4 accent-[var(--accent)]"
                  />
                </div>
              </div>
            ))}

            <button
              onClick={() => addSet(exIdx)}
              className="mt-2 text-xs font-medium text-[var(--accent-text)] transition hover:text-[var(--accent-hover)]"
            >
              + Add Set
            </button>
          </div>
        ))}
      </div>

      {/* Add exercise + Log buttons */}
      <div className="mt-4 flex gap-2">
        <button
          onClick={addExercise}
          className="flex-1 rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] transition hover:border-[var(--accent)] hover:text-[var(--accent-text)]"
        >
          + Add Exercise
        </button>
        <button
          onClick={handleLog}
          disabled={saving || !workoutName.trim() || exercises.length === 0}
          className="neon-btn flex-1 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--accent-hover)] disabled:opacity-50"
        >
          {saving ? "Saving..." : "Log Workout"}
        </button>
      </div>
    </div>
  );
}
