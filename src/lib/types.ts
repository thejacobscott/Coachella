/**
 * Domain types. These mirror the Supabase schema in /supabase/migrations.
 * The running demo uses these via the local seed store; with Supabase keys
 * present the same shapes are returned from Postgres.
 */

export type UUID = string;
export type Role = "owner" | "admin" | "member";

export interface Profile {
  id: UUID;
  display_name: string;
  avatar_url: string | null;
}

export interface Group {
  id: UUID;
  name: string;
  join_code: string;
  settings: GroupSettings;
}

export interface GroupSettings {
  link_check_interval_hours: number;
  notify: Record<NotificationType, boolean>;
}

export interface GroupMember {
  group_id: UUID;
  user_id: UUID;
  role: Role;
}

export interface HousingConstraints {
  group_id: UUID;
  total_people: number;
  allow_split: boolean;
  split_sizes: number[];
  max_per_person_usd: number;
  check_in: string; // ISO date
  check_out: string; // ISO date
  location_radius_text: string;
}

export type ListingSource = "airbnb" | "vrbo" | "other";
export type ListingStatus =
  | "candidate"
  | "shortlisted"
  | "booked"
  | "rejected"
  | "dead_link";

/** Per-listing scam checklist (manual, user-entered). */
export interface ScamChecklist {
  off_platform_payment: boolean;
  off_platform_comms: boolean;
  no_verified_id: boolean;
  vague_address: boolean;
  stock_photos: boolean;
  pressure_to_book: boolean;
}

export const EMPTY_SCAM_CHECKLIST: ScamChecklist = {
  off_platform_payment: false,
  off_platform_comms: false,
  no_verified_id: false,
  vague_address: false,
  stock_photos: false,
  pressure_to_book: false,
};

export interface Listing {
  id: UUID;
  group_id: UUID;
  source: ListingSource;
  url: string;
  title: string;
  address_text: string;
  sleeps: number;
  bedrooms: number;
  bathrooms: number;
  total_price_usd: number;
  fees_usd: number;
  nights: number;
  photos: string[];
  host_name: string;
  host_review_count: number | null;
  host_account_age_months: number | null;
  listed_recently: boolean;
  /** Manual: does the listing's calendar cover the group's dates? */
  date_capable: "yes" | "no" | "unknown";
  scam_checklist: ScamChecklist;
  status: ListingStatus;
  notes: string;
  is_demo: boolean;
  created_by: UUID;
  created_at: string;
  updated_at: string;
}

export type VoteValue = "up" | "down" | "meh";
export interface ListingVote {
  listing_id: UUID;
  user_id: UUID;
  vote: VoteValue;
}

export interface ListingCheck {
  id: UUID;
  listing_id: UUID;
  checked_at: string;
  http_status: number | null;
  content_hash: string | null;
  changed: boolean;
}

export type FestivalDay = "fri" | "sat" | "sun";

export interface Artist {
  id: UUID;
  group_id: UUID;
  name: string;
  stage: string;
  day: FestivalDay;
  start_time: string; // "HH:MM"
  end_time: string; // "HH:MM"
}

export type PrefLevel = "must" | "want" | "skip";
export interface ArtistPref {
  artist_id: UUID;
  user_id: UUID;
  level: PrefLevel;
}

export type ScheduleType = "set" | "meal" | "rest" | "travel" | "other";
export interface ScheduleItem {
  id: UUID;
  group_id: UUID;
  user_id: UUID | null; // null = shared group item
  day: FestivalDay;
  start_time: string;
  end_time: string;
  title: string;
  type: ScheduleType;
  location: string;
  linked_artist_id: UUID | null;
}

export type LogisticsType = "shuttle" | "carpool" | "rideshare";
export interface Logistics {
  id: UUID;
  group_id: UUID;
  type: LogisticsType;
  label: string;
  capacity: number;
  departure_time: string; // ISO datetime or HH:MM
  from_loc: string;
  to_loc: string;
  driver_user_id: UUID | null;
}
export interface LogisticsRider {
  logistics_id: UUID;
  user_id: UUID;
}

export type SupplyCategory =
  | "essentials"
  | "hydration"
  | "sun"
  | "camp"
  | "misc";
export type SupplyStatus = "needed" | "claimed" | "purchased";
export interface Supply {
  id: UUID;
  group_id: UUID;
  name: string;
  category: SupplyCategory;
  qty_needed: number;
  claimed_by_user_id: UUID | null;
  status: SupplyStatus;
}

export interface Outfit {
  id: UUID;
  group_id: UUID;
  user_id: UUID;
  day: FestivalDay;
  description: string;
  image_url: string | null;
  theme_tag: string;
}

export type Airport = "PSP" | "ONT" | "LAX" | "SNA";
export interface Flight {
  id: UUID;
  group_id: UUID;
  user_id: UUID;
  airline: string;
  flight_no: string;
  arrive_airport: Airport;
  arrive_time: string; // ISO datetime
  depart_time: string | null;
  notes: string;
}

export type NotificationType =
  | "listing_added"
  | "status_change"
  | "dead_link"
  | "new_vote"
  | "listing_changed";

export interface AppNotification {
  id: UUID;
  group_id: UUID;
  user_id: UUID | null;
  type: NotificationType;
  payload: Record<string, unknown>;
  read: boolean;
  created_at: string;
  /** When no Resend key is configured, intended emails are logged here. */
  email_intent?: { to: string; subject: string; body: string } | null;
}
