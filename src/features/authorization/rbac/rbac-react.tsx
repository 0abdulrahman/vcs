"use client";

/**
 * React bindings for RBAC, shaped like CASL's React API (`<Can>` and
 * `useAbility`), CASL being the standard JS authorization library:
 *
 *   <RbacProvider user={user}>      put the user in context once
 *   usePermission("products:delete") the hook: returns a boolean
 *   <Can permission="..." fallback>  the component: declarative show/hide
 *
 * ⚠️ These only HIDE UI. They are not security. Anyone can call your server
 * action or API directly, so the server must call `hasPermission` again.
 */
import { createContext, useContext, type ReactNode } from "react";
import type { IUser } from "@/features/user/types/user";
import { hasPermission, type Permission } from "./rbac";

const RbacUserContext = createContext<IUser | null>(null);

export function RbacProvider({ user, children }: { user: IUser | null; children: ReactNode }) {
  return <RbacUserContext.Provider value={user}>{children}</RbacUserContext.Provider>;
}

export function usePermission(permission: Permission): boolean {
  const user = useContext(RbacUserContext);
  return hasPermission(user, permission);
}

export function Can({
  permission,
  children,
  fallback = null,
}: {
  permission: Permission;
  children: ReactNode;
  fallback?: ReactNode;
}) {
  return usePermission(permission) ? children : fallback;
}
