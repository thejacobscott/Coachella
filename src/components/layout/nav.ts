import {
  Home,
  Home as HomeIcon,
  Music,
  CalendarDays,
  Car,
  Package,
  Shirt,
  Plane,
  Users,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  short: string;
}

export const NAV: NavItem[] = [
  { href: "/", label: "Dashboard", icon: Home, short: "Home" },
  { href: "/housing", label: "Housing", icon: HomeIcon, short: "Housing" },
  { href: "/lineup", label: "Lineup", icon: Music, short: "Lineup" },
  { href: "/schedule", label: "Schedule", icon: CalendarDays, short: "Plan" },
  { href: "/logistics", label: "Rides", icon: Car, short: "Rides" },
  { href: "/flights", label: "Flights", icon: Plane, short: "Flights" },
  { href: "/supplies", label: "Supplies", icon: Package, short: "Supplies" },
  { href: "/outfits", label: "Outfits", icon: Shirt, short: "Fits" },
  { href: "/group", label: "Group", icon: Users, short: "Group" },
];

/** Primary items for the mobile bottom bar (kept to 5). */
export const MOBILE_NAV: NavItem[] = [
  NAV[0], // dashboard
  NAV[1], // housing
  NAV[2], // lineup
  NAV[3], // schedule
  NAV[8], // group
];
