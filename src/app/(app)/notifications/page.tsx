"use client";

import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { Checkbox } from "@/components/ui/Field";
import { useStore } from "@/lib/store/store";
import { useHydrated } from "@/lib/store/useHydrated";
import { NOTIF_META } from "@/lib/data/notif-meta";
import { Bell, Mail } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { NotificationType } from "@/lib/types";

const TOGGLEABLE: { type: NotificationType; label: string }[] = [
  { type: "listing_added", label: "New listing added" },
  { type: "status_change", label: "Listing status changed" },
  { type: "dead_link", label: "Dead link detected" },
  { type: "new_vote", label: "New vote on a listing" },
  { type: "listing_changed", label: "Listing page changed" },
];

export default function NotificationsPage() {
  const hydrated = useHydrated();
  const notifications = useStore((s) => s.notifications);
  const group = useStore((s) => s.group);
  const markAllRead = useStore((s) => s.markAllRead);
  const markRead = useStore((s) => s.markRead);
  const updateGroup = useStore((s) => s.updateGroup);

  function setNotify(type: NotificationType, on: boolean) {
    updateGroup({
      settings: {
        ...group.settings,
        notify: { ...group.settings.notify, [type]: on },
      },
    });
  }

  const withEmail = notifications.filter((n) => n.email_intent).length;

  return (
    <div>
      <PageHeader
        eyebrow="Pillar B · Alerts"
        title="Notification Center"
        description="Every group event lands here. Email + web push fire when configured; otherwise intended emails are logged and shown here."
        action={
          <Button variant="secondary" onClick={() => markAllRead()}>
            Mark all read
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {!hydrated ? (
            <div className="h-64 animate-pulse rounded-3xl bg-white/5" />
          ) : notifications.length === 0 ? (
            <EmptyState
              icon={<Bell />}
              title="No notifications yet"
              description="Add a listing, cast a vote, or run a link check to see events appear."
            />
          ) : (
            <div className="space-y-2.5">
              {notifications.map((n) => {
                const meta = NOTIF_META[n.type];
                return (
                  <Card
                    key={n.id}
                    className={`flex items-start gap-3 ${n.read ? "opacity-60" : ""}`}
                    onClick={() => markRead(n.id)}
                  >
                    <span className="text-xl">{meta.icon}</span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{meta.label}</span>
                        {!n.read && <Chip tone="amber">new</Chip>}
                      </div>
                      <p className="mt-0.5 text-sm text-sand-300/80">
                        {summarize(n.payload)}
                      </p>
                      {n.email_intent && (
                        <div className="mt-2 flex items-start gap-1.5 rounded-lg bg-night-950/40 p-2 text-xs text-sand-300/70">
                          <Mail size={13} className="mt-0.5 shrink-0" />
                          <span>
                            <span className="text-amber-300">
                              {n.email_intent.subject}
                            </span>{" "}
                            → {n.email_intent.to} (logged — no Resend key)
                          </span>
                        </div>
                      )}
                      <div className="mt-1 text-[11px] text-sand-400/60">
                        {timeAgo(n.created_at)}
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        <div>
          <Card>
            <h3 className="mb-3 font-display text-lg font-semibold">
              Preferences
            </h3>
            <p className="mb-4 text-xs text-sand-300/70">
              Choose which events notify the group (in-app realtime, plus
              email/web push when configured).
            </p>
            <div className="space-y-3">
              {TOGGLEABLE.map((t) => (
                <Checkbox
                  key={t.type}
                  label={t.label}
                  checked={group.settings.notify[t.type] !== false}
                  onChange={(v) => setNotify(t.type, v)}
                />
              ))}
            </div>
            <div className="mt-4 rounded-xl bg-night-950/40 p-3 text-xs text-sand-300/70">
              {withEmail} email{withEmail === 1 ? "" : "s"} logged this session.
              Add a <code className="text-amber-300">RESEND_API_KEY</code> to
              send for real.
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function summarize(payload: Record<string, unknown>): string {
  if (typeof payload.message === "string") return payload.message;
  if (payload.title) return `“${payload.title}”`;
  if (payload.count) return `${payload.count} affected`;
  if (payload.from && payload.to) return `${payload.from} → ${payload.to}`;
  return "—";
}

function timeAgo(iso: string): string {
  try {
    return formatDistanceToNow(new Date(iso), { addSuffix: true });
  } catch {
    return "";
  }
}
