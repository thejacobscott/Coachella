import { cn } from "@/lib/utils/cn";

type Tone =
  | "neutral"
  | "amber"
  | "terracotta"
  | "rose"
  | "sage"
  | "night"
  | "success"
  | "warning"
  | "danger";

const tones: Record<Tone, string> = {
  neutral: "bg-white/8 text-sand-100 border-white/15",
  amber: "bg-amber-400/15 text-amber-200 border-amber-400/30",
  terracotta: "bg-terracotta-500/15 text-terracotta-200 border-terracotta-400/30",
  rose: "bg-rose-400/15 text-rose-200 border-rose-400/30",
  sage: "bg-sage-400/20 text-sage-100 border-sage-400/30",
  night: "bg-night-400/20 text-night-100 border-night-300/30",
  success: "bg-sage-500/20 text-sage-100 border-sage-400/40",
  warning: "bg-amber-400/20 text-amber-100 border-amber-400/40",
  danger: "bg-terracotta-600/25 text-terracotta-100 border-terracotta-500/40",
};

export function Chip({
  children,
  tone = "neutral",
  className,
  icon,
}: {
  children: React.ReactNode;
  tone?: Tone;
  className?: string;
  icon?: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        tones[tone],
        className
      )}
    >
      {icon}
      {children}
    </span>
  );
}
