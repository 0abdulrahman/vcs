/**
 * ============================================================================
 * RBAC: Role-Based Access Control
 * ============================================================================
 *
 *    User ──has──▶ Role ──has──▶ Permissions
 *
 * The question RBAC answers:
 *    "Is a user with THIS ROLE allowed to do THIS ACTION on THIS TYPE of thing?"
 *
 * Components never ask "what is your role?". They ask "do you have the
 * `products:delete` permission?". Only this file knows which roles hold which
 * permissions, so changing a role means editing one map.
 *
 * This file follows the standard RBAC model (NIST "Core + Hierarchical RBAC"):
 *   1. Permissions are named `resource:action` strings.
 *   2. Roles are named bundles of permissions.
 *   3. Role hierarchy: a role can INHERIT another role's permissions.
 *   4. Deny by default: if a permission isn't listed, the answer is NO.
 *
 * It's pure TypeScript with no React or Next.js imports, so the same function
 * runs in server components, server actions, route handlers, the proxy and
 * client components.
 */
import type { IRole, IUser } from "@/features/user/types/user";

// ---------------------------------------------------------------------------
// 1) Permissions: every action that exists in the app, as `resource:action`
// ---------------------------------------------------------------------------

export const PERMISSIONS = [
  "products:view",
  "products:view-drafts",
  "products:create",
  "products:update",
  "products:delete",

  "categories:view",
  "categories:create",
  "categories:update",
  "categories:delete",

  "reviews:view",
  "reviews:create",
  "reviews:delete",

  "users:view",
  "users:change-role",
] as const;

export type Permission = (typeof PERMISSIONS)[number];

// ---------------------------------------------------------------------------
// 2) Roles: the permissions each role adds ON TOP of what it inherits
// ---------------------------------------------------------------------------
// `satisfies` makes TypeScript check that:
//   - every role in IRole is listed (adding a new role is a compile error until you list it here)
//   - every string is a real Permission (a typo like "product:delete" is a compile error)

const ROLE_PERMISSIONS = {
  USER: ["products:view", "categories:view", "reviews:view", "reviews:create"],

  ADMIN: [
    "products:view-drafts",
    "products:create",
    "products:update",
    "products:delete",
    "categories:create",
    "categories:update",
    "reviews:delete", // ⚠️ RBAC can only say "ALL reviews" here, not "your own reviews". See the ABAC folder.
    "users:view",
  ],

  SUPER_ADMIN: ["categories:delete", "users:change-role"],
} as const satisfies Record<IRole, readonly Permission[]>;

// ---------------------------------------------------------------------------
// 3) Role hierarchy: SUPER_ADMIN ⊇ ADMIN ⊇ USER
// ---------------------------------------------------------------------------

const ROLE_INHERITS = {
  USER: [],
  ADMIN: ["USER"],
  SUPER_ADMIN: ["ADMIN"],
} as const satisfies Record<IRole, readonly IRole[]>;

/** Resolves a role's full permission set, including inherited ones. */
function resolvePermissions(role: IRole, seen = new Set<IRole>()): Set<Permission> {
  if (seen.has(role)) return new Set(); // stops infinite loops if someone writes a cycle
  seen.add(role);

  const result = new Set<Permission>(ROLE_PERMISSIONS[role]);
  for (const parent of ROLE_INHERITS[role]) {
    resolvePermissions(parent, seen).forEach((p) => result.add(p));
  }
  return result;
}

// Computed once when the module loads, so later lookups are O(1).
const RESOLVED: Record<IRole, Set<Permission>> = {
  USER: resolvePermissions("USER"),
  ADMIN: resolvePermissions("ADMIN"),
  SUPER_ADMIN: resolvePermissions("SUPER_ADMIN"),
};

// ---------------------------------------------------------------------------
// 4) The public API
// ---------------------------------------------------------------------------

type MaybeUser = Pick<IUser, "role"> | null | undefined;

/** The main check. Deny by default: guests and unknown roles get `false`. */
export function hasPermission(user: MaybeUser, permission: Permission): boolean {
  if (!user) return false;
  return RESOLVED[user.role]?.has(permission) ?? false;
}

export function hasAllPermissions(user: MaybeUser, permissions: readonly Permission[]): boolean {
  return permissions.every((p) => hasPermission(user, p));
}

export function hasAnyPermission(user: MaybeUser, permissions: readonly Permission[]): boolean {
  return permissions.some((p) => hasPermission(user, p));
}

/** Lists everything a role can do. Useful for debugging, admin screens and the demo table. */
export function getPermissions(role: IRole): Permission[] {
  return PERMISSIONS.filter((p) => RESOLVED[role].has(p));
}

/** A server-side guard: throws instead of returning a boolean. */
export class ForbiddenError extends Error {
  constructor(public readonly permission: Permission) {
    super(`Forbidden: missing permission "${permission}"`);
  }
}

export function assertPermission(user: MaybeUser, permission: Permission): void {
  if (!hasPermission(user, permission)) throw new ForbiddenError(permission);
}
