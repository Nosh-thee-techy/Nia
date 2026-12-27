"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, LayoutGrid, PenLine, Sunrise } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/today", label: "Today", icon: Sunrise },
  { href: "/plan/mood-board", label: "Plan", icon: LayoutGrid },
  { href: "/journal", label: "Journal", icon: PenLine },
  { href: "/review", label: "Review", icon: BarChart3 },
] as const;

function isActive(pathname: string, href: string) {
  if (href.startsWith("/plan")) {
    return pathname.startsWith("/plan") && pathname !== "/plan/share";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-cream/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
      style={{ height: "calc(72px + env(safe-area-inset-bottom))" }}
      aria-label="Primary"
    >
      <ul className="mx-auto flex h-[72px] max-w-[1120px] items-center justify-around px-2">
        {items.map((item) => {
          const active = isActive(pathname, item.href);
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={cn(
                  "flex min-h-11 min-w-11 flex-col items-center justify-center gap-1 text-xs",
                  active ? "text-plum" : "text-ink/50",
                )}
              >
                <Icon className="size-5" strokeWidth={1.8} />
                <span>{item.label}</span>
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    active ? "bg-butter" : "bg-transparent",
                  )}
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
