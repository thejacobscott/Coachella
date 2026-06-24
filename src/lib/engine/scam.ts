/**
 * Scam-risk heuristic.
 *
 * Produces a 0–100 risk score + plain-language reasons from entered fields.
 * This is explicitly a HEURISTIC, not a guarantee — see SCAM_GUIDANCE.
 *
 * Pure functions only — fully unit tested (see tests/scam.test.ts).
 */

import type { Listing, ScamChecklist } from "@/lib/types";

export type RiskLevel = "Low" | "Medium" | "High";

export interface ScamFlag {
  reason: string;
  weight: number;
  /** Hard flags are near-certain scam signals (off-platform payment). */
  hard: boolean;
}

export interface ScamResult {
  score: number; // 0–100 (clamped)
  level: RiskLevel;
  flags: ScamFlag[];
  hasHardFlag: boolean;
}

export const SCAM_GUIDANCE =
  "Heuristic only — not a guarantee. Protect yourself: book ON-platform, use " +
  "the platform's payment + buyer protection, never pay or move chat " +
  "off-platform, reverse-image-search the photos, and confirm the listing " +
  "covers your exact dates.";

/** Median of a numeric array (returns null for empty). */
export function median(nums: number[]): number | null {
  if (nums.length === 0) return null;
  const sorted = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
}

export interface ScamInput {
  host_review_count: number | null;
  host_account_age_months: number | null;
  listed_recently: boolean;
  total_price_usd: number;
  fees_usd: number;
  sleeps: number;
  scam_checklist: ScamChecklist;
}

/**
 * @param input        The listing being scored.
 * @param comps        Other listings in the group (for price-comparison).
 *                     We need >= 3 comps to make a "too good to be true" call.
 */
export function scoreScamRisk(
  input: ScamInput,
  comps: Pick<Listing, "total_price_usd" | "fees_usd" | "sleeps">[] = []
): ScamResult {
  const flags: ScamFlag[] = [];

  // --- Automatic signals from listing fields ---
  if (input.host_review_count == null || input.host_review_count === 0) {
    flags.push({ reason: "No reviews", weight: 30, hard: false });
  }

  if (
    input.host_account_age_months != null &&
    input.host_account_age_months < 3
  ) {
    flags.push({ reason: "New host account", weight: 20, hard: false });
  }

  if (input.listed_recently) {
    flags.push({ reason: "Recently listed", weight: 10, hard: false });
  }

  // Price too good to be true — only when we have >= 3 comps to compare.
  // Compare per-person cost so houses of different sizes are comparable.
  const validComps = comps.filter((c) => c.sleeps > 0);
  if (validComps.length >= 3) {
    const compPerPerson = validComps.map(
      (c) => (c.total_price_usd + c.fees_usd) / c.sleeps
    );
    const med = median(compPerPerson);
    const thisPerPerson =
      input.sleeps > 0
        ? (input.total_price_usd + input.fees_usd) / input.sleeps
        : Infinity;
    // "Meaningfully below" = 35%+ under the comparable median.
    if (med != null && med > 0 && thisPerPerson < med * 0.65) {
      flags.push({
        reason: "Price too good to be true",
        weight: 20,
        hard: false,
      });
    }
  }

  // --- Manual checklist signals ---
  const c = input.scam_checklist;
  if (c.off_platform_payment) {
    flags.push({
      reason: "Asked to pay off-platform",
      weight: 40,
      hard: true,
    });
  }
  if (c.off_platform_comms) {
    flags.push({
      reason: "Asked to communicate off Airbnb/VRBO",
      weight: 25,
      hard: false,
    });
  }
  if (c.no_verified_id) {
    flags.push({ reason: "No verified ID", weight: 15, hard: false });
  }
  if (c.vague_address) {
    flags.push({ reason: "Vague / no address", weight: 15, hard: false });
  }
  if (c.stock_photos) {
    flags.push({
      reason: "Photos look stock / duplicated",
      weight: 20,
      hard: false,
    });
  }
  if (c.pressure_to_book) {
    flags.push({ reason: "Pressure to book fast", weight: 15, hard: false });
  }

  const rawScore = flags.reduce((sum, f) => sum + f.weight, 0);
  const score = Math.min(100, rawScore);
  const hasHardFlag = flags.some((f) => f.hard);

  // A hard flag forces High regardless of the numeric total.
  let level: RiskLevel;
  if (hasHardFlag || score >= 60) level = "High";
  else if (score >= 30) level = "Medium";
  else level = "Low";

  return { score, level, flags, hasHardFlag };
}
