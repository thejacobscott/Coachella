import { ShieldAlert, ShieldCheck, ShieldQuestion } from "lucide-react";
import { SCAM_GUIDANCE, type ScamResult } from "@/lib/engine/scam";

const levelMeta = {
  Low: {
    tone: "text-sage-200",
    ring: "stroke-sage-400",
    bg: "bg-sage-500/15 border-sage-400/40",
    Icon: ShieldCheck,
  },
  Medium: {
    tone: "text-amber-200",
    ring: "stroke-amber-400",
    bg: "bg-amber-400/10 border-amber-400/40",
    Icon: ShieldQuestion,
  },
  High: {
    tone: "text-terracotta-200",
    ring: "stroke-terracotta-400",
    bg: "bg-terracotta-600/15 border-terracotta-500/40",
    Icon: ShieldAlert,
  },
} as const;

export function ScamGauge({ result, size = 64 }: { result: ScamResult; size?: number }) {
  const meta = levelMeta[result.level];
  const r = (size - 8) / 2;
  const c = 2 * Math.PI * r;
  const dash = (result.score / 100) * c;
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={6}
          className="stroke-white/10"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={6}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${c}`}
          className={meta.ring}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <span className={`font-display text-lg font-bold ${meta.tone}`}>
          {result.score}
        </span>
      </div>
    </div>
  );
}

export function ScamBadge({ result }: { result: ScamResult }) {
  const meta = levelMeta[result.level];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${meta.bg} ${meta.tone}`}
    >
      <meta.Icon size={13} />
      {result.level} risk · {result.score}
    </span>
  );
}

export function ScamPanel({ result }: { result: ScamResult }) {
  const meta = levelMeta[result.level];
  return (
    <div className={`rounded-2xl border p-4 ${meta.bg}`}>
      <div className="flex items-center gap-4">
        <ScamGauge result={result} />
        <div>
          <div className={`flex items-center gap-1.5 font-display text-lg font-bold ${meta.tone}`}>
            <meta.Icon size={18} />
            {result.level} risk
          </div>
          <p className="text-xs text-sand-300/80">
            Heuristic score {result.score}/100
            {result.hasHardFlag && " · contains a hard red flag"}
          </p>
        </div>
      </div>

      {result.flags.length > 0 ? (
        <ul className="mt-3 space-y-1.5">
          {result.flags.map((f, i) => (
            <li key={i} className="flex items-center gap-2 text-sm">
              <span
                className={`inline-flex h-5 min-w-[2.5rem] items-center justify-center rounded-md px-1 text-[11px] font-bold ${
                  f.hard
                    ? "bg-terracotta-600 text-night-950"
                    : "bg-white/10 text-sand-100"
                }`}
              >
                +{f.weight}
              </span>
              <span className={f.hard ? "font-semibold text-terracotta-100" : "text-sand-100"}>
                {f.reason}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-sage-200">
          No risk signals from the entered fields. Still verify on-platform.
        </p>
      )}

      <p className="mt-4 rounded-xl bg-night-950/40 p-3 text-xs leading-relaxed text-sand-200/90">
        {SCAM_GUIDANCE}
      </p>
    </div>
  );
}
