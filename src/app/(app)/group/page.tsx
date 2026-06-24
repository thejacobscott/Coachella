"use client";

import { useState } from "react";
import {
  Copy,
  RefreshCw,
  Check,
  Crown,
  Shield,
  User as UserIcon,
  Settings2,
} from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Avatar } from "@/components/ui/Avatar";
import { Field, Input, Checkbox } from "@/components/ui/Field";
import { useStore } from "@/lib/store/store";
import { useHydrated } from "@/lib/store/useHydrated";
import type { Role } from "@/lib/types";

const roleMeta: Record<Role, { Icon: typeof Crown; tone: any }> = {
  owner: { Icon: Crown, tone: "amber" },
  admin: { Icon: Shield, tone: "sage" },
  member: { Icon: UserIcon, tone: "neutral" },
};

export default function GroupPage() {
  const hydrated = useHydrated();
  const group = useStore((s) => s.group);
  const members = useStore((s) => s.members);
  const profiles = useStore((s) => s.profiles);
  const constraints = useStore((s) => s.constraints);
  const updateGroup = useStore((s) => s.updateGroup);
  const regenerateJoinCode = useStore((s) => s.regenerateJoinCode);
  const updateConstraints = useStore((s) => s.updateConstraints);
  const resetDemo = useStore((s) => s.resetDemo);

  const [copied, setCopied] = useState(false);
  const [name, setName] = useState(group.name);

  function copyCode() {
    navigator.clipboard?.writeText(group.join_code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const profOf = (id: string) => profiles.find((p) => p.id === id);

  return (
    <div>
      <PageHeader
        eyebrow="Pillar B · Group"
        title="Group & Settings"
        description="Manage your crew, share the join code, and tune the housing constraints that drive the board."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Join code + name */}
        <Card className="lg:col-span-1">
          <h3 className="mb-3 font-display text-lg font-semibold">Invite</h3>
          <div className="rounded-2xl bg-gradient-to-br from-amber-400/15 to-terracotta-500/10 p-4 text-center">
            <div className="text-xs uppercase tracking-widest text-sand-300/70">
              Join code
            </div>
            <div className="my-1 font-display text-3xl font-bold tracking-wider text-gradient-gold">
              {hydrated ? group.join_code : "OASIS-••••"}
            </div>
            <div className="mt-3 flex justify-center gap-2">
              <Button size="sm" variant="secondary" onClick={copyCode}>
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? "Copied" : "Copy"}
              </Button>
              <Button
                size="sm"
                variant="subtle"
                onClick={() => regenerateJoinCode()}
              >
                <RefreshCw size={14} /> New code
              </Button>
            </div>
          </div>

          <div className="mt-5">
            <Field label="Group name">
              <div className="flex gap-2">
                <Input value={name} onChange={(e) => setName(e.target.value)} />
                <Button
                  variant="secondary"
                  onClick={() => updateGroup({ name })}
                  disabled={name === group.name || !name.trim()}
                >
                  Save
                </Button>
              </div>
            </Field>
          </div>
        </Card>

        {/* Members */}
        <Card className="lg:col-span-2">
          <h3 className="mb-3 flex items-center justify-between font-display text-lg font-semibold">
            The crew
            <Chip tone="neutral">{members.length} members</Chip>
          </h3>
          <div className="grid gap-2 sm:grid-cols-2">
            {members.map((m) => {
              const p = profOf(m.user_id);
              const rm = roleMeta[m.role];
              return (
                <div
                  key={m.user_id}
                  className="flex items-center gap-3 rounded-xl bg-white/[0.03] p-3"
                >
                  <Avatar name={p?.display_name ?? "Member"} size="md" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium">
                      {p?.display_name}
                    </div>
                    <Chip tone={rm.tone} className="mt-0.5">
                      <rm.Icon size={11} /> {m.role}
                    </Chip>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Housing constraints */}
        <Card className="lg:col-span-3">
          <h3 className="mb-4 flex items-center gap-2 font-display text-lg font-semibold">
            <Settings2 size={18} className="text-amber-300" /> Housing
            constraints
          </h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Total people">
              <Input
                type="number"
                value={constraints.total_people}
                onChange={(e) =>
                  updateConstraints({ total_people: Number(e.target.value) || 0 })
                }
              />
            </Field>
            <Field label="Max $/person">
              <Input
                type="number"
                value={constraints.max_per_person_usd}
                onChange={(e) =>
                  updateConstraints({
                    max_per_person_usd: Number(e.target.value) || 0,
                  })
                }
              />
            </Field>
            <Field label="Check-in">
              <Input
                type="date"
                value={constraints.check_in}
                onChange={(e) => updateConstraints({ check_in: e.target.value })}
              />
            </Field>
            <Field label="Check-out">
              <Input
                type="date"
                value={constraints.check_out}
                onChange={(e) => updateConstraints({ check_out: e.target.value })}
              />
            </Field>
            <Field label="Split sizes" hint="comma separated">
              <Input
                value={constraints.split_sizes.join(", ")}
                onChange={(e) =>
                  updateConstraints({
                    split_sizes: e.target.value
                      .split(",")
                      .map((x) => Number(x.trim()))
                      .filter((n) => Number.isFinite(n) && n > 0),
                  })
                }
              />
            </Field>
            <Field label="Location radius" className="sm:col-span-2 lg:col-span-3">
              <Input
                value={constraints.location_radius_text}
                onChange={(e) =>
                  updateConstraints({ location_radius_text: e.target.value })
                }
              />
            </Field>
          </div>
          <div className="mt-4">
            <Checkbox
              label="Allow splitting into multiple houses"
              checked={constraints.allow_split}
              onChange={(v) => updateConstraints({ allow_split: v })}
            />
          </div>
        </Card>

        {/* Demo controls */}
        <Card className="lg:col-span-3 border-white/5 bg-white/[0.02]">
          <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-display text-base font-semibold">Demo data</h3>
              <p className="text-xs text-sand-300/70">
                This local demo persists in your browser. Reset to restore the
                seeded “Coachella 2027 — Weekend 2” group and all sample data.
              </p>
            </div>
            <Button
              variant="subtle"
              onClick={() => {
                if (
                  confirm(
                    "Reset all local demo data to the seeded defaults? This clears your local changes."
                  )
                ) {
                  resetDemo();
                  setName("Coachella 2027 — Weekend 2");
                }
              }}
            >
              <RefreshCw size={14} /> Reset demo data
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
