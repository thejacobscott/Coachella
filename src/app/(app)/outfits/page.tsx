"use client";

import { useState } from "react";
import { Plus, Shirt, Trash2, Tag } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Avatar } from "@/components/ui/Avatar";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { Field, Input, Textarea, Select } from "@/components/ui/Field";
import { StaggerList, StaggerItem } from "@/components/ui/motion";
import { useStore } from "@/lib/store/store";
import { useHydrated } from "@/lib/store/useHydrated";
import { DAY_LABEL } from "@/lib/utils/format";
import type { FestivalDay } from "@/lib/types";

export default function OutfitsPage() {
  const hydrated = useHydrated();
  const outfits = useStore((s) => s.outfits);
  const profiles = useStore((s) => s.profiles);
  const me = useStore((s) => s.currentUserId);
  const addOutfit = useStore((s) => s.addOutfit);
  const removeOutfit = useStore((s) => s.removeOutfit);

  const [open, setOpen] = useState(false);
  const [dayFilter, setDayFilter] = useState<FestivalDay | "all">("all");
  const [form, setForm] = useState({
    day: "fri" as FestivalDay,
    description: "",
    theme_tag: "",
    image_url: "" as string,
  });

  const nameOf = (id: string) =>
    profiles.find((p) => p.id === id)?.display_name ?? "Member";

  const shown =
    dayFilter === "all"
      ? outfits
      : outfits.filter((o) => o.day === dayFilter);

  const themes = Array.from(new Set(outfits.map((o) => o.theme_tag).filter(Boolean)));

  async function onFile(file: File) {
    // Demo mode: encode to a data URL (persisted locally). Real deployments
    // upload to Supabase Storage — see STATUS.md.
    if (file.size > 1_500_000) {
      alert("Please pick an image under ~1.5MB for the demo.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () =>
      setForm((f) => ({ ...f, image_url: String(reader.result) }));
    reader.readAsDataURL(file);
  }

  return (
    <div>
      <PageHeader
        eyebrow="Pillar B · Outfits"
        title="Outfit Board"
        description="Plan each day's fit, tag the theme, and coordinate with the crew so the whole group looks unreal together."
        action={
          <Button onClick={() => setOpen(true)}>
            <Plus size={16} /> Add outfit
          </Button>
        }
      />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <FilterChip active={dayFilter === "all"} onClick={() => setDayFilter("all")}>
          All days
        </FilterChip>
        {(["fri", "sat", "sun"] as FestivalDay[]).map((d) => (
          <FilterChip key={d} active={dayFilter === d} onClick={() => setDayFilter(d)}>
            {DAY_LABEL[d]}
          </FilterChip>
        ))}
        {themes.length > 0 && (
          <div className="ml-auto flex items-center gap-1.5 text-xs text-sand-300/70">
            <Tag size={13} /> Themes: {themes.join(" · ")}
          </div>
        )}
      </div>

      {!hydrated ? (
        <div className="h-64 animate-pulse rounded-3xl bg-white/5" />
      ) : shown.length === 0 ? (
        <EmptyState
          icon={<Shirt />}
          title="No outfits yet"
          description="Add your first look and tag a theme to coordinate with everyone."
          action={<Button onClick={() => setOpen(true)}>Add an outfit</Button>}
        />
      ) : (
        <StaggerList className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {shown.map((o) => (
            <StaggerItem key={o.id}>
              <Card className="flex h-full flex-col gap-3 p-0 overflow-hidden">
                <div className="relative h-56 w-full">
                  {o.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={o.image_url}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-rose-400/40 via-amber-400/30 to-night-700">
                      <Shirt className="h-10 w-10 text-white/40" />
                    </div>
                  )}
                  <div className="absolute left-2 top-2 flex gap-1.5">
                    <Chip tone="amber">{DAY_LABEL[o.day]}</Chip>
                    {o.theme_tag && <Chip tone="rose">{o.theme_tag}</Chip>}
                  </div>
                  {o.user_id === me && (
                    <button
                      onClick={() => removeOutfit(o.id)}
                      className="absolute right-2 top-2 rounded-md bg-night-950/60 p-1.5 text-sand-200 hover:text-terracotta-300"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
                <div className="flex flex-col gap-2 px-4 pb-4">
                  <p className="text-sm text-sand-100">{o.description}</p>
                  <div className="mt-auto inline-flex items-center gap-1.5 text-xs text-sand-300/70">
                    <Avatar name={nameOf(o.user_id)} size="xs" />
                    {nameOf(o.user_id)}
                  </div>
                </div>
              </Card>
            </StaggerItem>
          ))}
        </StaggerList>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Add an outfit">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Day">
              <Select
                value={form.day}
                onChange={(e) =>
                  setForm({ ...form, day: e.target.value as FestivalDay })
                }
              >
                <option value="fri">Friday</option>
                <option value="sat">Saturday</option>
                <option value="sun">Sunday</option>
              </Select>
            </Field>
            <Field label="Theme tag">
              <Input
                value={form.theme_tag}
                onChange={(e) => setForm({ ...form, theme_tag: e.target.value })}
                placeholder="Golden Hour"
              />
            </Field>
          </div>
          <Field label="Description">
            <Textarea
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="Desert linen set + bucket hat…"
            />
          </Field>
          <Field label="Photo" hint="upload or paste a URL">
            <input
              type="file"
              accept="image/*"
              onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
              className="block w-full text-sm text-sand-300 file:mr-3 file:rounded-lg file:border-0 file:bg-white/10 file:px-3 file:py-1.5 file:text-sand-100"
            />
            <Input
              className="mt-2"
              value={form.image_url.startsWith("data:") ? "" : form.image_url}
              onChange={(e) => setForm({ ...form, image_url: e.target.value })}
              placeholder="https://…"
            />
          </Field>
          {form.image_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={form.image_url}
              alt=""
              className="h-40 w-full rounded-xl object-cover"
            />
          )}
          <Button
            className="w-full"
            onClick={() => {
              addOutfit({
                day: form.day,
                description: form.description,
                theme_tag: form.theme_tag,
                image_url: form.image_url || null,
              });
              setForm({ day: "fri", description: "", theme_tag: "", image_url: "" });
              setOpen(false);
            }}
          >
            Add to board
          </Button>
        </div>
      </Modal>
    </div>
  );
}

function FilterChip({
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
      className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
        active
          ? "border-amber-400/50 bg-amber-400/15 text-amber-100"
          : "border-white/10 bg-white/5 text-sand-200 hover:bg-white/10"
      }`}
    >
      {children}
    </button>
  );
}
