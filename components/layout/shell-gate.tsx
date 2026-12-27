"use client";

import { usePathname } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";

const AUTH_PREFIXES = ["/sign-in", "/sign-up"];

function isPublicShare(pathname: string) {
  if (!pathname.startsWith("/plan/")) return false;
  const rest = pathname.slice("/plan/".length);
  return rest.length > 0 && !["mood-board", "goals", "share"].includes(rest);
}

function usesShell(pathname: string) {
  if (pathname === "/") return false;
  if (pathname === "/onboarding") return false;
  if (AUTH_PREFIXES.some((prefix) => pathname.startsWith(prefix))) return false;
  if (isPublicShare(pathname)) return false;
  return true;
}

export function ShellGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (!usesShell(pathname)) {
    return <>{children}</>;
  }
  return <AppShell>{children}</AppShell>;
}
