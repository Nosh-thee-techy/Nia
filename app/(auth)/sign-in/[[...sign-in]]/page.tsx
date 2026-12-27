import { SignIn } from "@clerk/nextjs";
import { PlaceholderPage } from "@/components/placeholder-page";

export default function SignInPage() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
    return (
      <div className="min-h-full bg-cream px-5 py-12">
        <PlaceholderPage
          title="Sign in"
          line="Add Clerk keys to .env.local to enable sign-in."
        />
      </div>
    );
  }

  return (
    <div className="flex min-h-full items-center justify-center bg-cream px-5 py-12">
      <SignIn />
    </div>
  );
}
