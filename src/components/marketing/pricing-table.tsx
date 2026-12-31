"use client";
import { Check } from "lucide-react";
import Link from "next/link";
import { premiumFeatures, useUpgrade } from "@/components/layout/providers";
import { Button } from "@/components/ui/button";
import { PRICE } from "@/lib/data";
import { actions, useProgress } from "@/lib/store/progress";

const free = ["Visual lessons and coding practice", "Introductory module in every course", "Basic quizzes", "Progress and bookmarks on this device"];

export function PricingTable() {
  const upgrade = useUpgrade();
  const { premium } = useProgress();
  const list = (items: string[]) => <ul className="mt-6 space-y-3 text-sm">{items.map((i) => <li key={i} className="flex gap-2.5"><Check className="mt-0.5 size-4 shrink-0 text-accent-ink" aria-hidden />{i}</li>)}</ul>;
  return (
    <div className="grid overflow-hidden rounded-2xl border bg-surface md:grid-cols-2">
      <div className="flex flex-col p-6 sm:p-8">
        <h3 className="text-lg font-semibold">Free</h3>
        <p className="mt-2"><span className="text-4xl font-semibold">₹0</span></p>
        {list(free)}
        <span className="min-h-6 flex-1" />
        <Button asChild variant="outline"><Link href="/dashboard">Start learning</Link></Button>
      </div>
      <div className="flex flex-col border-t bg-accent-soft p-6 sm:p-8 md:border-l md:border-t-0">
        <h3 className="text-lg font-semibold">Premium</h3>
        <p className="mt-2"><span className="text-4xl font-semibold">{PRICE}</span> <span className="text-sm text-muted-foreground">per month, illustrative launch price</span></p>
        {list(premiumFeatures)}
        <span className="min-h-6 flex-1" />
        {premium
          ? <Button variant="outline" onClick={() => actions.setPremium(false)}>End Premium preview</Button>
          : <Button onClick={() => upgrade("Full course access")}>Upgrade to Premium</Button>}
      </div>
    </div>
  );
}
