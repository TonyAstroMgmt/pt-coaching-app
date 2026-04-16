"use client";

import { useState } from "react";

type WorkoutLog = {
  date: string;
  name: string;
};

type WorkoutCalendarProps = {
  logs: WorkoutLog[];
  onDayClick?: (dateStr: string) => void;
};

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function toDateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function WorkoutCalendar({ logs, onDayClick }: WorkoutCalendarProps) {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [tooltip, setTooltip] = useState<{ key: string; name: string } | null>(null);

  // Build a lookup map: dateKey -> workout name
  const logMap = new Map<string, string>();
  for (const log of logs) {
    const d = new Date(log.date);
    logMap.set(toDateKey(d), log.name);
  }

  function prevMonth() {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear(viewYear - 1);
    } else {
      setViewMonth(viewMonth - 1);
    }
  }

  function nextMonth() {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear(viewYear + 1);
    } else {
      setViewMonth(viewMonth + 1);
    }
  }

  // Build calendar grid
  const firstDay = new Date(viewYear, viewMonth, 1);
  const lastDay = new Date(viewYear, viewMonth + 1, 0);
  // getDay: 0=Sun, convert to Mon=0
  let startDow = firstDay.getDay() - 1;
  if (startDow < 0) startDow = 6;

  const totalDays = lastDay.getDate();
  const cells: { day: number; inMonth: boolean; dateKey: string }[] = [];

  // Fill leading days from prev month
  const prevLastDay = new Date(viewYear, viewMonth, 0).getDate();
  for (let i = startDow - 1; i >= 0; i--) {
    const d = prevLastDay - i;
    const month = viewMonth === 0 ? 12 : viewMonth;
    const year = viewMonth === 0 ? viewYear - 1 : viewYear;
    cells.push({ day: d, inMonth: false, dateKey: `${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}` });
  }

  // Current month days
  for (let d = 1; d <= totalDays; d++) {
    cells.push({ day: d, inMonth: true, dateKey: toDateKey(new Date(viewYear, viewMonth, d)) });
  }

  // Fill trailing days
  const remaining = 7 - (cells.length % 7);
  if (remaining < 7) {
    for (let d = 1; d <= remaining; d++) {
      const month = viewMonth + 2 > 12 ? 1 : viewMonth + 2;
      const year = viewMonth + 2 > 12 ? viewYear + 1 : viewYear;
      cells.push({ day: d, inMonth: false, dateKey: `${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}` });
    }
  }

  const todayKey = toDateKey(today);

  return (
    <div className="glow-card rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-6">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-medium uppercase tracking-wide text-[var(--text-muted)]">Workout Calendar</h3>
        <div className="flex items-center gap-3">
          <button
            onClick={prevMonth}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] transition hover:bg-[var(--bg-surface)] hover:text-[var(--accent-text)]"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <span className="min-w-[140px] text-center text-sm font-semibold text-[var(--text-primary)]">
            {MONTH_NAMES[viewMonth]} {viewYear}
          </span>
          <button
            onClick={nextMonth}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] transition hover:bg-[var(--bg-surface)] hover:text-[var(--accent-text)]"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      {/* Day headers */}
      <div className="mb-2 grid grid-cols-7 gap-1">
        {DAY_NAMES.map((d) => (
          <div key={d} className="text-center text-xs font-medium uppercase text-[var(--text-muted)]">
            {d}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1">
        {cells.map((cell, i) => {
          const hasWorkout = logMap.has(cell.dateKey);
          const isToday = cell.dateKey === todayKey && cell.inMonth;
          const workoutName = logMap.get(cell.dateKey);

          return (
            <div
              key={i}
              className="relative flex justify-center"
              onMouseEnter={() => hasWorkout && workoutName ? setTooltip({ key: cell.dateKey, name: workoutName }) : null}
              onMouseLeave={() => setTooltip(null)}
            >
              <div
                onClick={() => hasWorkout && cell.inMonth && onDayClick?.(cell.dateKey)}
                className={`flex h-10 w-10 flex-col items-center justify-center rounded-lg text-sm transition ${
                  !cell.inMonth
                    ? "text-[var(--text-faint)]"
                    : hasWorkout
                      ? "bg-[var(--accent-soft)] font-medium text-[var(--text-primary)] cursor-pointer"
                      : "text-[var(--text-secondary)]"
                } ${isToday ? "ring-2 ring-[var(--accent)]/30" : ""}`}
              >
                <span>{cell.day}</span>
                {hasWorkout && cell.inMonth && (
                  <span className="mt-0.5 h-1 w-1 rounded-full bg-[var(--accent)]" />
                )}
              </div>

              {/* Tooltip */}
              {tooltip && tooltip.key === cell.dateKey && hasWorkout && (
                <div className="absolute -top-10 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] shadow-lg">
                  {tooltip.name}
                  <div className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 border-b border-r border-[var(--border)] bg-[var(--bg-surface)]" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
