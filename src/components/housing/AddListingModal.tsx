"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea, Select, Checkbox } from "@/components/ui/Field";
import { useStore } from "@/lib/store/store";
import { Sparkles, Loader2 } from "lucide-react";
import type { Listing, ScamChecklist } from "@/lib/types";
import { EMPTY_SCAM_CHECKLIST } from "@/lib/types";

const emptyForm = {
  url: "",
  source: "other" as Listing["source"],
  title: "",
  address_text: "",
  sleeps: "",
  bedrooms: "",
  bathrooms: "",
  total_price_usd: "",
  fees_usd: "",
  nights: "4",
  host_name: "",
  host_review_count: "",
  host_account_age_months: "",
  listed_recently: false,
  date_capable: "unknown" as Listing["date_capable"],
  notes: "",
};

export function AddListingModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const addListing = useStore((s) => s.addListing);
  const [form, setForm] = useState({ ...emptyForm });
  const [checklist, setChecklist] = useState<ScamChecklist>({
    ...EMPTY_SCAM_CHECKLIST,
  });
  const [enriching, setEnriching] = useState(false);
  const [enrichNote, setEnrichNote] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);

  function set<K extends keyof typeof form>(k: K, v: (typeof form)[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function enrich() {
    if (!form.url) return;
    setEnriching(true);
    setEnrichNote("");
    try {
      const res = await fetch("/api/enrich", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: form.url }),
      });
      const data = await res.json();
      setForm((f) => ({
        ...f,
        source: data.source ?? f.source,
        title: data.title || f.title,
        total_price_usd:
          data.price && !f.total_price_usd ? String(data.price) : f.total_price_usd,
      }));
      if (data.image) setPhoto(data.image);
      setEnrichNote(data.note || "");
    } catch {
      setEnrichNote("Enrichment failed — enter details manually.");
    } finally {
      setEnriching(false);
    }
  }

  function num(v: string): number {
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
  }
  function numOrNull(v: string): number | null {
    if (v.trim() === "") return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }

  function submit() {
    addListing({
      url: form.url,
      source: form.source,
      title: form.title || "Untitled listing",
      address_text: form.address_text,
      sleeps: num(form.sleeps),
      bedrooms: num(form.bedrooms),
      bathrooms: num(form.bathrooms),
      total_price_usd: num(form.total_price_usd),
      fees_usd: num(form.fees_usd),
      nights: num(form.nights) || 4,
      host_name: form.host_name,
      host_review_count: numOrNull(form.host_review_count),
      host_account_age_months: numOrNull(form.host_account_age_months),
      listed_recently: form.listed_recently,
      date_capable: form.date_capable,
      notes: form.notes,
      scam_checklist: checklist,
      photos: photo ? [photo] : ["grad:amber"],
    });
    setForm({ ...emptyForm });
    setChecklist({ ...EMPTY_SCAM_CHECKLIST });
    setPhoto(null);
    setEnrichNote("");
    onClose();
  }

  return (
    <Modal open={open} onClose={onClose} title="Add a listing" size="lg">
      <div className="space-y-5">
        <div className="rounded-2xl border border-amber-400/20 bg-amber-400/5 p-4">
          <Field label="Listing URL" hint="Airbnb / VRBO / other">
            <div className="flex gap-2">
              <Input
                placeholder="https://www.airbnb.com/rooms/…"
                value={form.url}
                onChange={(e) => set("url", e.target.value)}
              />
              <Button
                variant="secondary"
                onClick={enrich}
                disabled={enriching || !form.url}
                className="shrink-0"
              >
                {enriching ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Sparkles size={16} />
                )}
                Enrich
              </Button>
            </div>
          </Field>
          {enrichNote && (
            <p className="mt-2 text-xs text-sand-300/80">{enrichNote}</p>
          )}
          <p className="mt-2 text-[11px] text-sand-400/70">
            Enrich reads only the page&apos;s public preview metadata. Nothing is
            fabricated — verify every field yourself.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Title" className="sm:col-span-2">
            <Input value={form.title} onChange={(e) => set("title", e.target.value)} />
          </Field>
          <Field label="Address / area" className="sm:col-span-2">
            <Input
              value={form.address_text}
              onChange={(e) => set("address_text", e.target.value)}
              placeholder="Indio, CA"
            />
          </Field>
          <Field label="Source">
            <Select
              value={form.source}
              onChange={(e) => set("source", e.target.value as Listing["source"])}
            >
              <option value="airbnb">Airbnb</option>
              <option value="vrbo">VRBO</option>
              <option value="other">Other</option>
            </Select>
          </Field>
          <Field label="Nights">
            <Input
              type="number"
              value={form.nights}
              onChange={(e) => set("nights", e.target.value)}
            />
          </Field>
          <Field label="Sleeps">
            <Input
              type="number"
              value={form.sleeps}
              onChange={(e) => set("sleeps", e.target.value)}
            />
          </Field>
          <Field label="Bedrooms">
            <Input
              type="number"
              value={form.bedrooms}
              onChange={(e) => set("bedrooms", e.target.value)}
            />
          </Field>
          <Field label="Bathrooms">
            <Input
              type="number"
              value={form.bathrooms}
              onChange={(e) => set("bathrooms", e.target.value)}
            />
          </Field>
          <Field label="Date-capable?">
            <Select
              value={form.date_capable}
              onChange={(e) =>
                set("date_capable", e.target.value as Listing["date_capable"])
              }
            >
              <option value="unknown">Unknown</option>
              <option value="yes">Yes — covers dates</option>
              <option value="no">No</option>
            </Select>
          </Field>
          <Field label="Total price (USD)">
            <Input
              type="number"
              value={form.total_price_usd}
              onChange={(e) => set("total_price_usd", e.target.value)}
            />
          </Field>
          <Field label="Fees (USD)">
            <Input
              type="number"
              value={form.fees_usd}
              onChange={(e) => set("fees_usd", e.target.value)}
            />
          </Field>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-sand-300/80">
            Host signals (for scam scoring)
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Host name">
              <Input
                value={form.host_name}
                onChange={(e) => set("host_name", e.target.value)}
              />
            </Field>
            <Field label="Host review count" hint="blank = unknown">
              <Input
                type="number"
                value={form.host_review_count}
                onChange={(e) => set("host_review_count", e.target.value)}
              />
            </Field>
            <Field label="Host account age (months)" hint="blank = unknown">
              <Input
                type="number"
                value={form.host_account_age_months}
                onChange={(e) => set("host_account_age_months", e.target.value)}
              />
            </Field>
            <div className="flex items-end pb-2">
              <Checkbox
                label="Listed recently"
                checked={form.listed_recently}
                onChange={(v) => set("listed_recently", v)}
              />
            </div>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Checkbox
              label="Asked to pay off-platform"
              checked={checklist.off_platform_payment}
              tone="danger"
              onChange={(v) =>
                setChecklist((c) => ({ ...c, off_platform_payment: v }))
              }
            />
            <Checkbox
              label="Asked to chat off Airbnb/VRBO"
              checked={checklist.off_platform_comms}
              onChange={(v) =>
                setChecklist((c) => ({ ...c, off_platform_comms: v }))
              }
            />
            <Checkbox
              label="No verified ID"
              checked={checklist.no_verified_id}
              onChange={(v) => setChecklist((c) => ({ ...c, no_verified_id: v }))}
            />
            <Checkbox
              label="Vague / no address"
              checked={checklist.vague_address}
              onChange={(v) => setChecklist((c) => ({ ...c, vague_address: v }))}
            />
            <Checkbox
              label="Photos look stock / duplicated"
              checked={checklist.stock_photos}
              onChange={(v) => setChecklist((c) => ({ ...c, stock_photos: v }))}
            />
            <Checkbox
              label="Pressure to book fast"
              checked={checklist.pressure_to_book}
              onChange={(v) =>
                setChecklist((c) => ({ ...c, pressure_to_book: v }))
              }
            />
          </div>
        </div>

        <Field label="Notes">
          <Textarea
            value={form.notes}
            onChange={(e) => set("notes", e.target.value)}
            placeholder="Anything the group should know…"
          />
        </Field>

        <div className="flex justify-end gap-2 border-t border-white/10 pt-4">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit}>Add listing</Button>
        </div>
      </div>
    </Modal>
  );
}
