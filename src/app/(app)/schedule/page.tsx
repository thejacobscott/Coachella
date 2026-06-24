"use client";

import { useState } from "react";
import {
  Plus,
  Music,
  Utensils,
  Bed,
  Car,
  Sparkles,
  Trash2,
  Users,
  User,
} from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Modal } from "@/components/ui/Modal";
import { Field, Input, Select } from "@/components/ui/Field";
import { useStore } from "@/lib/store/store";
import { useHydrated } from "@/lib/store/useHydrated";
import { buildMySchedule } from "@/lib/engine/clash";
import { DAY_LABEL, prettyTime, timeToMinutes } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";
import type { FestivalDay, ScheduleType } from "@/lib/types";

const TYPE_META: Record<
  ScheduleType,
  { Icon: typeof Music; tone: string; label: string }
> = {
  set: { Icon: Music, tone: "from-amber-400 to-terracotta-500", label: "Set" },
  meal: { Icon: Utensils, tone: "from-sage-400 to-sage-600", label: "Meal" },
  rest: { Icon: Bed, tone: "from-night-400 to-night-600", label: "Rest" },
  travel: { Icon: Car, tone: "from-rose-400 to-rose-600", label: "Travel" },
  other: { Icon: Sparkles, tone: "from-amber-300 to-rose-400", label: "Other" },
};

interface Entry {
  id: string;
  start: string;
  end: string;
  title: string;
  type: ScheduleType;
  location: string;
  source: "set" | "group" | "mine";
  removable: boolean;
}

export default function SchedulePage() {
  const hydrated = useHydrated();
  const schedule = useStore((s) => s.schedule);
  const artists = useStore((s) => s.artists);
  const prefs = useStore((s) => s.artistPrefs);
  const me = useStore((s) => s.currentUserId);
  const addScheduleItem = useStore((s) => s.addScheduleItem);
  const removeScheduleItem = useStore((s) => s.removeScheduleItem);

  const [day, setDay] = useState<FestivalDay>("fri");
  const [showSets, setShowSets] = useState(true);
  const [showGroup, setShowGroup] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    title: "",
    type: "meal" as ScheduleType,
    start_time: "17:00",
    end_time: "18:00",
    location: "",
    shared: false,
  });

  const mySched = hydrated
    ? buildMySchedule(me, artists, prefs)
    : { fri: [], sat: [], sun: [] };

  const entries: Entry[] = [];
  if (showSets) {
    mySched[day].forEach((e) =>
      entries.push({
        id: `set-${e.artist.id}`,
        start: e.artist.start_time,
        end: e.artist.end_time,
        title: e.artist.name,
        type: "set",
        location: e.artist.stage,
        source: "set",
        removable: false,
      })
    );
  }
  schedule
    .filter((i) => i.day === day)
    .filter((i) => (i.user_id === null ? showGroup : i.user_id === me))
    .forEach((i) =>
      entries.push({
        id: i.id,
        start: i.start_time,
        end: i.end_time,
        title: i.title,
        type: i.type,
        location: i.location,
        source: i.user_id === null ? "group" : "mine",
        removable: true,
      })
    );

  entries.sort((a, b) => timeToMinutes(a.start) - timeToMinutes(b.start));

  return (
    <div>
      <PageHeader
        eyebrow="Pillar B · Planner"
        title="Day Planner"
        description="Your must-see sets, meals, rest and travel — merged into one timeline per day, with shared group items and your personal overlays."
        action={
          <Button onClick={() => setOpen(true)}>
            <Plus size={16} /> Add to plan
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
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
        <div className="ml-auto flex items-center gap-2">
          <Toggle on={showSets} onClick={() => setShowSets((v) => !v)} icon={<Music size={13} />}>
            My sets
          </Toggle>
          <Toggle on={showGroup} onClick={() => setShowGroup((v) => !v)} icon={<Users size={13} />}>
            Group
          </Toggle>
        </div>
      </div>

      {!hydrated ? (
        <div className="h-96 animate-pulse rounded-3xl bg-white/5" />
      ) : entries.length === 0 ? (
        <Card>
          <p className="py-10 text-center text-sm text-sand-300/70">
            Nothing planned for {DAY_LABEL[day]} yet. Mark must-see sets on the
            Lineup, or add a meal/rest block.
          </p>
        </Card>
      ) : (
        <Card>
          <div className="relative space-y-2.5 pl-6">
            <div className="absolute bottom-3 left-2 top-3 w-px bg-white/10" />
            {entries.map((e) => {
              const meta = TYPE_META[e.type];
              return (
                <div key={e.id} className="relative">
                  <span
                    className={cn(
                      "absolute -left-[18px] top-3 grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br text-night-950",
                      meta.tone
                    )}
                  >
                    <meta.Icon size={13} />
                  </span>
                  <div className="flex items-center justify-between gap-3 rounded-xl bg-white/[0.03] p-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{e.title}</span>
                        {e.source === "group" && <Chip tone="sage">group</Chip>}
                        {e.source === "mine" && (
                          <Chip tone="neutral">
                            <User size={10} /> you
                          </Chip>
                        )}
                      </div>
                      <div className="text-xs text-sand-300/70">
                        {prettyTime(e.start)}–{prettyTime(e.end)}
                        {e.location && ` · ${e.location}`}
                      </div>
                    </div>
                    {e.removable && (
                      <button
                        onClick={() => removeScheduleItem(e.id)}
                        className="rounded-md p-1 text-sand-400/60 hover:bg-terracotta-600/20 hover:text-terracotta-300"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Add to plan">
        <div className="space-y-4">
          <Field label="Title">
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Tacos / nap / shuttle…"
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Type">
              <Select
                value={form.type}
                onChange={(e) =>
                  setForm({ ...form, type: e.target.value as ScheduleType })
                }
              >
                <option value="meal">Meal</option>
                <option value="rest">Rest</option>
                <option value="travel">Travel</option>
                <option value="other">Other</option>
              </Select>
            </Field>
            <Field label="Location">
              <Input
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </Field>
            <Field label="Start">
              <Input
                type="time"
                value={form.start_time}
                onChange={(e) =>
                  setForm({ ...form, start_time: e.target.value })
                }
              />
            </Field>
            <Field label="End">
              <Input
                type="time"
                value={form.end_time}
                onChange={(e) => setForm({ ...form, end_time: e.target.value })}
              />
            </Field>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.shared}
              onChange={(e) => setForm({ ...form, shared: e.target.checked })}
            />
            Share with the whole group
          </label>
          <Button
            className="w-full"
            onClick={() => {
              if (!form.title.trim()) return;
              addScheduleItem({
                day,
                title: form.title,
                type: form.type,
                start_time: form.start_time,
                end_time: form.end_time,
                location: form.location,
                user_id: form.shared ? null : me,
              });
              setForm({
                title: "",
                type: "meal",
                start_time: "17:00",
                end_time: "18:00",
                location: "",
                shared: false,
              });
              setOpen(false);
            }}
          >
            Add
          </Button>
        </div>
      </Modal>
    </div>
  );
}

function Toggle({
  on,
  onClick,
  icon,
  children,
}: {
  on: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
        on
          ? "border-amber-400/50 bg-amber-400/15 text-amber-100"
          : "border-white/10 bg-white/5 text-sand-300 hover:bg-white/10"
      }`}
    >
      {icon}
      {children}
    </button>
  );
}
