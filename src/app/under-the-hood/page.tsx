import { heading, subtitle } from "@/lib/data/hood";
import { Collection } from "./collection";
export const metadata = { title: "Under the Hood", description: subtitle };
export default function Page() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-12">
      <p className="font-medium text-accent-ink">Under the Hood</p>
      <h1 className="my-4 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
        {heading}
      </h1>
      <p className="max-w-2xl text-lg text-muted-foreground">{subtitle}</p>
      <Collection />
    </section>
  );
}
