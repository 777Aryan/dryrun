import Link from "next/link";
import Image from "next/image";
import { Play } from "lucide-react";

export const episodes = [
  { title: "₹500 Gone. No Food.", time: "0:50", description: "Follow Pip’s payment from his bank to the food app and see how a delayed confirmation leaves the order in doubt." },
  { title: "The ₹500 Mystery, Solved", time: "0:52", description: "Luma tracks down a transaction reference and shows how payment providers and merchants reconcile their records." },
];

export function Episodes({ active }: { active?: number }) {
  return (
    <div className={active ? "grid gap-4" : "grid gap-5 md:grid-cols-2"}>
      {episodes.map(({title,time}, index) => {
        const part = index + 1;
        return (
          <Link key={part} href={"/stories?part=" + part} scroll={!active}
            aria-current={active === part ? "page" : undefined}
            className={`group flex items-center gap-5 rounded-2xl border p-3 transition hover:border-indigo-400 ${active === part ? "border-indigo-400 bg-indigo-400/10" : "border-border"}`}>
            <Image src={`/videos/stories/${part}.png`} alt="" width={108} height={192} className="w-24 rounded-xl" />
            <div>
              <span className="text-xs font-semibold tracking-widest text-muted-foreground">PART {part} · {time}</span>
              <h3 className="mt-2 text-xl leading-tight font-semibold tracking-tight">{title}</h3>
              <span className="mt-4 flex items-center gap-2 text-sm font-medium text-accent-ink">
                <Play size={14} fill="currentColor" />{active === part ? "Selected" : "Watch episode"}
              </span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
