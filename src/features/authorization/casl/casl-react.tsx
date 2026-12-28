"use client";

/**
 * @casl/react wiring.
 *
 * The SERVER builds the ability and sends only its rules (plain JSON) to the
 * browser. The browser rebuilds an identical ability from them, so both sides
 * agree and the policy code never has to run in the browser.
 *
 *   <CaslProvider rules={ability.rules}>   (server → client)
 *   <Can I="delete" this={subject("Review", review)}>…</Can>   from @casl/react
 *   const ability = useAppAbility();       ability.can(...)
 */
import { useMemo, type ReactNode } from "react";
import { createMongoAbility } from "@casl/ability";
import { AbilityProvider, useAbility } from "@casl/react";
import type { AppAbility } from "./ability";

export function CaslProvider({ rules, children }: { rules: AppAbility["rules"]; children: ReactNode }) {
  const ability = useMemo(() => createMongoAbility<AppAbility>(rules), [rules]);
  return <AbilityProvider value={ability}>{children}</AbilityProvider>;
}

/** `useAbility` with our app's types, so actions and subjects autocomplete. */
export const useAppAbility = () => useAbility<AppAbility>();

export { Can } from "@casl/react";
