import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Authorization: RBAC vs ABAC" };

export default function AuthorizationOverviewPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold">Authorization: RBAC vs ABAC</h1>
        <p className="mt-2 text-muted-foreground">
          <b>Authentication</b> answers <i>&quot;who are you?&quot;</i>. <b>Authorization</b> answers{" "}
          <i>&quot;what are you allowed to do?&quot;</i>. These pages show three ways to answer the second question, from worst to most
          powerful. Use the persona switcher above to see each one change.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card href="/authorization/naive" step="Step 0" title="Naive if-checks">
          <code>if (user.role === &quot;ADMIN&quot;)</code> scattered across components. It works, until it doesn&apos;t.
        </Card>
        <Card href="/authorization/rbac" step="Step 1" title="RBAC">
          Users have <b>roles</b>, roles have <b>permissions</b>. Components ask about permissions, never about roles.
        </Card>
        <Card href="/authorization/abac" step="Step 2" title="ABAC">
          Decisions use <b>attributes</b> of the user, the resource and the environment: ownership, status, time and more.
        </Card>
        <Card href="/authorization/casl" step="Step 3" title="CASL">
          The standard library: the same rules <b>declared as data</b>, with reasons, field-level rules and server→client sharing.
        </Card>
      </div>

      <table className="w-full overflow-hidden rounded-xl border text-sm">
        <thead className="bg-muted text-left">
          <tr>
            <th className="p-2"></th>
            <th className="p-2">RBAC</th>
            <th className="p-2">ABAC</th>
          </tr>
        </thead>
        <tbody className="[&_td]:border-t [&_td]:p-2 [&_td]:align-top">
          <tr>
            <td className="font-medium">Question it answers</td>
            <td>Can this <b>role</b> do this action on this <b>type</b>?</td>
            <td>Can this <b>user</b> do this action on <b>this specific item</b>, right <b>now</b>?</td>
          </tr>
          <tr>
            <td className="font-medium">Example</td>
            <td>Admins can delete products.</td>
            <td>Admins can delete products <i>they created</i> that are still <i>drafts</i>.</td>
          </tr>
          <tr>
            <td className="font-medium">Needs the resource?</td>
            <td>No: <code>hasPermission(user, &quot;products:delete&quot;)</code></td>
            <td>Yes: <code>can(user, &quot;product&quot;, &quot;delete&quot;, product)</code></td>
          </tr>
          <tr>
            <td className="font-medium">Strengths</td>
            <td>Simple, easy to audit (&quot;what can an admin do?&quot;), fast, fits in a JWT.</td>
            <td>Expresses ownership, state, time and context. One rule replaces many roles.</td>
          </tr>
          <tr>
            <td className="font-medium">Weaknesses</td>
            <td>Can&apos;t express &quot;own&quot;. Leads to role explosion (EDITOR_OF_OWN_DRAFTS…).</td>
            <td>Harder to audit and test. Needs the data loaded before every check.</td>
          </tr>
          <tr>
            <td className="font-medium">Use it when</td>
            <td>Access depends only on <i>job function</i>: dashboards, admin panels, internal tools.</td>
            <td>Access depends on <i>relationships or state</i>: user-generated content, multi-tenant apps, workflows.</td>
          </tr>
        </tbody>
      </table>

      <p className="text-sm text-muted-foreground">
        In practice most apps start with RBAC and add ABAC rules where they need them. The ABAC policy in this demo still uses the role
        as one of its attributes.
      </p>
    </div>
  );
}

function Card({ href, step, title, children }: { href: string; step: string; title: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="block rounded-xl border bg-card text-card-foreground p-4 shadow-sm transition hover:shadow-md">
      <p className="text-xs font-semibold uppercase text-muted-foreground">{step}</p>
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{children}</p>
    </Link>
  );
}
