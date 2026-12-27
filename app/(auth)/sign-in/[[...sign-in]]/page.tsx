import { SignIn } from "@clerk/nextjs";
import { Headline } from "@/components/nia/headline";
import { Logo } from "@/components/brand/logo";

export default function SignInPage() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
    return (
      <div className="min-h-full bg-cream px-5 py-12">
        <Logo />
        <Headline className="mt-8">Sign in</Headline>
        <p className="mt-4 max-w-[640px] text-ink/70">
          Add Clerk keys to .env.local to enable sign-in.
        </p>
      </div>
    );
  }

  return (
    <div className="flex min-h-full items-center justify-center bg-cream px-5 py-12">
      <SignIn />
    </div>
  );
}
