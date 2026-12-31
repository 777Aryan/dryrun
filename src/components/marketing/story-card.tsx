import Link from "next/link";
import { StoryArt } from "./story-art";
import type { Story } from "@/lib/data/hood";

export function StoryCard({ story: s }: { story: Story }) {
  return (
    <Link className="group block" href={"/under-the-hood/" + s.slug}>
      <div className="aspect-video overflow-hidden rounded-xl border group-hover:border-primary">
        <StoryArt slug={s.slug} />
      </div>
      <p className="mt-4 text-xs text-accent-ink">
        {s.topics.join(" · ")} · {s.minutes} min
      </p>
      <h3 className="my-2 text-lg font-semibold leading-tight group-hover:text-accent-ink">
        {s.title}
      </h3>
      <p className="text-sm text-muted-foreground">{s.intro}</p>
    </Link>
  );
}
