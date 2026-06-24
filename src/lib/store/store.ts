"use client";

/**
 * Central client store powering local demo mode.
 *
 * This is the running data source when no Supabase keys are present: it seeds
 * the default group and persists user actions to localStorage so the app is
 * fully interactive (vote, add listings, claim supplies, mark prefs, etc.)
 * without any backend. The same entity shapes map 1:1 to the Postgres schema
 * in /supabase/migrations, so swapping in Supabase is a data-layer change only.
 */

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { uid, makeJoinCode } from "./uid";
import {
  scoreScamRisk,
  type ScamResult,
} from "@/lib/engine/scam";
import {
  evaluateListing,
  type ListingEvaluation,
} from "@/lib/engine/constraints";
import type {
  AppNotification,
  Artist,
  ArtistPref,
  Flight,
  Group,
  GroupMember,
  HousingConstraints,
  Listing,
  ListingCheck,
  ListingStatus,
  ListingVote,
  Logistics,
  LogisticsRider,
  NotificationType,
  Outfit,
  PrefLevel,
  Profile,
  ScheduleItem,
  Supply,
  SupplyStatus,
  VoteValue,
} from "@/lib/types";
import * as seed from "@/lib/data/seed";

interface State {
  ready: boolean;
  currentUserId: string;

  profiles: Profile[];
  group: Group;
  members: GroupMember[];
  constraints: HousingConstraints;
  listings: Listing[];
  votes: ListingVote[];
  checks: ListingCheck[];
  artists: Artist[];
  artistPrefs: ArtistPref[];
  schedule: ScheduleItem[];
  logistics: Logistics[];
  riders: LogisticsRider[];
  supplies: Supply[];
  outfits: Outfit[];
  flights: Flight[];
  notifications: AppNotification[];

  // identity
  setCurrentUser: (id: string) => void;

  // group
  updateGroup: (patch: Partial<Group>) => void;
  regenerateJoinCode: () => void;
  updateConstraints: (patch: Partial<HousingConstraints>) => void;

  // listings
  addListing: (input: Partial<Listing>) => Listing;
  updateListing: (id: string, patch: Partial<Listing>) => void;
  setListingStatus: (id: string, status: ListingStatus) => void;
  removeListing: (id: string) => void;
  voteListing: (listingId: string, vote: VoteValue) => void;
  runLinkCheck: () => { checked: number; deadLinks: number };

  // lineup
  addArtist: (input: Partial<Artist>) => void;
  updateArtist: (id: string, patch: Partial<Artist>) => void;
  removeArtist: (id: string) => void;
  importArtists: (rows: Partial<Artist>[]) => number;
  setPref: (artistId: string, level: PrefLevel | null) => void;

  // schedule
  addScheduleItem: (input: Partial<ScheduleItem>) => void;
  updateScheduleItem: (id: string, patch: Partial<ScheduleItem>) => void;
  removeScheduleItem: (id: string) => void;

  // logistics
  addLogistics: (input: Partial<Logistics>) => void;
  toggleRider: (logisticsId: string) => void;
  removeLogistics: (id: string) => void;

  // supplies
  addSupply: (input: Partial<Supply>) => void;
  claimSupply: (id: string) => void;
  setSupplyStatus: (id: string, status: SupplyStatus) => void;
  removeSupply: (id: string) => void;

  // outfits
  addOutfit: (input: Partial<Outfit>) => void;
  removeOutfit: (id: string) => void;

  // flights
  addFlight: (input: Partial<Flight>) => void;
  removeFlight: (id: string) => void;

  // notifications
  notify: (type: NotificationType, payload: Record<string, unknown>) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;

  resetDemo: () => void;
}

function initialData() {
  return {
    profiles: seed.seedProfiles,
    group: seed.seedGroup,
    members: seed.seedMembers,
    constraints: seed.seedConstraints,
    listings: seed.seedListings,
    votes: seed.seedVotes,
    checks: [] as ListingCheck[],
    artists: seed.seedArtists,
    artistPrefs: seed.seedArtistPrefs,
    schedule: seed.seedSchedule,
    logistics: seed.seedLogistics,
    riders: seed.seedRiders,
    supplies: seed.seedSupplies,
    outfits: seed.seedOutfits,
    flights: seed.seedFlights,
    notifications: [
      {
        id: "ntf-welcome",
        group_id: seed.GROUP_ID,
        user_id: null,
        type: "listing_added" as NotificationType,
        payload: { message: "Welcome to Oasis — demo data loaded." },
        read: false,
        created_at: new Date().toISOString(),
      },
    ] as AppNotification[],
  };
}

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      ready: false,
      currentUserId: seed.OWNER_ID,
      ...initialData(),

      setCurrentUser: (id) => set({ currentUserId: id }),

      updateGroup: (patch) =>
        set((s) => ({ group: { ...s.group, ...patch } })),

      regenerateJoinCode: () =>
        set((s) => ({ group: { ...s.group, join_code: makeJoinCode() } })),

      updateConstraints: (patch) =>
        set((s) => ({ constraints: { ...s.constraints, ...patch } })),

      addListing: (input) => {
        const me = get().currentUserId;
        const ts = new Date().toISOString();
        const newL: Listing = {
          id: uid("lst"),
          group_id: seed.GROUP_ID,
          source: input.source ?? "other",
          url: input.url ?? "",
          title: input.title ?? "Untitled listing",
          address_text: input.address_text ?? "",
          sleeps: input.sleeps ?? 0,
          bedrooms: input.bedrooms ?? 0,
          bathrooms: input.bathrooms ?? 0,
          total_price_usd: input.total_price_usd ?? 0,
          fees_usd: input.fees_usd ?? 0,
          nights: input.nights ?? 4,
          photos: input.photos ?? [],
          host_name: input.host_name ?? "",
          host_review_count: input.host_review_count ?? null,
          host_account_age_months: input.host_account_age_months ?? null,
          listed_recently: input.listed_recently ?? false,
          date_capable: input.date_capable ?? "unknown",
          scam_checklist:
            input.scam_checklist ?? {
              off_platform_payment: false,
              off_platform_comms: false,
              no_verified_id: false,
              vague_address: false,
              stock_photos: false,
              pressure_to_book: false,
            },
          status: input.status ?? "candidate",
          notes: input.notes ?? "",
          is_demo: false,
          created_by: me,
          created_at: ts,
          updated_at: ts,
        };
        set((s) => ({ listings: [newL, ...s.listings] }));
        get().notify("listing_added", {
          listingId: newL.id,
          title: newL.title,
          by: me,
        });
        return newL;
      },

      updateListing: (id, patch) =>
        set((s) => ({
          listings: s.listings.map((l) =>
            l.id === id
              ? { ...l, ...patch, updated_at: new Date().toISOString() }
              : l
          ),
        })),

      setListingStatus: (id, status) => {
        const l = get().listings.find((x) => x.id === id);
        get().updateListing(id, { status });
        if (l && l.status !== status) {
          get().notify("status_change", {
            listingId: id,
            title: l.title,
            from: l.status,
            to: status,
          });
        }
      },

      removeListing: (id) =>
        set((s) => ({
          listings: s.listings.filter((l) => l.id !== id),
          votes: s.votes.filter((v) => v.listing_id !== id),
        })),

      voteListing: (listingId, vote) =>
        set((s) => {
          const me = s.currentUserId;
          const existing = s.votes.find(
            (v) => v.listing_id === listingId && v.user_id === me
          );
          let votes: ListingVote[];
          if (existing && existing.vote === vote) {
            votes = s.votes.filter(
              (v) => !(v.listing_id === listingId && v.user_id === me)
            );
          } else if (existing) {
            votes = s.votes.map((v) =>
              v.listing_id === listingId && v.user_id === me
                ? { ...v, vote }
                : v
            );
          } else {
            votes = [...s.votes, { listing_id: listingId, user_id: me, vote }];
          }
          return { votes };
        }),

      runLinkCheck: () => {
        const ts = new Date().toISOString();
        const listings = get().listings;
        let deadLinks = 0;
        const checks: ListingCheck[] = listings.map((l) => {
          // Demo simulation: the seeded dead_link listing reports 404.
          const isDead = l.status === "dead_link" || l.id === "lst-deadlink";
          if (isDead) deadLinks++;
          return {
            id: uid("chk"),
            listing_id: l.id,
            checked_at: ts,
            http_status: isDead ? 404 : 200,
            content_hash: Math.random().toString(36).slice(2, 10),
            changed: false,
          };
        });
        set((s) => ({ checks: [...checks, ...s.checks].slice(0, 200) }));
        return { checked: listings.length, deadLinks };
      },

      addArtist: (input) =>
        set((s) => ({
          artists: [
            ...s.artists,
            {
              id: uid("art"),
              group_id: seed.GROUP_ID,
              name: input.name ?? "New artist",
              stage: input.stage ?? "Coachella",
              day: input.day ?? "fri",
              start_time: input.start_time ?? "18:00",
              end_time: input.end_time ?? "18:45",
            },
          ],
        })),

      updateArtist: (id, patch) =>
        set((s) => ({
          artists: s.artists.map((a) => (a.id === id ? { ...a, ...patch } : a)),
        })),

      removeArtist: (id) =>
        set((s) => ({
          artists: s.artists.filter((a) => a.id !== id),
          artistPrefs: s.artistPrefs.filter((p) => p.artist_id !== id),
        })),

      importArtists: (rows) => {
        const valid = rows.filter((r) => r.name);
        set((s) => ({
          artists: [
            ...s.artists,
            ...valid.map((r) => ({
              id: uid("art"),
              group_id: seed.GROUP_ID,
              name: r.name!,
              stage: r.stage ?? "Coachella",
              day: (r.day ?? "fri") as Artist["day"],
              start_time: r.start_time ?? "18:00",
              end_time: r.end_time ?? "18:45",
            })),
          ],
        }));
        return valid.length;
      },

      setPref: (artistId, level) =>
        set((s) => {
          const me = s.currentUserId;
          const others = s.artistPrefs.filter(
            (p) => !(p.artist_id === artistId && p.user_id === me)
          );
          if (level == null) return { artistPrefs: others };
          return {
            artistPrefs: [
              ...others,
              { artist_id: artistId, user_id: me, level },
            ],
          };
        }),

      addScheduleItem: (input) =>
        set((s) => ({
          schedule: [
            ...s.schedule,
            {
              id: uid("sch"),
              group_id: seed.GROUP_ID,
              user_id: input.user_id ?? null,
              day: input.day ?? "fri",
              start_time: input.start_time ?? "18:00",
              end_time: input.end_time ?? "19:00",
              title: input.title ?? "New item",
              type: input.type ?? "other",
              location: input.location ?? "",
              linked_artist_id: input.linked_artist_id ?? null,
            },
          ],
        })),

      updateScheduleItem: (id, patch) =>
        set((s) => ({
          schedule: s.schedule.map((i) =>
            i.id === id ? { ...i, ...patch } : i
          ),
        })),

      removeScheduleItem: (id) =>
        set((s) => ({ schedule: s.schedule.filter((i) => i.id !== id) })),

      addLogistics: (input) =>
        set((s) => ({
          logistics: [
            ...s.logistics,
            {
              id: uid("log"),
              group_id: seed.GROUP_ID,
              type: input.type ?? "carpool",
              label: input.label ?? "New ride",
              capacity: input.capacity ?? 4,
              departure_time: input.departure_time ?? "15:00",
              from_loc: input.from_loc ?? "",
              to_loc: input.to_loc ?? "",
              driver_user_id: input.driver_user_id ?? null,
            },
          ],
        })),

      toggleRider: (logisticsId) =>
        set((s) => {
          const me = s.currentUserId;
          const isRider = s.riders.some(
            (r) => r.logistics_id === logisticsId && r.user_id === me
          );
          if (isRider) {
            return {
              riders: s.riders.filter(
                (r) => !(r.logistics_id === logisticsId && r.user_id === me)
              ),
            };
          }
          const log = s.logistics.find((l) => l.id === logisticsId);
          const count = s.riders.filter(
            (r) => r.logistics_id === logisticsId
          ).length;
          if (log && count >= log.capacity) return {}; // full
          return {
            riders: [...s.riders, { logistics_id: logisticsId, user_id: me }],
          };
        }),

      removeLogistics: (id) =>
        set((s) => ({
          logistics: s.logistics.filter((l) => l.id !== id),
          riders: s.riders.filter((r) => r.logistics_id !== id),
        })),

      addSupply: (input) =>
        set((s) => ({
          supplies: [
            ...s.supplies,
            {
              id: uid("sup"),
              group_id: seed.GROUP_ID,
              name: input.name ?? "New item",
              category: input.category ?? "misc",
              qty_needed: input.qty_needed ?? 1,
              claimed_by_user_id: null,
              status: "needed",
            },
          ],
        })),

      claimSupply: (id) =>
        set((s) => {
          const me = s.currentUserId;
          return {
            supplies: s.supplies.map((sup) => {
              if (sup.id !== id) return sup;
              if (sup.claimed_by_user_id === me) {
                return { ...sup, claimed_by_user_id: null, status: "needed" };
              }
              return { ...sup, claimed_by_user_id: me, status: "claimed" };
            }),
          };
        }),

      setSupplyStatus: (id, status) =>
        set((s) => ({
          supplies: s.supplies.map((sup) =>
            sup.id === id ? { ...sup, status } : sup
          ),
        })),

      removeSupply: (id) =>
        set((s) => ({ supplies: s.supplies.filter((x) => x.id !== id) })),

      addOutfit: (input) =>
        set((s) => ({
          outfits: [
            ...s.outfits,
            {
              id: uid("out"),
              group_id: seed.GROUP_ID,
              user_id: input.user_id ?? s.currentUserId,
              day: input.day ?? "fri",
              description: input.description ?? "",
              image_url: input.image_url ?? null,
              theme_tag: input.theme_tag ?? "",
            },
          ],
        })),

      removeOutfit: (id) =>
        set((s) => ({ outfits: s.outfits.filter((o) => o.id !== id) })),

      addFlight: (input) =>
        set((s) => ({
          flights: [
            ...s.flights,
            {
              id: uid("flt"),
              group_id: seed.GROUP_ID,
              user_id: input.user_id ?? s.currentUserId,
              airline: input.airline ?? "",
              flight_no: input.flight_no ?? "",
              arrive_airport: input.arrive_airport ?? "PSP",
              arrive_time: input.arrive_time ?? "2027-04-15T12:00:00",
              depart_time: input.depart_time ?? null,
              notes: input.notes ?? "",
            },
          ],
        })),

      removeFlight: (id) =>
        set((s) => ({ flights: s.flights.filter((f) => f.id !== id) })),

      notify: (type, payload) =>
        set((s) => {
          // If group setting for this type is off, skip.
          if (s.group.settings.notify[type] === false && type === "new_vote")
            return {};
          const n: AppNotification = {
            id: uid("ntf"),
            group_id: seed.GROUP_ID,
            user_id: null,
            type,
            payload,
            read: false,
            created_at: new Date().toISOString(),
            email_intent: emailIntentFor(type, payload),
          };
          // Log intended email to console (Resend fallback).
          if (n.email_intent) {
            // eslint-disable-next-line no-console
            console.info(
              `[email:fallback] → ${n.email_intent.to}: ${n.email_intent.subject}`
            );
          }
          return { notifications: [n, ...s.notifications].slice(0, 100) };
        }),

      markRead: (id) =>
        set((s) => ({
          notifications: s.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          ),
        })),

      markAllRead: () =>
        set((s) => ({
          notifications: s.notifications.map((n) => ({ ...n, read: true })),
        })),

      resetDemo: () =>
        set({ currentUserId: seed.OWNER_ID, ...initialData() }),
    }),
    {
      name: "oasis-store-v1",
      onRehydrateStorage: () => (state) => {
        if (state) state.ready = true;
      },
      partialize: (s) => {
        const { ready, ...rest } = s;
        return rest as State;
      },
    }
  )
);

function emailIntentFor(
  type: NotificationType,
  payload: Record<string, unknown>
): AppNotification["email_intent"] {
  const subjectMap: Record<NotificationType, string> = {
    listing_added: "New housing listing added",
    status_change: "A listing's status changed",
    dead_link: "A listing link looks dead",
    new_vote: "New vote on a listing",
    listing_changed: "A listing page changed — re-verify",
  };
  return {
    to: "group@oasis.demo",
    subject: subjectMap[type],
    body: JSON.stringify(payload),
  };
}

// ── Derived selectors (pure helpers over store state) ────────────────────────

export function evalFor(
  listing: Listing,
  constraints: HousingConstraints
): ListingEvaluation {
  return evaluateListing(listing, constraints);
}

export function scamFor(
  listing: Listing,
  comps: Listing[]
): ScamResult {
  return scoreScamRisk(
    {
      host_review_count: listing.host_review_count,
      host_account_age_months: listing.host_account_age_months,
      listed_recently: listing.listed_recently,
      total_price_usd: listing.total_price_usd,
      fees_usd: listing.fees_usd,
      sleeps: listing.sleeps,
      scam_checklist: listing.scam_checklist,
    },
    comps
      .filter((c) => c.id !== listing.id)
      .map((c) => ({
        total_price_usd: c.total_price_usd,
        fees_usd: c.fees_usd,
        sleeps: c.sleeps,
      }))
  );
}
