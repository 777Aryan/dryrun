import { Suspense } from "react";
import type { Metadata } from "next";
import { SignIn, SignUp, Show, UserButton, SignOutButton } from "@clerk/nextjs";
import { clerkEnabled } from "@/lib/clerk";
import { SignInForm } from "@/components/layout/sign-in-form";
import Link from "next/link";
export const metadata: Metadata = { title: "Sign in" };
export default async function Account({
  searchParams,
}: {
  searchParams: Promise<{ register?: string }>;
}) {
  if (!clerkEnabled && process.env.VERCEL_ENV === "production") {
    return (
      <section className="mx-auto max-w-md px-5 py-20">
        <h1 className="text-3xl font-semibold tracking-tight">Learn as a guest</h1>
        <p className="my-5 text-muted-foreground">Your progress, bookmarks and quiz answers are saved in this browser. Account sign-in and cross-device sync are unavailable here.</p>
        <Link className="font-medium text-accent-ink underline" href="/dashboard">Continue to your dashboard</Link>
      </section>
    );
  }
  if (!clerkEnabled) return <SignInForm />;
  const register = (await searchParams).register === "1";
  return (
    <div className="mx-auto grid justify-items-center gap-5 px-4 py-12">
      <Suspense fallback={<p role="status">Loading account…</p>}>
        <Show when="signed-out">
          {register ? (
            <SignUp
              routing="hash"
              signInUrl="/signin"
              forceRedirectUrl="/dashboard"
            />
          ) : (
            <SignIn
              routing="hash"
              signUpUrl="/signin?register=1"
              forceRedirectUrl="/dashboard"
            />
          )}
        </Show>
        <Show when="signed-in">
          <h1>Account</h1>
          <UserButton />
          <Link href="/dashboard">Dashboard</Link>
          <SignOutButton redirectUrl="/" />
        </Show>
      </Suspense>
    </div>
  );
}
