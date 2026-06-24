"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils/cn";

export function ProgressBar({
  value,
  max = 100,
  tone = "amber",
  className,
}: {
  value: number;
  max?: number;
  tone?: "amber" | "sage" | "terracotta" | "rose";
  className?: string;
}) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const tones = {
    amber: "from-amber-300 to-terracotta-400",
    sage: "from-sage-300 to-sage-500",
    terracotta: "from-terracotta-300 to-terracotta-500",
    rose: "from-rose-300 to-rose-500",
  };
  return (
    <div className={cn("h-2 w-full rounded-full bg-white/10 overflow-hidden", className)}>
      <motion.div
        className={cn("h-full rounded-full bg-gradient-to-r", tones[tone])}
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ type: "spring", stiffness: 120, damping: 20 }}
      />
    </div>
  );
}
