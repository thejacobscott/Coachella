"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

const TARGET = new Date("2027-04-15T12:00:00-07:00").getTime();

function diff() {
  const now = Date.now();
  const ms = Math.max(0, TARGET - now);
  const days = Math.floor(ms / 86400000);
  const hours = Math.floor((ms % 86400000) / 3600000);
  const mins = Math.floor((ms % 3600000) / 60000);
  const secs = Math.floor((ms % 60000) / 1000);
  return { days, hours, mins, secs };
}

export function Countdown() {
  const [t, setT] = useState<ReturnType<typeof diff> | null>(null);

  useEffect(() => {
    setT(diff());
    const id = setInterval(() => setT(diff()), 1000);
    return () => clearInterval(id);
  }, []);

  const units = t
    ? [
        { label: "Days", value: t.days },
        { label: "Hours", value: t.hours },
        { label: "Min", value: t.mins },
        { label: "Sec", value: t.secs },
      ]
    : [
        { label: "Days", value: 0 },
        { label: "Hours", value: 0 },
        { label: "Min", value: 0 },
        { label: "Sec", value: 0 },
      ];

  return (
    <div className="flex gap-2 sm:gap-3">
      {units.map((u, i) => (
        <div
          key={u.label}
          className="flex min-w-[3.5rem] flex-col items-center rounded-2xl glass px-3 py-2.5 sm:min-w-[4.5rem]"
        >
          <motion.span
            key={u.value}
            initial={{ y: -8, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 24 }}
            className="font-display text-2xl font-bold tabular-nums text-gradient-gold sm:text-3xl"
          >
            {String(u.value).padStart(2, "0")}
          </motion.span>
          <span className="text-[10px] uppercase tracking-widest text-sand-300/70">
            {u.label}
          </span>
        </div>
      ))}
    </div>
  );
}
