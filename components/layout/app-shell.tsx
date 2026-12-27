import { AppAccountButton } from "@/components/auth/account-controls";
import { Logo } from "@/components/brand/logo";
import { BottomNav } from "@/components/layout/bottom-nav";
import { Sidebar } from "@/components/layout/sidebar";
import { isClerkConfigured } from "@/lib/demo-mode";

export function AppShell({ children }: { children: React.ReactNode }) {
  const clerkEnabled = isClerkConfigured();

  return (
    <div className="min-h-dvh w-full bg-cream text-ink">
      <Sidebar />
      <div className="lg:pl-[240px]">
        <div
          className={
            clerkEnabled
              ? "flex items-center justify-between px-5 pt-4 lg:justify-end lg:px-12"
              : "flex items-center px-5 pt-4 lg:hidden"
          }
        >
          <div className="lg:hidden">
            <Logo href="/today" />
          </div>
          {clerkEnabled ? <AppAccountButton /> : null}
        </div>
        <main className="mx-auto w-full max-w-[1120px] px-5 pb-24 pt-5 lg:px-12 lg:pb-12 lg:pt-12">
          {children}
        </main>
      </div>
      <BottomNav />
    </div>
  );
}
