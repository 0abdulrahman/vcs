"use client";

import { useState, useTransition, type ReactNode } from "react";
import { PRODUCTS, REVIEWS, findUserName } from "@/features/authorization/demo/data";
import { Callout, Code, Example, Verdict } from "@/features/authorization/demo/components";
import { Can, usePermission } from "@/features/authorization/rbac/rbac-react";
import type { Permission } from "@/features/authorization/rbac/rbac";
import { deleteProductAction, type ActionResult } from "@/features/authorization/rbac/actions";

// Example 2: nav items declare the permission they need.
const NAV_ITEMS: { label: string; permission: Permission }[] = [
  { label: "Products", permission: "products:view" },
  { label: "Drafts", permission: "products:view-drafts" },
  { label: "Categories", permission: "categories:view" },
  { label: "Users", permission: "users:view" },
  { label: "Roles & permissions", permission: "users:change-role" },
];

export default function RbacExamples({ serverExample }: { serverExample: ReactNode }) {
  return (
    <div className="space-y-6">
      {/* ---------------------------------------------------------------- */}
      <Example level="Example 1 · Easy" title="Show or hide a button with <Can>">
        <Code>{`
<Can permission="products:create">
  <button>+ Add product</button>
</Can>
        `}</Code>
        <Can permission="products:create" fallback={<p className="text-muted-foreground">(no button: missing products:create)</p>}>
          <button className="rounded-md bg-primary px-3 py-1.5 text-primary-foreground">+ Add product</button>
        </Can>
        <p>
          Compare with Step 0: the component has no idea which roles exist. Adding a MODERATOR role means editing{" "}
          <code>rbac.ts</code> and nothing else.
        </p>
      </Example>

      {/* ---------------------------------------------------------------- */}
      <Example level="Example 2 · Data-driven" title="Filter a navigation menu">
        <Code>{`
const NAV_ITEMS = [
  { label: "Drafts", permission: "products:view-drafts" },
  { label: "Users",  permission: "users:view" },
  ...
];
NAV_ITEMS.filter(item => hasPermission(user, item.permission))
        `}</Code>
        <NavMenu />
      </Example>

      {/* ---------------------------------------------------------------- */}
      <Example level="Example 3 · Hook" title="Use usePermission() to change behaviour, not only visibility">
        <ProductTable />
      </Example>

      {/* Example 4 was rendered by a Server Component (see page.tsx) */}
      {serverExample}

      {/* ---------------------------------------------------------------- */}
      <Example level="Example 5 · Security" title="The server enforces it too (UI hiding is NOT security)">
        <ServerEnforcementDemo />
      </Example>

      {/* ---------------------------------------------------------------- */}
      <Example level="Example 6 · The limit" title="Where RBAC breaks: “users can delete THEIR OWN review”">
        <p>
          A permission is about a <b>type</b> of thing, not one specific item. <code>reviews:delete</code> means <i>every</i>{" "}
          review. To let Ali delete only his own reviews, you end up writing:
        </p>
        <Code>{`
// a new permission AND an if-statement… we're back to Step 0
const canDelete =
  hasPermission(user, "reviews:delete") ||
  (hasPermission(user, "reviews:delete-own") && review.authorId === user.id && !review.locked);
        `}</Code>
        <OwnReviewsLimit />
        <Callout tone="warn">
          Signs you&apos;ve outgrown RBAC: permission names like <code>*-own</code> or <code>*-if-draft</code>, roles like{" "}
          <code>EDITOR_OF_REGION_EG</code> (<b>role explosion</b>), or <code>if</code>s next to every <code>hasPermission</code>.
          That&apos;s the job ABAC was made for. Go to Step 2.
        </Callout>
      </Example>
    </div>
  );
}

function NavMenu() {
  // Hooks can't be called in a loop, so each item gets its own component.
  return (
    <div className="flex flex-wrap gap-2">
      {NAV_ITEMS.map((item) => (
        <NavLink key={item.label} {...item} />
      ))}
    </div>
  );
}

function NavLink({ label, permission }: { label: string; permission: Permission }) {
  const allowed = usePermission(permission);
  if (!allowed) return null;
  return <span className="rounded-md border px-3 py-1">{label}</span>;
}

function ProductTable() {
  const canUpdate = usePermission("products:update");
  const canSeeDrafts = usePermission("products:view-drafts");
  const visible = PRODUCTS.filter((p) => p.status === "published" || canSeeDrafts);

  return (
    <>
      <Code>{`
const canUpdate    = usePermission("products:update");
const canSeeDrafts = usePermission("products:view-drafts");
<input readOnly={!canUpdate} ... />
      `}</Code>
      <ul className="divide-y rounded-lg border">
        {visible.map((p) => (
          <li key={p.id} className="flex items-center justify-between gap-2 p-2">
            <span>
              {p.name} <span className="text-xs text-muted-foreground">({p.status})</span>
            </span>
            <input
              defaultValue={p.price}
              readOnly={!canUpdate}
              className="w-24 rounded border px-2 py-1 read-only:bg-muted read-only:text-muted-foreground"
            />
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">
        USER: read-only prices, no drafts. ADMIN: editable prices, sees drafts. Note that ADMIN can edit <i>Sara&apos;s</i> product
        too. RBAC can&apos;t say &quot;only your own products&quot;.
      </p>
      <Callout tone="warn">
        ⚠️ Filtering drafts <i>in a client component</i> only hides them, because the rows were already sent to the browser. For
        real reads, filter on the server: <code>{`where: hasPermission(user, "products:view-drafts") ? {} : { status: "published" }`}</code>.
      </Callout>
    </>
  );
}

function ServerEnforcementDemo() {
  const canDelete = usePermission("products:delete");
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, startTransition] = useTransition();

  const callAction = () => startTransition(async () => setResult(await deleteProductAction("p1")));

  return (
    <>
      <Code>{`
"use server";
export async function deleteProductAction(id: string) {
  const user = await getCurrentUser();             // from the session, never from the client
  if (!hasPermission(user, "products:delete"))    // the SAME function the UI uses
    return { ok: false, message: "403 Forbidden" };
  await db.product.delete({ where: { id } });
}
      `}</Code>
      <div className="flex flex-wrap gap-2">
        <Can permission="products:delete">
          <button onClick={callAction} disabled={pending} className="rounded-md bg-rose-600 px-3 py-1.5 text-white">
            Delete “Red Roses” (normal UI)
          </button>
        </Can>
        {!canDelete && (
          <button onClick={callAction} disabled={pending} className="rounded-md border border-rose-600 dark:border-rose-400 px-3 py-1.5 text-rose-700 dark:text-rose-400">
            😈 Call the action anyway (like a hacker with DevTools)
          </button>
        )}
      </div>
      {result && <Callout tone={result.ok ? "info" : "bug"}>Server said: {result.message}</Callout>}
    </>
  );
}

function OwnReviewsLimit() {
  const canDeleteAny = usePermission("reviews:delete");
  return (
    <ul className="divide-y rounded-lg border">
      {REVIEWS.map((r) => (
        <li key={r.id} className="flex items-center justify-between p-2">
          <span>
            “{r.body}” <span className="text-muted-foreground">by {findUserName(r.authorId)}</span>
          </span>
          <Verdict allowed={canDeleteAny} label="delete" />
        </li>
      ))}
    </ul>
  );
}
