"use client";

import { useState, useTransition, type ReactNode } from "react";
import { subject } from "@casl/ability";
import { permittedFieldsOf } from "@casl/ability/extra";
import { PRODUCTS, REVIEWS, findUserName } from "@/features/authorization/demo/data";
import { Callout, Code, Example, Verdict } from "@/features/authorization/demo/components";
import { Can, useAppAbility } from "@/features/authorization/casl/casl-react";
import { PRODUCT_FIELDS } from "@/features/authorization/casl/ability";
import { deleteReviewAction, updateProductFieldAction, type ActionResult } from "@/features/authorization/casl/actions";

export default function CaslExamples({ rulesExample, listExample }: { rulesExample: ReactNode; listExample: ReactNode }) {
  return (
    <div className="space-y-6">
      {rulesExample}
      <CanComponentExample />
      <ReasonsExample />
      <FieldLevelExample />
      {listExample}
      <ServerExample />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Example 3 · <Can> from @casl/react
// ---------------------------------------------------------------------------
function CanComponentExample() {
  return (
    <Example level="Example 3 · React" title="<Can I=… this=…> from @casl/react">
      <Code>{`
import { Can } from "@casl/react";

<Can I="delete" this={subject("Review", review)}>
  <button>Delete</button>
</Can>
<Can not I="delete" this={subject("Review", review)}>🔒</Can>   // the opposite
      `}</Code>
      <ul className="divide-y rounded-lg border">
        {REVIEWS.map((review) => (
          <li key={review.id} className="flex items-center justify-between gap-2 p-2">
            <span>
              “{review.body}” <span className="text-muted-foreground">by {findUserName(review.authorId)}</span> {review.locked && "🔒"}
            </span>
            <Can I="delete" this={subject("Review", review)}>
              <button className="text-rose-600 dark:text-rose-400">Delete</button>
            </Can>
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">
        Same behaviour as ABAC Example 1. <code>subject(&quot;Review&quot;, review)</code> tells CASL the object&apos;s type,
        because a plain object doesn&apos;t carry one.
      </p>
    </Example>
  );
}

// ---------------------------------------------------------------------------
// Example 4 · cannot + because → explain WHY
// ---------------------------------------------------------------------------
function ReasonsExample() {
  const ability = useAppAbility();
  const published = PRODUCTS.filter((p) => p.status === "published");

  return (
    <Example level="Example 4 · Reasons" title="cannot(...).because(...) tells the user WHY">
      <Code>{`
cannot("review", "Product").because("Verify your email before writing reviews");   // if !emailVerified
cannot("review", "Product", { createdBy: user.id }).because("You can't review a product you sell");

const rule = ability.relevantRuleFor("review", subject("Product", product));
rule?.reason   // → the message to show
      `}</Code>
      <ul className="divide-y rounded-lg border">
        {published.map((p) => {
          const target = subject("Product", p);
          const allowed = ability.can("review", target);
          const reason = ability.relevantRuleFor("review", target)?.reason;
          return (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 p-2">
              <span>
                {p.name} <span className="text-xs text-muted-foreground">by {findUserName(p.createdBy)}</span>
              </span>
              {allowed ? (
                <button className="rounded-md border px-2 py-1 text-xs">✍️ Write a review</button>
              ) : (
                <span className="text-xs text-rose-700 dark:text-rose-400">✗ {reason ?? "Sign in to write a review"}</span>
              )}
            </li>
          );
        })}
      </ul>
      <p className="text-xs text-muted-foreground">
        Try <b>Nour</b> (unverified), <b>Omar</b> (sells the roses) and <b>Sara</b>. She has <code>manage all</code>, but the{" "}
        <code>cannot</code> still stops her reviewing her own orchids. Steps 1–2 only gave you true/false.
      </p>
    </Example>
  );
}

// ---------------------------------------------------------------------------
// Example 5 · Field-level permissions
// ---------------------------------------------------------------------------
function FieldLevelExample() {
  const ability = useAppAbility();

  return (
    <Example level="Example 5 · Field-level" title="Which FIELDS may this user change?">
      <Code>{`
can("update", "Product", ["name", "price"], { createdBy: user.id });   // ADMIN: not "status"
can("manage", "all");                                                  // SUPER_ADMIN: every field

ability.can("update", subject("Product", p), "status");               // check one field
permittedFieldsOf(ability, "update", subject("Product", p), {         // list allowed fields
  fieldsFrom: rule => rule.fields || ALL_PRODUCT_FIELDS,
});
      `}</Code>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-muted-foreground">
            <th className="p-1">Product (owner)</th>
            {PRODUCT_FIELDS.map((f) => (
              <th key={f} className="p-1">
                {f}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {PRODUCTS.map((p) => {
            const fields = permittedFieldsOf(ability, "update", subject("Product", p), {
              fieldsFrom: (rule) => rule.fields || [...PRODUCT_FIELDS],
            });
            return (
              <tr key={p.id} className="border-t">
                <td className="p-1">
                  {p.name} <span className="text-xs text-muted-foreground">({findUserName(p.createdBy)})</span>
                </td>
                {PRODUCT_FIELDS.map((f) => (
                  <td key={f} className="p-1">
                    <input
                      defaultValue={String(p[f])}
                      readOnly={!fields.includes(f)}
                      className="w-full rounded border px-1 py-0.5 text-xs read-only:bg-muted read-only:text-muted-foreground"
                    />
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="text-xs text-muted-foreground">
        Be <b>Omar</b>: on his own products he can edit name and price but not status. Be <b>Sara</b>: everything. Doing this by
        hand in Step 2 would mean an extra rule per field.
      </p>
    </Example>
  );
}

// ---------------------------------------------------------------------------
// Example 7 · Server enforcement with ForbiddenError
// ---------------------------------------------------------------------------
function ServerExample() {
  const ability = useAppAbility();
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, startTransition] = useTransition();
  const run = (fn: () => Promise<ActionResult>) => startTransition(async () => setResult(await fn()));
  const roses = PRODUCTS[0];

  return (
    <Example level="Example 7 · Security" title="Server actions: ForbiddenError.throwUnlessCan">
      <Code>{`
"use server";
export async function deleteReviewAction(reviewId: string) {
  const ability = defineAbilityFor(await getCurrentUser());
  const review  = await db.review.find(reviewId);
  ForbiddenError.from(ability).throwUnlessCan("delete", subject("Review", review));  // throws 403-style error
  ...
}
      `}</Code>
      <div className="flex flex-wrap gap-2">
        {REVIEWS.map((r) => {
          const allowed = ability.can("delete", subject("Review", r));
          return (
            <button
              key={r.id}
              disabled={pending}
              onClick={() => run(() => deleteReviewAction(r.id))}
              className={allowed ? "rounded bg-rose-600 px-2 py-1 text-xs text-white" : "rounded border border-rose-600 dark:border-rose-400 px-2 py-1 text-xs text-rose-700 dark:text-rose-400"}>
              {allowed ? `Delete ${r.id}` : `😈 Delete ${r.id} anyway`}
            </button>
          );
        })}
        <button
          disabled={pending}
          onClick={() => run(() => updateProductFieldAction(roses.id, "status"))}
          className="rounded border px-2 py-1 text-xs">
          Change status of “{roses.name}” (field check)
        </button>
      </div>
      {result && <Callout tone={result.ok ? "info" : "bug"}>Server said: {result.message}</Callout>}
      <div className="flex gap-1">
        <Verdict allowed={ability.can("update", subject("Product", roses), "price")} label="price" />
        <Verdict allowed={ability.can("update", subject("Product", roses), "status")} label="status" />
        <span className="text-xs text-muted-foreground">← your field permissions on “{roses.name}”</span>
      </div>
    </Example>
  );
}
