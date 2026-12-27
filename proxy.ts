import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const clerkConfigured = Boolean(
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY,
);

const isPublic = createRouteMatcher([
  "/",
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/plan/:shareId",
  "/onboarding",
  "/today",
  "/journal",
  "/review",
  "/settings",
  "/plan/mood-board(.*)",
  "/plan/goals(.*)",
  "/plan/share(.*)",
  "/api/agent/coach",
  "/api/agent/goal-breakdown",
  "/api/analytics",
  "/api/journal/transcribe",
  "/api/webhooks/clerk",
  "/manifest.json",
  "/sw.js",
  "/icon",
  "/apple-icon",
  "/opengraph-image",
  "/twitter-image",
]);

export default clerkConfigured
  ? clerkMiddleware(async (auth, request) => {
      if (!isPublic(request)) {
        const session = await auth();
        if (!session.userId) {
          return session.redirectToSignIn();
        }
      }
    })
  : function proxy() {
      return NextResponse.next();
    };

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
