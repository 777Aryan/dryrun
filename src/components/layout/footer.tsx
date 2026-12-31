import Link from "next/link";
import { socials } from "@/lib/site";
import { Logo } from "./logo";

export function Footer() {
  return (
    <footer className="mt-24 border-t py-10">
      <div className="container-page flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div><Logo /><p className="mt-2 text-sm text-muted-foreground">Computer science, one step at a time.</p></div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <Link href="/explore">Explore</Link><Link href="/courses">Courses</Link><Link href="/stories">Stories</Link>
          {socials.filter(s=>s.href).map((s) => s.href
            ? <a key={s.label} href={s.href} target="_blank" rel="noreferrer">{s.label}</a>
            : <span key={s.label} className="text-muted-foreground">{s.label} (link coming)</span>)}
        </nav>
      </div>
    </footer>
  );
}
