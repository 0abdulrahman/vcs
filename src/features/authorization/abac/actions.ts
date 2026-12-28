"use server";

/**
 * Server-side enforcement for ABAC.
 *
 * ⚠️ Key ABAC rule: the server must LOAD THE RESOURCE ITSELF. If the client
 * sent `{ authorId: "me" }` and we trusted it, anyone could delete anything.
 * The action receives only an id and fetches the real attributes from the
 * database.
 */
import { getCurrentUser } from "../demo/session";
import { DEMO_NOW, REVIEWS } from "../demo/data";
import { can } from "./abac";

export type ActionResult = { ok: boolean; message: string };

export async function deleteReviewAction(reviewId: string): Promise<ActionResult> {
  const user = await getCurrentUser(); // subject attributes come from the session
  const review = REVIEWS.find((r) => r.id === reviewId); // resource attributes come from the DB

  if (!review) return { ok: false, message: "404 Review not found" };

  if (!can(user, "review", "delete", review)) {
    return { ok: false, message: `403 Forbidden: ${user?.firstName ?? "guest"} cannot delete review ${review.id}` };
  }

  return { ok: true, message: `Deleted review ${review.id} (simulated)` };
}

export async function updateReviewAction(reviewId: string): Promise<ActionResult> {
  const user = await getCurrentUser();
  const review = REVIEWS.find((r) => r.id === reviewId);
  if (!review) return { ok: false, message: "404 Review not found" };

  // Environment attributes come from the SERVER too. A real app uses
  // `{ now: new Date() }` (the default) and never a time sent by the client.
  // The demo uses its fixed clock so the result matches the page.
  const env = { now: DEMO_NOW };

  if (!can(user, "review", "update", review, env)) {
    return { ok: false, message: `403 Forbidden: ${user?.firstName ?? "guest"} cannot edit review ${review.id} now` };
  }

  return { ok: true, message: `Updated review ${review.id} (simulated)` };
}
