"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { NAV, MOBILE_NAV } from "./nav";
import { DesertScene } from "./DesertScene";
import { ThemeToggle } from "./ThemeToggle";
import { IdentitySwitcher } from "./IdentitySwitcher";
import { NotificationBell } from "./NotificationBell";
import { useStore } from "@/lib/store/store";
import { cn } from "@/lib/utils/cn";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const group = useStore((s) => s.group);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <div className="relative min-h-screen">
      <DesertScene variant="night" />

      <div className="mx-auto flex max-w-7xl gap-6 px-4 sm:px-6 lg:px-8">
        {/* Desktop sidebar */}
        <aside className="sticky top-0 hidden h-screen w-56 shrink-0 flex-col gap-1 py-6 lg:flex">
          <Link href="/" className="mb-6 flex items-center gap-2.5 px-2">
            <Logo />
            <div className="leading-none">
              <div className="font-display text-xl font-bold text-gradient-gold">
                Oasis
              </div>
              <div className="text-[10px] uppercase tracking-widest text-sand-300/70">
                Festival Hub
              </div>
            </div>
          </Link>

          <nav className="flex flex-col gap-1">
            {NAV.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                    active
                      ? "text-night-950"
                      : "text-sand-200 hover:bg-white/8 hover:text-sand-50"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-amber-400 to-terracotta-500 shadow-glow"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  <item.icon size={18} className="relative z-10" />
                  <span className="relative z-10">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto px-2 text-xs text-sand-400/60">
            <div className="rounded-xl glass p-3">
              <div className="font-medium text-sand-200 truncate">
                {group.name}
              </div>
              <div className="mt-1 font-mono text-amber-300">
                {group.join_code}
              </div>
            </div>
          </div>
        </aside>

        {/* Main column */}
        <div className="min-w-0 flex-1 pb-24 lg:pb-8">
          {/* Top bar */}
          <header className="sticky top-0 z-30 -mx-4 mb-4 flex items-center justify-between gap-3 border-b border-white/5 bg-night-950/40 px-4 py-3 backdrop-blur-xl sm:px-6">
            <Link href="/" className="flex items-center gap-2 lg:hidden">
              <Logo small />
              <span className="font-display text-lg font-bold text-gradient-gold">
                Oasis
              </span>
            </Link>
            <div className="hidden lg:block text-sm text-sand-300/70">
              {group.name}
            </div>
            <div className="flex items-center gap-1.5">
              <NotificationBell />
              <ThemeToggle />
              <IdentitySwitcher />
            </div>
          </header>

          <main className="px-0 sm:px-2">{children}</main>
        </div>
      </div>

      {/* Mobile bottom tab bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-white/10 bg-night-950/80 backdrop-blur-xl lg:hidden">
        <div className="mx-auto flex max-w-md items-stretch justify-between px-2">
          {MOBILE_NAV.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-1 flex-col items-center gap-1 py-2.5 text-[10px] font-medium transition",
                  active ? "text-amber-300" : "text-sand-300/70"
                )}
              >
                <item.icon size={20} />
                {item.short}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

function Logo({ small }: { small?: boolean }) {
  const s = small ? 28 : 36;
  return (
    <div
      className="grid place-items-center rounded-2xl bg-gradient-to-br from-amber-400 to-terracotta-500 shadow-glow"
      style={{ width: s, height: s }}
    >
      <svg viewBox="0 0 24 24" width={s * 0.6} height={s * 0.6} fill="none">
        <circle cx="12" cy="9" r="4" fill="#1b1733" />
        <path
          d="M12 13c-3 0-5 4-5 8h10c0-4-2-8-5-8z"
          fill="#1b1733"
        />
      </svg>
    </div>
  );
}
