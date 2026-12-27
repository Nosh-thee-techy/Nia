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
  "/api/webhooks/clerk",
  "/manifest.json",
  "/sw.js",
]);

const isPlanPrivate = createRouteMatcher([
  "/plan/mood-board(.*)",
  "/plan/goals(.*)",
  "/plan/share(.*)",
]);

export default clerkConfigured
  ? clerkMiddleware(async (auth, request) => {
      if (isPlanPrivate(request) || !isPublic(request)) {
        await auth.protect();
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
