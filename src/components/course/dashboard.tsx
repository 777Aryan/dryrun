"use client";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PageHeader, StepTrack } from "@/components/ui/misc";
import { Thumbnail } from "@/components/video/thumbnail";
import { allLessons, courses, getCourse, getLesson, lessonHref, lessonsOf } from "@/lib/data";
import { actions, syncProgress, dayKey, streak, useProgress } from "@/lib/store/progress";
import type { Lesson } from "@/lib/types";
import { cn } from "@/lib/utils";
import { LessonCard } from "./cards";
import { Catalog } from "./catalog";

/** Unfinished lessons, nearest to what was studied last, skipping ones the plan can't open. */
function recommend(recent: string[], completed: Record<string, string>, premium: boolean, skip?: string): Lesson[] {
  const touched = [...new Set([...recent, ...Object.keys(completed)].map((k) => k.split("/")[0]))];
  const order = [...touched.map((s) => getCourse(s)).filter((c) => c !== undefined), ...courses.filter((c) => !touched.includes(c.slug))];
  const open = (l: Lesson) => !completed[l.key] && l.key !== skip && (premium || !l.premium);
  const nextPerCourse = order.map((c) => lessonsOf(c).find(open)).filter((l) => l !== undefined);
  return nextPerCourse.slice(0, 3);
}

export function Dashboard() {
  const p = useProgress();
  if (!p.ready) return <div className="container-page py-14" role="status">Loading your progress…</div>;

  // Continue the last unfinished lesson; if it's done, the next one in that course.
  const open = (l: Lesson | undefined) => l && !p.completed[l.key] && (p.premium || !l.premium);
  const last = p.recent.map(getLesson).find(open);
  const current = last ?? recommend(p.recent, p.completed, p.premium)[0];
  const next = recommend(p.recent, p.completed, p.premium, current?.key);
  const saved = p.bookmarks.map(getLesson).filter((l) => l !== undefined);
  const done = allLessons.filter((l) => p.completed[l.key]).length;
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return d; });
  const run = streak(p.activeDays);
  const paths = courses.map((c) => ({ c, total: lessonsOf(c).length, done: lessonsOf(c).filter((l) => p.completed[l.key]).length }));

  return (
    <div className="container-page">
      <PageHeader title={p.user ? `Welcome back, ${p.user.name}` : "Your learning"} />

      <div className="grid gap-6 lg:grid-cols-[1fr_18rem]">
        <section aria-labelledby="continue">
          <h2 id="continue" className="mb-3 text-lg font-semibold">{p.recent.length ? "Continue learning" : "Start here"}</h2>
          {current ? (
            <div className="grid overflow-hidden rounded-2xl border bg-surface sm:grid-cols-[1.2fr_1fr]">
              <Thumbnail lesson={current} className="rounded-none" />
              <div className="flex flex-col items-start justify-center p-5">
                <p className="text-sm text-muted-foreground">{getCourse(current.courseSlug)!.title}</p>
                <h3 className="text-xl font-semibold">{current.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{current.minutes} min, {current.difficulty.toLowerCase()}</p>
                <Button asChild className="mt-4"><Link href={lessonHref(current)}>{p.recent.includes(current.key) ? "Resume lesson" : "Start lesson"}</Link></Button>
              </div>
            </div>
          ) : <p className="rounded-2xl border p-6">You&apos;ve finished every lesson open to you.</p>}
        </section>

        <section aria-labelledby="streak" className="self-end rounded-2xl border bg-surface p-5">
          <h2 id="streak" className="sr-only">Streak and completed lessons</h2>
          <div className="flex justify-between">
            <p><span className="block text-3xl font-semibold" data-testid="streak">{run}</span><span className="text-sm text-muted-foreground">day streak</span></p>
            <p className="text-right"><span className="block text-3xl font-semibold" data-testid="done">{done}</span><span className="text-sm text-muted-foreground">lessons completed</span></p>
          </div>
          <ol className="mt-5 grid grid-cols-7 gap-1.5" aria-label="Last seven days">
            {days.map((d) => {
              const on = p.activeDays.includes(dayKey(d));
              return <li key={dayKey(d)} aria-label={`${d.toLocaleDateString("en-IN", { weekday: "long" })}: ${on ? "studied" : "no activity"}`} className="text-center text-xs text-muted-foreground">
                <span className={cn("mb-1 block h-8 rounded-md", on ? "bg-primary" : "bg-foreground/8")} />{d.toLocaleDateString("en-IN", { weekday: "narrow" })}
              </li>;
            })}
          </ol>
          <p className="mt-3 text-xs text-muted-foreground">Answer a quiz or complete a lesson to count today.</p>
        </section>
      </div>

      <section className="mt-12">
        <h2 className="mb-4 text-lg font-semibold">Recommended next</h2>
        <div className="grid gap-4 min-[480px]:grid-cols-2 lg:grid-cols-3">{next.map((l) => <LessonCard key={l.key} lesson={l} />)}</div>
      </section>

      <section className="mt-12">
        <h2 className="mb-4 text-lg font-semibold">Path progress</h2>
        <ul className="grid gap-x-10 gap-y-5 sm:grid-cols-2">
          {paths.map(({ c, total, done }) => (
            <li key={c.slug}><Link href={`/courses/${c.slug}`} className="block">
              <span className="mb-2 flex justify-between text-sm"><span className="font-medium">{c.title}</span><span className="text-muted-foreground">{done} of {total}</span></span>
              <StepTrack done={done} total={total} label={`${c.title} progress`} />
            </Link></li>
          ))}
        </ul>
      </section>

      <section className="mt-12">
        <h2 className="mb-4 text-lg font-semibold">Saved videos and bookmarks</h2>
        {saved.length
          ? <div className="grid gap-4 min-[480px]:grid-cols-2 lg:grid-cols-3">{saved.map((l) => <LessonCard key={l.key} lesson={l} />)}</div>
          : <p className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground">Nothing saved yet. Tap the bookmark on any lesson to keep it here.</p>}
      </section>

      <section className="mt-12">
        <h2 className="mb-4 text-lg font-semibold">Browse courses</h2>
        <Catalog />
      </section>

      <p className="mt-10 text-sm text-muted-foreground">
        <span role="status">{p.user?.id ? p.syncStatus === "offline"
          ? <>Sync unavailable. Changes are saved locally. <button className="underline" onClick={() => void syncProgress()}>Retry sync</button></>
          : p.syncStatus === "synced" ? "Progress synced to your account." : "Syncing progress…"
          : "Guest progress stays in this browser."}</span>{" "}
        <button type="button" className="underline underline-offset-4" onClick={() => { if (confirm(p.user?.id ? "Clear your synced progress and bookmarks on all devices and code drafts on this device?" : "Clear guest progress on this device?")) actions.reset(); }}>Reset progress</button>
      </p>
    </div>
  );
}
