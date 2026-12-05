import {
  CloudSun,
  Scan,
  ChartLineUp,
  Leaf,
  SealCheck,
  UsersThree,
  BookOpenText,
  Buildings,
  CookingPot,
  ChatsCircle,
  Coins,
  ForkKnife,
  Gift,
  HandHeart,
  House,
  MapTrifold,
  Package,
  Receipt,
  ShoppingBagOpen,
  Storefront,
  UserCircle,
} from "@phosphor-icons/react/dist/ssr";
import type { MockRole } from "@/lib/types/api";
import { FEATURES } from "@/lib/features";
import { ArrowsClockwise } from "@phosphor-icons/react/dist/ssr";

/**
 * Role-aware navigation (build spec §6). `release` follows FRONTEND-CLAUDE.md. Items from a
 * later release show "Soon" with an explainer page instead of being hidden.
 */
export type NavItem = { href: string; label: string; icon: typeof House; key?: string; release: "R1" | "R2" | "R3"; mobile?: boolean };

export const NAV: Record<MockRole, NavItem[]> = {
  FARMER: [
    { href: "/dashboard/farmer", label: "Dashboard", icon: House, key: "D", release: "R1" },
    { href: "/products", label: "Products", icon: Package, key: "P", release: "R1" },
    { href: "/orders", label: "Orders", icon: Receipt, key: "O", release: "R1" },
    { href: "/surplus/manage", label: "Surplus", icon: HandHeart, key: "S", release: "R2" },
    { href: "/donations/manage", label: "Donations", icon: Gift, key: "G", release: "R2" },
    { href: "/weather", label: "Weather & Planting", icon: CloudSun, key: "W", release: "R3" },
    { href: "/crop-scanner", label: "Crop scanner", icon: Scan, key: "X", release: "R3" },
    { href: "/earnings", label: "Earnings", icon: Coins, key: "E", release: "R1" },
    { href: "/messages", label: "Messages", icon: ChatsCircle, key: "I", release: "R2" },
    { href: "/profile", label: "Profile", icon: UserCircle, key: "U", release: "R1" },
  ],
  CUSTOMER: [
    { href: "/marketplace", label: "Marketplace", icon: Storefront, key: "M", release: "R1", mobile: true },
    { href: "/orders", label: "My orders", icon: Receipt, key: "O", release: "R1", mobile: true },
    { href: "/cart", label: "Cart", icon: ShoppingBagOpen, key: "C", release: "R1", mobile: true },
    ...(FEATURES.subscriptions ? [{ href: "/subscriptions", label: "Subscriptions", icon: ArrowsClockwise, release: "R1" } as NavItem] : []),
    { href: "/messages", label: "Messages", icon: ChatsCircle, key: "I", release: "R2" },
    { href: "/nomadeat", label: "NomadEat", icon: ForkKnife, release: "R3" },
    { href: "/profile", label: "Profile", icon: UserCircle, key: "U", release: "R1", mobile: true },
  ],
  DRIVER: [
    { href: "/dashboard/driver", label: "Today", icon: House, key: "D", release: "R1", mobile: true },
    { href: "/jobs", label: "Jobs", icon: MapTrifold, key: "J", release: "R1", mobile: true },
    { href: "/earnings", label: "Earnings", icon: Coins, key: "E", release: "R1" },
    { href: "/messages", label: "Messages", icon: ChatsCircle, key: "I", release: "R2", mobile: true },
    { href: "/profile", label: "Profile", icon: UserCircle, key: "U", release: "R1", mobile: true },
  ],
  KITCHEN: [
    { href: "/dashboard/kitchen", label: "Dashboard", icon: House, key: "D", release: "R3" },
    { href: "/meals/orders", label: "Meal orders", icon: CookingPot, key: "O", release: "R3" },
    { href: "/meals", label: "Menu", icon: BookOpenText, key: "N", release: "R3" },
    { href: "/marketplace", label: "Buy ingredients", icon: Storefront, key: "M", release: "R1" },
    { href: "/orders", label: "Ingredient orders", icon: Receipt, release: "R1" },
    { href: "/earnings", label: "Earnings", icon: Coins, key: "E", release: "R1" },
    { href: "/messages", label: "Messages", icon: ChatsCircle, key: "I", release: "R2" },
    { href: "/profile", label: "Profile", icon: UserCircle, key: "U", release: "R1" },
  ],
  ADMIN: [
    { href: "/dashboard/admin", label: "Overview", icon: ChartLineUp, key: "D", release: "R1" },
    { href: "/admin/users", label: "Users", icon: UsersThree, key: "U", release: "R1" },
    { href: "/admin/orders", label: "Orders", icon: Receipt, key: "O", release: "R1" },
    { href: "/admin/listings", label: "Listings", icon: Package, key: "L", release: "R1" },
    { href: "/admin/verifications", label: "Verifications", icon: SealCheck, key: "V", release: "R2" },
    { href: "/admin/food-rescue", label: "Food rescue", icon: Leaf, key: "F", release: "R2" },
    { href: "/admin/crop-scans", label: "Crop scans", icon: Scan, key: "X", release: "R3" },
    { href: "/weather", label: "Weather lookup", icon: CloudSun, key: "W", release: "R3" },
    { href: "/messages", label: "Messages", icon: ChatsCircle, key: "I", release: "R2" },
    { href: "/profile", label: "Profile", icon: UserCircle, release: "R1" },
  ],
  ORGANISATION: [
    { href: "/dashboard/organisation", label: "Dashboard", icon: House, key: "D", release: "R2" },
    { href: "/donations", label: "Donations", icon: Gift, key: "G", release: "R2" },
    { href: "/surplus", label: "Surplus", icon: HandHeart, key: "S", release: "R2" },
    { href: "/orders", label: "Deliveries", icon: Receipt, key: "O", release: "R2" },
    { href: "/organisations/apply", label: "Organisation", icon: Buildings, key: "V", release: "R2" },
    { href: "/messages", label: "Messages", icon: ChatsCircle, key: "I", release: "R2" },
    { href: "/profile", label: "Profile", icon: UserCircle, key: "U", release: "R1" },
  ],
};

/** Items still to come: shown as "Soon" (their page explains what's coming). */
export const SOON = new Set<string>();

export const HOME: Record<MockRole, string> = {
  FARMER: "/dashboard/farmer",
  CUSTOMER: "/marketplace",
  DRIVER: "/dashboard/driver",
  ORGANISATION: "/dashboard/organisation",
  KITCHEN: "/dashboard/kitchen",
  ADMIN: "/dashboard/admin",
};

export const ROLE_META: Record<MockRole, { label: string; workspace: string }> = {
  FARMER: { label: "Farmer", workspace: "Your farm" },
  CUSTOMER: { label: "Customer", workspace: "FarmNomad" },
  DRIVER: { label: "Driver", workspace: "Driving" },
  ORGANISATION: { label: "Food group", workspace: "Your organisation" },
  KITCHEN: { label: "Kitchen", workspace: "Your kitchen" },
  ADMIN: { label: "Admin", workspace: "FarmNomad admin" },
};

/**
 * Pages each role may open (stand-in for RoleGuard until real auth lands).
 * A trailing "$" means that exact path only, so "/surplus$" doesn't also allow "/surplus/manage".
 */
const ALLOWED: Record<MockRole, string[]> = {
  FARMER: ["/dashboard$", "/dashboard/farmer", "/products", "/orders", "/surplus/manage", "/donations/manage", "/weather", "/crop-scanner", "/marketplace", "/earnings", "/messages", "/profile"],
  CUSTOMER: ["/dashboard$", "/marketplace", "/orders", "/cart", "/checkout", "/nomadeat", "/messages", "/profile", ...(FEATURES.subscriptions ? ["/subscriptions"] : [])],
  DRIVER: ["/dashboard$", "/dashboard/driver", "/jobs", "/earnings", "/messages", "/profile"],
  ADMIN: ["/dashboard$", "/dashboard/admin", "/admin", "/weather", "/marketplace", "/nomadeat", "/messages", "/profile"],
  KITCHEN: ["/dashboard$", "/dashboard/kitchen", "/meals", "/marketplace", "/cart", "/checkout", "/orders", "/nomadeat", "/earnings", "/messages", "/profile"],
  ORGANISATION: ["/dashboard$", "/dashboard/organisation", "/donations$", "/surplus$", "/orders", "/organisations", "/marketplace", "/messages", "/profile"],
};

export function canOpen(role: MockRole, path: string) {
  return ALLOWED[role].some((r) => (r.endsWith("$") ? path === r.slice(0, -1) : path === r || path.startsWith(r + "/")));
}

export const allNav = Object.values(NAV).flat();
