import type { Metadata } from "next";
import { Suspense } from "react";
import { subject } from "@casl/ability";
import { getCurrentUser } from "@/features/authorization/demo/session";
import { DEMO_NOW, PRODUCTS } from "@/features/authorization/demo/data";
import { Callout, Code, Example } from "@/features/authorization/demo/components";
import { defineAbilityFor } from "@/features/authorization/casl/ability";
import { CaslProvider } from "@/features/authorization/casl/casl-react";
import CaslExamples from "./_components/casl-examples";

export const metadata: Metadata = { title: "CASL" };

export default function CaslPage() {
  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-semibold text-muted-foreground">Step 3</p>
        <h1 className="text-3xl font-bold">CASL: the standard library</h1>
        <p className="mt-2 text-muted-foreground">
          Steps 1 and 2 were hand-written so you can see how it works inside. In production you&apos;d usually reach for{" "}
          <a className="underline" href="https://casl.js.org/v7/en/guide/intro" target="_blank" rel="noreferrer">
            CASL
          </a>{" "}
          (<code>@casl/ability</code> + <code>@casl/react</code>). These are the <b>same rules as Step 2</b>, declared instead of
          coded. See <code>src/features/authorization/casl/ability.ts</code>.
        </p>
      </header>

      <Example level="Example 1 · Define abilities" title="can / cannot: rules as data">
        <Code>{`
export function defineAbilityFor(user: IUser | null) {
  const { can, cannot, build } = new AbilityBuilder<AppAbility>(createMongoAbility);

  can("read", "Product", { status: "published" });                 // everyone
  if (!user) return build();

  can("review", "Product", { status: "published" });                // custom action
  can("delete", "Review", { authorId: user.id, locked: false });    // ownership (ABAC)

  if (user.role === "ADMIN") {
    can("update", "Product", ["name", "price"], { createdBy: user.id }); // field-level!
    can("delete", "Review");                                       // any review
  }
  if (user.role === "SUPER_ADMIN") can("manage", "all");            // RBAC-style: everything

  cannot("review", "Product", { createdBy: user.id })               // cannot overrides can
    .because("You can't review a product you sell");                // human-readable reason
  return build();
}

ability.can("delete", subject("Review", review));  // → true / false
        `}</Code>
        <table className="w-full text-xs">
          <thead>
            <tr className="text-left text-muted-foreground">
              <th className="p-1">Step 2 (hand-written ABAC)</th>
              <th className="p-1">Step 3 (CASL)</th>
            </tr>
          </thead>
          <tbody className="[&_td]:border-t [&_td]:p-1 [&_td]:align-top">
            <tr>
              <td>Rule = function returning a boolean</td>
              <td>Rule = data: action + subject + Mongo-style conditions</td>
            </tr>
            <tr>
              <td>
                <code>can(user, &quot;review&quot;, &quot;delete&quot;, review)</code>
              </td>
              <td>
                <code>ability.can(&quot;delete&quot;, subject(&quot;Review&quot;, review))</code>
              </td>
            </tr>
            <tr>
              <td>Write your own reasons, field checks and DB filters</td>
              <td>
                Built in: <code>.because()</code>, field-level rules, <code>accessibleBy</code> (Prisma/Mongoose)
              </td>
            </tr>
            <tr>
              <td>Any logic you can write in TS</td>
              <td>Limited to what conditions can express (Mongo operators)</td>
            </tr>
          </tbody>
        </table>
      </Example>

      <Suspense fallback={<p>Loading…</p>}>
        <CaslLoader />
      </Suspense>

      <Example level="Summary" title="Hand-written or CASL?">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <b>Hand-written RBAC</b> (Step 1): a few roles and coarse permissions. There&apos;s nothing to install, and it&apos;s
            perfectly fine for many apps.
          </li>
          <li>
            <b>CASL</b>: once you need ownership or state rules in many places, field-level permissions, permission-aware DB queries,
            or the same rules on the server and the client.
          </li>
          <li>
            <b>Beyond:</b> rules managed outside the code (Permit.io, Cerbos, OPA) or relationship-based access like Google Docs
            sharing (OpenFGA, SpiceDB).
          </li>
        </ul>
      </Example>
    </div>
  );
}

async function CaslLoader() {
  const user = await getCurrentUser();
  // A real app: defineAbilityFor(user), which uses the current time. The demo uses its fixed clock.
  const ability = defineAbilityFor(user, DEMO_NOW);

  // ---- server-rendered examples, passed into the client component as slots ----
  const rulesExample = (
    <Example level="Example 2 · Server → client" title="The rules are JSON: build on the server, ship to the browser">
      <p>
        These are the rules for <b>{user ? `${user.firstName} (${user.role})` : "a guest"}</b>, exactly as the server sent them.
        The browser rebuilds the same ability with <code>createMongoAbility(rules)</code>, so the client and server can&apos;t
        disagree.
      </p>
      <Code lang="json">{JSON.stringify(ability.rules, null, 2)}</Code>
    </Example>
  );

  const visible = PRODUCTS.filter((p) => ability.can("read", subject("Product", p)));
  const listExample = (
    <Example level="Example 6 · Secure reads" title="Filter lists on the SERVER">
      <Code>{`
// Server Component: hidden rows never leave the server
const ability = defineAbilityFor(await getCurrentUser());
const products = allProducts.filter(p => ability.can("read", subject("Product", p)));

// With a real DB, CASL builds the WHERE clause from the same rules (@casl/prisma):
const products = await prisma.product.findMany({ where: accessibleBy(ability).ofType("Product") });
      `}</Code>
      <ul className="divide-y rounded-lg border">
        {visible.map((p) => (
          <li key={p.id} className="flex justify-between p-2">
            {p.name} <span className="text-xs text-muted-foreground">{p.status}</span>
          </li>
        ))}
      </ul>
      <Callout>
        Unlike the client-side filters in Steps 1–2, the hidden products aren&apos;t in this list&apos;s HTML. (
        <code>@casl/prisma</code> isn&apos;t installed here because the demo has no database.)
      </Callout>
    </Example>
  );

  return (
    <CaslProvider rules={ability.rules}>
      <CaslExamples rulesExample={rulesExample} listExample={listExample} />
    </CaslProvider>
  );
}
