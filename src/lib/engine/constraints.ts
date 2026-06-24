/**
 * Housing constraint engine.
 *
 * Given a listing's price/headcount and the group's constraints, compute
 * per-person cost for the whole-group and split scenarios, individual
 * pass/fail badges, and a combined verdict.
 *
 * Pure functions only — fully unit tested (see tests/constraints.test.ts).
 */

import type { HousingConstraints, Listing } from "@/lib/types";

export type BadgeState = "pass" | "fail" | "unknown";
export type Verdict = "clears" | "partial" | "fails";

export interface ScenarioResult {
  mode: "whole" | "split";
  /** Headcount this house must sleep for the scenario. */
  requiredSleeps: number;
  /** Per-person cost = (price + fees) / requiredSleeps. */
  perPerson: number;
  underBudget: BadgeState; // <= max_per_person_usd
  fitsHeadcount: BadgeState; // sleeps >= requiredSleeps
  dateCapable: BadgeState; // from listing.date_capable
  verdict: Verdict;
  /** True for split halves: a second house is required to cover the group. */
  needsSecondHouse: boolean;
}

export interface ListingEvaluation {
  total: number; // price + fees
  whole: ScenarioResult;
  split: ScenarioResult | null; // null when allow_split is false
  /** Best of the available scenarios (clears > partial > fails). */
  best: ScenarioResult;
  overallVerdict: Verdict;
}

function dateBadge(v: Listing["date_capable"]): BadgeState {
  if (v === "yes") return "pass";
  if (v === "no") return "fail";
  return "unknown";
}

function computeVerdict(
  underBudget: BadgeState,
  fitsHeadcount: BadgeState,
  dateCapable: BadgeState
): Verdict {
  const hardFail =
    underBudget === "fail" ||
    fitsHeadcount === "fail" ||
    dateCapable === "fail";
  if (hardFail) return "fails";
  const allClear =
    underBudget === "pass" &&
    fitsHeadcount === "pass" &&
    dateCapable === "pass";
  if (allClear) return "clears";
  return "partial";
}

function evaluateScenario(
  listing: Pick<Listing, "sleeps" | "total_price_usd" | "fees_usd" | "date_capable">,
  constraints: Pick<HousingConstraints, "max_per_person_usd">,
  requiredSleeps: number,
  mode: "whole" | "split",
  needsSecondHouse: boolean
): ScenarioResult {
  const total = (listing.total_price_usd || 0) + (listing.fees_usd || 0);
  const perPerson = requiredSleeps > 0 ? total / requiredSleeps : 0;

  const underBudget: BadgeState =
    perPerson <= constraints.max_per_person_usd ? "pass" : "fail";
  const fitsHeadcount: BadgeState =
    listing.sleeps >= requiredSleeps ? "pass" : "fail";
  const dateCapable = dateBadge(listing.date_capable);

  return {
    mode,
    requiredSleeps,
    perPerson,
    underBudget,
    fitsHeadcount,
    dateCapable,
    verdict: computeVerdict(underBudget, fitsHeadcount, dateCapable),
    needsSecondHouse,
  };
}

const VERDICT_RANK: Record<Verdict, number> = {
  clears: 2,
  partial: 1,
  fails: 0,
};

export function evaluateListing(
  listing: Pick<
    Listing,
    "sleeps" | "total_price_usd" | "fees_usd" | "date_capable"
  >,
  constraints: HousingConstraints
): ListingEvaluation {
  const total = (listing.total_price_usd || 0) + (listing.fees_usd || 0);

  // Whole-group: one house must sleep the entire party.
  const whole = evaluateScenario(
    listing,
    constraints,
    constraints.total_people,
    "whole",
    false
  );

  // Split: this house serves one of the split groups (use the largest split
  // size as the most demanding requirement). A second house is implied.
  let split: ScenarioResult | null = null;
  if (constraints.allow_split && constraints.split_sizes.length > 0) {
    const splitSize = Math.max(...constraints.split_sizes);
    split = evaluateScenario(listing, constraints, splitSize, "split", true);
  }

  const candidates = split ? [whole, split] : [whole];
  const best = candidates.reduce((a, b) =>
    VERDICT_RANK[b.verdict] > VERDICT_RANK[a.verdict] ? b : a
  );

  return {
    total,
    whole,
    split,
    best,
    overallVerdict: best.verdict,
  };
}

export const VERDICT_LABEL: Record<Verdict, string> = {
  clears: "Clears all",
  partial: "Partial",
  fails: "Fails",
};

export const VERDICT_ICON: Record<Verdict, string> = {
  clears: "✅",
  partial: "⚠️",
  fails: "❌",
};
