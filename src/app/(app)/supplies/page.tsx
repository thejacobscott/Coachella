"use client";

import { useState } from "react";
import { Plus, Check, ShoppingBag, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Avatar } from "@/components/ui/Avatar";
import { ProgressBar } from "@/components/ui/Progress";
import { Modal } from "@/components/ui/Modal";
import { Field, Input, Select } from "@/components/ui/Field";
import { StaggerList, StaggerItem } from "@/components/ui/motion";
import { useStore } from "@/lib/store/store";
import { useHydrated } from "@/lib/store/useHydrated";
import { cn } from "@/lib/utils/cn";
import type { Supply, SupplyCategory } from "@/lib/types";

const CAT_META: Record<SupplyCategory, { label: string; icon: string }> = {
  essentials: { label: "Essentials", icon: "🎒" },
  hydration: { label: "Hydration", icon: "💧" },
  sun: { label: "Sun", icon: "🧴" },
  camp: { label: "Camp", icon: "⛺" },
  misc: { label: "Misc", icon: "✨" },
};

export default function SuppliesPage() {
  const hydrated = useHydrated();
  const supplies = useStore((s) => s.supplies);
  const profiles = useStore((s) => s.profiles);
  const me = useStore((s) => s.currentUserId);
  const claimSupply = useStore((s) => s.claimSupply);
  const setSupplyStatus = useStore((s) => s.setSupplyStatus);
  const removeSupply = useStore((s) => s.removeSupply);
  const addSupply = useStore((s) => s.addSupply);

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    category: "essentials" as SupplyCategory,
    qty_needed: "1",
  });

  const needed = supplies.filter((s) => s.status === "needed").length;
  const purchased = supplies.filter((s) => s.status === "purchased").length;
  const pct = supplies.length ? (purchased / supplies.length) * 100 : 0;

  const cats = Object.keys(CAT_META) as SupplyCategory[];
  const nameOf = (id: string | null) =>
    id ? profiles.find((p) => p.id === id)?.display_name ?? "Member" : null;

  return (
    <div>
      <PageHeader
        eyebrow="Pillar B · Supplies"
        title="Supplies Checklist"
        description="Claim what you'll bring, mark it purchased, and watch the 'still needed' pile shrink."
        action={
          <Button onClick={() => setOpen(true)}>
            <Plus size={16} /> Add item
          </Button>
        }
      />

      <Card className="mb-6">
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold">
            {purchased}/{supplies.length} purchased
          </span>
          <span className="text-sand-300/70">{needed} still needed</span>
        </div>
        <ProgressBar value={pct} tone="sage" className="mt-2" />
      </Card>

      {!hydrated ? (
        <div className="h-64 animate-pulse rounded-3xl bg-white/5" />
      ) : (
        <div className="space-y-6">
          {cats.map((cat) => {
            const items = supplies.filter((s) => s.category === cat);
            if (items.length === 0) return null;
            return (
              <div key={cat}>
                <h3 className="mb-3 flex items-center gap-2 font-display text-lg font-semibold">
                  <span>{CAT_META[cat].icon}</span> {CAT_META[cat].label}
                  <Chip tone="neutral">{items.length}</Chip>
                </h3>
                <StaggerList className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {items.map((item) => (
                    <StaggerItem key={item.id}>
                      <SupplyRow
                        item={item}
                        claimedName={nameOf(item.claimed_by_user_id)}
                        mine={item.claimed_by_user_id === me}
                        onClaim={() => claimSupply(item.id)}
                        onPurchased={() =>
                          setSupplyStatus(
                            item.id,
                            item.status === "purchased" ? "claimed" : "purchased"
                          )
                        }
                        onRemove={() => removeSupply(item.id)}
                      />
                    </StaggerItem>
                  ))}
                </StaggerList>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Add a supply">
        <div className="space-y-4">
          <Field label="Item name">
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Cooling towels"
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Category">
              <Select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value as SupplyCategory })
                }
              >
                {cats.map((c) => (
                  <option key={c} value={c}>
                    {CAT_META[c].label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Qty needed">
              <Input
                type="number"
                value={form.qty_needed}
                onChange={(e) => setForm({ ...form, qty_needed: e.target.value })}
              />
            </Field>
          </div>
          <Button
            className="w-full"
            onClick={() => {
              if (!form.name.trim()) return;
              addSupply({
                name: form.name,
                category: form.category,
                qty_needed: Number(form.qty_needed) || 1,
              });
              setForm({ name: "", category: "essentials", qty_needed: "1" });
              setOpen(false);
            }}
          >
            Add to list
          </Button>
        </div>
      </Modal>
    </div>
  );
}

function SupplyRow({
  item,
  claimedName,
  mine,
  onClaim,
  onPurchased,
  onRemove,
}: {
  item: Supply;
  claimedName: string | null;
  mine: boolean;
  onClaim: () => void;
  onPurchased: () => void;
  onRemove: () => void;
}) {
  const purchased = item.status === "purchased";
  return (
    <Card
      className={cn(
        "flex h-full flex-col gap-3",
        purchased && "border-sage-400/30 bg-sage-500/5"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="font-semibold">{item.name}</div>
          <div className="text-xs text-sand-300/70">
            Need {item.qty_needed}
          </div>
        </div>
        <button
          onClick={onRemove}
          className="rounded-md p-1 text-sand-400/60 hover:bg-terracotta-600/20 hover:text-terracotta-300"
        >
          <Trash2 size={14} />
        </button>
      </div>

      <div className="mt-auto flex items-center justify-between gap-2">
        {claimedName ? (
          <span className="inline-flex items-center gap-1.5 text-xs text-sand-200">
            <Avatar name={claimedName} size="xs" /> {mine ? "You" : claimedName}
          </span>
        ) : (
          <Chip tone="warning">needed</Chip>
        )}
        <div className="flex gap-1.5">
          <Button size="sm" variant={mine ? "subtle" : "secondary"} onClick={onClaim}>
            {mine ? "Unclaim" : "Claim"}
          </Button>
          {item.claimed_by_user_id && (
            <Button
              size="sm"
              variant={purchased ? "subtle" : "primary"}
              onClick={onPurchased}
            >
              {purchased ? (
                <>
                  <Check size={14} /> Got it
                </>
              ) : (
                <ShoppingBag size={14} />
              )}
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
