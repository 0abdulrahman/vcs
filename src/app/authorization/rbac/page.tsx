import type { Metadata } from "next";
import { Suspense } from "react";
import { getCurrentUser } from "@/features/authorization/demo/session";
import { DEMO_USERS } from "@/features/authorization/demo/data";
import { Callout, Code, Example } from "@/features/authorization/demo/components";
import { getPermissions, hasPermission, PERMISSIONS } from "@/features/authorization/rbac/rbac";
import { RbacProvider } from "@/features/authorization/rbac/rbac-react";
import RbacExamples from "./_components/rbac-examples";
import type { IRole } from "@/features/user/types/user";

export const metadata: Metadata = { title: "RBAC" };

const ROLES: IRole[] = ["USER", "ADMIN", "SUPER_ADMIN"];

export default function RbacPage() {
  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-semibold text-muted-foreground">Step 1</p>
        <h1 className="text-3xl font-bold">RBAC: Role-Based Access Control</h1>
        <p className="mt-2 text-muted-foreground">
          <b>User → Role → Permissions.</b> All the rules live in one file (
          <code>src/features/authorization/rbac/rbac.ts</code>). Components ask <i>&quot;do I have <code>products:delete</code>?&quot;</i>{" "}
          and never ask <i>&quot;am I an admin?&quot;</i>.
        </p>
      </header>

      {/* This table is static (no session read), so it prerenders into the shell. */}
      <Example level="The policy" title="One map is the single source of truth">
        <Code>{`
const ROLE_PERMISSIONS = {
  USER:        ["products:view", "categories:view", "reviews:view", "reviews:create"],
  ADMIN:       ["products:create", "products:update", "products:delete", "reviews:delete", ...],
  SUPER_ADMIN: ["categories:delete", "users:change-role"],
} satisfies Record<IRole, readonly Permission[]>;

const ROLE_INHERITS = { USER: [], ADMIN: ["USER"], SUPER_ADMIN: ["ADMIN"] };
        `}</Code>
        <p>
          The <b>permission matrix</b> below is <i>generated</i> from that file. &quot;What can an ADMIN do?&quot; now has an
          answer you can read off a table:
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-left">
                <th className="p-1">Permission</th>
                {ROLES.map((r) => (
                  <th key={r} className="p-1 text-center">
                    {r}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PERMISSIONS.map((permission) => (
                <tr key={permission} className="border-t">
                  <td className="p-1 font-mono">{permission}</td>
                  {ROLES.map((r) => (
                    <td key={r} className="p-1 text-center">
                      {getPermissions(r).includes(permission) ? "✅" : "·"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-muted-foreground">
          SUPER_ADMIN only lists 2 permissions itself. It gets the rest by <b>inheriting</b> ADMIN, which inherits USER.
        </p>
      </Example>

      <Suspense fallback={<p>Loading…</p>}>
        <RbacLoader />
      </Suspense>
    </div>
  );
}

async function RbacLoader() {
  const user = await getCurrentUser();

  // Example 4 is rendered on the SERVER and passed into the client examples as a slot,
  // so the examples stay in order.
  const serverExample = (
      <Example level="Example 4 · Server component" title="Guard a whole section on the server">
        <Code>{`
// Server Component. The check runs on the server, so the hidden data never reaches the browser.
const user = await getCurrentUser();
if (!hasPermission(user, "users:view")) return <p>403: You can't see the user list</p>;
return <UserTable users={await db.users.findMany()} />;
        `}</Code>
        {hasPermission(user, "users:view") ? (
          <ul className="divide-y rounded-lg border">
            {DEMO_USERS.map((u) => (
              <li key={u.id} className="flex justify-between p-2">
                <span>
                  {u.firstName} <span className="text-muted-foreground">{u.email}</span>
                </span>
                <span className="font-mono text-xs">{u.role}</span>
              </li>
            ))}
          </ul>
        ) : (
          <Callout tone="warn">
            403: <b>{user?.role ?? "guest"}</b> doesn&apos;t have <code>users:view</code>. Because this check runs in a Server
            Component, the list isn&apos;t in this page&apos;s HTML. In a real app, where the users come from the DB, they never reach
            the browser at all. (In this demo the mock data is also bundled for the client examples, so focus on the pattern.)
          </Callout>
        )}
        <p className="text-xs text-muted-foreground">
          For a whole page, Next.js also has <code>forbidden()</code>, which renders a 403 page. It needs the experimental{" "}
          <code>authInterrupts</code> flag, so this demo doesn&apos;t use it.
        </p>
      </Example>
  );

  return (
    <RbacProvider user={user}>
      <RbacExamples serverExample={serverExample} />
    </RbacProvider>
  );
}
