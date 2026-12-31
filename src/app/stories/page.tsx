import { Suspense } from "react";
import { Series } from "./series";

export const metadata = { title: "Animated Stories with Pip and Luma" };

export default function Stories() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-10 sm:px-9 sm:py-14">
      <p className="mb-3 text-xs font-bold tracking-[.18em] text-accent-ink">ANIMATED STORIES / PIP &amp; LUMA</p>
      <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">The ₹500 That Vanished</h1>
      <p className="mt-4 mb-9 text-lg text-muted-foreground">Pip paid for a burger. His bank says the money left. So why hasn’t the restaurant received his order?</p>
      <Suspense><Series /></Suspense>
    </section>
  );
}
