import type { ListingStatus } from "@/lib/types";

export const STATUS_META: Record<
  ListingStatus,
  { label: string; tone: "neutral" | "amber" | "sage" | "rose" | "danger" | "night" }
> = {
  candidate: { label: "Candidate", tone: "neutral" },
  shortlisted: { label: "Shortlisted", tone: "amber" },
  booked: { label: "Booked", tone: "sage" },
  rejected: { label: "Rejected", tone: "rose" },
  dead_link: { label: "Dead link", tone: "danger" },
};

export const STATUS_ORDER: ListingStatus[] = [
  "shortlisted",
  "candidate",
  "booked",
  "rejected",
  "dead_link",
];
