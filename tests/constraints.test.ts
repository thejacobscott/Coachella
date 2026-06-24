import { describe, it, expect } from "vitest";
import { evaluateListing } from "@/lib/engine/constraints";
import type { HousingConstraints } from "@/lib/types";

const baseConstraints: HousingConstraints = {
  group_id: "g1",
  total_people: 20,
  allow_split: true,
  split_sizes: [15, 15],
  max_per_person_usd: 750,
  check_in: "2027-04-15",
  check_out: "2027-04-19",
  location_radius_text: "Coachella Valley",
};

function listing(over: Partial<Parameters<typeof evaluateListing>[0]> = {}) {
  return {
    sleeps: 20,
    total_price_usd: 12000,
    fees_usd: 1500,
    date_capable: "yes" as const,
    ...over,
  };
}

describe("evaluateListing — per-person math", () => {
  it("computes whole-group per-person as total / total_people", () => {
    const e = evaluateListing(listing(), baseConstraints);
    expect(e.total).toBe(13500);
    expect(e.whole.requiredSleeps).toBe(20);
    expect(e.whole.perPerson).toBeCloseTo(675); // 13500 / 20
  });

  it("computes split per-person as total / max split size (15)", () => {
    const e = evaluateListing(listing(), baseConstraints);
    expect(e.split).not.toBeNull();
    expect(e.split!.requiredSleeps).toBe(15);
    expect(e.split!.perPerson).toBeCloseTo(900); // 13500 / 15
    expect(e.split!.needsSecondHouse).toBe(true);
  });

  it("returns null split scenario when allow_split is false", () => {
    const e = evaluateListing(listing(), {
      ...baseConstraints,
      allow_split: false,
    });
    expect(e.split).toBeNull();
    expect(e.best.mode).toBe("whole");
  });
});

describe("evaluateListing — badges", () => {
  it("flags under budget when per-person <= max", () => {
    // 13500 / 20 = 675 <= 750
    const e = evaluateListing(listing(), baseConstraints);
    expect(e.whole.underBudget).toBe("pass");
  });

  it("flags over budget when per-person > max", () => {
    // 20000 / 20 = 1000 > 750
    const e = evaluateListing(
      listing({ total_price_usd: 20000, fees_usd: 0 }),
      baseConstraints
    );
    expect(e.whole.underBudget).toBe("fail");
  });

  it("fails headcount when sleeps < required", () => {
    const e = evaluateListing(listing({ sleeps: 12 }), baseConstraints);
    expect(e.whole.fitsHeadcount).toBe("fail"); // 12 < 20
    expect(e.split!.fitsHeadcount).toBe("fail"); // 12 < 15
  });

  it("passes split headcount but fails whole when sleeps is between", () => {
    const e = evaluateListing(listing({ sleeps: 16 }), baseConstraints);
    expect(e.whole.fitsHeadcount).toBe("fail"); // 16 < 20
    expect(e.split!.fitsHeadcount).toBe("pass"); // 16 >= 15
  });

  it("maps date_capable field to badge state", () => {
    expect(
      evaluateListing(listing({ date_capable: "yes" }), baseConstraints).whole
        .dateCapable
    ).toBe("pass");
    expect(
      evaluateListing(listing({ date_capable: "no" }), baseConstraints).whole
        .dateCapable
    ).toBe("fail");
    expect(
      evaluateListing(listing({ date_capable: "unknown" }), baseConstraints)
        .whole.dateCapable
    ).toBe("unknown");
  });
});

describe("evaluateListing — verdict", () => {
  it("clears all when under budget, fits headcount, dates confirmed", () => {
    const e = evaluateListing(listing(), baseConstraints);
    expect(e.whole.verdict).toBe("clears");
    expect(e.overallVerdict).toBe("clears");
  });

  it("partial when dates are unknown but nothing fails", () => {
    const e = evaluateListing(
      listing({ date_capable: "unknown" }),
      baseConstraints
    );
    expect(e.whole.verdict).toBe("partial");
  });

  it("fails when over budget", () => {
    const e = evaluateListing(
      listing({ total_price_usd: 30000, fees_usd: 0, date_capable: "unknown" }),
      baseConstraints
    );
    expect(e.whole.verdict).toBe("fails");
  });

  it("picks the best scenario for the overall verdict", () => {
    // sleeps 16: whole fails headcount, split clears (16>=15, 13500/15=900>750?)
    // 13500/15 = 900 > 750 so split is over budget -> fails too.
    // Use a cheaper listing so split clears.
    const e = evaluateListing(
      listing({ sleeps: 16, total_price_usd: 9000, fees_usd: 0 }),
      baseConstraints
    );
    // whole: 16<20 -> fails headcount
    expect(e.whole.verdict).toBe("fails");
    // split: 16>=15, 9000/15=600<=750, date yes -> clears
    expect(e.split!.verdict).toBe("clears");
    expect(e.overallVerdict).toBe("clears");
    expect(e.best.mode).toBe("split");
  });

  it("handles a single house of 20 that clears whole but split is pricey", () => {
    const e = evaluateListing(
      listing({ sleeps: 20, total_price_usd: 14000, fees_usd: 0 }),
      baseConstraints
    );
    // whole: 14000/20 = 700 <= 750, sleeps ok, date yes -> clears
    expect(e.whole.verdict).toBe("clears");
    // split: 14000/15 = 933 > 750 -> fails budget
    expect(e.split!.verdict).toBe("fails");
    expect(e.overallVerdict).toBe("clears");
  });
});
