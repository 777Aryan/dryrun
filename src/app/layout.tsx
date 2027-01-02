import { shadcn } from "@clerk/ui/themes";
import { ClerkProvider } from "@clerk/nextjs";
import { Analytics } from "@vercel/analytics/next";
import { ClerkSession } from "@/components/layout/clerk-session";
import { clerkEnabled } from "@/lib/clerk";
import type { Metadata, Viewport } from "next";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { Providers } from "@/components/layout/providers";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Dryrun: See how code works.", template: "%s | Dryrun" },
  description:
    "Learn computer science through short animations, interactive quizzes and bite-sized lessons.",
};
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f6f2" },
    { media: "(prefers-color-scheme: dark)", color: "#121216" },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const app = (
    <Providers>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2"
      >
        Skip to content
      </a>
      <Header clerk={clerkEnabled} />
      <main id="main">{children}</main>
      <Footer />
    </Providers>
  );
  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable}`}
      suppressHydrationWarning
    >
      <body>
        {clerkEnabled ? (
          <ClerkProvider afterSignOutUrl="/" signInUrl="/signin" signUpUrl="/signin?register=1" appearance={{ theme: shadcn }}>
            <ClerkSession>{app}</ClerkSession>
          </ClerkProvider>
        ) : (
          app
        )}
        <Analytics />
      </body>
    </html>
  );
}
