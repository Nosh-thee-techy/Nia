"use server";

import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { getPrisma } from "@/lib/db";
import { run } from "@/lib/action";
import { GUIDE_IDS, parseGuideState } from "@/lib/guides";

const dismissalSchema = z.object({
  v: z.literal(1).optional(),
  dismissed: z.record(z.string(), z.boolean()).optional(),
});

export async function getGuideDismissals() {
  return run(async () => {
    const user = await requireUser();
    return parseGuideState(user.guideDismissals);
  });
}

export async function saveGuideDismissals(input: unknown) {
  return run(async () => {
    const data = dismissalSchema.parse(input);
    const dismissed: Record<string, boolean> = {};
    for (const id of GUIDE_IDS) {
      if (data.dismissed?.[id]) dismissed[id] = true;
    }
    const user = await requireUser();
    const next = parseGuideState({
      dismissed: { ...parseGuideState(user.guideDismissals).dismissed, ...dismissed },
    });
    await getPrisma().user.update({
      where: { id: user.id },
      data: { guideDismissals: next },
    });
    return next;
  });
}

export async function resetGuideDismissals() {
  return run(async () => {
    const user = await requireUser();
    const next = parseGuideState({ dismissed: {} });
    await getPrisma().user.update({
      where: { id: user.id },
      data: { guideDismissals: next },
    });
    return next;
  });
}
