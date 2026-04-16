"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ClientData,
  ClientWeightLogData,
  ClientWorkoutLogData,
  ClientDailyLogData,
  ClientProgramData,
  CoachSessionData,
} from "@/types";
import WeightChart from "@/components/clients/WeightChart";
import WorkoutCalendar from "@/components/clients/WorkoutCalendar";
import ClientMealPlan from "@/components/clients/ClientMealPlan";
import AuditForm from "@/components/clients/AuditForm";
import DailyTracker from "@/components/clients/DailyTracker";
import StepsChart from "@/components/clients/StepsChart";
import WaterChart from "@/components/clients/WaterChart";
import WorkoutDetailModal from "@/components/clients/WorkoutDetailModal";
import AssignProgram from "@/components/clients/AssignProgram";
import WorkoutLogger from "@/components/clients/WorkoutLogger";
import ClientCheckInTab from "@/components/clients/ClientCheckInTab";
import FoodLogTab from "@/components/clients/FoodLogTab";
import MacroPlan from "@/components/clients/MacroPlan";
import ProgressPhotos from "@/components/clients/ProgressPhotos";
import CheckInPopup from "@/components/clients/CheckInPopup";

const STATUS_STYLES: Record<string, { bg: string; text: string; label: string }> = {
  PENDING: { bg: "bg-yellow-500/10", text: "text-yellow-300", label: "Pending" },
  SENT: { bg: "bg-blue-500/10", text: "text-blue-400", label: "Invited" },
  ACCEPTED: { bg: "bg-[var(--accent-soft)]", text: "text-[var(--accent-text)]", label: "Active" },
  EXPIRED: { bg: "bg-red-500/10", text: "text-red-400", label: "Expired" },
};

type Tab = "overview" | "workouts" | "meal-plan" | "food-log" | "check-ins" | "photos" | "schedule" | "profile";

const TABS: { key: Tab; label: string }[] = [
  { key: "overview", label: "Overview" },
  { key: "workouts", label: "Workouts" },
  { key: "meal-plan", label: "Meal Plan" },
  { key: "food-log", label: "Food Log" },
  { key: "check-ins", label: "Check-Ins" },
  { key: "photos", label: "Photos" },
  { key: "schedule", label: "Schedule" },
  { key: "profile", label: "Profile" },
];

function toDateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function ClientDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [client, setClient] = useState<ClientData | null>(null);
  const [weightLogs, setWeightLogs] = useState<ClientWeightLogData[]>([]);
  const [workoutLogs, setWorkoutLogs] = useState<ClientWorkoutLogData[]>([]);
  const [dailyLogs, setDailyLogs] = useState<ClientDailyLogData[]>([]);
  const [assignedPrograms, setAssignedPrograms] = useState<ClientProgramData[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [inviting, setInviting] = useState(false);
  const [selectedWorkoutDate, setSelectedWorkoutDate] = useState<string | null>(null);
  const [expandedWorkoutId, setExpandedWorkoutId] = useState<string | null>(null);
  const [showCheckInModal, setShowCheckInModal] = useState(false);
  const [clientSessions, setClientSessions] = useState<CoachSessionData[]>([]);

  const fetchAllData = useCallback(async () => {
    try {
      const now = new Date();
      const monthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
      const [clientRes, weightRes, workoutRes, dailyRes, programsRes, sessionsRes] = await Promise.all([
        fetch(`/api/clients/${params.id}`),
        fetch(`/api/clients/${params.id}/weight`),
        fetch(`/api/clients/${params.id}/workouts`),
        fetch(`/api/clients/${params.id}/daily-log`),
        fetch(`/api/clients/${params.id}/programs`),
        fetch(`/api/sessions?month=${monthStr}`),
      ]);

      const clientData = await clientRes.json();
      const weightData = await weightRes.json();
      const workoutData = await workoutRes.json();
      const dailyData = await dailyRes.json();
      const programsData = await programsRes.json();
      const allSessions = await sessionsRes.json();

      setClient(clientData);
      setWeightLogs(Array.isArray(weightData) ? weightData : []);
      setWorkoutLogs(Array.isArray(workoutData) ? workoutData : []);
      setDailyLogs(Array.isArray(dailyData) ? dailyData : []);
      setAssignedPrograms(Array.isArray(programsData) ? programsData : []);
      // Filter sessions for this client only
      const mySessions = Array.isArray(allSessions) ? allSessions.filter((s: CoachSessionData) => s.clientId === params.id) : [];
      setClientSessions(mySessions);
    } catch {
      // errors handled by null client state
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const refetchWorkouts = useCallback(async () => {
    try {
      const res = await fetch(`/api/clients/${params.id}/workouts`);
      const data = await res.json();
      setWorkoutLogs(Array.isArray(data) ? data : []);
    } catch {
      // ignore
    }
  }, [params.id]);

  const refetchDailyLogs = useCallback(async () => {
    try {
      const res = await fetch(`/api/clients/${params.id}/daily-log`);
      const data = await res.json();
      setDailyLogs(Array.isArray(data) ? data : []);
    } catch {
      // ignore
    }
  }, [params.id]);

  async function sendInvite() {
    if (!client) return;
    setInviting(true);
    try {
      const res = await fetch(`/api/clients/${client.id}/invite`, { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setClient(data.client);
        alert(data.message);
      }
    } catch {
      alert("Failed to send invite");
    } finally {
      setInviting(false);
    }
  }

  async function handleDelete() {
    if (!confirm("Remove this client?")) return;
    await fetch(`/api/clients/${params.id}`, { method: "DELETE" });
    router.push("/clients");
  }

  // Find workout log for selected date
  const selectedWorkoutLog = selectedWorkoutDate
    ? workoutLogs.find((w) => toDateKey(new Date(w.date)) === selectedWorkoutDate) ?? null
    : null;

  if (loading)
    return (
      <div className="min-h-screen bg-[var(--bg)] px-4 py-8">
        <div className="mx-auto max-w-5xl">
          <div className="h-12 w-48 animate-pulse rounded-lg bg-[var(--bg-surface)]" />
          <div className="mt-6 h-10 w-full animate-pulse rounded-lg bg-[var(--bg-surface)]" />
          <div className="mt-6 grid gap-4 sm:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 animate-pulse rounded-xl bg-[var(--bg-surface)]" />
            ))}
          </div>
          <div className="mt-6 h-64 animate-pulse rounded-xl bg-[var(--bg-surface)]" />
        </div>
      </div>
    );

  if (!client)
    return (
      <div className="min-h-screen bg-[var(--bg)] px-4 py-20 text-center">
        <p className="text-lg text-[var(--text-muted)]">Client not found.</p>
        <Link href="/clients" className="mt-4 inline-block text-sm text-[var(--accent-text)]">
          &larr; Back
        </Link>
      </div>
    );

  const status = STATUS_STYLES[client.inviteStatus] ?? STATUS_STYLES.PENDING;

  // Compute quick stats — sort by date to ensure correct order
  const sortedWeights = [...weightLogs].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const latestWeight = sortedWeights.length > 0 ? sortedWeights[sortedWeights.length - 1] : null;
  const firstWeight = sortedWeights.length > 0 ? sortedWeights[0] : null;
  const weightChange =
    latestWeight && firstWeight && sortedWeights.length > 1
      ? (latestWeight.weight - firstWeight.weight).toFixed(1)
      : null;
  const latestWorkout = workoutLogs.length > 0 ? workoutLogs[0] : null;
  const totalWorkouts = workoutLogs.length;

  // Daily log averages
  const stepsEntries = dailyLogs.filter((d) => d.steps != null && d.steps > 0);
  const avgSteps =
    stepsEntries.length > 0
      ? Math.round(stepsEntries.reduce((sum, d) => sum + (d.steps ?? 0), 0) / stepsEntries.length)
      : null;
  const waterEntries = dailyLogs.filter((d) => d.waterMl != null && d.waterMl > 0);
  const avgWater =
    waterEntries.length > 0
      ? Math.round(waterEntries.reduce((sum, d) => sum + (d.waterMl ?? 0), 0) / waterEntries.length)
      : null;

  // Recent workouts (last 10)
  const recentWorkouts = workoutLogs.slice(0, 10);

  return (
    <div className="min-h-screen bg-[var(--bg)] px-4 py-8">
      <div className="mx-auto max-w-5xl">
        {/* Back link */}
        <Link
          href="/clients"
          className="mb-6 inline-block text-sm text-[var(--text-muted)] hover:text-[var(--accent-text)]"
        >
          &larr; Back to clients
        </Link>

        {/* Header */}
        <div className="mb-6 flex items-start justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold text-[var(--text-primary)]">
              {client.firstName} {client.lastName}
            </h1>
            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${status.bg} ${status.text}`}
            >
              {status.label}
            </span>
          </div>
        </div>

        {/* Tab bar */}
        <div className="mb-6 flex gap-2 overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                activeTab === tab.key
                  ? "bg-[var(--accent)] text-white"
                  : "bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--accent-text)]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── Overview Tab ── */}
        {activeTab === "overview" && (
          <div>
            {/* Check-in day prompt */}
            {(() => {
              const today = new Date().toLocaleDateString("en-US", { weekday: "long" }).toLowerCase();
              const isCheckInDay = client.checkInDay && today === client.checkInDay;
              const lastCheckIn = client.lastCheckInAt ? new Date(client.lastCheckInAt) : null;
              const checkedInToday = lastCheckIn && new Date().toDateString() === lastCheckIn.toDateString();

              if (isCheckInDay && !checkedInToday) {
                return (
                  <div className="mb-4 rounded-xl border border-[var(--accent)] bg-[var(--accent-soft)] p-4 flex items-center justify-between">
                    <div>
                      <div className="text-sm font-semibold text-[var(--accent-text)]">Check-In Day!</div>
                      <p className="text-xs text-[var(--text-secondary)]">It&apos;s {client.checkInDay?.charAt(0).toUpperCase()}{client.checkInDay?.slice(1)} — time for {client.firstName}&apos;s weekly check-in</p>
                    </div>
                    <button onClick={() => setShowCheckInModal(true)} className="neon-btn rounded-lg px-4 py-2 text-xs">
                      Fill In Check-In
                    </button>
                  </div>
                );
              }
              if (isCheckInDay && checkedInToday) {
                return (
                  <div className="mb-4 rounded-xl border border-green-500/30 bg-green-500/10 p-3 flex items-center gap-2">
                    <span className="text-green-400">✓</span>
                    <span className="text-xs text-green-400">Check-in completed today</span>
                  </div>
                );
              }
              return null;
            })()}

            {/* Quick stats — cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-4">
                <div className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                  Starting Weight
                </div>
                <div className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
                  {firstWeight ? `${firstWeight.weight} kg` : "--"}
                </div>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-4">
                <div className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                  Current Weight
                </div>
                <div className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
                  {latestWeight ? `${latestWeight.weight} kg` : "--"}
                </div>
                {weightChange && (
                  <div className="mt-0.5 text-xs text-[var(--text-muted)]">
                    {parseFloat(weightChange) > 0 ? "+" : ""}{weightChange} kg change
                  </div>
                )}
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-4">
                <div className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                  Last Workout
                </div>
                <div className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
                  {latestWorkout
                    ? new Date(latestWorkout.date).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                      })
                    : "--"}
                </div>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-4">
                <div className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                  Total Workouts
                </div>
                <div className="mt-1 text-2xl font-bold text-[var(--accent-text)]">
                  {totalWorkouts}
                </div>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-4">
                <div className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                  Avg Steps
                </div>
                <div className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
                  {avgSteps != null ? avgSteps.toLocaleString() : "--"}
                </div>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-4">
                <div className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                  Avg Water
                </div>
                <div className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
                  {avgWater != null ? `${(avgWater / 1000).toFixed(1)}L` : "--"}
                </div>
              </div>
              {client.clientType === "in_person" && client.sessionsPerMonth && (() => {
                const used = clientSessions.filter(s => s.status !== "cancelled").length;
                const total = (client.sessionsPerMonth ?? 0) + (client.carryoverSessions ?? 0);
                const remaining = total - used;
                return (
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-4">
                    <div className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">Sessions Remaining</div>
                    <div className="mt-1 text-2xl font-bold text-[var(--text-primary)]">{remaining}</div>
                    <div className="mt-0.5 text-xs text-[var(--text-muted)]">{used}/{total} used</div>
                  </div>
                );
              })()}
              {(() => {
                const nextSession = clientSessions
                  .filter(s => s.status === "booked" && new Date(s.date) >= new Date(new Date().toDateString()))
                  .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0];
                return (
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-4">
                    <div className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">Next Session</div>
                    <div className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
                      {nextSession ? new Date(nextSession.date).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "--"}
                    </div>
                    {nextSession && <div className="mt-0.5 text-xs text-[var(--text-muted)]">{nextSession.startTime} – {nextSession.endTime}</div>}
                  </div>
                );
              })()}
            </div>

            {/* Daily Tracker + Steps + Water — side by side */}
            <div className="mt-6 grid gap-4 lg:grid-cols-3">
              <DailyTracker clientId={client.id} />
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-4">
                <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">Steps</h2>
                <StepsChart entries={dailyLogs.map(d => ({ date: d.date, steps: d.steps }))} />
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-4">
                <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">Water Intake</h2>
                <WaterChart entries={dailyLogs.map(d => ({ date: d.date, waterMl: d.waterMl }))} />
              </div>
            </div>

            {/* Weight chart */}
            <div className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5">
              <h2 className="mb-4 text-sm font-medium uppercase tracking-wide text-[var(--text-muted)]">
                Weight Progress
              </h2>
              <WeightChart
                entries={weightLogs.map((w) => ({ date: w.date, weight: w.weight }))}
              />
            </div>

            {/* Workout calendar */}
            <div className="mt-6">
              <WorkoutCalendar
                logs={workoutLogs.map((w) => ({ date: w.date, name: w.name }))}
                onDayClick={(dateKey) => setSelectedWorkoutDate(dateKey)}
              />
            </div>

            {/* Workout detail modal */}
            <WorkoutDetailModal
              log={selectedWorkoutLog}
              onClose={() => setSelectedWorkoutDate(null)}
            />
          </div>
        )}

        {/* ── Workouts Tab ── */}
        {activeTab === "workouts" && (
          <div>
            {/* Assign program */}
            <AssignProgram clientId={client.id} />

            {/* Workout logger */}
            <div className="mt-6">
              <WorkoutLogger
                clientId={client.id}
                assignedPrograms={assignedPrograms}
              />
            </div>

            {/* Recent Workouts */}
            <div className="mt-6">
              <h2 className="mb-4 text-sm font-medium uppercase tracking-wide text-[var(--text-muted)]">
                Recent Workouts
              </h2>
              {recentWorkouts.length === 0 ? (
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-8 text-center">
                  <p className="text-[var(--text-secondary)]">No workouts logged yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentWorkouts.map((workout) => {
                    const isExpanded = expandedWorkoutId === workout.id;
                    return (
                      <div
                        key={workout.id}
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] overflow-hidden"
                      >
                        <button
                          onClick={() =>
                            setExpandedWorkoutId(isExpanded ? null : workout.id)
                          }
                          className="flex w-full items-center justify-between p-4 text-left transition hover:bg-[var(--bg-surface)]"
                        >
                          <div>
                            <span className="font-medium text-[var(--text-primary)]">
                              {workout.name}
                            </span>
                            <span className="ml-3 text-sm text-[var(--text-muted)]">
                              {new Date(workout.date).toLocaleDateString("en-GB", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })}
                            </span>
                          </div>
                          <svg
                            className={`h-5 w-5 text-[var(--text-muted)] transition-transform ${
                              isExpanded ? "rotate-180" : ""
                            }`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M19 9l-7 7-7-7"
                            />
                          </svg>
                        </button>

                        {isExpanded && (
                          <div className="border-t border-[var(--border)] p-4">
                            {workout.exercises && workout.exercises.length > 0 ? (
                              <div className="space-y-4">
                                {workout.exercises.map((ex) => (
                                  <div key={ex.id}>
                                    <h4 className="mb-2 text-sm font-semibold text-[var(--accent-text)]">
                                      {ex.exerciseName}
                                    </h4>
                                    <div className="overflow-x-auto">
                                      <table className="w-full text-sm">
                                        <thead>
                                          <tr className="text-left text-xs text-[var(--text-muted)]">
                                            <th className="pb-1 pr-4">Set</th>
                                            <th className="pb-1 pr-4">Weight</th>
                                            <th className="pb-1 pr-4">Reps</th>
                                            <th className="pb-1">Done</th>
                                          </tr>
                                        </thead>
                                        <tbody>
                                          {ex.sets.map((set) => (
                                            <tr key={set.id} className="text-[var(--text-secondary)]">
                                              <td className="py-0.5 pr-4">
                                                {set.setNumber}
                                              </td>
                                              <td className="py-0.5 pr-4">
                                                {set.weight != null
                                                  ? `${set.weight} kg`
                                                  : "-"}
                                              </td>
                                              <td className="py-0.5 pr-4">
                                                {set.reps ?? "-"}
                                              </td>
                                              <td className="py-0.5">
                                                {set.completed ? (
                                                  <span className="text-green-400">Y</span>
                                                ) : (
                                                  <span className="text-red-400">N</span>
                                                )}
                                              </td>
                                            </tr>
                                          ))}
                                        </tbody>
                                      </table>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="text-sm text-[var(--text-muted)]">
                                No exercise details recorded
                              </p>
                            )}
                            {workout.notes && (
                              <p className="mt-3 text-sm italic text-[var(--text-secondary)]">
                                {workout.notes}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── Meal Plan Tab ── */}
        {activeTab === "meal-plan" && (
          <div className="space-y-6">
            <MacroPlan clientId={client.id} />
            <ClientMealPlan clientId={client.id} />
          </div>
        )}

        {/* ── Food Log Tab ── */}
        {activeTab === "food-log" && (
          <FoodLogTab clientId={client.id} />
        )}

        {/* ── Check-Ins Tab ── */}
        {activeTab === "check-ins" && (
          <ClientCheckInTab clientId={client.id} />
        )}

        {/* ── Photos Tab ── */}
        {activeTab === "photos" && (
          <ProgressPhotos clientId={client.id} />
        )}

        {/* ── Schedule Tab ── */}
        {activeTab === "schedule" && (
          <AuditForm clientId={client.id} clientGoals={client.goals} />
        )}

        {/* ── Profile Tab ── */}
        {activeTab === "profile" && (
          <div>
            {/* Info grid */}
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                { label: "Name", value: `${client.firstName} ${client.lastName}` },
                { label: "Email", value: client.email },
                { label: "Phone", value: client.phone },
                {
                  label: "Gender",
                  value: client.gender
                    ? client.gender.charAt(0).toUpperCase() + client.gender.slice(1)
                    : null,
                },
                {
                  label: "Date of Birth",
                  value: client.dateOfBirth
                    ? new Date(client.dateOfBirth).toLocaleDateString("en-GB")
                    : null,
                },
                {
                  label: "Added",
                  value: new Date(client.createdAt).toLocaleDateString("en-GB"),
                },
                {
                  label: "Invited",
                  value: client.invitedAt
                    ? new Date(client.invitedAt).toLocaleDateString("en-GB")
                    : null,
                },
                {
                  label: "Joined",
                  value: client.joinedAt
                    ? new Date(client.joinedAt).toLocaleDateString("en-GB")
                    : null,
                },
              ]
                .filter((item) => item.value)
                .map((item) => (
                  <div
                    key={item.label}
                    className="rounded-lg border border-[var(--border)] bg-[var(--bg-card)] p-4"
                  >
                    <div className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                      {item.label}
                    </div>
                    <div className="mt-1 text-[var(--text-primary)]">{item.value}</div>
                  </div>
                ))}
            </div>

            {/* Goals */}
            {client.goals && (
              <div className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5">
                <h2 className="mb-2 text-sm font-medium uppercase tracking-wide text-[var(--text-muted)]">
                  Goals
                </h2>
                <p className="whitespace-pre-wrap text-[var(--text-secondary)]">{client.goals}</p>
              </div>
            )}

            {/* Notes */}
            {client.notes && (
              <div className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5">
                <h2 className="mb-2 text-sm font-medium uppercase tracking-wide text-[var(--text-muted)]">
                  Notes
                </h2>
                <p className="whitespace-pre-wrap text-[var(--text-secondary)]">{client.notes}</p>
              </div>
            )}

            {/* Check-In Schedule */}
            <div className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5">
              <h2 className="mb-3 text-sm font-medium uppercase tracking-wide text-[var(--text-muted)]">Check-In Schedule</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-[var(--text-muted)]">Check-In Day</label>
                  <select value={client.checkInDay ?? ""} onChange={async (e) => {
                    await fetch(`/api/clients/${client.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ checkInDay: e.target.value || null }) });
                    setClient({ ...client, checkInDay: e.target.value || null });
                  }} className="neon-input w-full rounded-lg border border-[var(--border)] px-3 py-2 text-sm">
                    <option value="">Not set</option>
                    {["monday","tuesday","wednesday","thursday","friday","saturday","sunday"].map(d => (
                      <option key={d} value={d}>{d.charAt(0).toUpperCase() + d.slice(1)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[var(--text-muted)]">Assigned Template</label>
                  <select value={client.checkInTemplateId ?? ""} onChange={async (e) => {
                    await fetch(`/api/clients/${client.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ checkInTemplateId: e.target.value || null }) });
                    setClient({ ...client, checkInTemplateId: e.target.value || null });
                  }} className="neon-input w-full rounded-lg border border-[var(--border)] px-3 py-2 text-sm">
                    <option value="">None</option>
                  </select>
                  <p className="mt-1 text-[10px] text-[var(--text-faint)]">Set via the Check-Ins tab</p>
                </div>
              </div>
              {client.lastCheckInAt && (
                <p className="mt-2 text-xs text-[var(--text-muted)]">Last check-in: {new Date(client.lastCheckInAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</p>
              )}
            </div>

            {/* Actions */}
            <div className="mt-6 flex gap-4">
              {client.inviteStatus !== "ACCEPTED" && (
                <button
                  onClick={sendInvite}
                  disabled={inviting}
                  className="neon-btn flex-1 rounded-lg py-3 text-sm disabled:opacity-50"
                >
                  {inviting
                    ? "Sending..."
                    : client.inviteStatus === "SENT"
                      ? "Resend Invitation Email"
                      : "Send Invitation Email"}
                </button>
              )}
              <button
                onClick={handleDelete}
                className="rounded-lg border border-red-500/30 bg-red-500/10 px-6 py-3 text-sm text-red-400 hover:bg-red-500/20"
              >
                Delete Client
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Check-in popup modal */}
      {showCheckInModal && (
        <CheckInPopup clientId={client.id} onClose={() => { setShowCheckInModal(false); fetchAllData(); }} />
      )}
    </div>
  );
}
