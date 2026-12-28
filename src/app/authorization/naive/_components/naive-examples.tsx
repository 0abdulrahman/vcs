"use client";

/**
 * ❌ ANTI-PATTERN ON PURPOSE.
 * Every component below checks roles with its own inline `if`. Read it,
 * then compare it with the RBAC and ABAC pages.
 */
import type { IUser } from "@/features/user/types/user";
import { DEMO_NOW, PRODUCTS, REVIEWS, findUserName } from "@/features/authorization/demo/data";
import { Callout, Code, Example, Verdict } from "@/features/authorization/demo/components";

export default function NaiveExamples({ user }: { user: IUser | null }) {
  return (
    <div className="space-y-6">
      {/* ------------------------------------------------------------------ */}
      <Example level="Example 1 · Looks fine" title="Show the “Add product” button to admins">
        <Code>{`
{(user?.role === "ADMIN" || user?.role === "SUPER_ADMIN") && <button>Add product</button>}
        `}</Code>
        {(user?.role === "ADMIN" || user?.role === "SUPER_ADMIN") && (
          <button className="rounded-md bg-primary px-3 py-1.5 text-primary-foreground">+ Add product</button>
        )}
        <p>Simple and readable. So far there&apos;s no problem.</p>
      </Example>

      {/* ------------------------------------------------------------------ */}
      <Example level="Example 2 · Duplication → bugs" title="The same rule, written again in another component">
        <p>
          Months later, someone writes the product card and needs the same rule. They write it from memory and{" "}
          <b>forget SUPER_ADMIN</b>:
        </p>
        <Code>{`
// product-card.tsx (written by a different developer)
{user?.role === "ADMIN" && <button>Delete</button>}
        `}</Code>
        <ul className="divide-y rounded-lg border">
          {PRODUCTS.slice(0, 2).map((product) => (
            <li key={product.id} className="flex items-center justify-between p-2">
              {product.name}
              {user?.role === "ADMIN" && <button className="text-rose-600 dark:text-rose-400">Delete</button>}
            </li>
          ))}
        </ul>
        <Callout tone="bug">
          🐞 Switch to <b>Sara · SUPER_ADMIN</b>. She can add products (Example 1) but can&apos;t delete them, because the two
          components disagree. Nothing warns you about it.
        </Callout>
      </Example>

      {/* ------------------------------------------------------------------ */}
      <Example level="Example 3 · Conditions keep growing" title="“Users can delete their own reviews, unless locked”">
        <p>Roles are no longer enough, so the condition grows. It also has to be copied into the API or server action:</p>
        <Code>{`
const canDelete =
  user?.role === "ADMIN" ||
  user?.role === "SUPER_ADMIN" ||
  (user?.id === review.authorId && !review.locked);

const canEdit =
  user?.id === review.authorId &&
  !review.locked &&
  Date.now() - new Date(review.createdAt).getTime() < 24 * 60 * 60 * 1000;
        `}</Code>
        <ul className="divide-y rounded-lg border">
          {REVIEWS.map((review) => {
            const canDelete =
              user?.role === "ADMIN" || user?.role === "SUPER_ADMIN" || (user?.id === review.authorId && !review.locked);
            const canEdit =
              user?.id === review.authorId &&
              !review.locked &&
              DEMO_NOW.getTime() - new Date(review.createdAt).getTime() < 24 * 60 * 60 * 1000;
            return (
              <li key={review.id} className="flex flex-wrap items-center justify-between gap-2 p-2">
                <span>
                  “{review.body}” <span className="text-muted-foreground">by {findUserName(review.authorId)}</span>
                </span>
                <span className="flex gap-1">
                  <Verdict allowed={canEdit} label="edit" />
                  <Verdict allowed={canDelete} label="delete" />
                </span>
              </li>
            );
          })}
        </ul>
      </Example>

      {/* ------------------------------------------------------------------ */}
      <Example level="Summary" title="What's wrong with plain conditions?">
        <ol className="list-decimal space-y-2 pl-5">
          <li>
            <b>Duplication.</b> The same rule lives in the button, the page, the server action and the API, and the copies drift apart
            (Example 2).
          </li>
          <li>
            <b>Change is expensive.</b> &quot;Add a MODERATOR role&quot; means searching the codebase for{" "}
            <code>role ===</code> and editing every match. Miss one and you get a bug or a security hole.
          </li>
          <li>
            <b>Business rules are hidden.</b> The product owner asks &quot;what exactly can an ADMIN do?&quot; and nobody can answer
            without reading every file.
          </li>
          <li>
            <b>Mixed concerns.</b> Components know about roles, ownership, locks and time limits. UI code becomes policy code.
          </li>
          <li>
            <b>Hard to test.</b> The rules are buried in JSX, so you can&apos;t unit-test &quot;authors can edit within 24h&quot;
            on its own.
          </li>
          <li>
            <b>Inconsistent defaults.</b> Some checks fail closed, others fail open, and guests (<code>user === null</code>) get
            handled differently everywhere.
          </li>
        </ol>
        <Callout>
          The fix: move every rule into <b>one policy module</b> and give components a single question to ask:{" "}
          <i>&quot;can I?&quot;</i>. RBAC does this for role-based rules. ABAC does it for rules that need data.
        </Callout>
      </Example>
    </div>
  );
}
