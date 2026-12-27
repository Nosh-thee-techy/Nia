export type AuthUser = {
  id: string;
  clerkId: string;
  email: string;
  name: string | null;
};

export async function requireUser(): Promise<AuthUser> {
  // TODO: Clerk auth() -> find User by clerkId -> create from profile if missing.
  throw new Error("TODO: implement requireUser");
}
