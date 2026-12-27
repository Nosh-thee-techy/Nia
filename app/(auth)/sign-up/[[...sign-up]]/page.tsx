import { SignUp } from "@clerk/nextjs";
import { PlaceholderPage } from "@/components/placeholder-page";

export default function SignUpPage() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
    return (
      <div className="min-h-full bg-cream px-5 py-12">
        <PlaceholderPage
          title="Sign up"
          line="Add Clerk keys to .env.local to enable sign-up."
        />
      </div>
    );
  }

  return (
    <div className="flex min-h-full items-center justify-center bg-cream px-5 py-12">
      <SignUp />
    </div>
  );
}
