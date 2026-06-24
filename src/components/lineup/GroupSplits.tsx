"use client";

import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Avatar, AvatarStack } from "@/components/ui/Avatar";
import { EmptyState } from "@/components/ui/EmptyState";
import { useStore } from "@/lib/store/store";
import { groupSplits } from "@/lib/engine/clash";
import { prettyTime, DAY_LABEL } from "@/lib/utils/format";
import { Music, Users } from "lucide-react";

export function GroupSplits() {
  const artists = useStore((s) => s.artists);
  const prefs = useStore((s) => s.artistPrefs);
  const members = useStore((s) => s.members);
  const profiles = useStore((s) => s.profiles);

  const memberIds = members.map((m) => m.user_id);
  const splits = groupSplits(artists, prefs, memberIds);
  const nameOf = (id: string) =>
    profiles.find((p) => p.id === id)?.display_name ?? "Member";

  if (splits.length === 0) {
    return (
      <EmptyState
        icon={<Users />}
        title="No group splits detected"
        description="Once members mark overlapping sets as must/want, you'll see where the crew divides — and a suggested split."
      />
    );
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {splits.map((split, i) => {
        const total = split.options.reduce(
          (n, o) => n + o.interested.length,
          0
        );
        return (
          <Card key={i}>
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Music size={15} className="text-amber-300" />
                {DAY_LABEL[split.day]} ·{" "}
                {prettyTime(split.options[0].artist.start_time)}
              </div>
              <Chip tone="neutral">{total} interested</Chip>
            </div>

            <div className="space-y-2.5">
              {split.options.map((o) => {
                const isMajority = o.artist.id === split.majorityArtistId;
                const pct = Math.round((o.interested.length / total) * 100);
                return (
                  <div
                    key={o.artist.id}
                    className={`rounded-xl border p-3 ${
                      isMajority
                        ? "border-amber-400/40 bg-amber-400/10"
                        : "border-white/10 bg-white/[0.03]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 font-semibold">
                          <span className="truncate">{o.artist.name}</span>
                          {isMajority && <Chip tone="amber">majority</Chip>}
                        </div>
                        <div className="text-xs text-sand-300/70">
                          {o.artist.stage} · {o.mustCount} must
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <AvatarStack
                          people={o.interested.map((id) => ({
                            name: nameOf(id),
                          }))}
                          max={4}
                          size="xs"
                        />
                        <span className="font-display text-lg font-bold text-gradient-gold">
                          {o.interested.length}
                        </span>
                      </div>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-amber-300 to-terracotta-400"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-3 rounded-xl bg-night-950/40 p-3 text-xs text-sand-200/90">
              <span className="font-semibold text-amber-200">Suggestion:</span>{" "}
              Most of the crew is on{" "}
              <span className="font-semibold">
                {split.options[0].artist.name}
              </span>
              .
              {split.soloists.length > 0 && (
                <>
                  {" "}
                  Solo missions:{" "}
                  {split.soloists
                    .map(
                      (s) =>
                        `${nameOf(s.userId)} → ${
                          split.options.find((o) => o.artist.id === s.artistId)
                            ?.artist.name
                        }`
                    )
                    .join(", ")}
                  . Plan a meet-up spot after.
                </>
              )}
            </div>
          </Card>
        );
      })}
    </div>
  );
}
