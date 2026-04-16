"use client";

import { ClientWorkoutLogData } from "@/types";

type WorkoutDetailModalProps = {
  log: ClientWorkoutLogData | null;
  onClose: () => void;
};

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}

export default function WorkoutDetailModal({ log, onClose }: WorkoutDetailModalProps) {
  if (!log) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative mx-4 max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] transition hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Header */}
        <h2 className="mb-1 text-lg font-bold text-[var(--text-primary)]">{log.name}</h2>
        <p className="mb-4 text-sm text-[var(--text-muted)]">{formatDate(log.date)}</p>

        {log.notes && (
          <p className="mb-4 rounded-lg bg-[var(--bg-hover)] p-3 text-sm text-[var(--text-secondary)]">{log.notes}</p>
        )}

        {/* Exercises */}
        {log.exercises && log.exercises.length > 0 ? (
          <div className="space-y-4">
            {log.exercises.map((ex) => (
              <div key={ex.id} className="rounded-lg border border-[var(--border)] bg-[var(--bg-hover)] p-4">
                <h4 className="mb-3 text-sm font-semibold text-[var(--accent-text)]">{ex.exerciseName}</h4>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-[var(--text-muted)]">
                      <th className="pb-2 text-left font-medium">Set</th>
                      <th className="pb-2 text-left font-medium">Weight</th>
                      <th className="pb-2 text-left font-medium">Reps</th>
                      <th className="pb-2 text-center font-medium">Done</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ex.sets.map((set) => (
                      <tr key={set.id} className="border-t border-[var(--border)]">
                        <td className="py-2 text-[var(--text-secondary)]">{set.setNumber}</td>
                        <td className="py-2 text-[var(--text-primary)]">{set.weight != null ? `${set.weight} kg` : "-"}</td>
                        <td className="py-2 text-[var(--text-primary)]">{set.reps ?? "-"}</td>
                        <td className="py-2 text-center">
                          {set.completed ? (
                            <span className="text-green-400">{"\u2713"}</span>
                          ) : (
                            <span className="text-red-400">{"\u2717"}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-sm text-[var(--text-muted)]">No exercise details recorded</div>
        )}
      </div>
    </div>
  );
}
