"use client";

import { useState } from "react";
import { ChevronDown, UserCircle2 } from "lucide-react";
import { useStore } from "@/lib/store/store";
import { Avatar } from "@/components/ui/Avatar";
import { AnimatePresence, motion } from "framer-motion";

/**
 * Demo-mode identity switcher: act as any group member to try out votes,
 * prefs and claims from different people. In a real Supabase deployment this
 * is replaced by Supabase Auth (magic link / Google) — see STATUS.md.
 */
export function IdentitySwitcher() {
  const [open, setOpen] = useState(false);
  const profiles = useStore((s) => s.profiles);
  const members = useStore((s) => s.members);
  const currentUserId = useStore((s) => s.currentUserId);
  const setCurrentUser = useStore((s) => s.setCurrentUser);

  const me = profiles.find((p) => p.id === currentUserId);
  const roleOf = (id: string) =>
    members.find((m) => m.user_id === id)?.role ?? "member";

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-full glass px-2 py-1.5 hover:bg-white/10 transition"
      >
        <Avatar name={me?.display_name ?? "Me"} size="sm" />
        <span className="hidden sm:block text-sm font-medium max-w-[7rem] truncate">
          {me?.display_name}
        </span>
        <ChevronDown size={16} className="text-sand-300" />
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              className="absolute right-0 z-50 mt-2 w-64 glass-strong rounded-2xl p-2 shadow-soft"
            >
              <div className="px-3 py-2 flex items-center gap-2 text-xs text-sand-300/80">
                <UserCircle2 size={14} />
                Acting as (demo) — pick a member
              </div>
              <div className="max-h-72 overflow-y-auto">
                {profiles.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      setCurrentUser(p.id);
                      setOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-left hover:bg-white/10 transition ${
                      p.id === currentUserId ? "bg-white/10" : ""
                    }`}
                  >
                    <Avatar name={p.display_name} size="sm" />
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">
                        {p.display_name}
                      </div>
                      <div className="text-xs text-sand-300/70 capitalize">
                        {roleOf(p.id)}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
