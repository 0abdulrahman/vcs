"use server";

/**
 * Server enforcement with CASL. `ForbiddenError.from(ability).throwUnlessCan(...)`
 * is CASL's built-in guard. It throws with the rule's `.because()` reason.
 */
import { ForbiddenError, subject } from "@casl/ability";
import { getCurrentUser } from "../demo/session";
import { DEMO_NOW, PRODUCTS, REVIEWS } from "../demo/data";
import { defineAbilityFor } from "./ability";

export type ActionResult = { ok: boolean; message: string };

export async function deleteReviewAction(reviewId: string): Promise<ActionResult> {
  const ability = defineAbilityFor(await getCurrentUser(), DEMO_NOW); // a real app: defineAbilityFor(user)
  const review = REVIEWS.find((r) => r.id === reviewId); // load from the DB, never trust the client
  if (!review) return { ok: false, message: "404 Review not found" };

  try {
    ForbiddenError.from(ability).throwUnlessCan("delete", subject("Review", review));
  } catch (error) {
    if (error instanceof ForbiddenError) return { ok: false, message: `403 ${error.message}` };
    throw error;
  }

  return { ok: true, message: `Deleted review ${review.id} (simulated)` };
}

/** Field-level enforcement: checks the specific FIELD being changed. */
export async function updateProductFieldAction(productId: string, field: string): Promise<ActionResult> {
  const ability = defineAbilityFor(await getCurrentUser(), DEMO_NOW);
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return { ok: false, message: "404 Product not found" };

  if (ability.cannot("update", subject("Product", product), field)) {
    return { ok: false, message: `403 Forbidden: cannot update "${field}" of ${product.name}` };
  }
  return { ok: true, message: `Updated "${field}" of ${product.name} (simulated)` };
}
