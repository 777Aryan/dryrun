"use client";
import { Completion } from "@/components/course/completion";
import { Lock } from "lucide-react";
import Link from "next/link";
import { useUpgrade } from "@/components/layout/providers";
import { Button } from "@/components/ui/button";
import { PageHeader, PremiumLock, StepTrack } from "@/components/ui/misc";
import { Thumbnail } from "@/components/video/thumbnail";
import { getCourse, lessonHref, lessonsOf } from "@/lib/data";
import { useProgress } from "@/lib/store/progress";

export function CourseOverview({ slug }: { slug: string }) {
  const course = getCourse(slug)!;
  const lessons = lessonsOf(course);
  const { completed, premium } = useProgress();
  const upgrade = useUpgrade();
  const done = lessons.filter((l) => completed[l.key]).length;
  const next =
    lessons.find((l) => !completed[l.key] && (premium || !l.premium)) ??
    lessons[0];
  return (
    <div className="container-page">
      <PageHeader title={course.title}>{course.blurb}</PageHeader>
      <div className="max-w-sm">
        <StepTrack done={done} total={lessons.length} label="Course progress" />
        <p className="mt-2 text-sm text-muted-foreground">
          {done} of {lessons.length} lessons complete
        </p>
        <Button asChild className="mt-4">
          <Link href={lessonHref(next)}>
            {done ? "Continue course" : "Start course"}
          </Link>
        </Button>
      </div>
      {course.modules.map((m, i) => (
        <section key={m.title} className="mt-12">
          <h2 className="flex items-baseline gap-3 text-xl font-semibold">
            {m.title}
            <span className="text-sm font-normal text-muted-foreground">
              Module {i + 1}
            </span>
          </h2>
          {m.description && (
            <p className="mt-2 text-sm text-muted-foreground">
              {m.description}
            </p>
          )}
          <ul className="mt-3 border-t">
            {m.lessons.map((l) => (
              <li key={l.key} className="flex items-center border-b">
                <Link
                  href={lessonHref(l)}
                  className="flex min-w-0 flex-1 items-center gap-4 py-3 hover:bg-muted"
                >
                  {l.number ? (
                    <span className="px-2 font-mono text-sm text-accent-ink">
                      {String(l.number).padStart(2, "0")}
                    </span>
                  ) : (
                    <Thumbnail
                      lesson={{ ...l, premium: false }}
                      className="w-28 shrink-0 sm:w-36"
                    />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{l.title}</span>
                    <span className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-muted-foreground">
                      <span>{l.minutes} min</span>
                      <span>{l.difficulty}</span>
                      {l.premium && !premium && <PremiumLock />}
                    </span>
                  </span>
                </Link>
                <Completion lesson={l} />
              </li>
            ))}
          </ul>
        </section>
      ))}
      <section className="mt-12 rounded-2xl border bg-surface p-6">
        <h2 className="text-xl font-semibold">Revision sheet</h2>
        {premium ? (
          <div className="mt-4 grid gap-6 sm:grid-cols-2">
            {lessons.map((l) => (
              <div key={l.key}>
                <h3 className="font-medium">{l.title}</h3>
                <ul className="mt-1 list-disc pl-5 text-sm text-muted-foreground">
                  {l.takeaways.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ) : (
          <>
            <p className="mt-1 text-sm text-muted-foreground">
              Every takeaway from this course on one page.
            </p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => upgrade("The revision sheet")}
            >
              <Lock />
              Unlock revision sheet
            </Button>
          </>
        )}
      </section>
    </div>
  );
}
