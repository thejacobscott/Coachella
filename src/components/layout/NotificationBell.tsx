"use client";

import { useState } from "react";
import { Bell } from "lucide-react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useStore } from "@/lib/store/store";
import { useHydrated } from "@/lib/store/useHydrated";
import { NOTIF_META } from "@/lib/data/notif-meta";
import { formatDistanceToNow } from "date-fns";

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const hydrated = useHydrated();
  const notifications = useStore((s) => s.notifications);
  const markAllRead = useStore((s) => s.markAllRead);
  const markRead = useStore((s) => s.markRead);

  const unread = hydrated ? notifications.filter((n) => !n.read).length : 0;
  const recent = notifications.slice(0, 8);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative rounded-full p-2 text-sand-200 hover:bg-white/10 hover:text-amber-300 transition"
        aria-label="Notifications"
      >
        <Bell size={18} />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-terracotta-500 px-1 text-[10px] font-bold text-night-950">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              className="absolute right-0 z-50 mt-2 w-80 glass-strong rounded-2xl p-2 shadow-soft"
            >
              <div className="flex items-center justify-between px-3 py-2">
                <span className="font-display font-semibold">Notifications</span>
                <button
                  onClick={() => markAllRead()}
                  className="text-xs text-amber-300 hover:underline"
                >
                  Mark all read
                </button>
              </div>
              <div className="max-h-80 overflow-y-auto">
                {recent.length === 0 && (
                  <p className="px-3 py-6 text-center text-sm text-sand-300/70">
                    No notifications yet.
                  </p>
                )}
                {recent.map((n) => {
                  const meta = NOTIF_META[n.type];
                  return (
                    <button
                      key={n.id}
                      onClick={() => markRead(n.id)}
                      className={`w-full flex items-start gap-2.5 rounded-xl px-3 py-2 text-left hover:bg-white/10 transition ${
                        n.read ? "opacity-60" : ""
                      }`}
                    >
                      <span className="mt-0.5 text-base">{meta.icon}</span>
                      <div className="min-w-0">
                        <div className="text-sm font-medium">{meta.label}</div>
                        <div className="text-xs text-sand-300/70 truncate">
                          {summary(n.payload)}
                        </div>
                        <div className="text-[10px] text-sand-400/60 mt-0.5">
                          {timeAgo(n.created_at)}
                        </div>
                      </div>
                      {!n.read && (
                        <span className="ml-auto mt-1 h-2 w-2 shrink-0 rounded-full bg-amber-400" />
                      )}
                    </button>
                  );
                })}
              </div>
              <Link
                href="/notifications"
                onClick={() => setOpen(false)}
                className="block rounded-xl px-3 py-2 text-center text-sm text-amber-300 hover:bg-white/10 transition"
              >
                Open notification center
              </Link>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function summary(payload: Record<string, unknown>): string {
  if (typeof payload.message === "string") return payload.message;
  if (typeof payload.title === "string") return String(payload.title);
  return JSON.stringify(payload);
}

function timeAgo(iso: string): string {
  try {
    return formatDistanceToNow(new Date(iso), { addSuffix: true });
  } catch {
    return "";
  }
}
