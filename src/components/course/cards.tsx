"use client";
import { Completion } from "@/components/course/completion";
import { Figure } from "./figure";
import { ArrowUpRight, Bookmark } from "lucide-react";
import Link from "next/link";
import { PremiumLock, StepTrack } from "@/components/ui/misc";
import { Thumbnail } from "@/components/video/thumbnail";
import { getCourse, lessonHref, lessonsOf } from "@/lib/data";
import { actions, useProgress } from "@/lib/store/progress";
import type { Course, Lesson } from "@/lib/types";
import { cn } from "@/lib/utils";

export function BookmarkButton({
  lesson,
  className,
}: {
  lesson: Lesson;
  className?: string;
}) {
  const { ready, bookmarks } = useProgress();
  const on = bookmarks.includes(lesson.key);
  return (
    <button
      type="button"
      disabled={!ready}
      aria-pressed={on}
      aria-label={`${on ? "Remove bookmark" : "Bookmark"}: ${lesson.title}`}
      onClick={() => actions.toggleBookmark(lesson.key)}
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-lg hover:bg-muted",
        className,
      )}
    >
      <Bookmark
        className={cn("size-4", on && "fill-primary text-accent-ink")}
      />
    </button>
  );
}

export function LessonCard({
  lesson,
  poster,
}: {
  lesson: Lesson;
  poster?: boolean;
}) {
  const { completed, premium } = useProgress();
  return (
    <article className="group relative">
      <Link
        href={lessonHref(lesson)}
        className="block"
        tabIndex={-1}
        aria-hidden
      >
        <Thumbnail
          lesson={lesson}
          poster={poster}
          className="transition-transform duration-200 group-hover:-translate-y-1"
        />
      </Link>
      <div className="mt-2 flex items-start gap-1">
        <Link href={lessonHref(lesson)} className="min-w-0 flex-1">
          <h3 className="font-medium leading-snug tracking-tight">
            {lesson.title}
          </h3>
          <p className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-muted-foreground">
            <span>{getCourse(lesson.courseSlug)!.title}</span>
            <span>{lesson.minutes} min</span>
            {completed[lesson.key] ? (
              <span className="text-success">Completed</span>
            ) : lesson.premium && !premium ? (
              <PremiumLock />
            ) : null}
          </p>
        </Link>
        <Completion lesson={lesson} />
        <BookmarkButton lesson={lesson} className="-mr-2" />
      </div>
    </article>
  );
}

export function PathRow({ course }: { course: Course }) {
  const { completed } = useProgress();
  const lessons = lessonsOf(course);
  const done = lessons.filter((l) => completed[l.key]).length;
  return (
    <Link href={`/courses/${course.slug}`} className="path group">
      <div className="diagram">
        <Figure slug={course.slug} />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="flex items-start justify-between gap-2 text-lg font-semibold group-hover:text-accent-ink">
          {course.title}
          <ArrowUpRight className="mt-1 size-4 shrink-0" />
        </h3>
        <p className="mb-4 mt-1 flex-1 text-sm leading-relaxed text-muted-foreground">
          {course.blurb}
        </p>
        <p className="flex justify-between font-mono text-xs text-muted-foreground">
          <span>
            {done
              ? `${done} of ${lessons.length} complete`
              : `${lessons.length} lessons`}
          </span>
          <span>{course.difficulty}</span>
        </p>
        {!!done && (
          <StepTrack
            className="mt-3"
            done={done}
            total={lessons.length}
            label={`${course.title} progress`}
          />
        )}
      </div>
    </Link>
  );
}
