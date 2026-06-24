/**
 * Lineup set-clash detection.
 *
 * Two sets clash when they're on the same day and their time windows overlap.
 * We surface: a user's personal clashes among their must/want picks, an
 * auto-built "My Schedule", and a group view of where the crowd splits.
 *
 * Times are "HH:MM"; sets that end after midnight (< 06:00) roll over so they
 * order/compare correctly against late-night headliners.
 */

import type { Artist, ArtistPref, FestivalDay, PrefLevel } from "@/lib/types";
import { timeToMinutes } from "@/lib/utils/format";

export interface TimedArtist extends Artist {
  startMin: number;
  endMin: number;
}

export function toTimed(a: Artist): TimedArtist {
  return {
    ...a,
    startMin: timeToMinutes(a.start_time),
    endMin: timeToMinutes(a.end_time),
  };
}

export function overlaps(a: TimedArtist, b: TimedArtist): boolean {
  if (a.day !== b.day) return false;
  return a.startMin < b.endMin && b.startMin < a.endMin;
}

export interface ClashPair {
  a: TimedArtist;
  b: TimedArtist;
  levelA: PrefLevel;
  levelB: PrefLevel;
  /** both "must" is the worst kind of conflict. */
  severity: "must-must" | "must-want" | "want-want";
}

/** Map of artistId -> level for a single user (skip excluded). */
export function userPrefMap(
  userId: string,
  prefs: ArtistPref[]
): Map<string, PrefLevel> {
  const m = new Map<string, PrefLevel>();
  for (const p of prefs) {
    if (p.user_id === userId && p.level !== "skip") m.set(p.artist_id, p.level);
  }
  return m;
}

/** All clashing pairs among a user's must/want picks. */
export function userClashes(
  userId: string,
  artists: Artist[],
  prefs: ArtistPref[]
): ClashPair[] {
  const levels = userPrefMap(userId, prefs);
  const picks = artists
    .filter((a) => levels.has(a.id))
    .map(toTimed)
    .sort((x, y) => x.startMin - y.startMin);

  const pairs: ClashPair[] = [];
  for (let i = 0; i < picks.length; i++) {
    for (let j = i + 1; j < picks.length; j++) {
      if (picks[i].day !== picks[j].day) continue;
      if (picks[j].startMin >= picks[i].endMin) continue; // sorted: no later overlap
      if (!overlaps(picks[i], picks[j])) continue;
      const la = levels.get(picks[i].id)!;
      const lb = levels.get(picks[j].id)!;
      const severity =
        la === "must" && lb === "must"
          ? "must-must"
          : la === "must" || lb === "must"
            ? "must-want"
            : "want-want";
      pairs.push({ a: picks[i], b: picks[j], levelA: la, levelB: lb, severity });
    }
  }
  return pairs;
}

export interface ScheduleEntry {
  artist: TimedArtist;
  level: PrefLevel;
  conflict: boolean; // overlaps another of the user's picks
}

/** Auto-built personal schedule per day, conflicts flagged. */
export function buildMySchedule(
  userId: string,
  artists: Artist[],
  prefs: ArtistPref[]
): Record<FestivalDay, ScheduleEntry[]> {
  const levels = userPrefMap(userId, prefs);
  const clashes = userClashes(userId, artists, prefs);
  const conflicted = new Set<string>();
  clashes.forEach((c) => {
    conflicted.add(c.a.id);
    conflicted.add(c.b.id);
  });

  const out: Record<FestivalDay, ScheduleEntry[]> = { fri: [], sat: [], sun: [] };
  artists
    .filter((a) => levels.has(a.id))
    .map(toTimed)
    .sort((x, y) => x.startMin - y.startMin)
    .forEach((a) => {
      out[a.day].push({
        artist: a,
        level: levels.get(a.id)!,
        conflict: conflicted.has(a.id),
      });
    });
  return out;
}

export interface GroupSplit {
  day: FestivalDay;
  /** overlapping artists competing for the same time window. */
  options: {
    artist: TimedArtist;
    interested: string[]; // user ids with must/want
    mustCount: number;
  }[];
  /** the option with the most interest. */
  majorityArtistId: string;
  soloists: { artistId: string; userId: string }[];
}

/**
 * Group splits: cluster overlapping artists (where >=2 compete and total
 * interest spans more than one option) and report how the group divides.
 */
export function groupSplits(
  artists: Artist[],
  prefs: ArtistPref[],
  memberIds: string[]
): GroupSplit[] {
  const timed = artists.map(toTimed);
  const interestOf = (artistId: string) =>
    prefs
      .filter(
        (p) => p.artist_id === artistId && p.level !== "skip" && memberIds.includes(p.user_id)
      )
      .map((p) => ({ userId: p.user_id, level: p.level }));

  const splits: GroupSplit[] = [];
  const usedInCluster = new Set<string>();

  for (const day of ["fri", "sat", "sun"] as FestivalDay[]) {
    const dayArtists = timed
      .filter((a) => a.day === day)
      .sort((x, y) => x.startMin - y.startMin);

    for (const seed of dayArtists) {
      if (usedInCluster.has(seed.id)) continue;
      // Build a cluster of artists overlapping the seed window that have interest.
      const cluster = dayArtists.filter(
        (a) => overlaps(a, seed) && interestOf(a.id).length > 0
      );
      const withInterest = cluster.filter((a) => interestOf(a.id).length > 0);
      if (withInterest.length < 2) continue;

      withInterest.forEach((a) => usedInCluster.add(a.id));

      const options = withInterest
        .map((a) => {
          const interest = interestOf(a.id);
          return {
            artist: a,
            interested: interest.map((i) => i.userId),
            mustCount: interest.filter((i) => i.level === "must").length,
          };
        })
        .sort((x, y) => y.interested.length - x.interested.length);

      const majority = options[0];
      const soloists = options
        .filter((o) => o.interested.length === 1)
        .map((o) => ({ artistId: o.artist.id, userId: o.interested[0] }));

      splits.push({
        day,
        options,
        majorityArtistId: majority.artist.id,
        soloists,
      });
    }
  }
  return splits;
}

export function countUnresolvedClashes(
  userId: string,
  artists: Artist[],
  prefs: ArtistPref[]
): number {
  return userClashes(userId, artists, prefs).length;
}
