"use client";

import { useState, useTransition } from "react";
import { DEMO_NOW, PRODUCTS, REVIEWS, findUserName } from "@/features/authorization/demo/data";
import { Callout, Code, Example, Verdict } from "@/features/authorization/demo/components";
import { Can, useCan } from "@/features/authorization/abac/abac-react";
import { deleteReviewAction, updateReviewAction, type ActionResult } from "@/features/authorization/abac/actions";

// The demo clock is fixed (see DEMO_NOW in demo/data.ts) so server and client renders agree.
const env = { now: DEMO_NOW };

export default function AbacExamples() {
  return (
    <div className="space-y-6">
      <OwnershipExample />
      <ResourceStateExample />
      <SubjectAndResourceExample />
      <SubjectAttributesExample />
      <EnvironmentExample />
      <ServerEnforcementExample />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Example 1 · Ownership: the case RBAC couldn't handle
// ---------------------------------------------------------------------------
function OwnershipExample() {
  return (
    <Example level="Example 1 · Easy: ownership" title="“Users can delete their own reviews”, now in one rule">
      <Code>{`
<Can resource="review" action="delete" data={review}>
  <button>Delete</button>
</Can>
      `}</Code>
      <ul className="divide-y rounded-lg border">
        {REVIEWS.map((review) => (
          <li key={review.id} className="flex items-center justify-between gap-2 p-2">
            <span>
              “{review.body}” <span className="text-muted-foreground">by {findUserName(review.authorId)}</span> {review.locked && "🔒"}
            </span>
            <Can resource="review" action="delete" data={review} env={env}>
              <button className="text-rose-600 dark:text-rose-400">Delete</button>
            </Can>
          </li>
        ))}
      </ul>
      <Callout>
        Be <b>Ali</b>: Delete shows only on <i>his</i> unlocked reviews. Be <b>Omar (ADMIN)</b>: Delete shows everywhere. The
        component only passes the review. The policy works out the answer.
      </Callout>
    </Example>
  );
}

// ---------------------------------------------------------------------------
// Example 2 · Resource attributes: status decides visibility
// ---------------------------------------------------------------------------
function ResourceStateExample() {
  const can = useCan();
  const visible = PRODUCTS.filter((product) => can("product", "view", product, env));

  return (
    <Example level="Example 2 · Resource state" title="Filter a list by the item's status">
      <Code>{`
const can = useCan();
const visible = products.filter(p => can("product", "view", p));
// published → everyone · draft → staff · archived → SUPER_ADMIN only
      `}</Code>
      <ul className="divide-y rounded-lg border">
        {visible.map((p) => (
          <li key={p.id} className="flex justify-between p-2">
            {p.name} <span className="text-xs text-muted-foreground">{p.status}</span>
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">
        Visible: {visible.length} of {PRODUCTS.length}. Try Guest → Omar → Sara.
      </p>
      <Callout tone="warn">
        ⚠️ This filter runs in the browser, so hidden products were still downloaded. For real data, run the same{" "}
        <code>can()</code> on the server (Server Component / route handler) and send only the allowed rows. For big tables,
        translate the rule into a DB query (CASL&apos;s <code>accessibleBy</code> does exactly this).
      </Callout>
    </Example>
  );
}

// ---------------------------------------------------------------------------
// Example 3 · Subject + resource combined
// ---------------------------------------------------------------------------
function SubjectAndResourceExample() {
  const can = useCan();
  return (
    <Example level="Example 3 · Subject + resource" title="Admins manage only products THEY created">
      <Code>{`
update: ({ user, data: product }) =>
  isSuperAdmin(user) ||
  (user?.role === "ADMIN" && user.id === product.createdBy && product.status !== "archived"),

delete: ({ user, data: product }) =>
  isSuperAdmin(user) ||
  (user?.role === "ADMIN" && user.id === product.createdBy && product.status === "draft"),
      `}</Code>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-muted-foreground">
            <th className="p-1">Product</th>
            <th className="p-1">Created by</th>
            <th className="p-1">Status</th>
            <th className="p-1">Decision</th>
          </tr>
        </thead>
        <tbody>
          {PRODUCTS.map((p) => (
            <tr key={p.id} className="border-t">
              <td className="p-1">{p.name}</td>
              <td className="p-1">{findUserName(p.createdBy)}</td>
              <td className="p-1">{p.status}</td>
              <td className="flex gap-1 p-1">
                <Verdict allowed={can("product", "update", p, env)} label="update" />
                <Verdict allowed={can("product", "delete", p, env)} label="delete" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Callout>
        The <b>role is still used</b>, as one attribute among several. In RBAC this rule would need a role per product owner. That
        is &quot;role explosion&quot;.
      </Callout>
    </Example>
  );
}

// ---------------------------------------------------------------------------
// Example 4 · Subject attributes beyond role
// ---------------------------------------------------------------------------
function SubjectAttributesExample() {
  const can = useCan();
  const published = PRODUCTS.filter((p) => p.status === "published");

  return (
    <Example level="Example 4 · Subject attributes" title="Who may write a review?">
      <Code>{`
create: ({ user, data: product }) =>
  user != null &&
  user.emailVerified &&                 // subject attribute (not a role!)
  product.status === "published" &&     // resource attribute
  user.id !== product.createdBy,        // relationship: no reviewing your own product
      `}</Code>
      <ul className="divide-y rounded-lg border">
        {published.map((p) => (
          <li key={p.id} className="flex items-center justify-between p-2">
            <span>
              {p.name} <span className="text-xs text-muted-foreground">by {findUserName(p.createdBy)}</span>
            </span>
            {can("review", "create", p, env) ? (
              <button className="rounded-md border px-2 py-1 text-xs">✍️ Write a review</button>
            ) : (
              <Verdict allowed={false} label="can't review" />
            )}
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">
        Compare <b>Ali</b> and <b>Nour</b>: both are USER, but Nour&apos;s email isn&apos;t verified. <b>Omar</b> can&apos;t review
        the product he sells.
      </p>
    </Example>
  );
}

// ---------------------------------------------------------------------------
// Example 5 · Environment attributes: time
// ---------------------------------------------------------------------------
const TIME_STEPS = [0, 12, 23, 48];

function EnvironmentExample() {
  const can = useCan();
  const [hoursLater, setHoursLater] = useState(0);
  const now = new Date(DEMO_NOW.getTime() + hoursLater * 60 * 60 * 1000);

  return (
    <Example level="Example 5 · Environment" title="Authors can edit a review only within 24 hours">
      <Code>{`
update: ({ user, data: review, env }) =>
  user?.id === review.authorId &&
  !review.locked &&
  env.now - review.createdAt <= 24h,     // environment attribute: the current time
      `}</Code>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted-foreground">Travel in time:</span>
        {TIME_STEPS.map((h) => (
          <button
            key={h}
            onClick={() => setHoursLater(h)}
            className={`rounded-full border px-3 py-1 text-xs ${h === hoursLater ? "bg-primary text-primary-foreground" : ""}`}>
            +{h}h
          </button>
        ))}
      </div>
      <ul className="divide-y rounded-lg border">
        {REVIEWS.map((r) => {
          const ageHours = Math.round((now.getTime() - new Date(r.createdAt).getTime()) / 3_600_000);
          return (
            <li key={r.id} className="flex items-center justify-between gap-2 p-2">
              <span>
                “{r.body}”{" "}
                <span className="text-muted-foreground">
                  by {findUserName(r.authorId)} · {ageHours}h old
                </span>{" "}
                {r.locked && "🔒"}
              </span>
              <Verdict allowed={can("review", "update", r, { now })} label="edit" />
            </li>
          );
        })}
      </ul>
      <p className="text-xs text-muted-foreground">
        Be <b>Ali</b> and move the clock: the edit permission on “Fresh and beautiful!” expires. Even an ADMIN can&apos;t edit
        someone else&apos;s words. This rule doesn&apos;t look at the role at all.
      </p>
    </Example>
  );
}

// ---------------------------------------------------------------------------
// Example 6 · The server is the real gate
// ---------------------------------------------------------------------------
function ServerEnforcementExample() {
  const can = useCan();
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, startTransition] = useTransition();

  const run = (fn: () => Promise<ActionResult>) => startTransition(async () => setResult(await fn()));

  return (
    <Example level="Example 6 · Security" title="Server actions re-check with data loaded from the DB">
      <Code>{`
"use server";
export async function deleteReviewAction(reviewId: string) {
  const user   = await getCurrentUser();          // subject: from the session
  const review = await db.review.find(reviewId);  // resource: from the DB, NEVER from the client
  if (!can(user, "review", "delete", review)) return { ok: false, message: "403" };
  ...
}
      `}</Code>
      <ul className="divide-y rounded-lg border">
        {REVIEWS.map((r) => {
          const allowed = can("review", "delete", r, env);
          return (
            <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 p-2">
              <span>
                {r.id} by {findUserName(r.authorId)} {r.locked && "🔒"}
              </span>
              <span className="flex gap-2">
                <button
                  disabled={pending}
                  onClick={() => run(() => deleteReviewAction(r.id))}
                  className={allowed ? "rounded bg-rose-600 px-2 py-1 text-xs text-white" : "rounded border border-rose-600 dark:border-rose-400 px-2 py-1 text-xs text-rose-700 dark:text-rose-400"}>
                  {allowed ? "Delete" : "😈 Delete anyway"}
                </button>
                <button
                  disabled={pending}
                  onClick={() => run(() => updateReviewAction(r.id))}
                  className="rounded border px-2 py-1 text-xs">
                  Edit (server)
                </button>
              </span>
            </li>
          );
        })}
      </ul>
      {result && <Callout tone={result.ok ? "info" : "bug"}>Server said: {result.message}</Callout>}
    </Example>
  );
}
