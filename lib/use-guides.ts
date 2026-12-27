"use client";

import { useEffect, useSyncExternalStore } from "react";
import { getGuideDismissals, resetGuideDismissals, saveGuideDismissals } from "@/app/actions/guides";
import {
  dismissGuide,
  getGuideViewServerSnapshot,
  getGuideViewSnapshot,
  mergeRemoteGuides,
  resetGuides,
  subscribeGuides,
} from "@/lib/guide-store";
import type { GuideId } from "@/lib/guides";

let syncStarted = false;

export function useGuideView() {
  return useSyncExternalStore(subscribeGuides, getGuideViewSnapshot, getGuideViewServerSnapshot);
}

export function useGuideSync() {
  useEffect(() => {
    if (syncStarted) return;
    syncStarted = true;
    void getGuideDismissals().then((result) => {
      if (result.ok) mergeRemoteGuides(result.data);
    });
  }, []);
}

export async function persistGuideDismissal(id: GuideId | "all") {
  const next = dismissGuide(id);
  void saveGuideDismissals(next);
  return next;
}

export async function persistGuideReset() {
  const next = resetGuides();
  void resetGuideDismissals();
  return next;
}
