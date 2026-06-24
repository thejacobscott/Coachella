"use client";

import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Avatar } from "@/components/ui/Avatar";
import { Field, Select, Textarea } from "@/components/ui/Field";
import { Checkbox } from "@/components/ui/Field";
import { PhotoTile } from "./PhotoTile";
import { VoteBar } from "./VoteBar";
import { BadgePill, VerdictChip } from "./Verdict";
import { ScamPanel } from "./ScamMeter";
import { STATUS_META } from "./status";
import { evalFor, scamFor, useStore } from "@/lib/store/store";
import { usd } from "@/lib/utils/format";
import { ExternalLink, Trash2 } from "lucide-react";
import type { Listing, ListingStatus, ScamChecklist } from "@/lib/types";

const CHECKLIST_LABELS: { key: keyof ScamChecklist; label: string; danger?: boolean }[] = [
  { key: "off_platform_payment", label: "Asked to pay off-platform", danger: true },
  { key: "off_platform_comms", label: "Asked to communicate off Airbnb/VRBO" },
  { key: "no_verified_id", label: "No verified ID" },
  { key: "vague_address", label: "Vague / no address" },
  { key: "stock_photos", label: "Photos look stock / duplicated" },
  { key: "pressure_to_book", label: "Pressure to book fast" },
];

export function ListingDetailModal({
  listing,
  onClose,
}: {
  listing: Listing | null;
  onClose: () => void;
}) {
  const constraints = useStore((s) => s.constraints);
  const allListings = useStore((s) => s.listings);
  const profiles = useStore((s) => s.profiles);
  const votes = useStore((s) => s.votes);
  const updateListing = useStore((s) => s.updateListing);
  const setListingStatus = useStore((s) => s.setListingStatus);
  const removeListing = useStore((s) => s.removeListing);

  if (!listing) return null;
  const ev = evalFor(listing, constraints);
  const scam = scamFor(listing, allListings);

  const listingVotes = votes.filter((v) => v.listing_id === listing.id);
  const voterName = (id: string) =>
    profiles.find((p) => p.id === id)?.display_name ?? "Member";

  function setCheck(key: keyof ScamChecklist, val: boolean) {
    updateListing(listing!.id, {
      scam_checklist: { ...listing!.scam_checklist, [key]: val },
    });
  }

  return (
    <Modal open={!!listing} onClose={onClose} title={listing.title} size="lg">
      <div className="space-y-6">
        {/* photos */}
        <div className="grid grid-cols-3 gap-2 overflow-hidden rounded-2xl">
          {(listing.photos.length ? listing.photos : ["grad:night"]).map((p, i) => (
            <div key={i} className="h-28 overflow-hidden rounded-xl">
              <PhotoTile photo={p} />
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <VerdictChip verdict={ev.overallVerdict} />
          <Chip tone={STATUS_META[listing.status].tone}>
            {STATUS_META[listing.status].label}
          </Chip>
          {listing.is_demo && <Chip tone="night">Demo listing</Chip>}
          <Chip tone="neutral">{listing.source.toUpperCase()}</Chip>
          {listing.url && (
            <a
              href={listing.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-amber-300 hover:underline"
            >
              View listing <ExternalLink size={12} />
            </a>
          )}
        </div>

        {/* cost scenarios */}
        <div className="grid gap-3 sm:grid-cols-2">
          <ScenarioCard
            title="Whole group (20)"
            perPerson={ev.whole.perPerson}
            total={ev.total}
            badges={ev.whole}
          />
          {ev.split && (
            <ScenarioCard
              title="Split house (15) · needs 2nd"
              perPerson={ev.split.perPerson}
              total={ev.total}
              badges={ev.split}
            />
          )}
        </div>

        {/* date capability control */}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Date-capable?" hint="does its calendar cover your dates">
            <Select
              value={listing.date_capable}
              onChange={(e) =>
                updateListing(listing.id, {
                  date_capable: e.target.value as Listing["date_capable"],
                })
              }
            >
              <option value="unknown">Unknown — not confirmed</option>
              <option value="yes">Yes — covers our dates</option>
              <option value="no">No — dates blocked</option>
            </Select>
          </Field>
          <Field label="Status">
            <Select
              value={listing.status}
              onChange={(e) =>
                setListingStatus(listing.id, e.target.value as ListingStatus)
              }
            >
              {(Object.keys(STATUS_META) as ListingStatus[]).map((s) => (
                <option key={s} value={s}>
                  {STATUS_META[s].label}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        {/* scam panel + editable checklist */}
        <div className="space-y-3">
          <ScamPanel result={scam} />
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-sand-300/80">
              Safety checklist — tick anything the host did
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {CHECKLIST_LABELS.map(({ key, label, danger }) => (
                <Checkbox
                  key={key}
                  label={label}
                  checked={listing.scam_checklist[key]}
                  onChange={(v) => setCheck(key, v)}
                  tone={danger ? "danger" : undefined}
                />
              ))}
            </div>
          </div>
        </div>

        {/* notes */}
        <Field label="Group notes">
          <Textarea
            value={listing.notes}
            onChange={(e) => updateListing(listing.id, { notes: e.target.value })}
            placeholder="Add notes for the group…"
          />
        </Field>

        {/* votes */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <div>
            <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-sand-300/80">
              Your vote
            </div>
            <VoteBar listingId={listing.id} />
          </div>
          <div className="flex -space-x-2">
            {listingVotes.slice(0, 8).map((v) => (
              <Avatar key={v.user_id} name={voterName(v.user_id)} size="sm" />
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-white/10 pt-4">
          <Button
            variant="danger"
            size="sm"
            onClick={() => {
              removeListing(listing.id);
              onClose();
            }}
          >
            <Trash2 size={14} /> Delete
          </Button>
          <Button variant="secondary" onClick={onClose}>
            Done
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function ScenarioCard({
  title,
  perPerson,
  total,
  badges,
}: {
  title: string;
  perPerson: number;
  total: number;
  badges: { underBudget: any; fitsHeadcount: any; dateCapable: any };
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
      <div className="text-xs font-semibold uppercase tracking-wide text-sand-300/70">
        {title}
      </div>
      <div className="mt-1 font-display text-2xl font-bold text-gradient-gold">
        {usd(perPerson)}
        <span className="ml-1.5 text-xs font-normal text-sand-300/70">
          / person
        </span>
      </div>
      <div className="mt-0.5 text-xs text-sand-300/70">{usd(total)} total</div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        <BadgePill label="Budget" state={badges.underBudget} />
        <BadgePill label="Headcount" state={badges.fitsHeadcount} />
        <BadgePill label="Dates" state={badges.dateCapable} />
      </div>
    </div>
  );
}
