import { Suspense } from "react";
import DemoNav from "./_components/demo-nav";
import { getCurrentUser } from "@/features/authorization/demo/session";
import { DEMO_USERS } from "@/features/authorization/demo/data";
import { switchPersonaAction } from "@/features/authorization/demo/actions";
import { cn } from "@/lib/utils";

export default function AuthorizationLayout({ children }: LayoutProps<"/authorization">) {
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-4xl space-y-6 bg-background px-4 pt-20 pb-16 text-foreground",
        // Inline <code> (not code blocks): a subtle pill that is readable in light and dark mode
        "[&_:not(pre)>code]:rounded [&_:not(pre)>code]:bg-muted [&_:not(pre)>code]:px-1.5 [&_:not(pre)>code]:py-0.5",
        "[&_:not(pre)>code]:font-mono [&_:not(pre)>code]:text-[0.85em] [&_:not(pre)>code]:text-foreground",
      )}>
      <DemoNav />

      {/* With Cache Components, reading the cookie/session must be inside <Suspense>. */}
      <Suspense fallback={<div className="h-20 rounded-xl border bg-muted/50" />}>
        <PersonaSwitcher />
      </Suspense>

      {children}
    </div>
  );
}

async function PersonaSwitcher() {
  const current = await getCurrentUser();
  const personas = [{ id: "guest", label: "Guest (logged out)" }, ...DEMO_USERS.map((u) => ({ id: u.id, label: `${u.firstName} · ${u.role}` }))];

  return (
    <form action={switchPersonaAction} className="rounded-xl border border-dashed border-border bg-muted/50 p-4">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        Demo: act as… <span className="normal-case font-normal">(stands in for logging in)</span>
      </p>
      <div className="flex flex-wrap gap-2">
        {personas.map((p) => {
          const active = (current?.id ?? "guest") === p.id;
          return (
            <button
              key={p.id}
              name="personaId"
              value={p.id}
              className={cn(
                "cursor-pointer rounded-full border px-3 py-1 text-sm transition",
                active ? "border-primary bg-primary text-primary-foreground" : "bg-card text-card-foreground hover:bg-muted",
              )}>
              {p.label}
            </button>
          );
        })}
      </div>
      {current && (
        <p className="mt-2 text-xs text-muted-foreground">
          Attributes → id: <b>{current.id}</b>, role: <b>{current.role}</b>, emailVerified: <b>{String(current.emailVerified)}</b>
        </p>
      )}
    </form>
  );
}
