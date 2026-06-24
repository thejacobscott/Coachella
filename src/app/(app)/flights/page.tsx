"use client";

import { useState } from "react";
import { Plus, Plane, Trash2, Car } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Avatar } from "@/components/ui/Avatar";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { Field, Input, Select } from "@/components/ui/Field";
import { useStore } from "@/lib/store/store";
import { useHydrated } from "@/lib/store/useHydrated";
import { format } from "date-fns";
import type { Airport, Flight } from "@/lib/types";

const AIRPORTS: Airport[] = ["PSP", "ONT", "LAX", "SNA"];
const AIRPORT_NAME: Record<Airport, string> = {
  PSP: "Palm Springs",
  ONT: "Ontario",
  LAX: "Los Angeles",
  SNA: "John Wayne / Orange County",
};

export default function FlightsPage() {
  const hydrated = useHydrated();
  const flights = useStore((s) => s.flights);
  const profiles = useStore((s) => s.profiles);
  const me = useStore((s) => s.currentUserId);
  const addFlight = useStore((s) => s.addFlight);
  const removeFlight = useStore((s) => s.removeFlight);
  const addLogistics = useStore((s) => s.addLogistics);

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    airline: "",
    flight_no: "",
    arrive_airport: "PSP" as Airport,
    arrive_date: "2027-04-15",
    arrive_time: "13:00",
    notes: "",
  });

  const nameOf = (id: string) =>
    profiles.find((p) => p.id === id)?.display_name ?? "Member";

  // Group arrivals by airport + ~2h window to suggest shared pickups.
  const byAirport = AIRPORTS.map((ap) => ({
    airport: ap,
    flights: flights
      .filter((f) => f.arrive_airport === ap)
      .sort((a, b) => a.arrive_time.localeCompare(b.arrive_time)),
  })).filter((g) => g.flights.length > 0);

  function suggestPickup(airport: Airport, fls: Flight[]) {
    const first = fls[0];
    addLogistics({
      type: "carpool",
      label: `${airport} pickup — ${fls.length} arriving`,
      capacity: Math.max(4, fls.length + 1),
      departure_time: safe(first.arrive_time, "HH:mm"),
      from_loc: `${airport} Airport`,
      to_loc: "Indio Villa",
    });
  }

  return (
    <div>
      <PageHeader
        eyebrow="Pillar B · Flights"
        title="Flights & Arrivals"
        description="Log your flights so the crew can coordinate airport pickups. Sorted by arrival — group nearby arrivals into a carpool."
        action={
          <Button onClick={() => setOpen(true)}>
            <Plus size={16} /> Add flight
          </Button>
        }
      />

      {!hydrated ? (
        <div className="h-64 animate-pulse rounded-3xl bg-white/5" />
      ) : flights.length === 0 ? (
        <EmptyState
          icon={<Plane />}
          title="No flights logged yet"
          description="Add your flight and we'll line everyone up by arrival time."
          action={<Button onClick={() => setOpen(true)}>Add your flight</Button>}
        />
      ) : (
        <div className="space-y-6">
          {byAirport.map((group) => (
            <div key={group.airport}>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="flex items-center gap-2 font-display text-lg font-semibold">
                  <Plane size={16} className="text-amber-300" />
                  {group.airport}
                  <span className="text-sm font-normal text-sand-300/70">
                    {AIRPORT_NAME[group.airport]}
                  </span>
                  <Chip tone="neutral">{group.flights.length}</Chip>
                </h3>
                {group.flights.length > 1 && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => suggestPickup(group.airport, group.flights)}
                  >
                    <Car size={14} /> Make pickup carpool
                  </Button>
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {group.flights.map((f) => (
                  <Card key={f.id} className="flex flex-col gap-2">
                    <div className="flex items-start justify-between">
                      <span className="inline-flex items-center gap-2">
                        <Avatar name={nameOf(f.user_id)} size="sm" />
                        <span className="font-semibold">
                          {nameOf(f.user_id)}
                        </span>
                      </span>
                      {f.user_id === me && (
                        <button
                          onClick={() => removeFlight(f.id)}
                          className="rounded-md p-1 text-sand-400/60 hover:bg-terracotta-600/20 hover:text-terracotta-300"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                    <div className="font-display text-xl font-bold text-gradient-gold">
                      {safe(f.arrive_time, "h:mm a")}
                    </div>
                    <div className="text-xs text-sand-300/70">
                      {safe(f.arrive_time, "EEE, MMM d")} · {f.airline}{" "}
                      {f.flight_no}
                    </div>
                    {f.notes && (
                      <p className="rounded-lg bg-white/5 p-2 text-xs text-sand-200">
                        {f.notes}
                      </p>
                    )}
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Add a flight">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Airline">
              <Input
                value={form.airline}
                onChange={(e) => setForm({ ...form, airline: e.target.value })}
                placeholder="Delta"
              />
            </Field>
            <Field label="Flight #">
              <Input
                value={form.flight_no}
                onChange={(e) => setForm({ ...form, flight_no: e.target.value })}
                placeholder="DL2245"
              />
            </Field>
            <Field label="Arrival airport">
              <Select
                value={form.arrive_airport}
                onChange={(e) =>
                  setForm({ ...form, arrive_airport: e.target.value as Airport })
                }
              >
                {AIRPORTS.map((a) => (
                  <option key={a} value={a}>
                    {a} — {AIRPORT_NAME[a]}
                  </option>
                ))}
              </Select>
            </Field>
            <div />
            <Field label="Arrival date">
              <Input
                type="date"
                value={form.arrive_date}
                onChange={(e) => setForm({ ...form, arrive_date: e.target.value })}
              />
            </Field>
            <Field label="Arrival time">
              <Input
                type="time"
                value={form.arrive_time}
                onChange={(e) => setForm({ ...form, arrive_time: e.target.value })}
              />
            </Field>
          </div>
          <Field label="Notes">
            <Input
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Renting a car / can give rides…"
            />
          </Field>
          <Button
            className="w-full"
            onClick={() => {
              addFlight({
                airline: form.airline,
                flight_no: form.flight_no,
                arrive_airport: form.arrive_airport,
                arrive_time: `${form.arrive_date}T${form.arrive_time}:00`,
                notes: form.notes,
              });
              setOpen(false);
            }}
          >
            Add flight
          </Button>
        </div>
      </Modal>
    </div>
  );
}

function safe(iso: string, fmt: string): string {
  try {
    return format(new Date(iso), fmt);
  } catch {
    return iso;
  }
}
