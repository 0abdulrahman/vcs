"use client";

/**
 * React bindings for ABAC. They're the same shape as the RBAC ones, but each
 * check now needs the resource DATA as well as a name.
 *
 *   <AbacProvider user={user}>
 *   const can = useCan();   can("review", "delete", review)
 *   <Can resource="review" action="delete" data={review}>…</Can>
 *
 * ⚠️ These only HIDE UI. The server must check again (see ./actions.ts).
 */
import { createContext, useCallback, useContext, type ReactNode } from "react";
import { can as canCore, type ActionOf, type DataOf, type Environment, type ResourceName, type Subject } from "./abac";

const AbacUserContext = createContext<Subject>(null);

export function AbacProvider({ user, children }: { user: Subject; children: ReactNode }) {
  return <AbacUserContext.Provider value={user}>{children}</AbacUserContext.Provider>;
}

/** Returns a `can()` already bound to the current user. Use it in loops and .filter() calls. */
export function useCan() {
  const user = useContext(AbacUserContext);
  return useCallback(
    <R extends ResourceName, A extends ActionOf<R>>(resource: R, action: A, data: DataOf<R, A>, env?: Environment) =>
      canCore(user, resource, action, data, env),
    [user],
  );
}

export function Can<R extends ResourceName, A extends ActionOf<R>>({
  resource,
  action,
  data,
  env,
  children,
  fallback = null,
}: {
  resource: R;
  action: A;
  data: DataOf<R, A>;
  env?: Environment;
  children: ReactNode;
  fallback?: ReactNode;
}) {
  const can = useCan();
  return can(resource, action, data, env) ? children : fallback;
}
