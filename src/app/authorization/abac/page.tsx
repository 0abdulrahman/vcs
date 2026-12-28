import type { Metadata } from "next";
import { Suspense } from "react";
import { getCurrentUser } from "@/features/authorization/demo/session";
import { DEMO_NOW, DEMO_USERS, REVIEWS, findUserName } from "@/features/authorization/demo/data";
import { Code, Example } from "@/features/authorization/demo/components";
import { can } from "@/features/authorization/abac/abac";
import { AbacProvider } from "@/features/authorization/abac/abac-react";
import AbacExamples from "./_components/abac-examples";

export const metadata: Metadata = { title: "ABAC" };

export default function AbacPage() {
  const env = { now: DEMO_NOW };

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-semibold text-muted-foreground">Step 2</p>
        <h1 className="text-3xl font-bold">ABAC: Attribute-Based Access Control</h1>
        <p className="mt-2 text-muted-foreground">
          Each decision is a <b>function of attributes</b>: of the <b>subject</b> (id, role, emailVerified), the <b>resource</b>{" "}
          (authorId, status, locked) and the <b>environment</b> (time, IP…). The rules are in{" "}
          <code>src/features/authorization/abac/abac.ts</code>.
        </p>
      </header>

      <Example level="The policy" title="Rules are functions, grouped by resource → action">
        <Code>{`
const POLICIES = {
  review: {
    create: ({ user, data: product }) =>
      user != null && user.emailVerified && product.status === "published" && user.id !== product.createdBy,

    update: ({ user, data: review, env }) =>
      user?.id === review.authorId && !review.locked && hoursSince(review.createdAt, env.now) <= 24,

    delete: ({ user, data: review }) =>
      isStaff(user) || (user?.id === review.authorId && !review.locked),
  },
  product: { view: ..., update: ..., delete: ... },
};

can(user, "review", "delete", review);  // TypeScript requires the review to be passed
        `}</Code>
      </Example>

      <Suspense fallback={<p>Loading…</p>}>
        <AbacLoader />
      </Suspense>

      {/* Static: no session read. Policies are pure functions, so we can evaluate them for EVERY user. */}
      <Example level="Example 7 · Audit & test" title="Decision matrix: every persona × every review (delete)">
        <p>
          A policy is a pure function, so you can unit-test it or print a table like this one. You can&apos;t do that with rules
          scattered through JSX.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-left">
                <th className="p-1">Review</th>
                <th className="p-1 text-center">Guest</th>
                {DEMO_USERS.map((u) => (
                  <th key={u.id} className="p-1 text-center">
                    {u.firstName}
                    <br />
                    <span className="font-normal text-muted-foreground">{u.role}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {REVIEWS.map((r) => (
                <tr key={r.id} className="border-t">
                  <td className="p-1">
                    {r.id} by {findUserName(r.authorId)} {r.locked && "🔒"}
                  </td>
                  <td className="p-1 text-center">{can(null, "review", "delete", r, env) ? "✅" : "·"}</td>
                  {DEMO_USERS.map((u) => (
                    <td key={u.id} className="p-1 text-center">
                      {can(u, "review", "delete", r, env) ? "✅" : "·"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Code>{`
// abac.test.ts: what a unit test would look like
expect(can(ali,  "review", "delete", aliReview)).toBe(true);
expect(can(ali,  "review", "delete", nourReview)).toBe(false);
expect(can(ali,  "review", "delete", lockedAliReview)).toBe(false);
expect(can(omar, "review", "delete", lockedAliReview)).toBe(true);
        `}</Code>
      </Example>
    </div>
  );
}

async function AbacLoader() {
  const user = await getCurrentUser();
  return (
    <AbacProvider user={user}>
      <AbacExamples />
    </AbacProvider>
  );
}
