"use client";

import { MapPin, BedDouble, Users, ExternalLink } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Avatar } from "@/components/ui/Avatar";
import { PhotoTile } from "./PhotoTile";
import { VoteBar } from "./VoteBar";
import { VerdictChip, EvalSummary } from "./Verdict";
import { ScamBadge } from "./ScamMeter";
import { STATUS_META } from "./status";
import { evalFor, scamFor, useStore } from "@/lib/store/store";
import { usd } from "@/lib/utils/format";
import type { Listing } from "@/lib/types";

export function ListingCard({
  listing,
  onOpen,
}: {
  listing: Listing;
  onOpen: () => void;
}) {
  const constraints = useStore((s) => s.constraints);
  const allListings = useStore((s) => s.listings);
  const profiles = useStore((s) => s.profiles);

  const ev = evalFor(listing, constraints);
  const scam = scamFor(listing, allListings);
  const addedBy = profiles.find((p) => p.id === listing.created_by);
  const status = STATUS_META[listing.status];

  return (
    <Card interactive className="flex flex-col gap-4 p-0 overflow-hidden" onClick={onOpen}>
      <div className="relative h-40 w-full overflow-hidden">
        <PhotoTile photo={listing.photos[0]} />
        <div className="absolute inset-0 bg-gradient-to-t from-night-950/80 to-transparent" />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <Chip tone={status.tone}>{status.label}</Chip>
          {listing.is_demo && <Chip tone="night">Demo</Chip>}
        </div>
        <div className="absolute right-3 top-3">
          <ScamBadge result={scam} />
        </div>
        <div className="absolute bottom-3 left-3 right-3">
          <VerdictChip verdict={ev.overallVerdict} />
        </div>
      </div>

      <div className="flex flex-col gap-3 px-5 pb-5">
        <div>
          <h3 className="font-display text-lg font-semibold leading-snug">
            {listing.title}
          </h3>
          <div className="mt-1 flex items-center gap-1.5 text-sm text-sand-300/80">
            <MapPin size={14} />
            <span className="truncate">{listing.address_text || "—"}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-sand-200">
          <span className="inline-flex items-center gap-1.5">
            <Users size={14} className="text-amber-300" /> Sleeps{" "}
            {listing.sleeps}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <BedDouble size={14} className="text-amber-300" /> {listing.bedrooms}{" "}
            BR
          </span>
          <span className="font-medium text-sand-50">
            {usd(listing.total_price_usd + listing.fees_usd)}{" "}
            <span className="text-xs font-normal text-sand-300/70">
              total · {listing.nights}n
            </span>
          </span>
        </div>

        <EvalSummary ev={ev} />

        <div className="mt-1 flex items-center justify-between border-t border-white/5 pt-3">
          <VoteBar listingId={listing.id} />
          <div className="flex items-center gap-2 text-xs text-sand-300/70">
            {addedBy && (
              <span className="inline-flex items-center gap-1.5">
                <Avatar name={addedBy.display_name} size="xs" />
                <span className="hidden sm:inline">{addedBy.display_name}</span>
              </span>
            )}
            {listing.url && (
              <a
                href={listing.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="text-amber-300 hover:text-amber-200"
                title="Open listing"
              >
                <ExternalLink size={14} />
              </a>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
