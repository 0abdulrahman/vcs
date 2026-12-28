"use server";

/**
 * Server-side enforcement for RBAC. This is the part that actually protects
 * the app. The `<Can>` component only decides what to SHOW. These checks
 * decide what HAPPENS.
 */
import { getCurrentUser } from "../demo/session";
import { PRODUCTS } from "../demo/data";
import { hasPermission } from "./rbac";

export type ActionResult = { ok: boolean; message: string };

export async function deleteProductAction(productId: string): Promise<ActionResult> {
  // 1) Who is calling? Read the session on the server and never trust a user
  //    the client sends you.
  const user = await getCurrentUser();

  // 2) Are they allowed? It's the SAME function the UI uses, so the rule lives in one place.
  if (!hasPermission(user, "products:delete")) {
    return { ok: false, message: `403 Forbidden: ${user?.role ?? "guest"} lacks "products:delete"` };
  }

  // 3) Do the work. Here it's simulated; a real app would call db.product.delete(...).
  const product = PRODUCTS.find((p) => p.id === productId);
  return { ok: true, message: `Deleted "${product?.name}" (simulated)` };
}
