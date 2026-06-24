"use client";

import { useState } from "react";
import { Plus, Car, Bus, MapPin, Trash2, Users, Crown } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Avatar, AvatarStack } from "@/components/ui/Avatar";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProgressBar } from "@/components/ui/Progress";
import { Modal } from "@/components/ui/Modal";
import { Field, Input, Select } from "@/components/ui/Field";
import { StaggerList, StaggerItem } from "@/components/ui/motion";
import { useStore } from "@/lib/store/store";
import { useHydrated } from "@/lib/store/useHydrated";
import type { Logistics, LogisticsType } from "@/lib/types";

const TYPE_META: Record<LogisticsType, { label: string; Icon: typeof Car }> = {
  carpool: { label: "Carpool", Icon: Car },
  shuttle: { label: "Shuttle", Icon: Bus },
  rideshare: { label: "Rideshare", Icon: Car },
};

export default function LogisticsPage() {
  const hydrated = useHydrated();
  const logistics = useStore((s) => s.logistics);
  const riders = useStore((s) => s.riders);
  const profiles = useStore((s) => s.profiles);
  const me = useStore((s) => s.currentUserId);
  const toggleRider = useStore((s) => s.toggleRider);
  const removeLogistics = useStore((s) => s.removeLogistics);
  const addLogistics = useStore((s) => s.addLogistics);

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    type: "carpool" as LogisticsType,
    label: "",
    capacity: "4",
    departure_time: "15:00",
    from_loc: "",
    to_loc: "",
    iDrive: false,
  });

  const nameOf = (id: string) =>
    profiles.find((p) => p.id === id)?.display_name ?? "Member";
  const ridersOf = (id: string) =>
    riders.filter((r) => r.logistics_id === id).map((r) => r.user_id);

  return (
    <div>
      <PageHeader
        eyebrow="Pillar B · Logistics"
        title="Rides & Shuttles"
        description="Set up carpools and shuttle runs, claim a seat, and see who's getting there how."
        action={
          <Button onClick={() => setOpen(true)}>
            <Plus size={16} /> New ride
          </Button>
        }
      />

      {!hydrated ? (
        <div className="h-64 animate-pulse rounded-3xl bg-white/5" />
      ) : logistics.length === 0 ? (
        <EmptyState
          icon={<Car />}
          title="No rides set up yet"
          description="Create a carpool or shuttle run and let people claim seats."
          action={<Button onClick={() => setOpen(true)}>Create a ride</Button>}
        />
      ) : (
        <StaggerList className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {logistics.map((l) => {
            const seatRiders = ridersOf(l.id);
            const iAmIn = seatRiders.includes(me);
            const full = seatRiders.length >= l.capacity;
            const Icon = TYPE_META[l.type].Icon;
            return (
              <StaggerItem key={l.id}>
                <Card className="flex h-full flex-col gap-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <span className="grid h-9 w-9 place-items-center rounded-xl bg-amber-400/15 text-amber-300">
                        <Icon size={18} />
                      </span>
                      <div>
                        <div className="font-semibold leading-tight">
                          {l.label}
                        </div>
                        <Chip tone="neutral" className="mt-0.5">
                          {TYPE_META[l.type].label} · {l.departure_time}
                        </Chip>
                      </div>
                    </div>
                    <button
                      onClick={() => removeLogistics(l.id)}
                      className="rounded-md p-1 text-sand-400/60 hover:bg-terracotta-600/20 hover:text-terracotta-300"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5 text-sm text-sand-200">
                    <MapPin size={14} className="text-amber-300" />
                    <span className="truncate">
                      {l.from_loc} → {l.to_loc}
                    </span>
                  </div>

                  {l.driver_user_id && (
                    <div className="inline-flex items-center gap-1.5 text-xs text-sand-300/80">
                      <Crown size={13} className="text-amber-300" /> Driver:{" "}
                      {nameOf(l.driver_user_id)}
                    </div>
                  )}

                  <div>
                    <div className="mb-1 flex items-center justify-between text-xs text-sand-300/70">
                      <span className="inline-flex items-center gap-1">
                        <Users size={12} /> {seatRiders.length}/{l.capacity}{" "}
                        seats
                      </span>
                      {full && <span className="text-terracotta-300">Full</span>}
                    </div>
                    <ProgressBar
                      value={seatRiders.length}
                      max={l.capacity}
                      tone={full ? "terracotta" : "amber"}
                    />
                  </div>

                  <div className="mt-auto flex items-center justify-between gap-2 pt-1">
                    <AvatarStack
                      people={seatRiders.map((id) => ({ name: nameOf(id) }))}
                      max={5}
                      size="xs"
                    />
                    <Button
                      size="sm"
                      variant={iAmIn ? "subtle" : "primary"}
                      onClick={() => toggleRider(l.id)}
                      disabled={!iAmIn && full}
                    >
                      {iAmIn ? "Leave" : full ? "Full" : "Claim seat"}
                    </Button>
                  </div>
                </Card>
              </StaggerItem>
            );
          })}
        </StaggerList>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="New ride">
        <div className="space-y-4">
          <Field label="Label">
            <Input
              value={form.label}
              onChange={(e) => setForm({ ...form, label: e.target.value })}
              placeholder="House → Festival (Day 1)"
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Type">
              <Select
                value={form.type}
                onChange={(e) =>
                  setForm({ ...form, type: e.target.value as LogisticsType })
                }
              >
                <option value="carpool">Carpool</option>
                <option value="shuttle">Shuttle</option>
                <option value="rideshare">Rideshare</option>
              </Select>
            </Field>
            <Field label="Capacity">
              <Input
                type="number"
                value={form.capacity}
                onChange={(e) => setForm({ ...form, capacity: e.target.value })}
              />
            </Field>
            <Field label="From">
              <Input
                value={form.from_loc}
                onChange={(e) => setForm({ ...form, from_loc: e.target.value })}
              />
            </Field>
            <Field label="To">
              <Input
                value={form.to_loc}
                onChange={(e) => setForm({ ...form, to_loc: e.target.value })}
              />
            </Field>
            <Field label="Departure time">
              <Input
                type="time"
                value={form.departure_time}
                onChange={(e) =>
                  setForm({ ...form, departure_time: e.target.value })
                }
              />
            </Field>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.iDrive}
              onChange={(e) => setForm({ ...form, iDrive: e.target.checked })}
            />
            I&apos;m driving this one
          </label>
          <Button
            className="w-full"
            onClick={() => {
              if (!form.label.trim()) return;
              addLogistics({
                type: form.type,
                label: form.label,
                capacity: Number(form.capacity) || 4,
                departure_time: form.departure_time,
                from_loc: form.from_loc,
                to_loc: form.to_loc,
                driver_user_id: form.iDrive ? me : null,
              });
              setForm({
                type: "carpool",
                label: "",
                capacity: "4",
                departure_time: "15:00",
                from_loc: "",
                to_loc: "",
                iDrive: false,
              });
              setOpen(false);
            }}
          >
            Create ride
          </Button>
        </div>
      </Modal>
    </div>
  );
}
