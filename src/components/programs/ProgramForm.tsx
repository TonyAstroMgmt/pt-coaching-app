"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ExercisePicker from "./ExercisePicker";

type Exercise = { exerciseName: string; exerciseId: string | null; sets: number; reps: string; restSeconds: number; notes: string };
type Day = { name: string; exercises: Exercise[] };

const emptyExercise = (): Exercise => ({ exerciseName: "", exerciseId: null, sets: 3, reps: "10", restSeconds: 60, notes: "" });
const emptyDay = (): Day => ({ name: "", exercises: [emptyExercise()] });

export default function ProgramForm() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [days, setDays] = useState<Day[]>([emptyDay()]);

  function addDay() {
    setDays([...days, emptyDay()]);
  }

  function removeDay(dayIdx: number) {
    const d = [...days];
    d.splice(dayIdx, 1);
    setDays(d);
  }

  function updateDayName(dayIdx: number, val: string) {
    const d = [...days];
    d[dayIdx].name = val;
    setDays(d);
  }

  function addExercise(dayIdx: number) {
    const d = [...days];
    d[dayIdx].exercises.push(emptyExercise());
    setDays(d);
  }

  function removeExercise(dayIdx: number, exIdx: number) {
    const d = [...days];
    d[dayIdx].exercises.splice(exIdx, 1);
    setDays(d);
  }

  function updateExercisePick(dayIdx: number, exIdx: number, exerciseName: string, exerciseId: string | null) {
    const d = [...days];
    d[dayIdx].exercises[exIdx].exerciseName = exerciseName;
    d[dayIdx].exercises[exIdx].exerciseId = exerciseId;
    setDays(d);
  }

  function updateExerciseField(dayIdx: number, exIdx: number, field: "sets" | "reps" | "restSeconds" | "notes", val: string | number) {
    const d = [...days];
    (d[dayIdx].exercises[exIdx] as Record<string, string | number>)[field] = val;
    setDays(d);
  }

  function moveExercise(dayIdx: number, exIdx: number, dir: -1 | 1) {
    const d = [...days];
    const exercises = d[dayIdx].exercises;
    const newIdx = exIdx + dir;
    if (newIdx < 0 || newIdx >= exercises.length) return;
    [exercises[exIdx], exercises[newIdx]] = [exercises[newIdx], exercises[exIdx]];
    setDays(d);
  }

  async function handleSubmit() {
    setLoading(true); setError("");
    try {
      const body = {
        name, description,
        days: days.map((day, di) => ({
          dayNumber: di + 1,
          name: day.name || `Day ${di + 1}`,
          exercises: day.exercises.filter(e => e.exerciseName.trim()).map((ex, ei) => ({
            order: ei + 1,
            exerciseName: ex.exerciseName,
            exerciseId: ex.exerciseId || null,
            sets: ex.sets,
            reps: ex.reps,
            restSeconds: ex.restSeconds || null,
            notes: ex.notes || null,
          })),
        })),
      };

      const res = await fetch("/api/programs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) throw new Error("Failed to create program");
      const program = await res.json();
      router.push(`/programs/${program.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  const inputClass = "w-full rounded-lg border neon-input px-3 py-2";

  if (step === 1) {
    return (
      <div className="space-y-6">
        <div>
          <label className="mb-1 block text-sm font-medium text-[var(--text-secondary)]">Program Name *</label>
          <input type="text" required value={name} onChange={(e) => setName(e.target.value)}
            className={inputClass} placeholder="e.g. 12-Week Strength Program" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-[var(--text-secondary)]">Description</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)}
            rows={3} className={inputClass} placeholder="What is this program about?" />
        </div>
        <button onClick={() => setStep(2)} disabled={!name.trim()}
          className="neon-btn w-full rounded-lg py-3 text-sm disabled:opacity-50">
          Next: Build Workouts
        </button>
      </div>
    );
  }

  if (step === 2) {
    return (
      <div className="space-y-6">
        {error && <div className="rounded-lg bg-red-500/10 p-4 text-sm text-red-400">{error}</div>}

        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[var(--text-primary)]">{name}</h2>
          <button onClick={() => setStep(1)} className="text-sm text-[var(--text-muted)] hover:text-[var(--accent-text)]">Edit Details</button>
        </div>

        {/* Days */}
        {days.map((day, dayIdx) => (
          <div key={dayIdx} className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)]/50 p-4">
            <div className="mb-3 flex items-center gap-3">
              <input type="text" value={day.name}
                onChange={(e) => updateDayName(dayIdx, e.target.value)}
                placeholder={`Day ${dayIdx + 1} name (e.g. Push Day)`}
                className="flex-1 rounded-lg border neon-input px-3 py-1.5 text-sm" />
              {days.length > 1 && (
                <button onClick={() => removeDay(dayIdx)}
                  className="text-sm text-red-400 hover:text-red-400">Remove</button>
              )}
            </div>

            {/* Exercises */}
            <div className="space-y-2">
              {day.exercises.map((ex, exIdx) => (
                <div key={exIdx} className="rounded-lg bg-[var(--bg-card)] p-3">
                  <div className="grid grid-cols-12 gap-2">
                    <div className="col-span-12 sm:col-span-4">
                      <ExercisePicker
                        value={ex.exerciseName}
                        exerciseId={ex.exerciseId}
                        onChange={(name, id) => updateExercisePick(dayIdx, exIdx, name, id)}
                      />
                    </div>
                    <div className="col-span-3 sm:col-span-2">
                      <input type="number" value={ex.sets} min="1"
                        onChange={(e) => updateExerciseField(dayIdx, exIdx, "sets", parseInt(e.target.value) || 1)}
                        className="w-full rounded border neon-input px-2 py-1 text-sm" placeholder="Sets" />
                      <span className="text-xs text-[var(--text-muted)]">Sets</span>
                    </div>
                    <div className="col-span-3 sm:col-span-2">
                      <input type="text" value={ex.reps}
                        onChange={(e) => updateExerciseField(dayIdx, exIdx, "reps", e.target.value)}
                        className="w-full rounded border neon-input px-2 py-1 text-sm" placeholder="Reps" />
                      <span className="text-xs text-[var(--text-muted)]">Reps</span>
                    </div>
                    <div className="col-span-3 sm:col-span-2">
                      <input type="number" value={ex.restSeconds} min="0"
                        onChange={(e) => updateExerciseField(dayIdx, exIdx, "restSeconds", parseInt(e.target.value) || 0)}
                        className="w-full rounded border neon-input px-2 py-1 text-sm" placeholder="Rest" />
                      <span className="text-xs text-[var(--text-muted)]">Rest (s)</span>
                    </div>
                    <div className="col-span-3 sm:col-span-2 flex items-start gap-1">
                      <button onClick={() => moveExercise(dayIdx, exIdx, -1)}
                        className="rounded px-1 text-[var(--text-muted)] hover:text-[var(--accent-text)]" title="Move up">&#9650;</button>
                      <button onClick={() => moveExercise(dayIdx, exIdx, 1)}
                        className="rounded px-1 text-[var(--text-muted)] hover:text-[var(--accent-text)]" title="Move down">&#9660;</button>
                      <button onClick={() => removeExercise(dayIdx, exIdx)}
                        className="rounded px-1 text-[var(--text-muted)] hover:text-red-400" title="Remove">&times;</button>
                    </div>
                  </div>
                  <input type="text" value={ex.notes}
                    onChange={(e) => updateExerciseField(dayIdx, exIdx, "notes", e.target.value)}
                    placeholder="Notes / cues (optional)"
                    className="mt-2 w-full rounded border neon-input px-2 py-1 text-xs" />
                </div>
              ))}
            </div>

            <button onClick={() => addExercise(dayIdx)}
              className="mt-2 text-sm font-medium text-[var(--accent-text)] hover:text-[var(--accent-text)]">
              + Add Exercise
            </button>
          </div>
        ))}

        <button onClick={() => addDay()}
          className="w-full rounded-lg border border-dashed border-[var(--border-light)] py-3 text-sm text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent-text)] transition">
          + Add Training Day
        </button>

        <button onClick={() => setStep(3)} className="neon-btn w-full rounded-lg py-3 text-sm">
          Review Program
        </button>
      </div>
    );
  }

  // Step 3: Review
  return (
    <div className="space-y-6">
      {error && <div className="rounded-lg bg-red-500/10 p-4 text-sm text-red-400">{error}</div>}

      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-[var(--text-primary)]">{name}</h2>
        <button onClick={() => setStep(2)} className="text-sm text-[var(--text-muted)] hover:text-[var(--accent-text)]">Back to Edit</button>
      </div>

      {description && <p className="text-[var(--text-secondary)]">{description}</p>}

      {days.map((day, di) => (
        <div key={di} className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-4">
          <h3 className="mb-3 font-semibold text-[var(--accent-text)]">{day.name || `Day ${di + 1}`}</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-[var(--text-muted)]">
                  <th className="pb-1 pr-4">#</th>
                  <th className="pb-1 pr-4">Exercise</th>
                  <th className="pb-1 pr-4">Sets</th>
                  <th className="pb-1 pr-4">Reps</th>
                  <th className="pb-1 pr-4">Rest</th>
                  <th className="pb-1">Notes</th>
                </tr>
              </thead>
              <tbody className="text-[var(--text-secondary)]">
                {day.exercises.filter(e => e.exerciseName.trim()).map((ex, ei) => (
                  <tr key={ei}>
                    <td className="py-0.5 pr-4 text-[var(--text-muted)]">{ei + 1}</td>
                    <td className="py-0.5 pr-4">
                      {ex.exerciseName}
                      {ex.exerciseId && <span className="ml-1 text-xs text-[var(--accent-text)]">(linked)</span>}
                    </td>
                    <td className="py-0.5 pr-4">{ex.sets}</td>
                    <td className="py-0.5 pr-4">{ex.reps}</td>
                    <td className="py-0.5 pr-4">{ex.restSeconds ? `${ex.restSeconds}s` : "-"}</td>
                    <td className="py-0.5 text-[var(--text-muted)]">{ex.notes || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}

      <button onClick={handleSubmit} disabled={loading}
        className="neon-btn w-full rounded-lg py-3 text-sm disabled:opacity-50">
        {loading ? "Creating Program..." : "Create Program"}
      </button>
    </div>
  );
}
