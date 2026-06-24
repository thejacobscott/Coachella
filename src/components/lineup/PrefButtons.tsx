"use client";

import { Star, Heart, X } from "lucide-react";
import { useStore } from "@/lib/store/store";
import { cn } from "@/lib/utils/cn";
import type { PrefLevel } from "@/lib/types";

const opts: { level: PrefLevel; Icon: typeof Star; label: string; tone: string }[] = [
  { level: "must", Icon: Star, label: "Must", tone: "bg-amber-400 text-night-950 border-amber-400" },
  { level: "want", Icon: Heart, label: "Want", tone: "bg-rose-400 text-night-950 border-rose-400" },
  { level: "skip", Icon: X, label: "Skip", tone: "bg-white/20 text-sand-100 border-white/30" },
];

export function PrefButtons({
  artistId,
  size = "md",
}: {
  artistId: string;
  size?: "sm" | "md";
}) {
  const prefs = useStore((s) => s.artistPrefs);
  const me = useStore((s) => s.currentUserId);
  const setPref = useStore((s) => s.setPref);
  const current = prefs.find(
    (p) => p.artist_id === artistId && p.user_id === me
  )?.level;

  return (
    <div className="inline-flex gap-1">
      {opts.map(({ level, Icon, label, tone }) => {
        const active = current === level;
        return (
          <button
            key={level}
            onClick={(e) => {
              e.stopPropagation();
              setPref(artistId, active ? null : level);
            }}
            className={cn(
              "inline-flex items-center gap-1 rounded-lg border font-medium transition",
              size === "sm" ? "px-1.5 py-1 text-[11px]" : "px-2.5 py-1.5 text-xs",
              active
                ? tone
                : "border-white/10 bg-white/5 text-sand-300 hover:bg-white/10"
            )}
            title={label}
          >
            <Icon size={size === "sm" ? 12 : 13} />
            {size === "md" && label}
          </button>
        );
      })}
    </div>
  );
}
