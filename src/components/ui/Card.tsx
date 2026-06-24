"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils/cn";

export function Card({
  className,
  children,
  interactive = false,
  glow = false,
  ...props
}: {
  className?: string;
  children: React.ReactNode;
  interactive?: boolean;
  glow?: boolean;
} & React.HTMLAttributes<HTMLDivElement>) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      whileHover={
        interactive && !reduce
          ? { y: -4, transition: { type: "spring", stiffness: 300, damping: 20 } }
          : undefined
      }
      className={cn(
        "glass rounded-3xl p-5 shadow-card",
        interactive && "cursor-pointer hover:shadow-soft transition-shadow",
        glow && "shadow-glow",
        className
      )}
      {...(props as React.ComponentProps<typeof motion.div>)}
    >
      {children}
    </motion.div>
  );
}

export function CardHeader({
  title,
  subtitle,
  icon,
  action,
  className,
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-start justify-between gap-3 mb-4", className)}>
      <div className="flex items-start gap-3 min-w-0">
        {icon && (
          <div className="shrink-0 mt-0.5 text-amber-400">{icon}</div>
        )}
        <div className="min-w-0">
          <h3 className="font-display text-lg font-semibold leading-tight truncate">
            {title}
          </h3>
          {subtitle && (
            <p className="text-sm text-sand-300/80 mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
