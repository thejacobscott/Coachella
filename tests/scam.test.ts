import { describe, it, expect } from "vitest";
import { scoreScamRisk, median, type ScamInput } from "@/lib/engine/scam";
import { EMPTY_SCAM_CHECKLIST } from "@/lib/types";

function input(over: Partial<ScamInput> = {}): ScamInput {
  return {
    host_review_count: 120,
    host_account_age_months: 48,
    listed_recently: false,
    total_price_usd: 12000,
    fees_usd: 1500,
    sleeps: 20,
    scam_checklist: { ...EMPTY_SCAM_CHECKLIST },
    ...over,
  };
}

describe("median", () => {
  it("returns null for empty", () => expect(median([])).toBeNull());
  it("odd length", () => expect(median([3, 1, 2])).toBe(2));
  it("even length averages middle two", () =>
    expect(median([1, 2, 3, 4])).toBe(2.5));
});

describe("scoreScamRisk — automatic signals", () => {
  it("a clean, established listing scores Low with no flags", () => {
    const r = scoreScamRisk(input());
    expect(r.score).toBe(0);
    expect(r.level).toBe("Low");
    expect(r.flags).toHaveLength(0);
  });

  it("no reviews adds +30 and a flag", () => {
    const r = scoreScamRisk(input({ host_review_count: 0 }));
    expect(r.score).toBe(30);
    expect(r.level).toBe("Medium");
    expect(r.flags.map((f) => f.reason)).toContain("No reviews");
  });

  it("null review count is treated as no reviews", () => {
    const r = scoreScamRisk(input({ host_review_count: null }));
    expect(r.flags.map((f) => f.reason)).toContain("No reviews");
  });

  it("new host account (< 3 months) adds +20", () => {
    const r = scoreScamRisk(input({ host_account_age_months: 1 }));
    expect(r.score).toBe(20);
    expect(r.flags.map((f) => f.reason)).toContain("New host account");
  });

  it("does not flag established account age", () => {
    const r = scoreScamRisk(input({ host_account_age_months: 12 }));
    expect(r.flags.map((f) => f.reason)).not.toContain("New host account");
  });

  it("recently listed adds +10", () => {
    const r = scoreScamRisk(input({ listed_recently: true }));
    expect(r.score).toBe(10);
    expect(r.flags.map((f) => f.reason)).toContain("Recently listed");
  });
});

describe("scoreScamRisk — price comparison", () => {
  const comps = [
    { total_price_usd: 12000, fees_usd: 0, sleeps: 20 }, // 600/pp
    { total_price_usd: 13000, fees_usd: 0, sleeps: 20 }, // 650/pp
    { total_price_usd: 14000, fees_usd: 0, sleeps: 20 }, // 700/pp
  ];

  it("flags price too good to be true when 35%+ under median", () => {
    // median per-person = 650; this listing 300/pp (< 650*0.65=422.5)
    const r = scoreScamRisk(
      input({ total_price_usd: 6000, fees_usd: 0, sleeps: 20 }),
      comps
    );
    expect(r.flags.map((f) => f.reason)).toContain("Price too good to be true");
  });

  it("does not flag a normally-priced listing", () => {
    const r = scoreScamRisk(
      input({ total_price_usd: 12000, fees_usd: 0, sleeps: 20 }),
      comps
    );
    expect(r.flags.map((f) => f.reason)).not.toContain(
      "Price too good to be true"
    );
  });

  it("ignores price comparison with fewer than 3 comps", () => {
    const r = scoreScamRisk(
      input({ total_price_usd: 1000, fees_usd: 0, sleeps: 20 }),
      comps.slice(0, 2)
    );
    expect(r.flags.map((f) => f.reason)).not.toContain(
      "Price too good to be true"
    );
  });
});

describe("scoreScamRisk — manual checklist & hard flags", () => {
  it("off-platform payment is a hard flag forcing High", () => {
    const r = scoreScamRisk(
      input({
        scam_checklist: { ...EMPTY_SCAM_CHECKLIST, off_platform_payment: true },
      })
    );
    expect(r.hasHardFlag).toBe(true);
    expect(r.level).toBe("High");
    const flag = r.flags.find((f) => f.reason === "Asked to pay off-platform");
    expect(flag?.weight).toBe(40);
    expect(flag?.hard).toBe(true);
  });

  it("off-platform comms adds +25", () => {
    const r = scoreScamRisk(
      input({
        scam_checklist: { ...EMPTY_SCAM_CHECKLIST, off_platform_comms: true },
      })
    );
    expect(r.score).toBe(25);
    expect(r.flags.map((f) => f.reason)).toContain(
      "Asked to communicate off Airbnb/VRBO"
    );
  });

  it("clamps score to 100", () => {
    const r = scoreScamRisk(
      input({
        host_review_count: 0,
        host_account_age_months: 1,
        listed_recently: true,
        scam_checklist: {
          off_platform_payment: true,
          off_platform_comms: true,
          no_verified_id: true,
          vague_address: true,
          stock_photos: true,
          pressure_to_book: true,
        },
      })
    );
    expect(r.score).toBe(100);
    expect(r.level).toBe("High");
  });
});

describe("scoreScamRisk — level thresholds", () => {
  it("Low below 30", () => {
    expect(scoreScamRisk(input({ listed_recently: true })).level).toBe("Low"); // 10
  });
  it("Medium at 30–59", () => {
    expect(scoreScamRisk(input({ host_review_count: 0 })).level).toBe("Medium"); // 30
  });
  it("High at 60+", () => {
    const r = scoreScamRisk(
      input({ host_review_count: 0, host_account_age_months: 1, listed_recently: true,
        scam_checklist: { ...EMPTY_SCAM_CHECKLIST, stock_photos: true } })
    ); // 30+20+10+20 = 80
    expect(r.level).toBe("High");
  });
});
