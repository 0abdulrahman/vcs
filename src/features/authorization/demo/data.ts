/**
 * ============================================================================
 * DEMO DATA (a fake "database")
 * ============================================================================
 * Both RBAC and ABAC demos use this data. It stands in for the real app and
 * is NOT part of either authorization system.
 *
 * Users use the project's real `IUser` type, so the roles are the real ones:
 * "SUPER_ADMIN" | "ADMIN" | "USER".
 */
import type { IUser } from "@/features/user/types/user";

// ---------------------------------------------------------------------------
// Users (personas you can switch between on the demo pages)
// ---------------------------------------------------------------------------

export const DEMO_USERS = [
  {
    id: "u-sara",
    username: "sara",
    email: "sara@shop.dev",
    phone: null,
    firstName: "Sara",
    lastName: "Super",
    gender: "female",
    emailVerified: true,
    phoneVerified: true,
    role: "SUPER_ADMIN",
  },
  {
    id: "u-omar",
    username: "omar",
    email: "omar@shop.dev",
    phone: null,
    firstName: "Omar",
    lastName: "Admin",
    gender: "male",
    emailVerified: true,
    phoneVerified: false,
    role: "ADMIN",
  },
  {
    id: "u-ali",
    username: "ali",
    email: "ali@mail.dev",
    phone: null,
    firstName: "Ali",
    lastName: "Customer",
    gender: "male",
    emailVerified: true,
    phoneVerified: false,
    role: "USER",
  },
  {
    id: "u-nour",
    username: "nour",
    email: "nour@mail.dev",
    phone: null,
    firstName: "Nour",
    lastName: "Unverified",
    gender: "female",
    emailVerified: false, // 👈 an attribute that ABAC can use and RBAC can't
    phoneVerified: false,
    role: "USER",
  },
] as const satisfies readonly IUser[];

export function findDemoUser(id: string | undefined): IUser | null {
  return DEMO_USERS.find((user) => user.id === id) ?? null;
}

// ---------------------------------------------------------------------------
// Resources
// ---------------------------------------------------------------------------

export interface Product {
  id: string;
  name: string;
  price: number;
  status: "draft" | "published" | "archived";
  createdBy: string; // user id of the admin who created it
}

export interface Review {
  id: string;
  productId: string;
  authorId: string;
  body: string;
  locked: boolean; // locked by staff (e.g. under investigation)
  createdAt: string; // ISO date
}

/**
 * The demo uses a FIXED "now" so the server render and the browser render
 * give the same answer. A live clock would differ between them and cause a
 * hydration mismatch. In a real app you'd pass `new Date()`, or the server's
 * time.
 */
export const DEMO_NOW = new Date("2026-12-03T12:00:00.000Z");

const hoursAgo = (h: number) => new Date(DEMO_NOW.getTime() - h * 60 * 60 * 1000).toISOString();

export const PRODUCTS: Product[] = [
  { id: "p1", name: "Red Roses Bouquet", price: 450, status: "published", createdBy: "u-omar" },
  { id: "p2", name: "Tulip Box (coming soon)", price: 300, status: "draft", createdBy: "u-omar" },
  { id: "p3", name: "Orchid Pot", price: 900, status: "published", createdBy: "u-sara" },
  { id: "p4", name: "Old Valentine Pack", price: 200, status: "archived", createdBy: "u-sara" },
];

export const REVIEWS: Review[] = [
  { id: "r1", productId: "p1", authorId: "u-ali", body: "Fresh and beautiful!", locked: false, createdAt: hoursAgo(2) },
  { id: "r2", productId: "p3", authorId: "u-ali", body: "Arrived a bit late.", locked: false, createdAt: hoursAgo(72) },
  { id: "r3", productId: "p1", authorId: "u-nour", body: "Not what I expected.", locked: false, createdAt: hoursAgo(5) },
  { id: "r4", productId: "p3", authorId: "u-ali", body: "SPAM SPAM SPAM", locked: true, createdAt: hoursAgo(1) },
];

export const findUserName = (id: string) => DEMO_USERS.find((u) => u.id === id)?.firstName ?? id;
