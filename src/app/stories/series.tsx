"use client";
import { useSearchParams } from "next/navigation";
import { Episodes, episodes } from "@/components/marketing/episodes";

export function Series() {
  const part = useSearchParams().get("part") === "2" ? 2 : 1;
  const episode = episodes[part - 1];
  const file = "/videos/stories/" + part;
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[2fr_1fr]">
      <div>
        <video key={part} className="aspect-video w-full rounded-2xl bg-slate-950 shadow-lg"
          aria-label={episode.title} poster={file + ".jpg"} src={file + ".mp4"}
          playsInline controls preload="metadata" />
        <h2 className="mt-6 text-2xl font-semibold tracking-tight">{episode.title}</h2>
        <p className="mt-2 max-w-2xl leading-relaxed text-muted-foreground">{episode.description}</p>
      </div>
      <aside aria-label="Episodes"><Episodes active={part} /></aside>
    </div>
  );
}
