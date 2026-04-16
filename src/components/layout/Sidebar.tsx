"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import Logo from "./Logo";
import { useTheme } from "./ThemeProvider";

const ICONS: Record<string, string> = {
  dashboard: "M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z",
  clients: "M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z",
  nutrition: "M15.362 5.214A8.252 8.252 0 0112 21 8.25 8.25 0 016.038 7.047 8.287 8.287 0 009 9.601a8.983 8.983 0 013.361-6.867 8.21 8.21 0 003 2.48z",
  workout: "M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z",
  calendar: "M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5",
  checkins: "M9 12l2 1.5L15 9m-7.5-3.836c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V19.5a2.25 2.25 0 002.25 2.25h7.5a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08",
  resources: "M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25",
  settings: "M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75",
};

function SvgIcon({ d }: { d: string }) {
  return <svg className="h-[18px] w-[18px] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={d} /></svg>;
}

export default function Sidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openSections, setOpenSections] = useState<Set<string>>(new Set());
  const { theme, toggleTheme } = useTheme();
  const [notifications, setNotifications] = useState<{ id: string; type: string; title: string; message: string; linkUrl: string | null; read: boolean; createdAt: string }[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 60000); // check every minute
    return () => clearInterval(interval);
  }, []);

  async function fetchNotifications() {
    try {
      const res = await fetch("/api/notifications");
      const data = await res.json();
      setNotifications(data.notifications ?? []);
      setUnreadCount(data.unreadCount ?? 0);
    } catch {}
  }

  async function markAllRead() {
    await fetch("/api/notifications", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "markAllRead" }) });
    fetchNotifications();
  }

  async function markRead(id: string) {
    await fetch("/api/notifications", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    fetchNotifications();
  }

  function toggleSection(name: string) {
    setOpenSections((prev) => { const n = new Set(prev); n.has(name) ? n.delete(name) : n.add(name); return n; });
  }

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(href + "/");
  }

  function NavLink({ href, label, icon, indent = false }: { href: string; label: string; icon?: string; indent?: boolean }) {
    const active = isActive(href);
    return (
      <Link href={href} onClick={() => setMobileOpen(false)}
        style={{
          backgroundColor: active ? "var(--accent-soft)" : "transparent",
          color: active ? "var(--accent-text)" : "var(--text-secondary)",
        }}
        className={`flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] transition hover:opacity-90 ${indent ? "ml-4 pl-6" : ""}`}>
        {icon && <SvgIcon d={icon} />}
        {!icon && indent && <div className="h-1 w-1 rounded-full shrink-0" style={{ backgroundColor: "var(--text-faint)" }} />}
        <span className="truncate">{label}</span>
      </Link>
    );
  }

  function SectionToggle({ name, label, icon }: { name: string; label: string; icon: string }) {
    const open = openSections.has(name);
    return (
      <button onClick={() => toggleSection(name)}
        className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-[13px] transition"
        style={{ color: "var(--text-secondary)" }}>
        <div className="flex items-center gap-3"><SvgIcon d={icon} /><span>{label}</span></div>
        <svg className={`h-3.5 w-3.5 transition ${open ? "rotate-180" : ""}`} style={{ color: "var(--text-faint)" }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
    );
  }

  const sidebarContent = (
    <div className="flex h-full flex-col" style={{ backgroundColor: "var(--bg-card)", borderRight: "1px solid var(--border)" }}>
      <div className="flex items-center px-5 py-5" style={{ borderBottom: "1px solid var(--border)" }}>
        <Logo className="h-7" />
      </div>

      <nav className="flex-1 overflow-y-auto px-2 py-4 space-y-0.5">
        <NavLink href="/" label="Dashboard" icon={ICONS.dashboard} />

        <SectionToggle name="clients" label="Clients" icon={ICONS.clients} />
        {openSections.has("clients") && (
          <div className="space-y-0.5 pb-1">
            <NavLink href="/clients" label="All Clients" indent />
            <NavLink href="/clients/check-ins" label="Check-Ins" indent />
          </div>
        )}

        <SectionToggle name="nutrition" label="Nutrition" icon={ICONS.nutrition} />
        {openSections.has("nutrition") && (
          <div className="space-y-0.5 pb-1">
            <NavLink href="/meals" label="Meal Library" indent />
            <NavLink href="/calculator" label="TDEE Calculator" indent />
            <NavLink href="/meal-plan" label="Meal Plans" indent />
          </div>
        )}

        <SectionToggle name="workout" label="Workout" icon={ICONS.workout} />
        {openSections.has("workout") && (
          <div className="space-y-0.5 pb-1">
            <NavLink href="/programs" label="Programs" indent />
            <NavLink href="/exercises" label="Exercise Library" indent />
          </div>
        )}

        <NavLink href="/calendar" label="Calendar" icon={ICONS.calendar} />

        <SectionToggle name="forms" label="Forms" icon={ICONS.checkins} />
        {openSections.has("forms") && (
          <div className="space-y-0.5 pb-1">
            <NavLink href="/check-ins" label="Weekly Check-In" indent />
            <NavLink href="/forms/daily-checkin" label="Daily Check-In" indent />
            <NavLink href="/forms/daily-tasks" label="Daily Tasks" indent />
          </div>
        )}

        <NavLink href="/resources" label="Resources" icon={ICONS.resources} />
        <NavLink href="/dashboard" label="Settings" icon={ICONS.settings} />
      </nav>

      {/* Notifications */}
      <div className="relative px-3 py-2" style={{ borderTop: "1px solid var(--border)" }}>
        <button onClick={() => setShowNotifications(!showNotifications)}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[13px] transition"
          style={{ color: "var(--text-secondary)" }}>
          <div className="relative">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" /></svg>
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-bold text-white" style={{ backgroundColor: "var(--accent)" }}>
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </div>
          <span>Notifications</span>
        </button>

        {showNotifications && (
          <div className="absolute bottom-full left-2 right-2 mb-1 z-50 max-h-80 overflow-hidden rounded-xl border shadow-2xl" style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border)" }}>
            <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: "1px solid var(--border)" }}>
              <span className="text-xs font-bold" style={{ color: "var(--text-primary)" }}>Notifications</span>
              {unreadCount > 0 && (
                <button onClick={markAllRead} className="text-[10px]" style={{ color: "var(--accent-text)" }}>Mark all read</button>
              )}
            </div>
            <div className="overflow-y-auto" style={{ maxHeight: "250px" }}>
              {notifications.length === 0 ? (
                <div className="px-4 py-6 text-center text-xs" style={{ color: "var(--text-muted)" }}>No notifications</div>
              ) : notifications.map(n => {
                const displayTitle = n.type === "session_reminder" ? "Session Reminder" : n.type === "check_in_due" ? "Check-In Due" : n.type === "sessions_low" ? "Sessions Low" : "Notification";
                const timeAgo = (() => {
                  const diff = Date.now() - new Date(n.createdAt).getTime();
                  const mins = Math.floor(diff / 60000);
                  if (mins < 60) return `${mins}m`;
                  const hrs = Math.floor(mins / 60);
                  if (hrs < 24) return `${hrs}h`;
                  return `${Math.floor(hrs / 24)}d`;
                })();

                return (
                  <Link key={n.id} href={n.linkUrl ?? "#"} onClick={() => { markRead(n.id); setShowNotifications(false); setMobileOpen(false); }}
                    className="block px-4 py-3 transition" style={{ opacity: n.read ? 0.5 : 1, borderBottom: "1px solid var(--border)" }}>
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="text-[11px] font-medium" style={{ color: "var(--text-primary)" }}>{displayTitle}</div>
                        <div className="text-[10px] mt-0.5" style={{ color: "var(--text-muted)" }}>{n.message}</div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0 ml-2">
                        <span className="text-[9px]" style={{ color: "var(--text-faint)" }}>{timeAgo}</span>
                        {!n.read && <div className="h-2 w-2 rounded-full" style={{ backgroundColor: "var(--accent)" }} />}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="px-3 py-3" style={{ borderTop: "1px solid var(--border)" }}>
        <button onClick={toggleTheme}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[13px] transition"
          style={{ color: "var(--text-secondary)" }}>
          {theme === "dark" ? (
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" /></svg>
          ) : (
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" /></svg>
          )}
          <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <div className="fixed top-0 left-0 right-0 z-50 flex h-14 items-center justify-between px-4 lg:hidden"
        style={{ backgroundColor: "var(--bg-card)", borderBottom: "1px solid var(--border)" }}>
        <Logo className="h-6" />
        <button onClick={() => setMobileOpen(!mobileOpen)} style={{ color: "var(--text-secondary)" }}>
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {mobileOpen
              ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />}
          </svg>
        </button>
      </div>

      {mobileOpen && <div className="fixed inset-0 z-40 lg:hidden" style={{ backgroundColor: "var(--overlay)" }} onClick={() => setMobileOpen(false)} />}

      <aside className={`fixed top-0 left-0 z-40 h-full w-60 transition-transform duration-200 ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        {sidebarContent}
      </aside>

      <div className="h-14 lg:hidden" />
    </>
  );
}
