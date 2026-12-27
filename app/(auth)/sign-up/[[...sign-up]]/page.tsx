import { redirect } from "next/navigation";
import { SignUp } from "@clerk/nextjs";
import { isClerkConfigured } from "@/lib/demo-mode";

export default function SignUpPage() {
  if (!isClerkConfigured()) redirect("/onboarding");

  return (
    <div className="flex min-h-dvh w-full items-center justify-center bg-cream px-5 py-12">
      <SignUp />
    </div>
  );
}
