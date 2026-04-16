"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function NewClientPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [gender, setGender] = useState("");
  const [goals, setGoals] = useState("");
  const [notes, setNotes] = useState("");
  const [sendInvite, setSendInvite] = useState(true);
  const [clientType, setClientType] = useState("online");
  const [sessionsPerMonth, setSessionsPerMonth] = useState("");
  const [billingDay, setBillingDay] = useState("1");
  const [clientColor, setClientColor] = useState("blue");
  const [checkInDay, setCheckInDay] = useState("");

  const colorOptions = [
    { key: "blue", label: "Blue", hex: "#3b82f6" },
    { key: "green", label: "Green", hex: "#22c55e" },
    { key: "red", label: "Red", hex: "#ef4444" },
    { key: "orange", label: "Orange", hex: "#f97316" },
    { key: "purple", label: "Purple", hex: "#a855f7" },
    { key: "pink", label: "Pink", hex: "#ec4899" },
    { key: "teal", label: "Teal", hex: "#14b8a6" },
    { key: "amber", label: "Amber", hex: "#f59e0b" },
    { key: "indigo", label: "Indigo", hex: "#6366f1" },
  ];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName, lastName, email, phone, dateOfBirth, gender, goals, notes, clientType, sessionsPerMonth: clientType === "in_person" && sessionsPerMonth ? parseInt(sessionsPerMonth) : null, billingDay: clientType === "in_person" && billingDay ? parseInt(billingDay) : null, color: clientColor, checkInDay: checkInDay || null }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to add client");
      }

      const client = await res.json();

      // Send invite if checked
      if (sendInvite) {
        await fetch(`/api/clients/${client.id}/invite`, { method: "POST" });
      }

      router.push("/clients");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  const inputClass = "w-full rounded-lg border neon-input px-3 py-2";

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <Link href="/clients" className="mb-4 inline-block text-sm text-[var(--text-muted)] hover:text-[var(--accent-text)]">&larr; Back to clients</Link>
      <h1 className="mb-6 text-3xl font-bold text-[var(--text-primary)]">Add Client</h1>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          {error && <div className="rounded-lg bg-red-500/10 p-4 text-sm text-red-400">{error}</div>}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-[var(--text-secondary)]">First Name *</label>
              <input type="text" required value={firstName} onChange={(e) => setFirstName(e.target.value)}
                className={inputClass} placeholder="John" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-[var(--text-secondary)]">Last Name *</label>
              <input type="text" required value={lastName} onChange={(e) => setLastName(e.target.value)}
                className={inputClass} placeholder="Smith" />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-[var(--text-secondary)]">Email *</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
              className={inputClass} placeholder="john@example.com" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-[var(--text-secondary)]">Phone</label>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
                className={inputClass} placeholder="+44 7123 456789" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-[var(--text-secondary)]">Date of Birth</label>
              <input type="date" value={dateOfBirth} onChange={(e) => setDateOfBirth(e.target.value)}
                className={inputClass} />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-[var(--text-secondary)]">Gender</label>
            <select value={gender} onChange={(e) => setGender(e.target.value)} className={inputClass}>
              <option value="">Select...</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
              <option value="prefer_not_to_say">Prefer not to say</option>
            </select>
          </div>

          {/* Colour */}
          <div>
            <label className="mb-2 block text-sm font-medium text-[var(--text-secondary)]">Colour Tag</label>
            <div className="flex gap-2">
              {colorOptions.map((c) => (
                <button key={c.key} type="button" onClick={() => setClientColor(c.key)}
                  className={`h-7 w-7 rounded-full border-2 transition ${clientColor === c.key ? "scale-110" : ""}`}
                  style={{ backgroundColor: c.hex, borderColor: clientColor === c.key ? "var(--text-primary)" : "transparent" }}
                  title={c.label} />
              ))}
            </div>
          </div>

          {/* Client Type */}
          <div>
            <label className="mb-2 block text-sm font-medium text-[var(--text-secondary)]">Client Type</label>
            <div className="flex gap-4">
              {[{ value: "online", label: "Online" }, { value: "in_person", label: "In Person" }].map((t) => (
                <label key={t.value} className="flex items-center gap-2">
                  <input type="radio" name="clientType" value={t.value} checked={clientType === t.value}
                    onChange={() => setClientType(t.value)} className="accent-[var(--accent)]" />
                  <span className="text-sm text-[var(--text-secondary)]">{t.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Sessions per Month + Billing Day - only for in_person */}
          {clientType === "in_person" && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-[var(--text-secondary)]">Sessions per Month</label>
                <input type="number" min="1" max="30" value={sessionsPerMonth}
                  onChange={(e) => setSessionsPerMonth(e.target.value)}
                  className={inputClass} placeholder="e.g. 4" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-[var(--text-secondary)]">Billing Day (of month)</label>
                <input type="number" min="1" max="28" value={billingDay}
                  onChange={(e) => setBillingDay(e.target.value)}
                  className={inputClass} placeholder="e.g. 1" />
                <p className="mt-1 text-[10px] text-[var(--text-muted)]">Sessions refresh on this day each month</p>
              </div>
            </div>
          )}

          {/* Check-In Day */}
          <div>
            <label className="mb-1 block text-sm font-medium text-[var(--text-secondary)]">Weekly Check-In Day</label>
            <select value={checkInDay} onChange={(e) => setCheckInDay(e.target.value)} className={inputClass}>
              <option value="">Not set</option>
              {["monday","tuesday","wednesday","thursday","friday","saturday","sunday"].map(d => (
                <option key={d} value={d}>{d.charAt(0).toUpperCase() + d.slice(1)}</option>
              ))}
            </select>
            <p className="mt-1 text-[10px] text-[var(--text-muted)]">Client will be prompted to fill in their check-in on this day</p>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-[var(--text-secondary)]">Goals</label>
            <textarea value={goals} onChange={(e) => setGoals(e.target.value)}
              rows={2} className={inputClass} placeholder="What are their fitness goals?" />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-[var(--text-secondary)]">Notes</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)}
              rows={2} className={inputClass} placeholder="Any injuries, preferences, or notes..." />
          </div>

          {/* Send invite checkbox */}
          <div className="flex items-center gap-3 rounded-lg bg-[var(--bg-surface)] p-4">
            <input type="checkbox" checked={sendInvite} onChange={(e) => setSendInvite(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent)]" id="sendInvite" />
            <label htmlFor="sendInvite" className="text-sm text-[var(--text-secondary)]">
              Send email invitation after adding
              <span className="block text-xs text-[var(--text-muted)] mt-0.5">
                Email delivery will be enabled when an email provider is configured
              </span>
            </label>
          </div>

          <button type="submit" disabled={loading}
            className="neon-btn w-full rounded-lg py-3 text-sm disabled:opacity-50">
            {loading ? "Adding Client..." : "Add Client"}
          </button>
        </form>
      </div>
    </div>
  );
}
