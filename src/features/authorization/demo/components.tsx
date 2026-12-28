/**
 * Small presentational helpers shared by the demo pages. They contain NO
 * authorization logic.
 *
 * Colours use the project's shadcn theme tokens (bg-card, text-muted-foreground…)
 * with explicit `dark:` variants, so the pages read well in light AND dark mode.
 */
import type { CSSProperties, ReactNode } from "react";
import { highlight } from "sugar-high";
import { cn } from "@/lib/utils";

export function Example({ level, title, children }: { level: string; title: string; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-border bg-card p-5 text-card-foreground shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{level}</p>
      <h2 className="mb-3 text-lg font-semibold">{title}</h2>
      <div className="space-y-3 text-sm leading-relaxed">{children}</div>
    </section>
  );
}

/**
 * Syntax highlighting via `sugar-high`: tiny and synchronous, so it works in
 * Server AND Client Components (the example files are "use client").
 * It wraps tokens in <span>s coloured through the --sh-* CSS variables below
 * (a GitHub-dark-like palette, since code blocks are always dark).
 */
const CODE_THEME = {
  "--sh-keyword": "#ff7b72",
  "--sh-string": "#a5d6ff",
  "--sh-class": "#ffa657",
  "--sh-entity": "#d2a8ff",
  "--sh-property": "#79c0ff",
  "--sh-identifier": "#e6edf3",
  "--sh-jsxliterals": "#e6edf3",
  "--sh-sign": "#8b949e",
  "--sh-comment": "#8b949e",
} as CSSProperties;

export function Code({ children, lang = "typescript" }: { children: string; lang?: "typescript" | "json" }) {
  // Safe: highlight() HTML-escapes the source; it only adds its own <span> tags.
  const html = highlight(children.trim(), { lang });
  return (
    <pre
      style={CODE_THEME}
      className="overflow-x-auto rounded-lg border border-zinc-800 bg-zinc-950 p-3 font-mono text-xs leading-relaxed text-zinc-100 [&_.sh__token--comment]:italic">
      <code dangerouslySetInnerHTML={{ __html: html }} />
    </pre>
  );
}

export function Verdict({ allowed, label }: { allowed: boolean; label: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
        allowed
          ? "bg-emerald-50 text-emerald-800 ring-emerald-600/30 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/30"
          : "bg-rose-50 text-rose-800 ring-rose-600/30 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-400/30",
      )}>
      {allowed ? "✓" : "✗"} {label}
    </span>
  );
}

export function Callout({ tone = "info", children }: { tone?: "info" | "warn" | "bug"; children: ReactNode }) {
  return (
    <div
      className={cn(
        "rounded-lg border p-3 text-sm",
        tone === "info" && "border-sky-300 bg-sky-50 text-sky-950 dark:border-sky-400/30 dark:bg-sky-500/10 dark:text-sky-100",
        tone === "warn" && "border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-100",
        tone === "bug" && "border-rose-300 bg-rose-50 text-rose-950 dark:border-rose-400/30 dark:bg-rose-500/10 dark:text-rose-100",
      )}>
      {children}
    </div>
  );
}
