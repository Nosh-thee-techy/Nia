"use client";

import { useSyncExternalStore } from "react";
import { getDemoServerSnapshot, getDemoSnapshot, subscribeDemo } from "@/lib/demo-store";

export function useDemoState() {
  return useSyncExternalStore(subscribeDemo, getDemoSnapshot, getDemoServerSnapshot);
}
