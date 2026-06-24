"use client";

import { useState } from "react";
import { Pencil, Music, AlertTriangle } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Reveal } from "@/components/ui/motion";
import { Timeline } from "@/components/lineup/Timeline";
import { GroupSplits } from "@/components/lineup/GroupSplits";
import { LineupEditor } from "@/components/lineup/LineupEditor";
import { PrefButtons } from "@/components/lineup/PrefButtons";
import { useStore } from "@/lib/store/store";
import { useHydrated } from "@/lib/store/useHydrated";
import { buildMySchedule, userClashes } from "@/lib/engine/clash";
import { DAY_LABEL, prettyTime } from "@/lib/utils/format";
import type { FestivalDay } from "@/lib/types";

type View = "timeline" | "mine" | "group" | "all";

export default function LineupPage() {
  const hydrated = useHydrated();
  const artists = useStore((s) => s.artists);
  const prefs = useStore((s) => s.artistPrefs);
  const me = useStore((s) => s.currentUserId);

  const [day, setDay] = useState<FestivalDay>("fri");
  const [view, setView] = useState<View>("timeline");
  const [editOpen, setEditOpen] = useState(false);

  const clashes = hydrated ? userClashes(me, artists, prefs) : [];
  const mySched = hydrated
    ? buildMySchedule(me, artists, prefs)
    : { fri: [], sat: [], sun: [] };

  return (
    <div>
      <PageHeader
        eyebrow="Pillar B · Lineup"
        title="Lineup & Clashes"
        description="Mark every set must / want / skip. We surface your personal time clashes and where the whole crew splits."
        action={
          <Button variant="secondary" onClick={() => setEditOpen(true)}>
            <Pencil size={16} /> Edit lineup
          </Button>
        }
      />

      {/* clash summary banner */}
      {hydrated && clashes.length > 0 && (
        <Reveal>
          <div className="mb-5 flex items-start gap-3 rounded-2xl border border-terracotta-500/30 bg-terracotta-600/10 p-4">
            <AlertTriangle className="mt-0.5 shrink-0 text-terracotta-300" size={18} />
            <div>
              <div className="font-semibold text-terracotta-100">
                {clashes.length} time clash{clashes.length === 1 ? "" : "es"} in
                your picks
              </div>
              <ul className="mt-1 space-y-0.5 text-sm text-sand-200/90">
                {clashes.slice(0, 4).map((c, i) => (
                  <li key={i}>
                    <span className="font-medium">{c.a.name}</span> vs{" "}
                    <span className="font-medium">{c.b.name}</span> ·{" "}
                    {DAY_LABEL[c.a.day]} {prettyTime(c.a.start_time)}
                    {c.severity === "must-must" && (
                      <Chip tone="danger" className="ml-2">
                        both must-see
                      </Chip>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      )}

      {/* view tabs */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <ViewTab active={view === "timeline"} onClick={() => setView("timeline")}>
          Timeline
        </ViewTab>
        <ViewTab active={view === "mine"} onClick={() => setView("mine")}>
          My Schedule
        </ViewTab>
        <ViewTab active={view === "group"} onClick={() => setView("group")}>
          Group Splits
        </ViewTab>
        <ViewTab active={view === "all"} onClick={() => setView("all")}>
          All Sets
        </ViewTab>
      </div>

      {/* day tabs (timeline / all / mine) */}
      {view !== "group" && (
        <div className="mb-4 flex gap-2">
          {(["fri", "sat", "sun"] as FestivalDay[]).map((d) => (
            <button
              key={d}
              onClick={() => setDay(d)}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                day === d
                  ? "bg-gradient-to-r from-amber-400 to-terracotta-500 text-night-950"
                  : "bg-white/5 text-sand-200 hover:bg-white/10"
              }`}
            >
              {DAY_LABEL[d]}
            </button>
          ))}
        </div>
      )}

      {!hydrated ? (
        <div className="h-96 animate-pulse rounded-3xl bg-white/5" />
      ) : view === "timeline" ? (
        <Card>
          <Timeline day={day} />
          <Legend />
        </Card>
      ) : view === "group" ? (
        <GroupSplits />
      ) : view === "mine" ? (
        <MySchedule entries={mySched[day]} />
      ) : (
        <AllSets day={day} />
      )}

      <LineupEditor open={editOpen} onClose={() => setEditOpen(false)} />
    </div>
  );
}

function ViewTab({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${
        active
          ? "border-amber-400/50 bg-amber-400/15 text-amber-100"
          : "border-white/10 bg-white/5 text-sand-200 hover:bg-white/10"
      }`}
    >
      {children}
    </button>
  );
}

function Legend() {
  return (
    <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-white/5 pt-3 text-xs text-sand-300/70">
      <LegendDot className="from-amber-400 to-terracotta-500" label="Must" />
      <LegendDot className="from-rose-400 to-rose-600" label="Want" />
      <span className="inline-flex items-center gap-1.5">
        <span className="h-3 w-3 rounded ring-2 ring-terracotta-400" /> Clash
      </span>
    </div>
  );
}

function LegendDot({ className, label }: { className: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`h-3 w-3 rounded bg-gradient-to-br ${className}`} />
      {label}
    </span>
  );
}

function MySchedule({
  entries,
}: {
  entries: ReturnType<typeof buildMySchedule>[FestivalDay];
}) {
  if (entries.length === 0) {
    return (
      <Card>
        <p className="py-8 text-center text-sm text-sand-300/70">
          No picks for this day yet — mark some sets must or want.
        </p>
      </Card>
    );
  }
  return (
    <Card>
      <div className="relative space-y-3 pl-5">
        <div className="absolute bottom-2 left-1.5 top-2 w-px bg-white/10" />
        {entries.map((e) => (
          <div key={e.artist.id} className="relative">
            <span
              className={`absolute -left-[14px] top-1.5 h-3 w-3 rounded-full ${
                e.level === "must" ? "bg-amber-400" : "bg-rose-400"
              }`}
            />
            <div className="flex items-center justify-between gap-2 rounded-xl bg-white/[0.03] p-3">
              <div>
                <div className="flex items-center gap-2 font-semibold">
                  {e.artist.name}
                  {e.conflict && <Chip tone="warning">⚠️ clash</Chip>}
                  <Chip tone={e.level === "must" ? "amber" : "rose"}>
                    {e.level}
                  </Chip>
                </div>
                <div className="text-xs text-sand-300/70">
                  {e.artist.stage} · {prettyTime(e.artist.start_time)}–
                  {prettyTime(e.artist.end_time)}
                </div>
              </div>
              <PrefButtons artistId={e.artist.id} size="sm" />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function AllSets({ day }: { day: FestivalDay }) {
  const artists = useStore((s) => s.artists);
  const list = artists
    .filter((a) => a.day === day)
    .sort((a, b) => a.start_time.localeCompare(b.start_time));

  if (list.length === 0) {
    return (
      <Card>
        <p className="py-8 text-center text-sm text-sand-300/70">
          No sets for this day. Use “Edit lineup” to add some.
        </p>
      </Card>
    );
  }
  return (
    <div className="grid gap-2.5 sm:grid-cols-2">
      {list.map((a) => (
        <Card key={a.id} className="flex items-center justify-between gap-3 py-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 font-semibold">
              <Music size={14} className="shrink-0 text-amber-300" />
              <span className="truncate">{a.name}</span>
            </div>
            <div className="ml-6 text-xs text-sand-300/70">
              {a.stage} · {prettyTime(a.start_time)}–{prettyTime(a.end_time)}
            </div>
          </div>
          <PrefButtons artistId={a.id} size="sm" />
        </Card>
      ))}
    </div>
  );
}
