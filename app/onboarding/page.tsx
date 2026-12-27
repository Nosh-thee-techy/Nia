import { auth } from "@clerk/nextjs/server";
import { OnboardingFlow } from "@/components/onboarding/flow";
import { isClerkConfigured, isLocalDemo } from "@/lib/demo-mode";

export default async function OnboardingPage() {
  if (isLocalDemo()) return <OnboardingFlow demo />;
  if (isClerkConfigured()) {
    const session = await auth();
    if (!session.userId) return <OnboardingFlow demo />;
  }
  return <OnboardingFlow demo={false} />;
}
