import type { NotificationType } from "@/lib/types";

export const NOTIF_META: Record<
  NotificationType,
  { icon: string; label: string }
> = {
  listing_added: { icon: "🏠", label: "New listing added" },
  status_change: { icon: "🔁", label: "Listing status changed" },
  dead_link: { icon: "💀", label: "Dead link detected" },
  new_vote: { icon: "👍", label: "New vote" },
  listing_changed: { icon: "⚠️", label: "Listing page changed" },
};
