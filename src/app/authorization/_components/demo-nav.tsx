"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/authorization", label: "Overview" },
  { href: "/authorization/naive", label: "0 · Naive if-checks" },
  { href: "/authorization/rbac", label: "1 · RBAC" },
  { href: "/authorization/abac", label: "2 · ABAC" },
  { href: "/authorization/casl", label: "3 · CASL" },
] as const;

export default function DemoNav() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-wrap gap-2 text-sm">
      {LINKS.map((link) => {
        const active = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "rounded-md border px-3 py-1.5 font-medium transition-colors",
              active
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-card-foreground hover:bg-muted",
            )}>
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
