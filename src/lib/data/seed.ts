/**
 * Seed demo data for the default "Coachella 2027 — Weekend 2" group.
 *
 * IMPORTANT: every listing here is `is_demo: true` and clearly labeled in the
 * UI. These are illustrative placeholders, NOT real rental listings — no data
 * was scraped from Airbnb/VRBO/anywhere. The owner replaces them with real
 * manually-entered listings.
 *
 * Lineup / supplies / etc. are ordinary user-editable planning data, seeded so
 * every screen is populated on first launch.
 */

import { EMPTY_SCAM_CHECKLIST, type Airport } from "@/lib/types";
import type {
  Artist,
  ArtistPref,
  Flight,
  Group,
  GroupMember,
  HousingConstraints,
  Listing,
  ListingVote,
  Logistics,
  LogisticsRider,
  Outfit,
  Profile,
  ScheduleItem,
  Supply,
} from "@/lib/types";

export const GROUP_ID = "grp-oasis-w2";
export const OWNER_ID = "usr-jacob";

const now = "2026-06-20T18:00:00.000Z";

export const seedProfiles: Profile[] = [
  { id: OWNER_ID, display_name: "Jacob Scott", avatar_url: null },
  { id: "usr-maya", display_name: "Maya Rivera", avatar_url: null },
  { id: "usr-deon", display_name: "Deon Clarke", avatar_url: null },
  { id: "usr-priya", display_name: "Priya Nair", avatar_url: null },
  { id: "usr-tom", display_name: "Tom Becker", avatar_url: null },
  { id: "usr-aisha", display_name: "Aisha Khan", avatar_url: null },
  { id: "usr-leo", display_name: "Leo Martins", avatar_url: null },
  { id: "usr-chloe", display_name: "Chloe Webb", avatar_url: null },
];

export const seedGroup: Group = {
  id: GROUP_ID,
  name: "Coachella 2027 — Weekend 2",
  join_code: "OASIS-7Q3K",
  settings: {
    link_check_interval_hours: 12,
    notify: {
      listing_added: true,
      status_change: true,
      dead_link: true,
      new_vote: false,
      listing_changed: true,
    },
  },
};

export const seedMembers: GroupMember[] = [
  { group_id: GROUP_ID, user_id: OWNER_ID, role: "owner" },
  { group_id: GROUP_ID, user_id: "usr-maya", role: "admin" },
  { group_id: GROUP_ID, user_id: "usr-deon", role: "member" },
  { group_id: GROUP_ID, user_id: "usr-priya", role: "member" },
  { group_id: GROUP_ID, user_id: "usr-tom", role: "member" },
  { group_id: GROUP_ID, user_id: "usr-aisha", role: "member" },
  { group_id: GROUP_ID, user_id: "usr-leo", role: "member" },
  { group_id: GROUP_ID, user_id: "usr-chloe", role: "member" },
];

export const seedConstraints: HousingConstraints = {
  group_id: GROUP_ID,
  total_people: 20,
  allow_split: true,
  split_sizes: [15, 15],
  max_per_person_usd: 750,
  check_in: "2027-04-15",
  check_out: "2027-04-19",
  location_radius_text:
    "Coachella Valley — Indio, La Quinta, Palm Desert, Palm Springs, Coachella",
};

function listing(over: Partial<Listing>): Listing {
  return {
    id: "",
    group_id: GROUP_ID,
    source: "airbnb",
    url: "",
    title: "",
    address_text: "",
    sleeps: 0,
    bedrooms: 0,
    bathrooms: 0,
    total_price_usd: 0,
    fees_usd: 0,
    nights: 4,
    photos: [],
    host_name: "",
    host_review_count: 0,
    host_account_age_months: 0,
    listed_recently: false,
    date_capable: "unknown",
    scam_checklist: { ...EMPTY_SCAM_CHECKLIST },
    status: "candidate",
    notes: "",
    is_demo: true,
    created_by: OWNER_ID,
    created_at: now,
    updated_at: now,
    ...over,
  };
}

// Gradient placeholder "photos" (data-URI-free): we store hint strings the UI
// renders as gradient tiles, so no external/scraped images are implied.
export const seedListings: Listing[] = [
  listing({
    id: "lst-villa-indio",
    source: "airbnb",
    url: "https://www.airbnb.com/rooms/demo-indio-villa",
    title: "Indio Desert Villa — Pool, 8BR Compound",
    address_text: "Indio, CA (exact address after booking)",
    sleeps: 20,
    bedrooms: 8,
    bathrooms: 6,
    total_price_usd: 12800,
    fees_usd: 1450,
    photos: ["grad:amber", "grad:rose", "grad:sage"],
    host_name: "Superhost · Dana",
    host_review_count: 214,
    host_account_age_months: 73,
    listed_recently: false,
    date_capable: "yes",
    status: "shortlisted",
    notes: "Best all-rounder. Clears budget as a single house of 20.",
    created_by: OWNER_ID,
  }),
  listing({
    id: "lst-laquinta-estate",
    source: "vrbo",
    url: "https://www.vrbo.com/demo-laquinta-estate",
    title: "La Quinta Estate — Tennis Court + Casita",
    address_text: "La Quinta, CA",
    sleeps: 16,
    bedrooms: 7,
    bathrooms: 5,
    total_price_usd: 11200,
    fees_usd: 1600,
    photos: ["grad:terracotta", "grad:night"],
    host_name: "Coachella Stays Co.",
    host_review_count: 41,
    host_account_age_months: 18,
    listed_recently: false,
    date_capable: "yes",
    status: "candidate",
    notes: "Sleeps 16 — would need a 2nd small house for the rest.",
    created_by: "usr-maya",
  }),
  listing({
    id: "lst-palmsprings-modern",
    source: "airbnb",
    url: "https://www.airbnb.com/rooms/demo-ps-modern",
    title: "Palm Springs Mid-Century Modern (x2 next-door)",
    address_text: "Palm Springs, CA",
    sleeps: 14,
    bedrooms: 6,
    bathrooms: 5,
    total_price_usd: 9600,
    fees_usd: 1200,
    photos: ["grad:rose", "grad:amber"],
    host_name: "Mod Rentals",
    host_review_count: 88,
    host_account_age_months: 40,
    listed_recently: false,
    date_capable: "unknown",
    status: "candidate",
    notes: "Two identical houses side by side — perfect for the 15+15 split.",
    created_by: "usr-deon",
  }),
  listing({
    id: "lst-toogood-scam",
    source: "other",
    url: "https://example-rentals.test/desert-mansion-deal",
    title: "HUGE Desert Mansion — Sleeps 22 — CHEAP!!",
    address_text: "“near Coachella” (no exact address given)",
    sleeps: 22,
    bedrooms: 9,
    bathrooms: 7,
    total_price_usd: 5400,
    fees_usd: 0,
    photos: ["grad:night"],
    host_name: "DM me on WhatsApp",
    host_review_count: 0,
    host_account_age_months: 1,
    listed_recently: true,
    date_capable: "unknown",
    scam_checklist: {
      ...EMPTY_SCAM_CHECKLIST,
      off_platform_payment: true,
      off_platform_comms: true,
      vague_address: true,
      pressure_to_book: true,
    },
    status: "rejected",
    notes:
      "⚠️ Demo of a HIGH-RISK listing — wants Zelle off-platform, no address, no reviews. Kept to show the scam detector.",
    created_by: "usr-tom",
  }),
  listing({
    id: "lst-deadlink",
    source: "airbnb",
    url: "https://www.airbnb.com/rooms/demo-removed-listing",
    title: "Palm Desert Ranch (listing was removed)",
    address_text: "Palm Desert, CA",
    sleeps: 18,
    bedrooms: 8,
    bathrooms: 6,
    total_price_usd: 13500,
    fees_usd: 1500,
    photos: ["grad:sage"],
    host_name: "Ranch Getaways",
    host_review_count: 12,
    host_account_age_months: 9,
    listed_recently: false,
    date_capable: "no",
    status: "dead_link",
    notes: "Link 404'd on last check — host may have pulled it.",
    created_by: "usr-priya",
  }),
];

export const seedVotes: ListingVote[] = [
  { listing_id: "lst-villa-indio", user_id: OWNER_ID, vote: "up" },
  { listing_id: "lst-villa-indio", user_id: "usr-maya", vote: "up" },
  { listing_id: "lst-villa-indio", user_id: "usr-deon", vote: "up" },
  { listing_id: "lst-villa-indio", user_id: "usr-priya", vote: "meh" },
  { listing_id: "lst-villa-indio", user_id: "usr-aisha", vote: "up" },
  { listing_id: "lst-laquinta-estate", user_id: "usr-maya", vote: "up" },
  { listing_id: "lst-laquinta-estate", user_id: OWNER_ID, vote: "meh" },
  { listing_id: "lst-palmsprings-modern", user_id: "usr-deon", vote: "up" },
  { listing_id: "lst-palmsprings-modern", user_id: "usr-leo", vote: "up" },
  { listing_id: "lst-toogood-scam", user_id: "usr-tom", vote: "down" },
  { listing_id: "lst-toogood-scam", user_id: OWNER_ID, vote: "down" },
];

// ── Lineup (illustrative; the group edits this) ──────────────────────────────
let aid = 0;
const A = (
  name: string,
  stage: string,
  day: Artist["day"],
  start: string,
  end: string
): Artist => ({
  id: `art-${++aid}`,
  group_id: GROUP_ID,
  name,
  stage,
  day,
  start_time: start,
  end_time: end,
});

export const seedArtists: Artist[] = [
  // Friday
  A("Solar Bloom", "Coachella", "fri", "18:00", "18:45"),
  A("Neon Cactus", "Outdoor", "fri", "18:30", "19:15"),
  A("The Mirage", "Mojave", "fri", "19:30", "20:15"),
  A("Velvet Dunes", "Gobi", "fri", "20:00", "20:50"),
  A("Midnight Oasis", "Coachella", "fri", "21:00", "22:00"),
  A("Echo & Sand", "Sahara", "fri", "21:30", "22:30"),
  A("HEADLINER ONE", "Coachella", "fri", "23:00", "00:15"),
  // Saturday
  A("Cosmic Tide", "Outdoor", "sat", "17:45", "18:30"),
  A("Paloma", "Mojave", "sat", "18:45", "19:30"),
  A("Golden Static", "Gobi", "sat", "19:15", "20:05"),
  A("Desert Telegraph", "Sahara", "sat", "20:15", "21:10"),
  A("Lunar Phase", "Coachella", "sat", "21:00", "22:00"),
  A("Sunburst Kids", "Outdoor", "sat", "21:30", "22:20"),
  A("HEADLINER TWO", "Coachella", "sat", "23:00", "00:30"),
  // Sunday
  A("Wildflower", "Mojave", "sun", "17:30", "18:15"),
  A("Sage & Smoke", "Gobi", "sun", "18:30", "19:20"),
  A("The Palms", "Outdoor", "sun", "19:30", "20:20"),
  A("Indigo Hour", "Sahara", "sun", "20:30", "21:25"),
  A("Afterglow", "Coachella", "sun", "21:15", "22:15"),
  A("HEADLINER THREE", "Coachella", "sun", "23:00", "00:20"),
];

const byName = (n: string) => seedArtists.find((a) => a.name === n)!.id;

export const seedArtistPrefs: ArtistPref[] = [
  { artist_id: byName("HEADLINER ONE"), user_id: OWNER_ID, level: "must" },
  { artist_id: byName("HEADLINER ONE"), user_id: "usr-maya", level: "must" },
  { artist_id: byName("HEADLINER ONE"), user_id: "usr-deon", level: "want" },
  { artist_id: byName("Echo & Sand"), user_id: OWNER_ID, level: "must" }, // clashes w/ HEADLINER ONE? 21:30-22:30 vs 23:00 no. clashes Midnight Oasis 21-22
  { artist_id: byName("Midnight Oasis"), user_id: OWNER_ID, level: "want" }, // clash with Echo & Sand
  { artist_id: byName("Midnight Oasis"), user_id: "usr-priya", level: "must" },
  { artist_id: byName("HEADLINER TWO"), user_id: OWNER_ID, level: "must" },
  { artist_id: byName("HEADLINER TWO"), user_id: "usr-maya", level: "must" },
  { artist_id: byName("HEADLINER TWO"), user_id: "usr-deon", level: "must" },
  { artist_id: byName("Lunar Phase"), user_id: OWNER_ID, level: "want" }, // clash with Sunburst Kids
  { artist_id: byName("Sunburst Kids"), user_id: OWNER_ID, level: "want" },
  { artist_id: byName("Lunar Phase"), user_id: "usr-maya", level: "must" },
  { artist_id: byName("Sunburst Kids"), user_id: "usr-deon", level: "must" },
  { artist_id: byName("HEADLINER THREE"), user_id: OWNER_ID, level: "must" },
  { artist_id: byName("Afterglow"), user_id: OWNER_ID, level: "want" }, // clash w/ HEADLINER THREE? 21:15-22:15 vs 23:00 no
  { artist_id: byName("Indigo Hour"), user_id: OWNER_ID, level: "want" }, // 20:30-21:25 clash w/ Afterglow 21:15
  { artist_id: byName("Solar Bloom"), user_id: "usr-maya", level: "want" },
  { artist_id: byName("Cosmic Tide"), user_id: "usr-priya", level: "want" },
  { artist_id: byName("Wildflower"), user_id: "usr-leo", level: "must" },
];

export const seedSchedule: ScheduleItem[] = [
  {
    id: "sch-1",
    group_id: GROUP_ID,
    user_id: null,
    day: "fri",
    start_time: "16:00",
    end_time: "17:00",
    title: "Group meetup @ main gate",
    type: "other",
    location: "Main Entrance",
    linked_artist_id: null,
  },
  {
    id: "sch-2",
    group_id: GROUP_ID,
    user_id: null,
    day: "fri",
    start_time: "17:00",
    end_time: "17:45",
    title: "Tacos before sets",
    type: "meal",
    location: "Food Court",
    linked_artist_id: null,
  },
  {
    id: "sch-3",
    group_id: GROUP_ID,
    user_id: null,
    day: "sat",
    start_time: "16:30",
    end_time: "17:15",
    title: "Shade + hydrate break",
    type: "rest",
    location: "Rose Garden",
    linked_artist_id: null,
  },
];

export const seedLogistics: Logistics[] = [
  {
    id: "log-1",
    group_id: GROUP_ID,
    type: "carpool",
    label: "House → Festival (Day 1)",
    capacity: 6,
    departure_time: "15:30",
    from_loc: "Indio Villa",
    to_loc: "Coachella Main Gate",
    driver_user_id: OWNER_ID,
  },
  {
    id: "log-2",
    group_id: GROUP_ID,
    type: "carpool",
    label: "Airport pickup — PSP afternoon",
    capacity: 4,
    departure_time: "14:00",
    from_loc: "PSP Airport",
    to_loc: "Indio Villa",
    driver_user_id: "usr-maya",
  },
  {
    id: "log-3",
    group_id: GROUP_ID,
    type: "shuttle",
    label: "Late-night shuttle back",
    capacity: 12,
    departure_time: "01:00",
    from_loc: "Coachella Shuttle Stop B",
    to_loc: "Indio Villa",
    driver_user_id: null,
  },
];

export const seedRiders: LogisticsRider[] = [
  { logistics_id: "log-1", user_id: OWNER_ID },
  { logistics_id: "log-1", user_id: "usr-priya" },
  { logistics_id: "log-1", user_id: "usr-deon" },
  { logistics_id: "log-2", user_id: "usr-maya" },
  { logistics_id: "log-2", user_id: "usr-aisha" },
];

export const seedSupplies: Supply[] = [
  s("Sunscreen SPF 50", "sun", 6, "usr-maya", "claimed"),
  s("Refillable water bottles", "hydration", 8, null, "needed"),
  s("Electrolyte packets", "hydration", 10, "usr-priya", "purchased"),
  s("Wide-brim hats", "sun", 4, null, "needed"),
  s("Portable chargers", "essentials", 6, OWNER_ID, "claimed"),
  s("Cash (small bills)", "essentials", 1, null, "needed"),
  s("First-aid + meds kit", "essentials", 1, "usr-aisha", "purchased"),
  s("Bandanas / dust masks", "sun", 12, null, "needed"),
  s("Cooling towels", "hydration", 8, null, "needed"),
  s("Pop-up canopy", "camp", 1, "usr-deon", "claimed"),
  s("Folding chairs", "camp", 6, null, "needed"),
  s("Glow / LED accessories", "misc", 1, "usr-chloe", "purchased"),
  s("Wet wipes", "essentials", 4, null, "needed"),
  s("Portable fan misters", "sun", 4, null, "needed"),
];

function s(
  name: string,
  category: Supply["category"],
  qty: number,
  claimed: string | null,
  status: Supply["status"]
): Supply {
  return {
    id: `sup-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    group_id: GROUP_ID,
    name,
    category,
    qty_needed: qty,
    claimed_by_user_id: claimed,
    status,
  };
}

export const seedOutfits: Outfit[] = [
  {
    id: "out-1",
    group_id: GROUP_ID,
    user_id: OWNER_ID,
    day: "fri",
    description: "Desert linen set + bucket hat. Earth tones.",
    image_url: null,
    theme_tag: "Golden Hour",
  },
  {
    id: "out-2",
    group_id: GROUP_ID,
    user_id: "usr-maya",
    day: "fri",
    description: "Flowy rust dress, cowboy boots.",
    image_url: null,
    theme_tag: "Golden Hour",
  },
  {
    id: "out-3",
    group_id: GROUP_ID,
    user_id: "usr-deon",
    day: "sat",
    description: "Mesh tank + cargo, reflective accents for night sets.",
    image_url: null,
    theme_tag: "Festival Night",
  },
  {
    id: "out-4",
    group_id: GROUP_ID,
    user_id: "usr-priya",
    day: "sat",
    description: "Sequin co-ord, glitter, holographic boots.",
    image_url: null,
    theme_tag: "Festival Night",
  },
];

const flight = (over: Partial<Flight> & Pick<Flight, "id" | "user_id" | "airline" | "flight_no" | "arrive_airport" | "arrive_time">): Flight => ({
  group_id: GROUP_ID,
  depart_time: null,
  notes: "",
  ...over,
});

export const seedFlights: Flight[] = [
  flight({
    id: "flt-1",
    user_id: OWNER_ID,
    airline: "Delta",
    flight_no: "DL2245",
    arrive_airport: "PSP" as Airport,
    arrive_time: "2027-04-15T13:40:00",
    depart_time: "2027-04-19T17:10:00",
    notes: "Driving the day-1 carpool after landing.",
  }),
  flight({
    id: "flt-2",
    user_id: "usr-maya",
    airline: "Alaska",
    flight_no: "AS612",
    arrive_airport: "PSP" as Airport,
    arrive_time: "2027-04-15T13:55:00",
    depart_time: "2027-04-19T18:30:00",
  }),
  flight({
    id: "flt-3",
    user_id: "usr-aisha",
    airline: "American",
    flight_no: "AA1380",
    arrive_airport: "PSP" as Airport,
    arrive_time: "2027-04-15T14:20:00",
  }),
  flight({
    id: "flt-4",
    user_id: "usr-deon",
    airline: "Southwest",
    flight_no: "WN44",
    arrive_airport: "ONT" as Airport,
    arrive_time: "2027-04-15T11:05:00",
    notes: "Renting a car from ONT.",
  }),
  flight({
    id: "flt-5",
    user_id: "usr-leo",
    airline: "JetBlue",
    flight_no: "B6710",
    arrive_airport: "LAX" as Airport,
    arrive_time: "2027-04-15T10:30:00",
  }),
];
