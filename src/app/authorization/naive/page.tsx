import type { Metadata } from "next";
import { Suspense } from "react";
import { getCurrentUser } from "@/features/authorization/demo/session";
import NaiveExamples from "./_components/naive-examples";

export const metadata: Metadata = { title: "Naive if-checks" };

export default function NaivePage() {
  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-semibold text-muted-foreground">Step 0</p>
        <h1 className="text-3xl font-bold">The &quot;just use an if&quot; approach</h1>
        <p className="mt-2 text-muted-foreground">
          Every developer starts here: check <code>user.role</code> wherever you need it. Switch personas and see where it breaks.
        </p>
      </header>

      <Suspense fallback={<p>Loading…</p>}>
        <NaiveLoader />
      </Suspense>
    </div>
  );
}

async function NaiveLoader() {
  const user = await getCurrentUser();
  return <NaiveExamples user={user} />;
}
