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
  openGraph: {
    title: "Nia",
    description: "Plan with intention. Live it daily.",
    siteName: "Nia",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Nia",
    description: "Plan with intention. Live it daily.",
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
  const body = (
    <>
      <Suspense fallback={children}>
        <ShellGate>{children}</ShellGate>
      </Suspense>
      <PwaRegister />
      <PushPrompt />
    </>
  );

  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${plusJakarta.variable} ${caveat.variable} h-full antialiased`}
      data-scroll-behavior="smooth"
    >
      <body className="min-h-dvh w-full bg-cream font-sans text-ink">
        {process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? (
          <ClerkProvider
            signInUrl="/sign-in"
            signUpUrl="/sign-up"
            signInFallbackRedirectUrl="/today"
            signUpFallbackRedirectUrl="/onboarding"
          >
            {body}
          </ClerkProvider>
        ) : (
          body
        )}
      </body>
    </html>
  );
}
