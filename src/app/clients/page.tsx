"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ClientData } from "@/types";

const STATUS_STYLES: Record<string, { bg: string; text: string; label: string }> = {
  PENDING: { bg: "bg-yellow-500/10", text: "text-yellow-300", label: "Pending" },
  SENT: { bg: "bg-blue-500/10", text: "text-blue-400", label: "Invited" },
  ACCEPTED: { bg: "bg-[var(--accent-soft)]", text: "text-[var(--accent-text)]", label: "Active" },
  EXPIRED: { bg: "bg-red-500/10", text: "text-red-400", label: "Expired" },
};

type CheckInSub = {
  id: string;
  submittedAt: string;
  template?: { name: string } | null;
  client?: { firstName: string; lastName: string } | null;
  responses: { value: string | null; imageUrl: string | null; field: { label: string; fieldType: string } }[];
};

type ViewMode = "grid" | "list";
type Tab = "clients" | "check-ins";

export default function ClientsPage() {
  const [clients, setClients] = useState<ClientData[]>([]);
  const [checkIns, setCheckIns] = useState<CheckInSub[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [activeTab, setActiveTab] = useState<Tab>("clients");
  const [inviting, setInviting] = useState<string | null>(null);
  const [actionMenuId, setActionMenuId] = useState<string | null>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      const target = e.target as HTMLElement;
      if (!target.closest("[data-action-menu]")) {
        setActionMenuId(null);
      }
    }
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    const timeout = setTimeout(() => {
      fetch(`/api/clients?${params}`).then((r) => r.json()).then((data) => {
        setClients(Array.isArray(data) ? data : []);
        setLoading(false);
      });
    }, 300);
    return () => clearTimeout(timeout);
  }, [search]);

  useEffect(() => {
    fetch("/api/check-ins/submissions").then((r) => r.json()).then((data) => {
      setCheckIns(Array.isArray(data) ? data : []);
    });
  }, []);

  async function sendInvite(id: string) {
    setInviting(id);
    try {
      const res = await fetch(`/api/clients/${id}/invite`, { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setClients((prev) => prev.map((c) => (c.id === id ? { ...c, ...data.client } : c)));
      }
    } catch {} finally { setInviting(null); }
  }

  async function deleteClient(id: string) {
    if (!confirm("Remove this client?")) return;
    await fetch(`/api/clients/${id}`, { method: "DELETE" });
    setClients((prev) => prev.filter((c) => c.id !== id));
  }

  function formatDate(d: string) {
    return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  }
  function formatTime(d: string) {
    return new Date(d).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  }
  function timeAgo(d: string) {
    const diff = Date.now() - new Date(d).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 7) return `${days}d ago`;
    return formatDate(d);
  }

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Clients</h1>
          <p className="text-sm text-[var(--text-muted)]">{clients.length} client{clients.length !== 1 ? "s" : ""}</p>
        </div>
        <Link href="/clients/new" className="neon-btn inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm">
          + Add Client
        </Link>
      </div>

      {/* Tabs + View toggle + Search */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1">
          {(["clients", "check-ins"] as Tab[]).map((t) => (
            <button key={t} onClick={() => setActiveTab(t)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                activeTab === t ? "bg-[var(--accent)] text-white" : "bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}>
              {t === "clients" ? "Clients" : "Check-Ins"}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          {activeTab === "clients" && (
            <>
              <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
                placeholder="Search..."
                className="w-48 rounded-lg border neon-input px-3 py-2 text-sm" />
              <div className="flex rounded-lg border border-[var(--border)] overflow-hidden">
                <button onClick={() => setViewMode("grid")}
                  className={`px-2.5 py-1.5 transition ${viewMode === "grid" ? "bg-[var(--accent-soft)] text-[var(--accent-text)]" : "text-[var(--text-muted)] hover:text-[var(--text-secondary)]"}`}>
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
                  </svg>
                </button>
                <button onClick={() => setViewMode("list")}
                  className={`px-2.5 py-1.5 transition ${viewMode === "list" ? "bg-[var(--accent-soft)] text-[var(--accent-text)]" : "text-[var(--text-muted)] hover:text-[var(--text-secondary)]"}`}>
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3.75 12h16.5m-16.5 3.75h16.5M3.75 19.5h16.5M5.625 4.5h12.75a1.875 1.875 0 010 3.75H5.625a1.875 1.875 0 010-3.75z" />
                  </svg>
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* ── Clients Tab ── */}
      {activeTab === "clients" && (
        <>
          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[...Array(4)].map((_, i) => <div key={i} className="h-32 animate-pulse rounded-xl bg-[var(--bg-surface)]" />)}
            </div>
          ) : clients.length === 0 ? (
            <div className="py-20 text-center">
              <p className="text-lg text-[var(--text-muted)]">{search ? "No clients match your search." : "No clients yet."}</p>
              <Link href="/clients/new" className="mt-4 inline-block text-sm font-medium text-[var(--accent-text)]">
                Add your first client &rarr;
              </Link>
            </div>
          ) : viewMode === "grid" ? (
            /* Grid view */
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 overflow-visible">
              {clients.map((client) => {
                const status = STATUS_STYLES[client.inviteStatus] ?? STATUS_STYLES.PENDING;
                return (
                  <div key={client.id} className={`glow-card relative rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5 transition ${actionMenuId === client.id ? "z-50" : ""}`}>
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <Link href={`/clients/${client.id}`} className="text-[15px] font-semibold text-[var(--text-primary)] hover:text-[var(--accent-text)]">
                          {client.firstName} {client.lastName}
                        </Link>
                        <div className="mt-0.5 text-xs text-[var(--text-muted)]">{client.email}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${status.bg} ${status.text}`}>
                          {status.label}
                        </span>
                        {/* Three-dot menu */}
                        <div className="relative" data-action-menu>
                          <button onClick={() => setActionMenuId(actionMenuId === client.id ? null : client.id)}
                            className="rounded-lg p-1 text-[var(--text-faint)] hover:text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] transition">
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.75a.75.75 0 110-1.5.75.75 0 010 1.5zM12 12.75a.75.75 0 110-1.5.75.75 0 010 1.5zM12 18.75a.75.75 0 110-1.5.75.75 0 010 1.5z" />
                            </svg>
                          </button>
                          {actionMenuId === client.id && (
                            <div className="absolute right-0 top-full mt-1 z-50 w-52 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] py-1 shadow-2xl">
                              <Link href={`/clients/${client.id}`} onClick={() => setActionMenuId(null)}
                                className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]">
                                <svg className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" /></svg>
                                View Client
                              </Link>
                              {client.inviteStatus !== "ACCEPTED" && (
                                <button onClick={() => { sendInvite(client.id); setActionMenuId(null); }}
                                  className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]">
                                  <svg className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" /></svg>
                                  {client.inviteStatus === "SENT" ? "Resend Invitation" : "Send Invitation"}
                                </button>
                              )}
                              <Link href={`/clients/${client.id}?tab=profile`} onClick={() => setActionMenuId(null)}
                                className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]">
                                <svg className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z" /></svg>
                                Edit Client
                              </Link>
                              <Link href={`/clients/${client.id}?tab=meal-plan`} onClick={() => setActionMenuId(null)}
                                className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]">
                                <svg className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" /></svg>
                                Meal Plan
                              </Link>
                              <Link href={`/clients/${client.id}?tab=workouts`} onClick={() => setActionMenuId(null)}
                                className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]">
                                <svg className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" /></svg>
                                Workouts
                              </Link>
                              <button onClick={() => { deleteClient(client.id); setActionMenuId(null); }}
                                className="flex w-full items-center gap-2.5 border-t border-[var(--border)] px-3 py-2.5 text-left text-xs text-red-400 hover:bg-red-500/10">
                                <svg className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>
                                Delete Client
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    {client.goals && <p className="mt-3 line-clamp-2 text-xs text-[var(--text-muted)]">{client.goals}</p>}
                    <div className="mt-3 flex items-center gap-2 text-[10px] text-[var(--text-faint)]">
                      {client.clientType === "in_person" && <span className="rounded bg-[var(--bg-surface)] px-1.5 py-0.5">In Person</span>}
                      {client.clientType === "online" && <span className="rounded bg-[var(--bg-surface)] px-1.5 py-0.5">Online</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* List view */
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)]">
              <table className="w-full">
                <thead className="border-b border-[var(--border)] bg-[var(--bg)]">
                  <tr>
                    <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-[var(--text-faint)]">Name</th>
                    <th className="hidden px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-[var(--text-faint)] sm:table-cell">Email</th>
                    <th className="hidden px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-[var(--text-faint)] md:table-cell">Type</th>
                    <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-[var(--text-faint)]">Status</th>
                    <th className="px-4 py-3 text-right text-[10px] font-bold uppercase tracking-wider text-[var(--text-faint)]">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {clients.map((client) => {
                    const status = STATUS_STYLES[client.inviteStatus] ?? STATUS_STYLES.PENDING;
                    return (
                      <tr key={client.id} className="hover:bg-[var(--bg-hover)] transition">
                        <td className="px-4 py-3">
                          <Link href={`/clients/${client.id}`} className="text-sm font-medium text-[var(--text-primary)] hover:text-[var(--accent-text)]">
                            {client.firstName} {client.lastName}
                          </Link>
                        </td>
                        <td className="hidden px-4 py-3 text-sm text-[var(--text-muted)] sm:table-cell">{client.email}</td>
                        <td className="hidden px-4 py-3 text-xs text-[var(--text-muted)] capitalize md:table-cell">{client.clientType?.replace("_", " ") ?? "online"}</td>
                        <td className="px-4 py-3">
                          <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${status.bg} ${status.text}`}>{status.label}</span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="relative inline-block" data-action-menu>
                            <button onClick={(e) => { e.preventDefault(); setActionMenuId(actionMenuId === client.id ? null : client.id); }}
                              className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent-text)] transition">
                              Actions ▾
                            </button>
                            {actionMenuId === client.id && (
                              <div className="absolute right-0 top-full mt-1 z-50 w-52 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] py-1 shadow-2xl">
                                <Link href={`/clients/${client.id}`} onClick={() => setActionMenuId(null)}
                                  className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]">
                                  <svg className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" /></svg>
                                  View Client
                                </Link>
                                {client.inviteStatus !== "ACCEPTED" && (
                                  <button onClick={(e) => { e.preventDefault(); sendInvite(client.id); setActionMenuId(null); }}
                                    disabled={inviting === client.id}
                                    className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] disabled:opacity-50">
                                    <svg className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" /></svg>
                                    {client.inviteStatus === "SENT" ? "Resend Invitation" : "Send Invitation"}
                                  </button>
                                )}
                                <Link href={`/clients/${client.id}?tab=profile`} onClick={() => setActionMenuId(null)}
                                  className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]">
                                  <svg className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z" /></svg>
                                  Edit Client
                                </Link>
                                <Link href={`/clients/${client.id}?tab=meal-plan`} onClick={() => setActionMenuId(null)}
                                  className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]">
                                  <svg className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" /></svg>
                                  Meal Plan
                                </Link>
                                <Link href={`/clients/${client.id}?tab=workouts`} onClick={() => setActionMenuId(null)}
                                  className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]">
                                  <svg className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" /></svg>
                                  Workouts
                                </Link>
                                <button onClick={(e) => { e.preventDefault(); deleteClient(client.id); setActionMenuId(null); }}
                                  className="flex w-full items-center gap-2.5 border-t border-[var(--border)] px-3 py-2.5 text-left text-xs text-red-400 hover:bg-red-500/10">
                                  <svg className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>
                                  Delete Client
                                </button>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {/* ── Check-Ins Tab ── */}
      {activeTab === "check-ins" && (
        <div>
          {checkIns.length === 0 ? (
            <div className="py-20 text-center">
              <p className="text-lg text-[var(--text-muted)]">No check-in submissions yet.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {checkIns.map((sub) => (
                <div key={sub.id} className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-[var(--text-primary)]">
                          {sub.client ? `${sub.client.firstName} ${sub.client.lastName}` : "Unknown"}
                        </span>
                        <span className="rounded bg-[var(--bg-surface)] px-2 py-0.5 text-[10px] text-[var(--text-secondary)]">
                          {sub.template?.name ?? "Check-In"}
                        </span>
                      </div>
                      <div className="mt-0.5 text-xs text-[var(--text-muted)]">
                        {formatDate(sub.submittedAt)} at {formatTime(sub.submittedAt)}
                      </div>
                    </div>
                    <span className="text-xs text-[var(--text-faint)]">{timeAgo(sub.submittedAt)}</span>
                  </div>

                  {/* Response summary */}
                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {sub.responses.slice(0, 6).map((resp, i) => (
                      <div key={i} className="rounded-lg bg-[var(--bg)] px-3 py-2">
                        <div className="text-[10px] font-medium text-[var(--text-muted)]">{resp.field.label}</div>
                        {resp.imageUrl ? (
                          <img src={resp.imageUrl} alt="" className="mt-1 h-16 w-full rounded object-cover" />
                        ) : resp.field.fieldType === "SCALE" ? (
                          <div className="mt-1 flex gap-0.5">
                            {Array.from({ length: 10 }, (_, n) => n + 1).map((n) => (
                              <div key={n} className={`h-2 flex-1 rounded-sm ${
                                parseInt(resp.value ?? "0") >= n ? "bg-[var(--accent)]" : "bg-[var(--bg-surface)]"
                              }`} />
                            ))}
                          </div>
                        ) : (
                          <div className="mt-0.5 text-sm text-[var(--text-primary)] truncate">{resp.value || "-"}</div>
                        )}
                      </div>
                    ))}
                  </div>

                  {sub.responses.length > 6 && (
                    <div className="mt-2 text-[10px] text-[var(--text-faint)]">+{sub.responses.length - 6} more fields</div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
