import { BottomNav } from "@/components/layout/bottom-nav";
import { Sidebar } from "@/components/layout/sidebar";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-full bg-cream text-ink">
      <Sidebar />
      <div className="lg:pl-[240px]">
        <main className="mx-auto w-full max-w-[1120px] px-5 pb-24 pt-5 lg:px-12 lg:pb-12 lg:pt-12">
          {children}
        </main>
      </div>
      <BottomNav />
    </div>
  );
}
