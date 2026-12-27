import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";

export async function requireOnboardedUser() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || !process.env.DATABASE_URL) {
    return null;
  }
  try {
    const user = await requireUser();
    if (!user.onboardingComplete) redirect("/onboarding");
    return user;
  } catch {
    redirect("/sign-in");
  }
}

export async function requireSignedInUser() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || !process.env.DATABASE_URL) {
    return null;
  }
  return requireUser();
}
