"use client";

import Link from "next/link";
import {
  Home,
  Music,
  Package,
  Plane,
  Users,
  ArrowRight,
  CalendarClock,
  MapPin,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { AvatarStack } from "@/components/ui/Avatar";
import { Reveal, StaggerList, StaggerItem } from "@/components/ui/motion";
import { Countdown } from "@/components/dashboard/Countdown";
import { VerdictChip } from "@/components/housing/Verdict";
import { evalFor, useStore } from "@/lib/store/store";
import { useHydrated } from "@/lib/store/useHydrated";
import { countUnresolvedClashes, buildMySchedule } from "@/lib/engine/clash";
import { usd, prettyTime, DAY_LABEL } from "@/lib/utils/format";
import { format } from "date-fns";

export default function Dashboard() {
  const hydrated = useHydrated();
  const s = useStore();
  const me = s.profiles.find((p) => p.id === s.currentUserId);

  const verdictRank = { clears: 0, partial: 1, fails: 2 };
  const best = [...s.listings]
    .filter((l) => l.status !== "rejected" && l.status !== "dead_link")
    .sort(
      (a, b) =>
        verdictRank[evalFor(a, s.constraints).overallVerdict] -
        verdictRank[evalFor(b, s.constraints).overallVerdict]
    )[0];

  const clashCount = hydrated
    ? countUnresolvedClashes(s.currentUserId, s.artists, s.artistPrefs)
    : 0;

  const suppliesNeeded = s.supplies.filter((x) => x.status === "needed").length;

  const nextArrivals = [...s.flights]
    .sort((a, b) => a.arrive_time.localeCompare(b.arrive_time))
    .slice(0, 3);

  const mySched = hydrated
    ? buildMySchedule(s.currentUserId, s.artists, s.artistPrefs)
    : { fri: [], sat: [], sun: [] };
  const nextSet =
    mySched.fri[0] || mySched.sat[0] || mySched.sun[0] || null;

  return (
    <div>
      {/* Hero */}
      <Reveal>
        <div className="relative mb-8 overflow-hidden rounded-3xl glass-strong p-6 sm:p-8">
          <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-amber-400/20 blur-3xl" />
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-amber-300/80">
                <MapPin size={14} /> Coachella Valley · Weekend 2
              </div>
              <h1 className="font-display text-3xl font-bold leading-tight sm:text-4xl">
                Hey {me?.display_name?.split(" ")[0] ?? "there"} — the desert
                awaits.
              </h1>
              <p className="mt-2 max-w-lg text-sand-300/80">
                {s.group.name}. Everything your crew needs to pull this off,
                one tap away.
              </p>
              <div className="mt-4 flex items-center gap-3">
                <AvatarStack
                  people={s.profiles.map((p) => ({ name: p.display_name }))}
                  max={6}
                />
                <span className="text-sm text-sand-300/70">
                  {s.members.length} in the crew
                </span>
              </div>
            </div>
            <div className="flex flex-col items-start gap-2 lg:items-end">
              <div className="flex items-center gap-1.5 text-xs uppercase tracking-widest text-sand-300/70">
                <CalendarClock size={14} /> Gates open Apr 15, 2027
              </div>
              <Countdown />
            </div>
          </div>
        </div>
      </Reveal>

      {/* At-a-glance cards */}
      <StaggerList className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {/* Housing */}
        <StaggerItem>
          <DashCard
            href="/housing"
            icon={<Home size={18} />}
            title="Housing"
            accent="amber"
          >
            {best ? (
              <div>
                <div className="font-display text-lg font-semibold leading-tight">
                  {best.title}
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <span className="font-display text-2xl font-bold text-gradient-gold">
                    {usd(evalFor(best, s.constraints).best.perPerson)}
                    <span className="ml-1 text-xs font-normal text-sand-300/70">
                      /pp
                    </span>
                  </span>
                  <VerdictChip
                    verdict={evalFor(best, s.constraints).overallVerdict}
                  />
                </div>
              </div>
            ) : (
              <p className="text-sm text-sand-300/70">No candidates yet.</p>
            )}
          </DashCard>
        </StaggerItem>

        {/* Lineup clashes */}
        <StaggerItem>
          <DashCard
            href="/lineup"
            icon={<Music size={18} />}
            title="Lineup clashes"
            accent="rose"
          >
            <div className="flex items-end justify-between">
              <div>
                <span className="font-display text-4xl font-bold text-gradient-gold">
                  {clashCount}
                </span>
                <p className="text-sm text-sand-300/70">
                  unresolved in your picks
                </p>
              </div>
              {nextSet && (
                <Chip tone="rose">
                  Next: {nextSet.artist.name}
                </Chip>
              )}
            </div>
          </DashCard>
        </StaggerItem>

        {/* Members */}
        <StaggerItem>
          <DashCard
            href="/group"
            icon={<Users size={18} />}
            title="The crew"
            accent="sage"
          >
            <div className="flex items-end justify-between">
              <div>
                <span className="font-display text-4xl font-bold text-gradient-gold">
                  {s.members.length}
                </span>
                <p className="text-sm text-sand-300/70">
                  joined · code {s.group.join_code}
                </p>
              </div>
              <AvatarStack
                people={s.profiles.map((p) => ({ name: p.display_name }))}
                max={4}
              />
            </div>
          </DashCard>
        </StaggerItem>

        {/* Supplies */}
        <StaggerItem>
          <DashCard
            href="/supplies"
            icon={<Package size={18} />}
            title="Supplies still needed"
            accent="amber"
          >
            <div>
              <span className="font-display text-4xl font-bold text-gradient-gold">
                {suppliesNeeded}
              </span>
              <p className="text-sm text-sand-300/70">items unclaimed</p>
            </div>
          </DashCard>
        </StaggerItem>

        {/* Next arrivals */}
        <StaggerItem>
          <DashCard
            href="/flights"
            icon={<Plane size={18} />}
            title="Next arrivals"
            accent="rose"
          >
            <div className="space-y-1.5">
              {nextArrivals.map((f) => {
                const who = s.profiles.find((p) => p.id === f.user_id);
                return (
                  <div
                    key={f.id}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="truncate">{who?.display_name}</span>
                    <span className="text-sand-300/70">
                      {f.arrive_airport} ·{" "}
                      {safeTime(f.arrive_time)}
                    </span>
                  </div>
                );
              })}
              {nextArrivals.length === 0 && (
                <p className="text-sm text-sand-300/70">No flights logged.</p>
              )}
            </div>
          </DashCard>
        </StaggerItem>

        {/* Your next set */}
        <StaggerItem>
          <DashCard
            href="/schedule"
            icon={<CalendarClock size={18} />}
            title="Your next planned set"
            accent="sage"
          >
            {nextSet ? (
              <div>
                <div className="font-display text-lg font-semibold">
                  {nextSet.artist.name}
                </div>
                <p className="mt-1 text-sm text-sand-300/70">
                  {DAY_LABEL[nextSet.artist.day]} ·{" "}
                  {prettyTime(nextSet.artist.start_time)} ·{" "}
                  {nextSet.artist.stage}
                </p>
                {nextSet.conflict && (
                  <Chip tone="warning" className="mt-2">
                    ⚠️ clashes with another pick
                  </Chip>
                )}
              </div>
            ) : (
              <p className="text-sm text-sand-300/70">
                Mark some artists as must-see on the Lineup.
              </p>
            )}
          </DashCard>
        </StaggerItem>
      </StaggerList>
    </div>
  );
}

function safeTime(iso: string): string {
  try {
    return format(new Date(iso), "MMM d, h:mma");
  } catch {
    return iso;
  }
}

function DashCard({
  href,
  icon,
  title,
  children,
  accent,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
  accent: "amber" | "rose" | "sage";
}) {
  const ring = {
    amber: "hover:shadow-glow",
    rose: "hover:shadow-glow-rose",
    sage: "hover:shadow-soft",
  }[accent];
  return (
    <Link href={href}>
      <Card interactive className={`group h-full ${ring}`}>
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-sand-100">
            <span className="text-amber-300">{icon}</span>
            {title}
          </div>
          <ArrowRight
            size={16}
            className="text-sand-400/50 transition group-hover:translate-x-0.5 group-hover:text-amber-300"
          />
        </div>
        {children}
      </Card>
    </Link>
  );
}
