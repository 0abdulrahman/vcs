/**
 * ============================================================================
 * STEP 3: the same rules with CASL (@casl/ability), the standard JS library
 * ============================================================================
 * Docs: https://casl.js.org/v7/en/guide/intro
 *
 * Compare this with `../abac/abac.ts`. The rules are the same, but instead of
 * writing functions we DECLARE them:
 *
 *    can(action, subject, fields?, conditions?)       allow
 *    cannot(action, subject, fields?, conditions?)    deny (overrides earlier `can`s)
 *
 * Conditions use MongoDB query syntax ({ authorId: user.id, status: { $ne: "archived" } }).
 * Because rules are DATA rather than functions:
 *   - they're plain JSON: build them on the server and send them to the browser
 *   - libraries can turn them into DB queries (@casl/prisma, @casl/mongoose: `accessibleBy`)
 *   - they support field-level permissions and human-readable reasons out of the box
 *
 * CASL works as RBAC (`can("manage", "all")` for a role) and as ABAC (conditions).
 */
import { AbilityBuilder, createMongoAbility, type ForcedSubject, type MongoAbility } from "@casl/ability";
import type { IUser } from "@/features/user/types/user";
import type { Product, Review } from "../demo/data";

// ---------------------------------------------------------------------------
// Types: which actions and subjects exist
// ---------------------------------------------------------------------------

// "manage" is CASL's special "any action". "review" is a custom action (review a Product).
type Actions = "manage" | "read" | "create" | "update" | "delete" | "review";

// A subject is either a type name ("Review") or an object tagged with its type via `subject("Review", review)`.
type Subjects =
  | "Product"
  | "Review"
  | "all" // CASL's special "any subject"
  | (Product & ForcedSubject<"Product">)
  | (Review & ForcedSubject<"Review">);

export type AppAbility = MongoAbility<[Actions, Subjects]>;

/** Product fields that can be edited. Used by field-level permissions. */
export const PRODUCT_FIELDS = ["name", "price", "status"] as const;

// ---------------------------------------------------------------------------
// The rules: ONE function per user. Build it per request.
// ---------------------------------------------------------------------------

export function defineAbilityFor(user: IUser | null, now: Date = new Date()): AppAbility {
  const { can, cannot, build } = new AbilityBuilder<AppAbility>(createMongoAbility);

  // Everyone, including guests
  can("read", "Product", { status: "published" });

  if (!user) return build(); // guests get nothing else (deny by default)

  // ---- every signed-in user ----------------------------------------------
  can("review", "Product", { status: "published" });

  // Environment attribute (time): baked into the condition when the ability is built.
  const editDeadline = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
  can("update", "Review", { authorId: user.id, locked: false, createdAt: { $gte: editDeadline } });
  can("delete", "Review", { authorId: user.id, locked: false });

  // ---- role-based parts (this is where CASL does RBAC) --------------------
  if (user.role === "ADMIN") {
    can("read", "Product", { status: "draft" });
    // Field-level: admins may change name and price of THEIR products, not the status
    can("update", "Product", ["name", "price"], { createdBy: user.id, status: { $ne: "archived" } });
    can("delete", "Product", { createdBy: user.id, status: "draft" });
    can("delete", "Review");
  }

  if (user.role === "SUPER_ADMIN") {
    can("manage", "all"); // any action on any subject
  }

  // ---- `cannot` rules come LAST: they override the `can`s above, even manage/all ----
  if (!user.emailVerified) {
    cannot("review", "Product").because("Verify your email before writing reviews");
  }
  cannot("review", "Product", { createdBy: user.id }).because("You can't review a product you sell");
  cannot("update", "Review", { authorId: { $ne: user.id } }).because("Only the author can edit a review");

  return build();
}
