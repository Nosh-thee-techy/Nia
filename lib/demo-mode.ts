export function isClerkConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
}

export function isLocalDemo() {
  return !isClerkConfigured() || !process.env.DATABASE_URL;
}

export function startPlanningHref() {
  return isClerkConfigured() ? "/sign-up" : "/onboarding";
}

export function signInHref() {
  return isClerkConfigured() ? "/sign-in" : "/today";
}
