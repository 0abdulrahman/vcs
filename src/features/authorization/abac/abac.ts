/**
 * ============================================================================
 * ABAC: Attribute-Based Access Control
 * ============================================================================
 *
 * The question ABAC answers:
 *    "Given WHO is asking (subject attributes), WHAT they want to touch
 *     (resource attributes), and the CIRCUMSTANCES (environment attributes),
 *     is this action allowed?"
 *
 *    ┌────────────┐   ┌────────────┐   ┌─────────────┐
 *    │  SUBJECT   │   │  RESOURCE  │   │ ENVIRONMENT │
 *    │ id, role,  │   │ authorId,  │   │ time, IP,   │
 *    │ verified…  │   │ status…    │   │ device…     │
 *    └─────┬──────┘   └─────┬──────┘   └──────┬──────┘
 *          └────────────────┼─────────────────┘
 *                           ▼
 *                 POLICY (rule function)  ──▶  allow / deny
 *
 * The model comes from NIST SP 800-162. The code shape (a typed policy object
 * of rule functions plus one `can()` function) is the common hand-rolled
 * TypeScript pattern. CASL is the well-known library for the same idea; see
 * the README.
 *
 * In RBAC the role IS the decision. In ABAC the role is just ONE attribute
 * among many, and some rules don't look at the role at all (see
 * `review.update`).
 *
 * Like RBAC, this is pure TypeScript and runs on the server and the client.
 * Deny by default: every rule returns `true` only for the cases it allows.
 */
import type { IUser } from "@/features/user/types/user";
import type { Product, Review } from "../demo/data";

// ---------------------------------------------------------------------------
// 1) Attribute types
// ---------------------------------------------------------------------------

/** Subject: the user. `null` means an anonymous guest, who is also a subject. */
export type Subject = IUser | null;

/** Environment: facts about the request rather than the user or the data. */
export interface Environment {
  now: Date;
  // A real app might add: ip, country, device, isBusinessHours, featureFlags…
}

/**
 * Resources and actions. Each action declares EXACTLY which data its rule
 * needs. TypeScript then forces callers to pass it, so a check can't
 * silently fail because someone forgot the resource.
 *
 * Note `review.create` takes the Product being reviewed, because that's the
 * data the rule needs to inspect.
 */
export interface Resources {
  product: {
    view: Product;
    update: Product;
    delete: Product;
  };
  review: {
    create: Product;
    update: Review;
    delete: Review;
  };
}

export type ResourceName = keyof Resources;
export type ActionOf<R extends ResourceName> = keyof Resources[R] & string;
export type DataOf<R extends ResourceName, A extends ActionOf<R>> = Resources[R][A];

type Rule<Data> = (args: { user: Subject; data: Data; env: Environment }) => boolean;

type Policies = {
  [R in ResourceName]: { [A in ActionOf<R>]: Rule<DataOf<R, A>> };
};

// ---------------------------------------------------------------------------
// 2) Small attribute helpers. Named predicates make the policies read like English.
// ---------------------------------------------------------------------------

const isSuperAdmin = (user: Subject) => user?.role === "SUPER_ADMIN";
const isStaff = (user: Subject) => user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
const isSameUser = (user: Subject, userId: string) => user != null && user.id === userId;

const HOUR = 60 * 60 * 1000;
const REVIEW_EDIT_WINDOW_HOURS = 24;

// ---------------------------------------------------------------------------
// 3) The policies: the whole authorization story of the app, in one place
// ---------------------------------------------------------------------------

const POLICIES: Policies = {
  product: {
    // Resource attribute (status) decides who may see it.
    view: ({ user, data: product }) => {
      if (product.status === "published") return true; // everyone, including guests
      if (product.status === "draft") return isStaff(user);
      return isSuperAdmin(user); // archived
    },

    // Subject + resource: admins may edit ONLY products they created, and nothing archived.
    update: ({ user, data: product }) => {
      if (isSuperAdmin(user)) return true;
      return user?.role === "ADMIN" && isSameUser(user, product.createdBy) && product.status !== "archived";
    },

    // Admins may delete their own DRAFTS. Anything published needs a super admin.
    delete: ({ user, data: product }) => {
      if (isSuperAdmin(user)) return true;
      return user?.role === "ADMIN" && isSameUser(user, product.createdBy) && product.status === "draft";
    },
  },

  review: {
    // Subject attributes (verified email, not the seller) + resource attribute (published).
    create: ({ user, data: product }) =>
      user != null && user.emailVerified && product.status === "published" && !isSameUser(user, product.createdBy),

    // The role isn't involved at all: only the AUTHOR may edit, only while
    // the review isn't locked, and only within 24h (an environment attribute).
    update: ({ user, data: review, env }) =>
      isSameUser(user, review.authorId) &&
      !review.locked &&
      env.now.getTime() - new Date(review.createdAt).getTime() <= REVIEW_EDIT_WINDOW_HOURS * HOUR,

    // Staff delete anything. Authors delete their own reviews unless staff locked them.
    delete: ({ user, data: review }) => isStaff(user) || (isSameUser(user, review.authorId) && !review.locked),
  },
};

// ---------------------------------------------------------------------------
// 4) The public API
// ---------------------------------------------------------------------------

/**
 * can(user, "review", "delete", review)
 *
 * `resource` and `action` autocomplete, and `data` must match the type
 * declared in `Resources`.
 */
export function can<R extends ResourceName, A extends ActionOf<R>>(
  user: Subject,
  resource: R,
  action: A,
  data: DataOf<R, A>,
  env: Environment = { now: new Date() },
): boolean {
  const rule = POLICIES[resource][action] as Rule<DataOf<R, A>> | undefined;
  if (!rule) return false; // deny by default
  return rule({ user, data, env });
}

export class ForbiddenError extends Error {
  constructor(resource: string, action: string) {
    super(`Forbidden: cannot ${action} ${resource}`);
  }
}

export function assertCan<R extends ResourceName, A extends ActionOf<R>>(
  user: Subject,
  resource: R,
  action: A,
  data: DataOf<R, A>,
  env?: Environment,
): void {
  if (!can(user, resource, action, data, env)) throw new ForbiddenError(resource, action);
}
