"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, LayoutGrid, PenLine, Settings, Sunrise } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { CoachNiaAvatar } from "@/components/coach-nia/avatar";
import { cn } from "@/lib/utils";

const items = [
  { href: "/today", label: "Today", icon: Sunrise },
  { href: "/plan/mood-board", label: "Plan", icon: LayoutGrid },
  { href: "/journal", label: "Journal", icon: PenLine },
  { href: "/review", label: "Review", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings },
] as const;

function isActive(pathname: string, href: string) {
  if (href.startsWith("/plan")) {
    return pathname.startsWith("/plan");
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[240px] flex-col bg-plum px-4 py-6 lg:flex">
      <Logo href="/today" tone="cream" />
      <nav className="mt-8 flex flex-1 flex-col gap-2" aria-label="Primary">
        {items.map((item) => {
          const active = isActive(pathname, item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex h-11 items-center gap-3 rounded-pill px-4 text-sm",
                active ? "bg-butter text-plum" : "text-cream/70",
              )}
            >
              <Icon className="size-5" strokeWidth={1.8} />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="rounded-card bg-cream/10 p-4">
        <div className="flex items-center gap-3">
          <CoachNiaAvatar size={40} />
          <div>
            <p className="font-display text-base text-cream">Coach Nia</p>
            <p className="text-xs text-cream/70">Here when you need me.</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
