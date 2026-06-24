/** Formatting helpers used across the app. */

export function usd(n: number | null | undefined): string {
  if (n == null || Number.isNaN(n)) return "—";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

export function usdCents(n: number | null | undefined): string {
  if (n == null || Number.isNaN(n)) return "—";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(n);
}

/** "Fri", "Sat", "Sun" -> readable label */
export const DAY_LABEL: Record<string, string> = {
  fri: "Friday",
  sat: "Saturday",
  sun: "Sunday",
};

/** Convert "HH:MM" (24h) to minutes since midnight. Handles after-midnight
 *  sets (e.g. a 00:30 end time) by treating <06:00 as next-day for ordering. */
export function timeToMinutes(t: string, lateNightRollover = true): number {
  const [h, m] = t.split(":").map((x) => parseInt(x, 10));
  let mins = h * 60 + m;
  if (lateNightRollover && h < 6) mins += 24 * 60;
  return mins;
}

/** "HH:MM" 24h -> "9:30 PM" */
export function prettyTime(t: string): string {
  if (!t) return "";
  const [hRaw, m] = t.split(":").map((x) => parseInt(x, 10));
  const h = hRaw % 24;
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${ampm}`;
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
