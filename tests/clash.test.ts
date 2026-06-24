import { describe, it, expect } from "vitest";
import {
  overlaps,
  toTimed,
  userClashes,
  buildMySchedule,
  groupSplits,
} from "@/lib/engine/clash";
import type { Artist, ArtistPref } from "@/lib/types";

const A = (id: string, day: Artist["day"], start: string, end: string, stage = "S"): Artist => ({
  id,
  group_id: "g",
  name: id,
  stage,
  day,
  start_time: start,
  end_time: end,
});

describe("overlaps", () => {
  it("detects overlap on same day", () => {
    expect(overlaps(toTimed(A("a", "fri", "20:00", "21:00")), toTimed(A("b", "fri", "20:30", "21:30")))).toBe(true);
  });
  it("no overlap when adjacent", () => {
    expect(overlaps(toTimed(A("a", "fri", "20:00", "21:00")), toTimed(A("b", "fri", "21:00", "22:00")))).toBe(false);
  });
  it("no overlap across days", () => {
    expect(overlaps(toTimed(A("a", "fri", "20:00", "21:00")), toTimed(A("b", "sat", "20:00", "21:00")))).toBe(false);
  });
  it("late-night rollover lets a 00:30 set order after a 23:00 set", () => {
    const head = toTimed(A("h", "fri", "23:00", "00:30"));
    expect(head.endMin).toBeGreaterThan(head.startMin);
  });
});

describe("userClashes", () => {
  const artists = [
    A("x", "fri", "20:00", "21:00"),
    A("y", "fri", "20:30", "21:30"),
    A("z", "fri", "22:00", "23:00"),
  ];
  it("flags overlapping must/want picks", () => {
    const prefs: ArtistPref[] = [
      { artist_id: "x", user_id: "u1", level: "must" },
      { artist_id: "y", user_id: "u1", level: "want" },
      { artist_id: "z", user_id: "u1", level: "must" },
    ];
    const c = userClashes("u1", artists, prefs);
    expect(c).toHaveLength(1);
    expect(c[0].severity).toBe("must-want");
  });
  it("ignores skipped artists", () => {
    const prefs: ArtistPref[] = [
      { artist_id: "x", user_id: "u1", level: "must" },
      { artist_id: "y", user_id: "u1", level: "skip" },
    ];
    expect(userClashes("u1", artists, prefs)).toHaveLength(0);
  });
  it("marks must-must as worst severity", () => {
    const prefs: ArtistPref[] = [
      { artist_id: "x", user_id: "u1", level: "must" },
      { artist_id: "y", user_id: "u1", level: "must" },
    ];
    expect(userClashes("u1", artists, prefs)[0].severity).toBe("must-must");
  });
});

describe("buildMySchedule", () => {
  it("orders picks by time and flags conflicts", () => {
    const artists = [A("x", "fri", "20:00", "21:00"), A("y", "fri", "20:30", "21:30")];
    const prefs: ArtistPref[] = [
      { artist_id: "x", user_id: "u1", level: "must" },
      { artist_id: "y", user_id: "u1", level: "want" },
    ];
    const sched = buildMySchedule("u1", artists, prefs);
    expect(sched.fri).toHaveLength(2);
    expect(sched.fri.every((e) => e.conflict)).toBe(true);
  });
});

describe("groupSplits", () => {
  it("reports how the group divides over overlapping sets", () => {
    const artists = [
      A("setA", "sat", "21:00", "22:00", "Main"),
      A("setB", "sat", "21:00", "22:00", "Outdoor"),
    ];
    const prefs: ArtistPref[] = [
      { artist_id: "setA", user_id: "u1", level: "must" },
      { artist_id: "setA", user_id: "u2", level: "want" },
      { artist_id: "setA", user_id: "u3", level: "must" },
      { artist_id: "setB", user_id: "u4", level: "must" },
    ];
    const splits = groupSplits(artists, prefs, ["u1", "u2", "u3", "u4"]);
    expect(splits).toHaveLength(1);
    expect(splits[0].majorityArtistId).toBe("setA");
    expect(splits[0].options[0].interested).toHaveLength(3);
    expect(splits[0].soloists).toEqual([{ artistId: "setB", userId: "u4" }]);
  });
});
