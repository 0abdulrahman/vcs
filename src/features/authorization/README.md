# Authorization: RBAC & ABAC (teaching module)

Run `npm run dev` and open **`/authorization`**. The pages don't need a login. Use the persona switcher at the top to become Guest, Sara (SUPER_ADMIN), Omar (ADMIN), Ali (USER) or Nour (USER with an unverified email).

| Step | Route                   | Code                                                                       |
| ---- | ----------------------- | -------------------------------------------------------------------------- |
| 0    | `/authorization/naive`  | `src/app/authorization/naive/_components/naive-examples.tsx` (anti-pattern) |
| 1    | `/authorization/rbac`   | `src/features/authorization/rbac/` (`rbac.ts`, `rbac-react.tsx`, `actions.ts`) |
| 2    | `/authorization/abac`   | `src/features/authorization/abac/` (`abac.ts`, `abac-react.tsx`, `actions.ts`) |
| 3    | `/authorization/casl`   | `src/features/authorization/casl/` (`ability.ts`, `casl-react.tsx`, `actions.ts`) |
| demo | (shared fake app)       | `src/features/authorization/demo/` (mock users and data, cookie "session") |

`rbac/` and `abac/` are **independent**: neither imports the other, so you can teach them separately.

---

## 1. The problem: plain conditions

```tsx
{(user?.role === "ADMIN" || user?.role === "SUPER_ADMIN") && <button>Add</button>}  // file A
{user?.role === "ADMIN" && <button>Delete</button>}                                 // file B: forgot SUPER_ADMIN 🐞
```

What's missing:

1. **A single source of truth.** The same rule is copied into buttons, pages, server actions and APIs, and the copies drift apart.
2. **Cheap change.** "Add a MODERATOR role" means searching for every `role ===` in the codebase.
3. **Auditability.** "What can an ADMIN do?" can only be answered by reading the whole codebase.
4. **Separation of concerns.** UI components end up holding business and security rules.
5. **Testability.** Rules buried in JSX can't be unit-tested.
6. **Consistent defaults.** Each check handles guests (`null`) and unknown roles in its own way.

**The fix both systems share:** move every rule into one policy module, and give the rest of the app one question to ask: **"can I?"**

## 2. RBAC: Role-Based Access Control

`User → Role → Permissions`. Permissions are `resource:action` strings. Roles are bundles of permissions. Roles can inherit (SUPER_ADMIN ⊇ ADMIN ⊇ USER). Anything not listed is denied.

```ts
hasPermission(user, "products:delete"); // no resource needed
```

**Use it when** access depends only on **job function**: admin panels, dashboards, internal tools, route-level gating. It's simple, fast, fits in a JWT, and is easy to audit (see the generated permission matrix).

**It breaks when** the answer depends on **which item** it is: "your own review", "drafts only", "within 24 hours". You start inventing `reviews:delete-own` and writing `if`s next to `hasPermission`, which is Step 0 again, or you create roles per situation (**role explosion**).

## 3. ABAC: Attribute-Based Access Control

The decision is a function of attributes of the **subject** (user), the **resource**, and the **environment** (time, IP…). This is the model in NIST SP 800-162.

```ts
can(user, "review", "delete", review); // the resource is REQUIRED (TypeScript enforces it)
```

**Use it when** access depends on **relationships or state**: ownership, status workflows, multi-tenancy (`user.orgId === doc.orgId`), time windows, verified accounts.

**Cost:** you must load the resource before checking, and the rules are harder to audit at a glance. Keep them pure so you can unit-test them (see the decision matrix in Example 7).

**In practice:** most apps use RBAC for the coarse rules and ABAC for the fine ones. In this demo the ABAC policy still reads `user.role`. In ABAC, role is just one attribute.

## 4. Rules that apply to BOTH

- **UI checks are not security.** `<Can>` and `usePermission` only hide buttons. Every server action, route handler and data read must check again. The demo has a "😈 call it anyway" button to prove the server refuses.
- **On the server, load data yourself.** Get the user from the session and the resource from the DB. Never trust either from the client.
- **Deny by default.** Unknown roles, missing rules and guests all get `false`.
- With **Cache Components** on, anything that reads the session/cookies must sit inside `<Suspense>`. That's why each page loads the user in a small async component inside a boundary.

## 5. Review of the previous implementations

**`rbac.ts`.** The idea is solid and it's the common pattern. Changes made here:
- Roles were `admin | moderator | user`, but this project's `IRole` is `SUPER_ADMIN | ADMIN | USER`. Roles are now typed from `IRole` with `satisfies Record<IRole, …>`, so a missing role or a mistyped permission fails to compile.
- `Permission` was derived from the policy values, so a typo in the map *became* a valid permission. Now there's an explicit `PERMISSIONS` list.
- Added role inheritance (no more copy-pasting USER's permissions into ADMIN), plus `assertPermission` for servers and the React `<Can>`/`usePermission` bindings.

**`abac.ts`.** This follows the widely shared hand-rolled pattern (role → resource → action → `boolean | fn`). That shape is really **RBAC with conditions** (hybrid), not pure ABAC, so say so in class. Issues fixed:
- `resource?` was optional. `hasPermission(user, "reviews", "update")` without the review silently returned `false` for users and `true` for admins. The same call meant different things. Now each action declares the data it needs, and TypeScript requires it.
- `==` was used in `update` and `===` in `delete`. Inconsistent.
- The generic was named `Object`, which shadows the global `Object`.
- `as const` on an object that already has a type annotation does nothing.
- There were no environment attributes. Now there's `env.now`, used by the 24h edit window.
- Rules were keyed by role first, so one rule had to be repeated per role. Now rules are keyed by resource/action, and the role is just one of the attributes a rule can read.

## 6. Libraries for production (Step 3: CASL)

The **standard library** for this in the React/JS world is **CASL** (`@casl/ability` and `@casl/react`, both installed, v7). Step 3 (`/authorization/casl`) declares the Step 2 rules again with CASL and adds what CASL gives you for free:

1. **Rules as data:** `can(action, subject, fields?, conditions)` with Mongo-style conditions. `cannot` overrides `can`.
2. **Server → client:** the server builds the ability and sends `ability.rules` (JSON). The client does `createMongoAbility(rules)`.
3. **`<Can I="delete" this={subject("Review", review)}>`** from `@casl/react`, plus `useAbility()`.
4. **Reasons:** `.because("…")` and `ability.relevantRuleFor(...)?.reason` explain *why* something is denied.
5. **Field-level permissions:** `can("update", "Product", ["name", "price"], …)` and `permittedFieldsOf(...)`.
6. **Secure reads:** filter on the server. With a DB, `accessibleBy(ability).ofType("Product")` from `@casl/prisma` (not installed: there's no DB).
7. **Server guard:** `ForbiddenError.from(ability).throwUnlessCan(...)`.

Notes for class:
- Because the `now` used for the 24h edit window is baked into the rules when they're built, build the ability **per request**.
- `subject("Review", obj)` tags the object with a hidden type property. A plain object has no type, so CASL needs it.
- Conditions can only express what Mongo operators can. Anything more exotic is easier in a hand-written ABAC function.

Short version:

```ts
import { AbilityBuilder, createMongoAbility } from "@casl/ability";

export function defineAbilityFor(user: IUser | null) {
  const { can, cannot, build } = new AbilityBuilder(createMongoAbility);

  can("read", "Product", { status: "published" });          // ABAC-style condition
  if (user?.role === "ADMIN") can("update", "Product", { createdBy: user.id });
  if (user?.role === "SUPER_ADMIN") can("manage", "all");   // RBAC-style
  if (user) can("delete", "Review", { authorId: user.id, locked: false });

  return build();
}
// ability.can("delete", subject("Review", review))   // `subject` is exported from "@casl/ability"
// React: wrap the tree in @casl/react's <AbilityProvider>, then
// <Can I="delete" this={subject("Review", review)}>…</Can>   or   const ability = useAbility();
// Reads: @casl/prisma / @casl/mongoose turn the same rules into a DB filter:
// prisma.review.findMany({ where: accessibleBy(ability).ofType("Review") })  // (Prisma needs createPrismaAbility)
```

(The snippet was checked against the CASL v7 docs at casl.js.org/v7. The docs disagree on whether `<AbilityProvider>` takes `value=` or `ability=`, so check the installed package's types.)

Steps 1–2 deliberately avoid a dependency so students can see how it works inside. Once they understand them, CASL in Step 3 reads naturally. For larger systems there are hosted or policy-as-code options too: Permit.io, Cerbos, OPA, and for relationship-based access (ReBAC, "Google Docs sharing") OpenFGA or SpiceDB.

## Suggested lesson flow

1. `/authorization/naive`: switch to Sara and show the bug in Example 2. Go through the "what's wrong" list.
2. `/authorization/rbac`: Examples 1–5 in order, then Example 6, the limit. Ask: "how would you let Ali delete only his own reviews?"
3. `/authorization/abac`: Example 1 answers that question. Then resource state → subject + resource → subject attributes (Ali vs Nour) → environment (time travel) → server enforcement → decision matrix and tests.
4. `/authorization/casl`: "the industry tool for this". Put Example 1 next to `abac.ts`, show the rules JSON changing per persona, then reasons (Nour, Omar, Sara) → field-level (Omar vs Sara) → server-side list filtering → `ForbiddenError`.
