"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import ClientGrowthChart from "@/components/ClientGrowthChart";
import CoachCalendar from "@/components/CoachCalendar";
import type { CoachSessionData, ClientGrowthPoint } from "@/types";

type StatsData = {
  clients: number;
  activeClients: number;
  meals: number;
  exercises: number;
  programs: number;
  templates: number;
  clientGrowth: ClientGrowthPoint[];
  todaySessions: CoachSessionData[];
  monthBooked: number;
  checkInAlerts: { id: string; name: string }[];
};

export default function Home() {
  const [stats, setStats] = useState<StatsData>({
    clients: 0, activeClients: 0, meals: 0, exercises: 0, programs: 0, templates: 0,
    clientGrowth: [], todaySessions: [], monthBooked: 0, checkInAlerts: [],
  });

  useEffect(() => {
    fetch("/api/stats").then((r) => r.json()).then(setStats).catch(() => {});
  }, []);

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      {/* Header + Quick Actions */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Dashboard</h1>
          <p className="text-sm text-[var(--text-muted)]">Welcome back to Coachify</p>
        </div>
        <div className="flex gap-2">
          {[
            { label: "New Client", href: "/clients/new", icon: "M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" },
            { label: "Add Meal", href: "/meals/new", icon: "M6.429 9.75L2.25 12l4.179 2.25m0-4.5l5.571 3 5.571-3m-11.142 0L2.25 7.5 12 2.25l9.75 5.25-4.179 2.25m0 0L21.75 12l-4.179 2.25m0 0l4.179 2.25L12 21.75 2.25 16.5l4.179-2.25m11.142 0l-5.571 3-5.571-3" },
            { label: "New Program", href: "/programs/new", icon: "M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" },
          ].map((a) => (
            <Link key={a.label} href={a.href}
              className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--accent)] hover:text-[var(--accent-text)]">
              <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              <span className="hidden sm:inline">{a.label}</span>
              <svg className="h-3.5 w-3.5 hidden sm:block" style={{ color: "var(--text-faint)" }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={a.icon} />
              </svg>
            </Link>
          ))}
        </div>
      </div>

      {/* Check-in alerts */}
      {stats.checkInAlerts.length > 0 && (
        <div className="mb-4 rounded-xl border border-[var(--accent)] bg-[var(--accent-soft)] p-4">
          <div className="flex items-center gap-2 mb-2">
            <svg className="h-4 w-4 text-[var(--accent-text)]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
            <span className="text-sm font-semibold text-[var(--accent-text)]">Check-Ins Due Today</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {stats.checkInAlerts.map((alert) => (
              <Link key={alert.id} href={`/clients/${alert.id}`}
                className="rounded-lg border border-[var(--accent)] bg-[var(--bg-card)] px-3 py-1.5 text-xs font-medium text-[var(--accent-text)] hover:bg-[var(--accent)] hover:text-white transition">
                {alert.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Stats row */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-4">
          <div className="text-2xl font-bold text-[var(--accent-text)]">{stats.clients}</div>
          <div className="mt-1 text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">Clients</div>
          <div className="mt-0.5 text-xs text-[var(--text-faint)]">{stats.activeClients} active</div>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-4">
          <div className="text-2xl font-bold text-[var(--accent-text)]">{stats.monthBooked}</div>
          <div className="mt-1 text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">Sessions This Month</div>
        </div>
      </div>

      {/* Growth chart + Today's sessions */}
      <div className="grid gap-4 lg:grid-cols-2 mb-6">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-4">Client Growth</h2>
          <ClientGrowthChart data={stats.clientGrowth} />
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-4">Today&apos;s Sessions</h2>
          {stats.todaySessions.length > 0 ? (
            <div className="space-y-2">
              {stats.todaySessions.map((s) => (
                <div key={s.id} className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2">
                  <div>
                    <span className="text-sm font-medium text-[var(--text-primary)]">{s.startTime} – {s.endTime}</span>
                    <span className="ml-2 text-sm text-[var(--text-secondary)]">
                      {s.client ? `${s.client.firstName} ${s.client.lastName}` : ""}
                    </span>
                  </div>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                    s.status === "completed" ? "bg-green-500/10 text-green-400" : "bg-[var(--accent-soft)] text-[var(--accent-text)]"
                  }`}>{s.status}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center py-12 text-sm text-[var(--text-faint)]">No sessions today</div>
          )}
        </div>
      </div>

      {/* Calendar */}
      <CoachCalendar />
    </div>
  );
}
