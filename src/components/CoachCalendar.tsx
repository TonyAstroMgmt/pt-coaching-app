"use client";

import { useState, useEffect, useCallback } from "react";
import type { CoachSessionData, ClientData, CalendarEventData } from "@/types";

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const FULL_DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const MONTH_NAMES = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const HOURS = Array.from({ length: 15 }, (_, i) => i + 6);
// 20 colours for client/event colour-coding
const SESSION_COLORS = [
  { key: "blue",      hex: "#3b82f6" },
  { key: "indigo",    hex: "#6366f1" },
  { key: "purple",    hex: "#8b5cf6" },
  { key: "violet",    hex: "#a855f7" },
  { key: "pink",      hex: "#ec4899" },
  { key: "rose",      hex: "#f43f5e" },
  { key: "red",       hex: "#ef4444" },
  { key: "orange",    hex: "#f97316" },
  { key: "amber",     hex: "#f59e0b" },
  { key: "yellow",    hex: "#eab308" },
  { key: "lime",      hex: "#84cc16" },
  { key: "green",     hex: "#22c55e" },
  { key: "emerald",   hex: "#10b981" },
  { key: "teal",      hex: "#14b8a6" },
  { key: "cyan",      hex: "#06b6d4" },
  { key: "sky",       hex: "#0ea5e9" },
  { key: "slate",     hex: "#64748b" },
  { key: "zinc",      hex: "#71717a" },
  { key: "stone",     hex: "#78716c" },
  { key: "brown",     hex: "#a16207" },
];

function colorFromHex(hex: string) {
  // Convert hex to rgba for bg/border
  const r = parseInt(hex.slice(1,3),16), g = parseInt(hex.slice(3,5),16), b = parseInt(hex.slice(5,7),16);
  return {
    bg: `rgba(${r},${g},${b},0.15)`,
    text: hex,
    border: `rgba(${r},${g},${b},0.3)`,
    dot: hex,
  };
}

const COLOR_MAP: Record<string, { bg: string; text: string; border: string; dot: string }> = {};
for (const c of SESSION_COLORS) COLOR_MAP[c.key] = colorFromHex(c.hex);

function getColor(key: string) {
  return COLOR_MAP[key] ?? colorFromHex("#3b82f6");
}

const EVENT_COLORS = COLOR_MAP;

type ViewMode = "month" | "week" | "day" | "events";
type EventFilter = "all" | "sessions" | "events";

function pad2(n: number) { return String(n).padStart(2, "0"); }
function toDateKey(d: Date) { return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; }
function monthLabel(y: number, m: number) { return `${MONTH_NAMES[m]} ${y}`; }
function timeToMinutes(t: string) { const [h, m] = t.split(":").map(Number); return h * 60 + (m || 0); }
function minutesToTime(m: number) { return `${pad2(Math.floor(m / 60))}:${pad2(m % 60)}`; }

function getMonday(d: Date) {
  const date = new Date(d);
  const day = date.getDay();
  const diff = (day === 0 ? -6 : 1) - day;
  date.setDate(date.getDate() + diff);
  date.setHours(0, 0, 0, 0);
  return date;
}

function addDays(d: Date, n: number) {
  const result = new Date(d);
  result.setDate(result.getDate() + n);
  return result;
}

function formatDateLabel(d: Date) {
  const dow = FULL_DAY_NAMES[(d.getDay() + 6) % 7];
  return `${dow} ${d.getDate()} ${MONTH_NAMES[d.getMonth()]}`;
}

function countBillingPeriodSessions(sessions: CoachSessionData[], clientId: string, billingDay: number, viewYear: number, viewMonth: number) {
  const today = new Date();
  const currentDay = today.getDate();
  let periodStart: Date, periodEnd: Date;
  if (currentDay >= billingDay) {
    periodStart = new Date(viewYear, viewMonth, billingDay);
    periodEnd = new Date(viewYear, viewMonth + 1, billingDay - 1);
  } else {
    periodStart = new Date(viewYear, viewMonth - 1, billingDay);
    periodEnd = new Date(viewYear, viewMonth, billingDay - 1);
  }
  return sessions.filter((s) => s.clientId === clientId && s.status !== "cancelled" && new Date(s.date) >= periodStart && new Date(s.date) <= periodEnd).length;
}

// Column layout algorithm for overlapping time blocks
type TimeBlock = { id: string; type: "session" | "event"; startMin: number; endMin: number; col: number; totalCols: number; data: CoachSessionData | CalendarEventData };

function layoutBlocks(daySessionsList: CoachSessionData[], dayEventsList: CalendarEventData[]): TimeBlock[] {
  const blocks: TimeBlock[] = [];

  for (const s of daySessionsList) {
    blocks.push({ id: s.id, type: "session", startMin: timeToMinutes(s.startTime), endMin: timeToMinutes(s.endTime), col: 0, totalCols: 1, data: s });
  }
  for (const ev of dayEventsList.filter(e => !e.allDay && e.startTime)) {
    blocks.push({ id: ev.id, type: "event", startMin: timeToMinutes(ev.startTime!), endMin: ev.endTime ? timeToMinutes(ev.endTime) : timeToMinutes(ev.startTime!) + 30, col: 0, totalCols: 1, data: ev });
  }

  blocks.sort((a, b) => a.startMin - b.startMin || a.endMin - b.endMin);

  const columns: TimeBlock[][] = [];
  for (const block of blocks) {
    let placed = false;
    for (let c = 0; c < columns.length; c++) {
      const lastInCol = columns[c][columns[c].length - 1];
      if (lastInCol.endMin <= block.startMin) {
        block.col = c;
        columns[c].push(block);
        placed = true;
        break;
      }
    }
    if (!placed) {
      block.col = columns.length;
      columns.push([block]);
    }
  }
  const totalCols = columns.length || 1;
  for (const block of blocks) block.totalCols = totalCols;

  return blocks;
}


export default function CoachCalendar() {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [sessions, setSessions] = useState<CoachSessionData[]>([]);
  const [events, setEvents] = useState<CalendarEventData[]>([]);
  const [clients, setClients] = useState<ClientData[]>([]);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // View mode
  const [viewMode, setViewMode] = useState<ViewMode>("month");
  const [weekStart, setWeekStart] = useState<Date>(() => getMonday(today));
  const [viewDate, setViewDate] = useState<Date>(() => new Date(today));
  const [eventFilter, setEventFilter] = useState<EventFilter>("all");

  // Session booking
  const [bookClientId, setBookClientId] = useState("");
  const [bookStart, setBookStart] = useState("09:00");
  const [bookEnd, setBookEnd] = useState("10:00");
  const [bookNotes, setBookNotes] = useState("");
  const [bookColor, setBookColor] = useState("blue");
  const [bookLoading, setBookLoading] = useState(false);
  const [overLimitConfirm, setOverLimitConfirm] = useState<string | null>(null); // clientId awaiting confirmation

  // Event creation
  const [showEventForm, setShowEventForm] = useState(false);
  const [eventTitle, setEventTitle] = useState("");
  const [eventStart, setEventStart] = useState("09:00");
  const [eventEnd, setEventEnd] = useState("10:00");
  const [eventAllDay, setEventAllDay] = useState(false);
  const [eventColor, setEventColor] = useState("blue");
  const [eventNotes, setEventNotes] = useState("");
  const [eventLoading, setEventLoading] = useState(false);

  // Drag
  const [dragging, setDragging] = useState<CoachSessionData | null>(null);
  const [dragOverHour, setDragOverHour] = useState<number | null>(null);
  const [dragOverDay, setDragOverDay] = useState<string | null>(null);

  // Error + which form
  const [bookError, setBookError] = useState("");
  const [modalForm, setModalForm] = useState<"session" | "event" | null>(null);

  // Day view collapsible forms
  const [dayViewForm, setDayViewForm] = useState<"session" | "event" | null>(null);

  // Proper fetch
  const fetchSessions = useCallback(async () => {
    try {
      const res = await fetch(`/api/sessions?month=${year}-${pad2(month + 1)}`);
      const data = await res.json();
      setSessions(Array.isArray(data) ? data : []);
    } catch { setSessions([]); }
  }, [year, month]);

  const fetchEvents = useCallback(async () => {
    try {
      const res = await fetch(`/api/events?month=${year}-${pad2(month + 1)}`);
      const data = await res.json();
      setEvents(Array.isArray(data) ? data : []);
    } catch { setEvents([]); }
  }, [year, month]);

  const fetchClients = useCallback(async () => {
    try {
      const res = await fetch("/api/clients");
      const data = await res.json();
      setClients(Array.isArray(data) ? data : []);
    } catch { setClients([]); }
  }, []);

  useEffect(() => { fetchSessions(); fetchEvents(); }, [fetchSessions, fetchEvents]);
  useEffect(() => { fetchClients(); }, [fetchClients]);

  // Calendar grid
  const firstOfMonth = new Date(year, month, 1);
  const lastOfMonth = new Date(year, month + 1, 0);
  const startDow = (firstOfMonth.getDay() + 6) % 7;
  const totalDays = lastOfMonth.getDate();
  const weeks: (number | null)[][] = [];
  let currentWeek: (number | null)[] = [];
  for (let i = 0; i < startDow; i++) currentWeek.push(null);
  for (let d = 1; d <= totalDays; d++) { currentWeek.push(d); if (currentWeek.length === 7) { weeks.push(currentWeek); currentWeek = []; } }
  if (currentWeek.length > 0) { while (currentWeek.length < 7) currentWeek.push(null); weeks.push(currentWeek); }

  const sessionsByDate = new Map<string, CoachSessionData[]>();
  for (const s of sessions) { const k = toDateKey(new Date(s.date)); if (!sessionsByDate.has(k)) sessionsByDate.set(k, []); sessionsByDate.get(k)!.push(s); }

  const eventsByDate = new Map<string, CalendarEventData[]>();
  for (const e of events) { const k = toDateKey(new Date(e.date)); if (!eventsByDate.has(k)) eventsByDate.set(k, []); eventsByDate.get(k)!.push(e); }

  const todayKey = toDateKey(today);
  const totalMonthSessions = sessions.filter((s) => s.status !== "cancelled").length;
  const inPersonClients = clients.filter((c) => c.clientType === "in_person");

  const clientSessionInfo = inPersonClients.map((c) => {
    const billingDay = c.billingDay ?? 1;
    const used = countBillingPeriodSessions(sessions, c.id, billingDay, year, month);
    const base = c.sessionsPerMonth ?? 0;
    const carryover = c.carryoverSessions ?? 0;
    const total = base + carryover;
    const remaining = Math.max(total - used, 0);
    return { client: c, used, base, carryover, total, remaining, billingDay };
  });

  const selectedSessions = selectedDay ? (sessionsByDate.get(selectedDay) ?? []).filter(s => s.status !== "cancelled").sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime)) : [];
  const selectedEvents = selectedDay ? (eventsByDate.get(selectedDay) ?? []).sort((a, b) => a.allDay ? -1 : b.allDay ? 1 : timeToMinutes(a.startTime ?? "00:00") - timeToMinutes(b.startTime ?? "00:00")) : [];

  // Week view helpers
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  // Navigation
  function prevMonth() { if (month === 0) { setMonth(11); setYear(year - 1); } else setMonth(month - 1); setSelectedDay(null); }
  function nextMonth() { if (month === 11) { setMonth(0); setYear(year + 1); } else setMonth(month + 1); setSelectedDay(null); }
  function prevWeek() { setWeekStart(addDays(weekStart, -7)); }
  function nextWeek() { setWeekStart(addDays(weekStart, 7)); }
  function prevDay() { setViewDate(addDays(viewDate, -1)); }
  function nextDay() { setViewDate(addDays(viewDate, 1)); }

  function goToToday() {
    const t = new Date();
    if (viewMode === "month") { setYear(t.getFullYear()); setMonth(t.getMonth()); }
    else if (viewMode === "week") { setWeekStart(getMonday(t)); }
    else if (viewMode === "day") { setViewDate(new Date(t)); }
  }

  function handlePrev() {
    if (viewMode === "month") prevMonth();
    else if (viewMode === "week") prevWeek();
    else if (viewMode === "day") prevDay();
  }
  function handleNext() {
    if (viewMode === "month") nextMonth();
    else if (viewMode === "week") nextWeek();
    else if (viewMode === "day") nextDay();
  }

  function getPeriodLabel() {
    if (viewMode === "month") return monthLabel(year, month);
    if (viewMode === "week") {
      const end = addDays(weekStart, 6);
      const startMonth = MONTH_NAMES[weekStart.getMonth()].slice(0, 3);
      const endMonth = MONTH_NAMES[end.getMonth()].slice(0, 3);
      if (weekStart.getMonth() === end.getMonth()) {
        return `${weekStart.getDate()}-${end.getDate()} ${startMonth} ${weekStart.getFullYear()}`;
      }
      return `${weekStart.getDate()} ${startMonth} - ${end.getDate()} ${endMonth} ${end.getFullYear()}`;
    }
    if (viewMode === "day") return formatDateLabel(viewDate);
    return "Events";
  }

  // Sync month/year when switching view modes so data is fetched
  function handleViewModeChange(mode: ViewMode) {
    setViewMode(mode);
    if (mode === "week") {
      const monday = getMonday(new Date(year, month, 15));
      setWeekStart(monday);
    } else if (mode === "day") {
      setViewDate(new Date());
    }
  }

  // Ensure fetch covers the right month range when week/day is in a different month
  useEffect(() => {
    if (viewMode === "week") {
      const mid = addDays(weekStart, 3);
      if (mid.getFullYear() !== year || mid.getMonth() !== month) {
        setYear(mid.getFullYear());
        setMonth(mid.getMonth());
      }
    } else if (viewMode === "day") {
      if (viewDate.getFullYear() !== year || viewDate.getMonth() !== month) {
        setYear(viewDate.getFullYear());
        setMonth(viewDate.getMonth());
      }
    }
  }, [viewMode, weekStart, viewDate]);

  async function toggleStatus(s: CoachSessionData) {
    await fetch(`/api/sessions/${s.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: s.status === "booked" ? "completed" : "booked" }) });
    fetchSessions();
  }
  async function cancelSession(s: CoachSessionData) {
    if (!confirm("Cancel this session?")) return;
    await fetch(`/api/sessions/${s.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "cancelled" }) });
    fetchSessions();
  }

  async function bookSession(e: React.FormEvent, dateOverride?: string, force?: boolean) {
    e.preventDefault();
    const targetDate = dateOverride || selectedDay;
    if (!targetDate || !bookClientId) return;
    setBookLoading(true); setBookError(""); setOverLimitConfirm(null);
    const res = await fetch("/api/sessions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ clientId: bookClientId, date: targetDate, startTime: bookStart, endTime: bookEnd, notes: bookNotes || null, color: bookColor, forceBook: force ?? false }) });
    if (res.ok) {
      setBookClientId(""); setBookStart("09:00"); setBookEnd("10:00"); setBookNotes(""); setBookColor("blue");
      if (viewMode === "month") setModalForm(null);
      else setDayViewForm(null);
      fetchSessions();
    } else {
      const err = await res.json();
      if (err.error === "over_limit") {
        setBookError(err.message);
        setOverLimitConfirm(targetDate);
      } else {
        setBookError(err.error || "Failed to book");
      }
    }
    setBookLoading(false);
  }

  async function createEvent(e: React.FormEvent, dateOverride?: string) {
    e.preventDefault();
    const targetDate = dateOverride || selectedDay;
    if (!targetDate || !eventTitle) return;
    setEventLoading(true);
    await fetch("/api/events", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title: eventTitle, date: targetDate, startTime: eventAllDay ? null : eventStart, endTime: eventAllDay ? null : eventEnd, allDay: eventAllDay, color: eventColor, notes: eventNotes || null }) });
    setEventTitle(""); setEventStart("09:00"); setEventEnd("10:00"); setEventAllDay(false); setEventColor("blue"); setEventNotes("");
    if (viewMode === "month") setModalForm(null);
    else setDayViewForm(null);
    fetchEvents(); setEventLoading(false);
  }

  async function deleteEvent(id: string) {
    if (!confirm("Delete this event?")) return;
    await fetch(`/api/events/${id}`, { method: "DELETE" });
    fetchEvents();
  }

  async function handleDrop(targetHour: number, targetDate?: string) {
    if (!dragging) return;
    const dur = timeToMinutes(dragging.endTime) - timeToMinutes(dragging.startTime);
    const body: Record<string, string> = { startTime: minutesToTime(targetHour * 60), endTime: minutesToTime(targetHour * 60 + dur) };
    if (targetDate) body.date = targetDate;
    await fetch(`/api/sessions/${dragging.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    fetchSessions(); setDragging(null); setDragOverHour(null); setDragOverDay(null);
  }

  const selectedDateLabel = selectedDay ? new Date(selectedDay + "T12:00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "";

  // ── Rendering helpers for timeline blocks ──

  function renderTimelineBlock(block: TimeBlock, pixPerHour: number) {
    const top = ((block.startMin - HOURS[0] * 60) / 60) * pixPerHour;
    const height = Math.max(((block.endMin - block.startMin) / 60) * pixPerHour, 24);
    const width = `calc(${100 / block.totalCols}% - 4px)`;
    const left = `calc(${(block.col / block.totalCols) * 100}% + 2px)`;

    if (block.type === "event") {
      const ev = block.data as CalendarEventData;
      const c = getColor(ev.color);
      return (
        <div key={block.id} className="absolute rounded-lg px-2 py-1 overflow-hidden"
          style={{ top: `${top}px`, height: `${height}px`, width, left, backgroundColor: c.bg, borderWidth: "1px", borderColor: c.border }}>
          <div className="text-[10px] font-semibold" style={{ color: c.text }}>{ev.startTime}{ev.endTime ? ` - ${ev.endTime}` : ""}</div>
          <div className="truncate text-xs" style={{ color: c.text }}>{ev.title}</div>
          <button onClick={() => deleteEvent(ev.id)} className="absolute top-1 right-1 text-[9px] text-[var(--text-faint)] hover:text-red-400">&#10005;</button>
        </div>
      );
    } else {
      const s = block.data as CoachSessionData;
      const done = s.status === "completed";
      // Use session's colour (chosen when booking)
      const c = done ? getColor("green") : getColor(s.color ?? "blue");
      return (
        <div key={block.id} draggable onDragStart={() => setDragging(s)} onDragEnd={() => { setDragging(null); setDragOverHour(null); setDragOverDay(null); }}
          className={`absolute rounded-lg px-2 py-1 cursor-grab active:cursor-grabbing transition-shadow hover:shadow-lg overflow-hidden ${dragging?.id === s.id ? "opacity-40" : ""}`}
          style={{ top: `${top}px`, height: `${height}px`, width, left, backgroundColor: c.bg, borderWidth: "1px", borderColor: c.border }}>
          <div className="text-[10px] font-semibold" style={{ color: c.text }}>{s.startTime} - {s.endTime}</div>
          <div className="truncate text-xs" style={{ color: "var(--text-primary)" }}>{s.client ? `${s.client.firstName} ${s.client.lastName}` : ""}</div>
          <div className="absolute top-1 right-1 flex gap-0.5">
            <button onClick={(e) => { e.stopPropagation(); toggleStatus(s); }} className="text-[9px]" style={{ color: c.text }}>{done ? "\u2713" : "\u25CB"}</button>
            <button onClick={(e) => { e.stopPropagation(); cancelSession(s); }} className="text-[9px] text-[var(--text-faint)] hover:text-red-400">&#10005;</button>
          </div>
        </div>
      );
    }
  }

  // ── Session booking form (reusable) ──
  function renderSessionForm(targetDate: string) {
    return (
      <div className="border-b border-[var(--border)] bg-[var(--bg)] px-5 py-3">
        {bookError && (
          <div className="mb-2 rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-400">
            {bookError}
            {overLimitConfirm && (
              <button onClick={(e) => bookSession(e as unknown as React.FormEvent, overLimitConfirm, true)}
                className="ml-2 rounded bg-red-500/20 px-2 py-0.5 text-[10px] font-medium text-red-300 hover:bg-red-500/30 transition">
                Book Anyway
              </button>
            )}
          </div>
        )}
        <form onSubmit={(e) => bookSession(e, targetDate)} className="space-y-2">
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <label className="mb-1 block text-[10px] text-[var(--text-faint)]">Client</label>
              <select value={bookClientId} onChange={(e) => setBookClientId(e.target.value)} className="w-full rounded border neon-input px-2 py-1.5 text-xs" required>
                <option value="">Select...</option>
                {clientSessionInfo.map(({ client, remaining, total }) => (
                  <option key={client.id} value={client.id}>{client.firstName} {client.lastName} ({remaining}/{total})</option>
                ))}
              </select>
            </div>
            <div className="w-20"><label className="mb-1 block text-[10px] text-[var(--text-faint)]">Start</label><input type="time" value={bookStart} onChange={(e) => setBookStart(e.target.value)} className="w-full rounded border neon-input px-2 py-1.5 text-xs" required /></div>
            <div className="w-20"><label className="mb-1 block text-[10px] text-[var(--text-faint)]">End</label><input type="time" value={bookEnd} onChange={(e) => setBookEnd(e.target.value)} className="w-full rounded border neon-input px-2 py-1.5 text-xs" required /></div>
            <button type="submit" disabled={bookLoading} className="neon-btn shrink-0 rounded px-4 py-1.5 text-xs disabled:opacity-50">{bookLoading ? "..." : "Book"}</button>
          </div>
          {/* Colour picker */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-[var(--text-faint)]">Colour:</span>
            <div className="flex gap-1">
              {SESSION_COLORS.map((c) => (
                <button key={c.key} type="button" onClick={() => setBookColor(c.key)}
                  className={`h-4 w-4 rounded-full border transition ${bookColor === c.key ? "scale-125" : ""}`}
                  style={{ backgroundColor: c.hex, borderColor: bookColor === c.key ? "var(--text-primary)" : "transparent" }} />
              ))}
            </div>
          </div>
        </form>
      </div>
    );
  }

  // ── Event creation form (reusable) ──
  function renderEventForm(targetDate: string) {
    return (
      <div className="border-b border-[var(--border)] bg-[var(--bg)] px-5 py-3">
        <form onSubmit={(e) => createEvent(e, targetDate)} className="space-y-2">
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <label className="mb-1 block text-[10px] text-[var(--text-faint)]">Title</label>
              <input type="text" value={eventTitle} onChange={(e) => setEventTitle(e.target.value)} className="w-full rounded border neon-input px-2 py-1.5 text-xs" placeholder="e.g. Team meeting" required />
            </div>
            {!eventAllDay && (
              <>
                <div className="w-20"><label className="mb-1 block text-[10px] text-[var(--text-faint)]">Start</label><input type="time" value={eventStart} onChange={(e) => setEventStart(e.target.value)} className="w-full rounded border neon-input px-2 py-1.5 text-xs" /></div>
                <div className="w-20"><label className="mb-1 block text-[10px] text-[var(--text-faint)]">End</label><input type="time" value={eventEnd} onChange={(e) => setEventEnd(e.target.value)} className="w-full rounded border neon-input px-2 py-1.5 text-xs" /></div>
              </>
            )}
            <button type="submit" disabled={eventLoading} className="shrink-0 rounded bg-blue-500 px-4 py-1.5 text-xs font-medium text-white hover:bg-blue-600 disabled:opacity-50">{eventLoading ? "..." : "Add"}</button>
          </div>
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
              <input type="checkbox" checked={eventAllDay} onChange={(e) => setEventAllDay(e.target.checked)} className="accent-blue-500" /> All day
            </label>
            <div className="flex gap-1.5">
              {Object.keys(COLOR_MAP).map((c) => (
                <button key={c} type="button" onClick={() => setEventColor(c)}
                  className={`h-4 w-4 rounded-full border-2 transition ${eventColor === c ? "scale-125" : ""}`}
                  style={{ backgroundColor: COLOR_MAP[c].dot, borderColor: eventColor === c ? "var(--text-primary)" : "transparent" }} />
              ))}
            </div>
          </div>
        </form>
      </div>
    );
  }

  // ── All-day events banner ──
  function renderAllDayBanner(dayKey: string) {
    const dayEvts = (eventsByDate.get(dayKey) ?? []).filter(e => e.allDay);
    if (dayEvts.length === 0) return null;
    return (
      <div className="border-b border-[var(--border)] px-3 py-1.5 space-y-1">
        {dayEvts.map((ev) => {
          const c = EVENT_COLORS[ev.color] ?? EVENT_COLORS.blue;
          return (
            <div key={ev.id} className={`flex items-center justify-between rounded-lg border ${c.border} ${c.bg} px-3 py-1.5`}>
              <div className={`text-xs font-medium ${c.text}`}>{ev.title}</div>
              <button onClick={() => deleteEvent(ev.id)} className="text-[9px] text-[var(--text-faint)] hover:text-red-400">&#10005;</button>
            </div>
          );
        })}
      </div>
    );
  }

  // ── Timeline for a day (shared between modal, day view, week columns) ──
  function renderTimeline(dayKey: string, pixPerHour: number, dayIndex?: string) {
    const daySess = (sessionsByDate.get(dayKey) ?? []).filter(s => s.status !== "cancelled").sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));
    const dayEvts = (eventsByDate.get(dayKey) ?? []).filter(e => !e.allDay);
    const blocks = layoutBlocks(daySess, dayEvts);

    return (
      <div className="relative" style={{ height: `${HOURS.length * pixPerHour}px` }}>
        {HOURS.map((h) => <div key={h} className="border-b border-[var(--border)]/50" style={{ height: `${pixPerHour}px` }} />)}
        {/* Drop zones */}
        {HOURS.map((h) => (
          <div key={`d-${h}`} className={`absolute left-0 right-0 transition ${dragOverHour === h && dragOverDay === (dayIndex ?? dayKey) ? "bg-[var(--accent-soft)]" : ""}`}
            style={{ top: `${(h - HOURS[0]) * pixPerHour}px`, height: `${pixPerHour}px` }}
            onDragOver={(e) => { e.preventDefault(); setDragOverHour(h); setDragOverDay(dayIndex ?? dayKey); }}
            onDragLeave={() => { setDragOverHour(null); setDragOverDay(null); }}
            onDrop={(e) => { e.preventDefault(); handleDrop(h, dayKey); }}
          />
        ))}
        {blocks.map((block) => renderTimelineBlock(block, pixPerHour))}
        {blocks.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center"><p className="text-xs text-[var(--text-faint)]">No items</p></div>
        )}
      </div>
    );
  }

  // ── VIEW: Month ──
  function renderMonthView() {
    return (
      <div className="grid grid-cols-7 gap-px rounded-lg border border-[var(--border)] bg-[var(--border)] overflow-hidden">
        {DAY_NAMES.map((d) => <div key={d} className="bg-[var(--bg-surface)] py-2 text-center text-xs font-medium text-[var(--text-muted)]">{d}</div>)}
        {weeks.flat().map((day, i) => {
          if (day === null) return <div key={`e-${i}`} className="bg-[var(--bg)] min-h-[72px]" />;
          const dateKey = `${year}-${pad2(month + 1)}-${pad2(day)}`;
          const daySessions = (sessionsByDate.get(dateKey) ?? []).filter(s => s.status !== "cancelled");
          const dayEvents = eventsByDate.get(dateKey) ?? [];
          const isToday = dateKey === todayKey;
          const hasItems = daySessions.length > 0 || dayEvents.length > 0;

          return (
            <button key={dateKey} onClick={() => setSelectedDay(dateKey)}
              className={`relative min-h-[72px] bg-[var(--bg)] p-1.5 text-left transition hover:bg-[var(--bg-card)] ${isToday ? "ring-1 ring-inset ring-[var(--accent)]" : ""} ${hasItems ? "bg-[var(--bg)]" : ""}`}>
              <span className={`text-xs font-medium ${isToday ? "text-[var(--accent-text)]" : "text-[var(--text-secondary)]"}`}>{day}</span>
              <div className="mt-1 space-y-0.5">
                {dayEvents.slice(0, 1).map((ev) => {
                  const c = getColor(ev.color);
                  return <div key={ev.id} className="truncate rounded px-1 py-0.5 text-[9px]" style={{ backgroundColor: c.bg, color: c.text }}>{ev.title}</div>;
                })}
                {daySessions.slice(0, 1).map((s) => {
                  const c = s.status === "completed" ? getColor("green") : getColor(s.color ?? "blue");
                  return (
                    <div key={s.id} className="truncate rounded px-1 py-0.5 text-[9px]" style={{ backgroundColor: c.bg, color: c.text }}>
                      {s.startTime} {s.client?.firstName ?? ""}
                    </div>
                  );
                })}
                {(daySessions.length + dayEvents.length) > 2 && <div className="text-[9px] text-[var(--text-faint)]">+{daySessions.length + dayEvents.length - 2}</div>}
              </div>
            </button>
          );
        })}
      </div>
    );
  }

  // ── VIEW: Week ──
  function renderWeekView() {
    return (
      <div className="rounded-lg border border-[var(--border)] overflow-hidden">
        {/* All-day events row */}
        {(() => {
          const anyAllDay = weekDays.some(d => (eventsByDate.get(toDateKey(d)) ?? []).some(e => e.allDay));
          if (!anyAllDay) return null;
          return (
            <div className="grid grid-cols-8 gap-px bg-[var(--border)]">
              <div className="bg-[var(--bg)] px-1 py-1 text-[9px] text-[var(--text-faint)] flex items-center justify-center">All day</div>
              {weekDays.map((d) => {
                const dk = toDateKey(d);
                const allDayEvts = (eventsByDate.get(dk) ?? []).filter(e => e.allDay);
                return (
                  <div key={dk} className="bg-[var(--bg)] px-1 py-1 space-y-0.5 min-h-[28px]">
                    {allDayEvts.map((ev) => {
                      const c = EVENT_COLORS[ev.color] ?? EVENT_COLORS.blue;
                      return (
                        <div key={ev.id} className={`flex items-center justify-between rounded px-1 py-0.5 border ${c.border} ${c.bg}`}>
                          <span className={`truncate text-[9px] ${c.text}`}>{ev.title}</span>
                          <button onClick={() => deleteEvent(ev.id)} className="text-[8px] text-[var(--text-faint)] hover:text-red-400 ml-1 shrink-0">&#10005;</button>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          );
        })()}

        {/* Header row */}
        <div className="grid grid-cols-8 gap-px bg-[var(--border)]">
          <div className="bg-[var(--bg-surface)] py-2 px-1" />
          {weekDays.map((d) => {
            const dk = toDateKey(d);
            const isToday = dk === todayKey;
            return (
              <div key={dk} className={`bg-[var(--bg-surface)] py-2 text-center ${isToday ? "border-b-2 border-[var(--accent)]" : ""}`}>
                <div className={`text-[10px] font-medium ${isToday ? "text-[var(--accent-text)]" : "text-[var(--text-muted)]"}`}>{DAY_NAMES[(d.getDay() + 6) % 7]}</div>
                <div className={`text-sm font-bold ${isToday ? "text-[var(--accent-text)]" : "text-[var(--text-secondary)]"}`}>{d.getDate()}</div>
              </div>
            );
          })}
        </div>

        {/* Timeline grid */}
        <div className="grid grid-cols-8 gap-px bg-[var(--border)] overflow-y-auto" style={{ maxHeight: "600px" }}>
          {/* Time labels column */}
          <div className="bg-[var(--bg)]">
            {HOURS.map((h) => (
              <div key={h} className="relative border-b border-[var(--border)]/30" style={{ height: "48px" }}>
                <span className="absolute top-0 right-1 text-[9px] text-[var(--text-faint)]">{pad2(h)}:00</span>
              </div>
            ))}
          </div>
          {/* 7 day columns */}
          {weekDays.map((d) => {
            const dk = toDateKey(d);
            return (
              <div key={dk} className="relative bg-[var(--bg)]">
                {renderTimeline(dk, 48, dk)}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ── VIEW: Day ──
  function renderDayView() {
    const dayKey = toDateKey(viewDate);
    const daySess = (sessionsByDate.get(dayKey) ?? []).filter(s => s.status !== "cancelled").sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));
    const dayEvts = (eventsByDate.get(dayKey) ?? []).sort((a, b) => a.allDay ? -1 : b.allDay ? 1 : timeToMinutes(a.startTime ?? "00:00") - timeToMinutes(b.startTime ?? "00:00"));

    return (
      <div className="rounded-lg border border-[var(--border)] overflow-hidden">
        {/* Day view header with form toggles */}
        <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-3">
          <div>
            <p className="text-xs text-[var(--text-muted)]">{daySess.length} session{daySess.length !== 1 ? "s" : ""} &middot; {dayEvts.length} event{dayEvts.length !== 1 ? "s" : ""}</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setDayViewForm(dayViewForm === "session" ? null : "session")}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${dayViewForm === "session" ? "bg-[var(--accent)] text-white" : "border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--accent-text)] hover:border-[var(--accent)]"}`}>
              + Session
            </button>
            <button onClick={() => setDayViewForm(dayViewForm === "event" ? null : "event")}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${dayViewForm === "event" ? "bg-blue-500 text-white" : "border border-[var(--border)] text-[var(--text-secondary)] hover:text-blue-400 hover:border-blue-500/30"}`}>
              + Event
            </button>
          </div>
        </div>

        {/* Collapsible forms */}
        {dayViewForm === "session" && renderSessionForm(dayKey)}
        {dayViewForm === "event" && renderEventForm(dayKey)}

        {/* All-day events banner */}
        {renderAllDayBanner(dayKey)}

        {/* Full-width timeline */}
        <div className="overflow-y-auto" style={{ maxHeight: "600px" }}>
          <div className="relative flex" style={{ height: `${HOURS.length * 56}px` }}>
            <div className="w-14 shrink-0 border-r border-[var(--border)]">
              {HOURS.map((h) => <div key={h} className="relative" style={{ height: "56px" }}><span className="absolute -top-2 right-2 text-[10px] text-[var(--text-faint)]">{pad2(h)}:00</span></div>)}
            </div>
            <div className="relative flex-1">
              {renderTimeline(dayKey, 56, dayKey)}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── VIEW: Events List ──
  function renderEventsView() {
    // Combine sessions and events into a single list
    type ListItem = {
      id: string;
      type: "session" | "event";
      date: string;
      time: string;
      endTime?: string;
      title: string;
      color?: string;
      allDay?: boolean;
      status?: string;
      data: CoachSessionData | CalendarEventData;
    };

    const items: ListItem[] = [];

    for (const s of sessions) {
      if (s.status === "cancelled") continue;
      items.push({
        id: s.id,
        type: "session",
        date: toDateKey(new Date(s.date)),
        time: s.startTime,
        endTime: s.endTime,
        title: s.client ? `${s.client.firstName} ${s.client.lastName}` : "Session",
        status: s.status,
        data: s,
      });
    }

    for (const ev of events) {
      items.push({
        id: ev.id,
        type: "event",
        date: toDateKey(new Date(ev.date)),
        time: ev.allDay ? "All day" : (ev.startTime ?? ""),
        endTime: ev.endTime ?? undefined,
        title: ev.title,
        color: ev.color,
        allDay: ev.allDay,
        data: ev,
      });
    }

    // Sort chronologically
    items.sort((a, b) => {
      const dateComp = a.date.localeCompare(b.date);
      if (dateComp !== 0) return dateComp;
      if (a.allDay) return -1;
      if (b.allDay) return 1;
      return timeToMinutes(a.time) - timeToMinutes(b.time);
    });

    // Filter
    const filtered = items.filter(item => {
      if (eventFilter === "sessions") return item.type === "session";
      if (eventFilter === "events") return item.type === "event";
      return true;
    });

    const isPast = (dateStr: string) => dateStr < todayKey;

    return (
      <div className="rounded-lg border border-[var(--border)] overflow-hidden">
        {/* Filter tabs */}
        <div className="flex items-center gap-1 border-b border-[var(--border)] px-4 py-2.5 bg-[var(--bg)]">
          {(["all", "sessions", "events"] as EventFilter[]).map((f) => (
            <button key={f} onClick={() => setEventFilter(f)}
              className={`rounded-md px-3 py-1 text-xs font-medium transition ${eventFilter === f ? "bg-[var(--accent)] text-white" : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"}`}>
              {f === "all" ? "All" : f === "sessions" ? "Sessions" : "Events"}
            </button>
          ))}
          <span className="ml-auto text-[10px] text-[var(--text-faint)]">{filtered.length} item{filtered.length !== 1 ? "s" : ""}</span>
        </div>

        {/* List */}
        <div className="max-h-[600px] overflow-y-auto divide-y divide-[var(--border)]">
          {filtered.length === 0 && (
            <div className="flex items-center justify-center py-12"><p className="text-sm text-[var(--text-faint)]">No items found</p></div>
          )}
          {filtered.map((item) => {
            const past = isPast(item.date);
            const dateObj = new Date(item.date + "T12:00:00");
            const dayLabel = dateObj.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });

            if (item.type === "session") {
              const s = item.data as CoachSessionData;
              const done = s.status === "completed";
              const sc = done ? getColor("green") : getColor(s.color ?? "blue");
              return (
                <div key={`s-${item.id}`} className={`flex items-center gap-4 px-5 py-3 ${past ? "opacity-40" : ""}`}>
                  <div className="w-24 shrink-0">
                    <div className="text-xs font-medium text-[var(--text-secondary)]">{dayLabel}</div>
                    <div className="text-[10px] text-[var(--text-muted)]">{item.time} - {item.endTime}</div>
                  </div>
                  <div className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: sc.dot }} />
                  <div className="flex-1 min-w-0">
                    <div className="truncate text-sm text-[var(--text-primary)]">{item.title}</div>
                  </div>
                  <span className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium" style={{ backgroundColor: sc.bg, color: sc.text }}>
                    {done ? "Completed" : "Session"}
                  </span>
                  <div className="flex gap-1 shrink-0">
                    <button onClick={() => toggleStatus(s)} className={`rounded px-2 py-0.5 text-[10px] border transition ${done ? "border-green-500/30 text-green-400 hover:bg-green-500/10" : "border-[var(--accent)] text-[var(--accent-text)] hover:bg-[var(--accent)]/10"}`}>
                      {done ? "\u2713 Done" : "\u25CB Mark"}
                    </button>
                    <button onClick={() => cancelSession(s)} className="rounded px-2 py-0.5 text-[10px] border border-red-500/20 text-[var(--text-muted)] hover:text-red-400 hover:border-red-500/30 transition">Cancel</button>
                  </div>
                </div>
              );
            } else {
              const ev = item.data as CalendarEventData;
              const c = EVENT_COLORS[ev.color] ?? EVENT_COLORS.blue;
              return (
                <div key={`e-${item.id}`} className={`flex items-center gap-4 px-5 py-3 ${past ? "opacity-40" : ""}`}>
                  <div className="w-24 shrink-0">
                    <div className="text-xs font-medium text-[var(--text-secondary)]">{dayLabel}</div>
                    <div className="text-[10px] text-[var(--text-muted)]">{item.allDay ? "All day" : `${item.time}${item.endTime ? ` - ${item.endTime}` : ""}`}</div>
                  </div>
                  <div className={`h-2 w-2 rounded-full shrink-0`} style={{ backgroundColor: item.color === "yellow" ? "var(--accent)" : item.color === "blue" ? "#3b82f6" : item.color === "green" ? "#22c55e" : item.color === "red" ? "#ef4444" : "#a855f7" }} />
                  <div className="flex-1 min-w-0">
                    <div className={`truncate text-sm ${c.text}`}>{item.title}</div>
                  </div>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${c.bg} ${c.text}`}>Event</span>
                  <button onClick={() => deleteEvent(ev.id)} className="rounded px-2 py-0.5 text-[10px] border border-red-500/20 text-[var(--text-muted)] hover:text-red-400 hover:border-red-500/30 transition shrink-0">Delete</button>
                </div>
              );
            }
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5">
      {/* View mode tabs + navigation */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Left: Title + View tabs */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">Calendar</h2>
              <p className="mt-0.5 text-[10px] text-[var(--text-faint)]">{totalMonthSessions} session{totalMonthSessions !== 1 ? "s" : ""} &middot; {events.length} event{events.length !== 1 ? "s" : ""}</p>
            </div>
          </div>
          <div className="flex gap-1 rounded-lg bg-[var(--bg)] p-1">
            {(["month", "week", "day", "events"] as ViewMode[]).map((mode) => (
              <button key={mode} onClick={() => handleViewModeChange(mode)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${viewMode === mode ? "bg-[var(--accent)] text-white" : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"}`}>
                {mode === "month" ? "Month" : mode === "week" ? "Week" : mode === "day" ? "Day" : "Events"}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Navigation */}
        {viewMode !== "events" && (
          <div className="flex items-center gap-3">
            <button onClick={handlePrev} className="rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-1.5 text-sm text-[var(--text-secondary)] hover:border-[var(--accent)] transition">&larr;</button>
            <span className="min-w-[180px] text-center text-sm font-medium text-[var(--text-primary)]">{getPeriodLabel()}</span>
            <button onClick={handleNext} className="rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-1.5 text-sm text-[var(--text-secondary)] hover:border-[var(--accent)] transition">&rarr;</button>
            <button onClick={goToToday} className="rounded-lg border border-[var(--accent)] bg-[var(--bg)] px-3 py-1.5 text-xs font-medium text-[var(--accent-text)] hover:bg-[var(--accent)]/10 transition">Today</button>
          </div>
        )}
      </div>

      {/* Session tracker */}
      {clientSessionInfo.length > 0 && (
        <div className="mb-4 grid gap-2 sm:grid-cols-3">
          {clientSessionInfo.map(({ client, used, base, carryover, total, remaining, billingDay }) => (
            <div key={client.id} className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-sm font-medium text-[var(--text-primary)]">{client.firstName} {client.lastName}</span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[10px] text-[var(--text-muted)]">{base}/mo</span>
                    {carryover > 0 && <span className="text-[10px] text-[var(--accent-text)]">+{carryover}</span>}
                    <span className="text-[10px] text-[var(--text-faint)]">&middot; {billingDay}{["st","nd","rd"][billingDay-1] ?? "th"}</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`text-lg font-bold ${remaining === 0 ? "text-red-400" : remaining <= 2 ? "text-yellow-300" : "text-[var(--accent-text)]"}`}>{remaining}</span>
                  <div className="text-[10px] text-[var(--text-faint)]">{used}/{total}</div>
                </div>
              </div>
              <div className="mt-2 h-1 rounded-full bg-[var(--border)] overflow-hidden">
                <div className={`h-full rounded-full ${remaining === 0 ? "bg-red-400" : remaining <= 2 ? "bg-yellow-300" : "bg-[var(--accent)]"}`} style={{ width: `${total > 0 ? Math.min((used / total) * 100, 100) : 0}%` }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* View content */}
      {viewMode === "month" && renderMonthView()}
      {viewMode === "week" && renderWeekView()}
      {viewMode === "day" && renderDayView()}
      {viewMode === "events" && renderEventsView()}

      {/* Day modal (only for month view clicks) */}
      {selectedDay && viewMode === "month" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--bg)]/80 backdrop-blur-sm" onClick={() => { setSelectedDay(null); setModalForm(null); }}>
          <div className="relative max-h-[90vh] w-full max-w-2xl overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg-card)] shadow-2xl" onClick={(e) => e.stopPropagation()}>
            {/* Modal header */}
            <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
              <div>
                <h3 className="text-lg font-bold text-[var(--text-primary)]">{selectedDateLabel}</h3>
                <p className="text-xs text-[var(--text-muted)]">{selectedSessions.length} session{selectedSessions.length !== 1 ? "s" : ""} &middot; {selectedEvents.length} event{selectedEvents.length !== 1 ? "s" : ""}</p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setModalForm(modalForm === "session" ? null : "session")}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${modalForm === "session" ? "bg-[var(--accent)] text-white" : "border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--accent-text)] hover:border-[var(--accent)]"}`}>
                  + Session
                </button>
                <button onClick={() => setModalForm(modalForm === "event" ? null : "event")}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${modalForm === "event" ? "bg-blue-500 text-white" : "border border-[var(--border)] text-[var(--text-secondary)] hover:text-blue-400 hover:border-blue-500/30"}`}>
                  + Event
                </button>
                <button onClick={() => { setSelectedDay(null); setModalForm(null); }} className="rounded-lg p-2 text-[var(--text-muted)] hover:text-[var(--text-primary)]">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
            </div>

            {/* Session form */}
            {modalForm === "session" && renderSessionForm(selectedDay)}

            {/* Event form */}
            {modalForm === "event" && renderEventForm(selectedDay)}

            {/* Timeline */}
            <div className="overflow-y-auto" style={{ maxHeight: "calc(90vh - 160px)" }}>
              {/* All-day events */}
              {selectedEvents.filter(e => e.allDay).length > 0 && (
                <div className="border-b border-[var(--border)] px-5 py-2 space-y-1">
                  {selectedEvents.filter(e => e.allDay).map((ev) => {
                    const c = EVENT_COLORS[ev.color] ?? EVENT_COLORS.blue;
                    return (
                      <div key={ev.id} className={`flex items-center justify-between rounded-lg border ${c.border} ${c.bg} px-3 py-2`}>
                        <div className={`text-sm font-medium ${c.text}`}>{ev.title}</div>
                        <button onClick={() => deleteEvent(ev.id)} className="text-[10px] text-[var(--text-faint)] hover:text-red-400">&#10005;</button>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Timed events + sessions */}
              <div className="relative flex" style={{ height: `${HOURS.length * 56}px` }}>
                <div className="w-14 shrink-0 border-r border-[var(--border)]">
                  {HOURS.map((h) => <div key={h} className="relative" style={{ height: "56px" }}><span className="absolute -top-2 right-2 text-[10px] text-[var(--text-faint)]">{pad2(h)}:00</span></div>)}
                </div>
                <div className="relative flex-1">
                  {HOURS.map((h) => <div key={h} className="border-b border-[var(--border)]/50" style={{ height: "56px" }} />)}
                  {HOURS.map((h) => (
                    <div key={`d-${h}`} className={`absolute left-0 right-0 transition ${dragOverHour === h ? "bg-[var(--accent-soft)]" : ""}`} style={{ top: `${(h - HOURS[0]) * 56}px`, height: "56px" }}
                      onDragOver={(e) => { e.preventDefault(); setDragOverHour(h); }} onDragLeave={() => setDragOverHour(null)} onDrop={(e) => { e.preventDefault(); handleDrop(h); }} />
                  ))}

                  {/* Timed items with column layout */}
                  {(() => {
                    const blocks = layoutBlocks(selectedSessions, selectedEvents.filter(e => !e.allDay));

                    return (
                      <>
                        {blocks.map((block) => renderTimelineBlock(block, 56))}
                        {blocks.length === 0 && (
                          <div className="absolute inset-0 flex items-center justify-center"><p className="text-sm text-[var(--text-faint)]">Click &quot;+ Session&quot; or &quot;+ Event&quot; to add</p></div>
                        )}
                      </>
                    );
                  })()}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
