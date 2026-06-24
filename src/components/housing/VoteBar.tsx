"use client";

import { ThumbsUp, ThumbsDown, Minus } from "lucide-react";
import { useStore } from "@/lib/store/store";
import { cn } from "@/lib/utils/cn";
import type { VoteValue } from "@/lib/types";

const opts: { value: VoteValue; Icon: typeof ThumbsUp; tone: string }[] = [
  { value: "up", Icon: ThumbsUp, tone: "text-sage-300" },
  { value: "meh", Icon: Minus, tone: "text-amber-300" },
  { value: "down", Icon: ThumbsDown, tone: "text-terracotta-300" },
];

export function VoteBar({ listingId }: { listingId: string }) {
  const votes = useStore((s) => s.votes);
  const me = useStore((s) => s.currentUserId);
  const voteListing = useStore((s) => s.voteListing);

  const mine = votes.find(
    (v) => v.listing_id === listingId && v.user_id === me
  )?.vote;
  const counts = {
    up: votes.filter((v) => v.listing_id === listingId && v.vote === "up").length,
    meh: votes.filter((v) => v.listing_id === listingId && v.vote === "meh").length,
    down: votes.filter((v) => v.listing_id === listingId && v.vote === "down")
      .length,
  };

  return (
    <div className="flex items-center gap-1.5">
      {opts.map(({ value, Icon, tone }) => {
        const active = mine === value;
        return (
          <button
            key={value}
            onClick={(e) => {
              e.stopPropagation();
              voteListing(listingId, value);
            }}
            className={cn(
              "flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium transition",
              active
                ? "border-white/30 bg-white/15"
                : "border-white/10 bg-white/5 hover:bg-white/10"
            )}
            title={`Vote ${value}`}
          >
            <Icon size={13} className={active ? tone : "text-sand-300"} />
            {counts[value]}
          </button>
        );
      })}
    </div>
  );
}
