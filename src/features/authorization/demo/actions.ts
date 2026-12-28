"use server";

import { cookies } from "next/headers";
import { DEMO_PERSONA_COOKIE } from "./session";
import { findDemoUser } from "./data";

/** Switches the demo persona. A real app does this by logging in. */
export async function switchPersonaAction(formData: FormData) {
  const id = String(formData.get("personaId") ?? "");
  const cookieStore = await cookies();

  if (findDemoUser(id)) {
    cookieStore.set(DEMO_PERSONA_COOKIE, id, { httpOnly: true, sameSite: "lax", path: "/" });
  } else {
    cookieStore.delete(DEMO_PERSONA_COOKIE); // "guest"
  }
}
