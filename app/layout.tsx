import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { ClerkProvider } from "@clerk/nextjs";
import { Caveat, Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import { ShellGate } from "@/components/layout/shell-gate";
import { PwaRegister, PushPrompt } from "@/components/pwa/register";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["600"],
  style: ["normal", "italic"],
  variable: "--font-display",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["600"],
  variable: "--font-hand",
});

export const metadata: Metadata = {
  title: "Nia",
  description: "Plan with intention. Live it daily.",
  applicationName: "Nia",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "nia",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: "#4B103F",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const content = (
    <html
      lang="en"
      className={`${fraunces.variable} ${plusJakarta.variable} ${caveat.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-cream font-sans text-ink">
        <Suspense fallback={children}>
          <ShellGate>{children}</ShellGate>
        </Suspense>
        <PwaRegister />
        <PushPrompt />
      </body>
    </html>
  );

  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
    return content;
  }

  return (
    <ClerkProvider signInFallbackRedirectUrl="/today" signUpFallbackRedirectUrl="/onboarding">
      {content}
    </ClerkProvider>
  );
}
