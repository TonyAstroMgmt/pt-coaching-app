"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import Logo from "./Logo";

type DropdownItem = { href: string; label: string };

function NavDropdown({ items, onClose }: { items: DropdownItem[]; onClose: () => void }) {
  return (
    <div className="absolute left-0 top-full mt-2 w-52 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] py-2 shadow-2xl">
      {items.map((item) => (
        <Link key={item.href} href={item.href} onClick={onClose}
          className="block px-4 py-2.5 text-sm text-[var(--text-secondary)] transition hover:bg-[var(--bg-surface)] hover:text-[var(--accent-text)]">
          {item.label}
        </Link>
      ))}
    </div>
  );
}

const nutritionLinks: DropdownItem[] = [
  { href: "/meals", label: "Meal Prep Ideas" },
  { href: "/calculator", label: "TDEE Calculator" },
  { href: "/meal-plan", label: "Meal Plans" },
  { href: "/shopping-list", label: "Shopping List" },
];
const trainingLinks: DropdownItem[] = [
  { href: "/programs", label: "Programs" },
  { href: "/exercises", label: "Exercise Library" },
  { href: "/check-ins", label: "Check-Ins" },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenDropdown(null);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <nav ref={navRef} className="border-b border-[var(--border)] bg-[var(--bg)]/90 backdrop-blur-md sticky top-0 z-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link href="/"><Logo className="h-8" /></Link>

          <div className="hidden items-center gap-1 md:flex">
            {[
              { name: "nutrition", label: "Nutrition", items: nutritionLinks },
              { name: "training", label: "Training", items: trainingLinks },
            ].map((dd) => (
              <div key={dd.name} className="relative">
                <button onClick={() => setOpenDropdown(openDropdown === dd.name ? null : dd.name)}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium tracking-wide transition ${
                    openDropdown === dd.name ? "text-[var(--accent-text)]" : "text-[var(--text-secondary)] hover:text-[var(--accent-text)]"
                  }`}>
                  {dd.label}
                  <svg className={`h-3 w-3 transition ${openDropdown === dd.name ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                {openDropdown === dd.name && <NavDropdown items={dd.items} onClose={() => setOpenDropdown(null)} />}
              </div>
            ))}
            {[
              { href: "/clients", label: "Clients" },
              { href: "/resources", label: "Resources" },
              { href: "/dashboard", label: "Manage" },
            ].map((link) => (
              <Link key={link.href} href={link.href}
                className="rounded-lg px-3 py-2 text-sm font-medium tracking-wide text-[var(--text-secondary)] transition hover:text-[var(--accent-text)]">
                {link.label}
              </Link>
            ))}
          </div>

          <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden">
            <svg className="h-6 w-6 text-[var(--text-secondary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileOpen
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />}
            </svg>
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t border-[var(--border)] pb-4 pt-3 md:hidden">
            <div className="mb-1 px-3 text-[10px] font-bold uppercase tracking-[0.15em] text-[var(--accent-text)]/50">Nutrition</div>
            {nutritionLinks.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setMobileOpen(false)}
                className="block px-6 py-2.5 text-sm text-[var(--text-secondary)] hover:text-[var(--accent-text)]">{l.label}</Link>
            ))}
            <div className="mb-1 mt-4 px-3 text-[10px] font-bold uppercase tracking-[0.15em] text-[var(--accent-text)]/50">Training</div>
            {trainingLinks.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setMobileOpen(false)}
                className="block px-6 py-2.5 text-sm text-[var(--text-secondary)] hover:text-[var(--accent-text)]">{l.label}</Link>
            ))}
            <div className="mt-4 border-t border-[var(--border)] pt-3">
              {[{ href: "/clients", label: "Clients" }, { href: "/resources", label: "Resources" }, { href: "/dashboard", label: "Manage" }].map((l) => (
                <Link key={l.href} href={l.href} onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2.5 text-sm text-[var(--text-secondary)] hover:text-[var(--accent-text)]">{l.label}</Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
