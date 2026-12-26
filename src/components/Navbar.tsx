"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Menu, ShieldCheck, X, UserCheck } from "lucide-react";
import { ROLES, UserRole } from "@/lib/domain/types";

const PRIMARY_LINKS = [
  { href: "/app", label: "App" },
  { href: "/features", label: "Features" },
  { href: "/admin", label: "Admin" },
  { href: "/audit", label: "Audit & Evals" },
  { href: "/pitchdeck", label: "Pitch Deck" },
  { href: "/presentation", label: "Slides" },
  { href: "/architecture", label: "Architecture" },
  { href: "/security", label: "Security" },
  { href: "/data", label: "Data" },
];

export function Navbar({ initialRole }: { initialRole: UserRole }) {
  const pathname = usePathname();
  const router = useRouter();
  const [role, setRole] = useState<UserRole>(initialRole);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [switching, setSwitching] = useState(false);

  async function handleRoleChange(nextRole: UserRole) {
    setSwitching(true);
    try {
      const res = await fetch("/api/role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ role: nextRole }),
      });
      if (res.ok) {
        setRole(nextRole);
        router.refresh();
      }
    } finally {
      setSwitching(false);
    }
  }

  return (
    <header className="sticky top-0 z-40 bg-[#0B1220] text-white border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-6 min-w-0">
            <Link href="/" className="flex items-center gap-2.5 shrink-0">
              <span className="h-8 w-8 rounded-md bg-emerald-600/20 border border-emerald-500/40 flex items-center justify-center">
                <ShieldCheck className="h-5 w-5 text-emerald-400" />
              </span>
              <span className="font-bold tracking-tight text-base">ShieldPilot</span>
            </Link>

            <nav className="hidden lg:flex items-center gap-1" aria-label="Primary Navigation">
              {PRIMARY_LINKS.map((item) => {
                const active =
                  item.href === "/app"
                    ? pathname === "/app" || pathname.startsWith("/app/")
                    : pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? "bg-white/15 text-white"
                        : "text-slate-300 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="hidden sm:flex items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-700 rounded-md px-2 py-1">
              <UserCheck className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
              <label htmlFor="global-role-select" className="sr-only">
                Active Role
              </label>
              <select
                id="global-role-select"
                value={role}
                disabled={switching}
                onChange={(e) => handleRoleChange(e.target.value as UserRole)}
                className="bg-transparent text-xs font-medium text-slate-100 focus:outline-none cursor-pointer"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r} className="bg-[#0B1220] text-white">
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <Link
              href="/demo-user"
              className="px-2.5 py-1.5 rounded-md text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
            >
              Demo User
            </Link>
            <Link
              href="/demo-admin"
              className="px-2.5 py-1.5 rounded-md text-xs font-semibold bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white transition-colors"
            >
              Demo Admin
            </Link>
          </div>

          <button
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-md text-slate-300 hover:text-white hover:bg-white/10"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-800 bg-[#0B1220] px-4 py-3 space-y-3">
          <div className="grid grid-cols-2 gap-1.5">
            {PRIMARY_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`px-3 py-2 rounded-md text-xs font-medium ${
                  pathname === item.href
                    ? "bg-white/15 text-white"
                    : "text-slate-300 hover:bg-white/5"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center gap-2">
            <select
              aria-label="Active Role Mobile"
              value={role}
              disabled={switching}
              onChange={(e) => handleRoleChange(e.target.value as UserRole)}
              className="bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-xs text-white"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <Link
              href="/demo-user"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-1.5 rounded-md text-xs font-semibold bg-emerald-600 text-white"
            >
              Demo User
            </Link>
            <Link
              href="/demo-admin"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-1.5 rounded-md text-xs font-semibold bg-slate-800 border border-slate-600 text-white"
            >
              Demo Admin
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
