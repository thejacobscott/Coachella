"use client";

import { useMemo, useState } from "react";
import { Plus, RefreshCw, Home, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { Select } from "@/components/ui/Field";
import { StaggerList, StaggerItem } from "@/components/ui/motion";
import { ListingCard } from "@/components/housing/ListingCard";
import { ListingDetailModal } from "@/components/housing/ListingDetailModal";
import { AddListingModal } from "@/components/housing/AddListingModal";
import { STATUS_META, STATUS_ORDER } from "@/components/housing/status";
import { evalFor, useStore } from "@/lib/store/store";
import { useHydrated } from "@/lib/store/useHydrated";
import { usd } from "@/lib/utils/format";
import type { Listing, ListingStatus } from "@/lib/types";

type SortKey = "verdict" | "price_pp" | "votes" | "newest";

export default function HousingPage() {
  const hydrated = useHydrated();
  const listings = useStore((s) => s.listings);
  const votes = useStore((s) => s.votes);
  const constraints = useStore((s) => s.constraints);
  const runLinkCheck = useStore((s) => s.runLinkCheck);
  const notify = useStore((s) => s.notify);

  const [openAdd, setOpenAdd] = useState(false);
  const [detail, setDetail] = useState<Listing | null>(null);
  const [statusFilter, setStatusFilter] = useState<ListingStatus | "all">("all");
  const [sort, setSort] = useState<SortKey>("verdict");
  const [checkMsg, setCheckMsg] = useState("");

  const verdictRank = { clears: 0, partial: 1, fails: 2 };

  const filtered = useMemo(() => {
    let ls = [...listings];
    if (statusFilter !== "all") ls = ls.filter((l) => l.status === statusFilter);
    ls.sort((a, b) => {
      if (sort === "price_pp") {
        return (
          evalFor(a, constraints).best.perPerson -
          evalFor(b, constraints).best.perPerson
        );
      }
      if (sort === "votes") {
        const up = (id: string) =>
          votes.filter((v) => v.listing_id === id && v.vote === "up").length;
        return up(b.id) - up(a.id);
      }
      if (sort === "newest") {
        return (b.created_at || "").localeCompare(a.created_at || "");
      }
      // verdict
      return (
        verdictRank[evalFor(a, constraints).overallVerdict] -
        verdictRank[evalFor(b, constraints).overallVerdict]
      );
    });
    return ls;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listings, votes, constraints, statusFilter, sort]);

  const best = useMemo(() => {
    return [...listings]
      .filter((l) => l.status !== "rejected" && l.status !== "dead_link")
      .sort(
        (a, b) =>
          verdictRank[evalFor(a, constraints).overallVerdict] -
            verdictRank[evalFor(b, constraints).overallVerdict] ||
          evalFor(a, constraints).best.perPerson -
            evalFor(b, constraints).best.perPerson
      )[0];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listings, constraints]);

  const counts = STATUS_ORDER.reduce(
    (acc, s) => {
      acc[s] = listings.filter((l) => l.status === s).length;
      return acc;
    },
    {} as Record<ListingStatus, number>
  );

  function doLinkCheck() {
    const { checked, deadLinks } = runLinkCheck();
    setCheckMsg(
      `Checked ${checked} link${checked === 1 ? "" : "s"} · ${deadLinks} dead`
    );
    if (deadLinks > 0) notify("dead_link", { count: deadLinks });
    setTimeout(() => setCheckMsg(""), 4000);
  }

  return (
    <div>
      <PageHeader
        eyebrow="Pillar A · Housing"
        title="Housing Board"
        description="A shared, manually-entered tracker. Compare per-person cost, headcount fit, and scam risk — then vote together."
        action={
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="md" onClick={doLinkCheck}>
              <RefreshCw size={16} /> Run link check
            </Button>
            <Button onClick={() => setOpenAdd(true)}>
              <Plus size={16} /> Add listing
            </Button>
          </div>
        }
      />

      {checkMsg && (
        <div className="mb-4 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-2 text-sm text-amber-100">
          {checkMsg}
        </div>
      )}

      {/* Constraints + best candidate banner */}
      <div className="mb-6 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-sand-100">
              <ShieldCheck size={16} className="text-amber-300" /> Group
              constraints
            </div>
            <a href="/group" className="text-xs text-amber-300 hover:underline">
              Edit in settings →
            </a>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Chip tone="amber">{constraints.total_people} people</Chip>
            <Chip tone="neutral">≤ {usd(constraints.max_per_person_usd)}/pp</Chip>
            {constraints.allow_split && (
              <Chip tone="sage">
                split OK · {constraints.split_sizes.join(" + ")}
              </Chip>
            )}
            <Chip tone="rose">
              {constraints.check_in} → {constraints.check_out}
            </Chip>
          </div>
          <p className="mt-2 text-xs text-sand-300/70">
            {constraints.location_radius_text}
          </p>
        </Card>

        {hydrated && best ? (
          <Card glow className="cursor-pointer" onClick={() => setDetail(best)}>
            <div className="text-xs font-semibold uppercase tracking-wide text-amber-300/80">
              Best candidate
            </div>
            <div className="mt-1 font-display text-lg font-bold leading-tight">
              {best.title}
            </div>
            <div className="mt-2 font-display text-2xl font-bold text-gradient-gold">
              {usd(evalFor(best, constraints).best.perPerson)}
              <span className="ml-1 text-xs font-normal text-sand-300/70">
                /person
              </span>
            </div>
          </Card>
        ) : (
          <Card>
            <div className="text-sm text-sand-300/70">No candidates yet.</div>
          </Card>
        )}
      </div>

      {/* Filters */}
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <button
          onClick={() => setStatusFilter("all")}
          className={chipBtn(statusFilter === "all")}
        >
          All · {listings.length}
        </button>
        {STATUS_ORDER.map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={chipBtn(statusFilter === s)}
          >
            {STATUS_META[s].label} · {counts[s]}
          </button>
        ))}
        <div className="ml-auto flex items-center gap-2">
          <span className="text-xs text-sand-300/70">Sort</span>
          <Select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="h-9 w-auto py-1.5"
          >
            <option value="verdict">Best verdict</option>
            <option value="price_pp">Lowest $/person</option>
            <option value="votes">Most upvotes</option>
            <option value="newest">Newest</option>
          </Select>
        </div>
      </div>

      {!hydrated ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-80 animate-pulse rounded-3xl bg-white/5" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Home />}
          title="No listings here yet"
          description="Add a real Airbnb/VRBO link your group is considering, or change the filter."
          action={<Button onClick={() => setOpenAdd(true)}>Add a listing</Button>}
        />
      ) : (
        <StaggerList className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((l) => (
            <StaggerItem key={l.id}>
              <ListingCard listing={l} onOpen={() => setDetail(l)} />
            </StaggerItem>
          ))}
        </StaggerList>
      )}

      <AddListingModal open={openAdd} onClose={() => setOpenAdd(false)} />
      <ListingDetailModal listing={detail} onClose={() => setDetail(null)} />
    </div>
  );
}

function chipBtn(active: boolean) {
  return `rounded-full border px-3 py-1.5 text-xs font-medium transition ${
    active
      ? "border-amber-400/50 bg-amber-400/15 text-amber-100"
      : "border-white/10 bg-white/5 text-sand-200 hover:bg-white/10"
  }`;
}
