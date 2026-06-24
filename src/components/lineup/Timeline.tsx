"use client";

import { motion } from "framer-motion";
import { useStore } from "@/lib/store/store";
import { toTimed, userClashes } from "@/lib/engine/clash";
import { prettyTime, timeToMinutes } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";
import type { Artist, FestivalDay, PrefLevel } from "@/lib/types";

/**
 * Per-day timeline: stages as columns, time down the rows. A user's must/want
 * picks are highlighted; sets that clash with another pick get a warning ring.
 */
export function Timeline({ day }: { day: FestivalDay }) {
  const artists = useStore((s) => s.artists);
  const prefs = useStore((s) => s.artistPrefs);
  const me = useStore((s) => s.currentUserId);

  const dayArtists = artists.filter((a) => a.day === day);
  const stages = Array.from(new Set(dayArtists.map((a) => a.stage)));

  const levelOf = (id: string): PrefLevel | undefined =>
    prefs.find((p) => p.artist_id === id && p.user_id === me)?.level;

  const clashes = userClashes(me, artists, prefs);
  const clashedIds = new Set<string>();
  clashes.forEach((c) => {
    if (c.a.day === day) {
      clashedIds.add(c.a.id);
      clashedIds.add(c.b.id);
    }
  });

  if (dayArtists.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-sand-300/70">
        No sets entered for this day yet.
      </p>
    );
  }

  const starts = dayArtists.map((a) => timeToMinutes(a.start_time));
  const ends = dayArtists.map((a) => timeToMinutes(a.end_time));
  const min = Math.min(...starts);
  const max = Math.max(...ends);
  const totalMin = max - min;
  const pxPerMin = 2.1;
  const height = totalMin * pxPerMin;

  // hour gridlines
  const hourLines: number[] = [];
  for (let m = Math.ceil(min / 60) * 60; m <= max; m += 60) hourLines.push(m);

  return (
    <div className="overflow-x-auto pb-2">
      <div className="flex min-w-[640px] gap-2">
        {/* time gutter */}
        <div className="relative w-12 shrink-0" style={{ height }}>
          {hourLines.map((m) => (
            <div
              key={m}
              className="absolute right-1 -translate-y-1/2 text-[10px] text-sand-400/60"
              style={{ top: (m - min) * pxPerMin }}
            >
              {prettyTime(
                `${String(Math.floor((m % (24 * 60)) / 60)).padStart(2, "0")}:00`
              )}
            </div>
          ))}
        </div>

        {/* stage columns */}
        <div
          className="relative grid flex-1 gap-2"
          style={{
            gridTemplateColumns: `repeat(${stages.length}, minmax(0, 1fr))`,
            height,
          }}
        >
          {/* hour gridlines */}
          {hourLines.map((m) => (
            <div
              key={m}
              className="pointer-events-none absolute left-0 right-0 border-t border-white/5"
              style={{ top: (m - min) * pxPerMin }}
            />
          ))}

          {stages.map((stage, col) => (
            <div key={stage} className="relative">
              <div className="sticky top-0 z-10 mb-1 truncate rounded-md bg-night-900/60 px-2 py-1 text-center text-[11px] font-semibold text-sand-200 backdrop-blur">
                {stage}
              </div>
              {dayArtists
                .filter((a) => a.stage === stage)
                .map((a) => {
                  const t = toTimed(a);
                  const top = (t.startMin - min) * pxPerMin;
                  const h = Math.max(28, (t.endMin - t.startMin) * pxPerMin - 4);
                  const level = levelOf(a.id);
                  const clashed = clashedIds.has(a.id);
                  return (
                    <ArtistBlock
                      key={a.id}
                      artist={a}
                      top={top}
                      height={h}
                      level={level}
                      clashed={clashed}
                    />
                  );
                })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ArtistBlock({
  artist,
  top,
  height,
  level,
  clashed,
}: {
  artist: Artist;
  top: number;
  height: number;
  level?: PrefLevel;
  clashed: boolean;
}) {
  const base =
    level === "must"
      ? "bg-gradient-to-br from-amber-400/90 to-terracotta-500/90 text-night-950"
      : level === "want"
        ? "bg-gradient-to-br from-rose-400/85 to-rose-600/85 text-night-950"
        : level === "skip"
          ? "bg-white/5 text-sand-400 line-through"
          : "bg-white/10 text-sand-100";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        "absolute inset-x-0 mx-0.5 overflow-hidden rounded-lg px-2 py-1 text-[11px] font-medium shadow-card",
        base,
        clashed && "ring-2 ring-terracotta-400 ring-offset-1 ring-offset-night-950"
      )}
      style={{ top, height }}
    >
      <div className="flex items-center gap-1 truncate font-semibold">
        {clashed && <span title="Time clash">⚠️</span>}
        {artist.name}
      </div>
      <div className="truncate opacity-80">
        {prettyTime(artist.start_time)}–{prettyTime(artist.end_time)}
      </div>
    </motion.div>
  );
}
