/**
 * ============================================================================
 * DEMO SESSION (stands in for the real session)
 * ============================================================================
 * In the real app the current user comes from next-auth:
 *
 *    const session = await getServerSession(authOptions);
 *    const user = session?.user ?? null;
 *
 * For the classroom demo we read a cookie that the persona switcher sets, so
 * you can become any role without logging in. Everything else, including the
 * server-side checks, works exactly as it would with a real session.
 *
 * Next.js recommends putting this read in ONE function, the "Data Access
 * Layer". Every server component and server action calls it, so nobody reads
 * the session in their own way.
 */
import { cookies } from "next/headers";
import type { IUser } from "@/features/user/types/user";
import { findDemoUser } from "./data";

export const DEMO_PERSONA_COOKIE = "demo-persona";

export async function getCurrentUser(): Promise<IUser | null> {
  const cookieStore = await cookies();
  return findDemoUser(cookieStore.get(DEMO_PERSONA_COOKIE)?.value);
}
