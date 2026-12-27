import { auth, currentUser } from "@clerk/nextjs/server";
import { getPrisma } from "@/lib/db";

export class AuthError extends Error {
  status = 401;
  constructor(message = "Unauthorized") {
    super(message);
  }
}

export async function requireUser() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || !process.env.CLERK_SECRET_KEY) {
    throw new AuthError();
  }
  const session = await auth();
  const clerkId = session.userId;
  if (!clerkId) {
    throw new AuthError();
  }

  const prisma = getPrisma();
  const existing = await prisma.user.findUnique({ where: { clerkId } });
  if (existing) return existing;

  const profile = await currentUser();
  const email =
    profile?.primaryEmailAddress?.emailAddress ??
    profile?.emailAddresses[0]?.emailAddress ??
    `${clerkId}@users.nia.local`;
  const name = [profile?.firstName, profile?.lastName].filter(Boolean).join(" ") || null;

  return prisma.user.create({
    data: { clerkId, email, name },
  });
}
