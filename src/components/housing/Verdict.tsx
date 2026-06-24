import { Chip } from "@/components/ui/Chip";
import {
  VERDICT_ICON,
  VERDICT_LABEL,
  type BadgeState,
  type ListingEvaluation,
  type Verdict,
} from "@/lib/engine/constraints";
import { usd } from "@/lib/utils/format";
import { Check, HelpCircle, X } from "lucide-react";

const verdictTone: Record<Verdict, "success" | "warning" | "danger"> = {
  clears: "success",
  partial: "warning",
  fails: "danger",
};

export function VerdictChip({ verdict }: { verdict: Verdict }) {
  return (
    <Chip tone={verdictTone[verdict]}>
      {VERDICT_ICON[verdict]} {VERDICT_LABEL[verdict]}
    </Chip>
  );
}

function BadgeIcon({ state }: { state: BadgeState }) {
  if (state === "pass")
    return <Check size={14} className="text-sage-300" strokeWidth={3} />;
  if (state === "fail")
    return <X size={14} className="text-terracotta-300" strokeWidth={3} />;
  return <HelpCircle size={14} className="text-amber-300" />;
}

export function BadgePill({
  label,
  state,
}: {
  label: string;
  state: BadgeState;
}) {
  const tone =
    state === "pass"
      ? "border-sage-400/40 bg-sage-500/15 text-sage-100"
      : state === "fail"
        ? "border-terracotta-500/40 bg-terracotta-600/15 text-terracotta-100"
        : "border-amber-400/40 bg-amber-400/10 text-amber-100";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${tone}`}
    >
      <BadgeIcon state={state} />
      {label}
    </span>
  );
}

/** Compact cost + badges block used on cards and detail view. */
export function EvalSummary({ ev }: { ev: ListingEvaluation }) {
  const best = ev.best;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <CostStat
          label="Per person · whole (20)"
          value={usd(ev.whole.perPerson)}
          ok={ev.whole.underBudget === "pass"}
        />
        {ev.split && (
          <CostStat
            label="Per person · split (15)"
            value={usd(ev.split.perPerson)}
            ok={ev.split.underBudget === "pass"}
            note="needs 2nd house"
          />
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        <BadgePill label="Under budget" state={best.underBudget} />
        <BadgePill label="Fits headcount" state={best.fitsHeadcount} />
        <BadgePill label="Date-capable" state={best.dateCapable} />
      </div>
    </div>
  );
}

function CostStat({
  label,
  value,
  ok,
  note,
}: {
  label: string;
  value: string;
  ok: boolean;
  note?: string;
}) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-wide text-sand-300/70">
        {label}
      </div>
      <div
        className={`font-display text-xl font-semibold ${
          ok ? "text-sage-200" : "text-terracotta-200"
        }`}
      >
        {value}
        {note && (
          <span className="ml-1.5 align-middle text-[10px] font-normal text-amber-300/80">
            {note}
          </span>
        )}
      </div>
    </div>
  );
}
