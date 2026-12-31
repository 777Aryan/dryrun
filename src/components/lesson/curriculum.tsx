"use client";
import { Completion } from "@/components/course/completion";
import { ChevronDown, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { StepTrack } from "@/components/ui/misc";
import { lessonHref, lessonsOf } from "@/lib/data";
import { useProgress } from "@/lib/store/progress";
import type { Course } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Sidebar on large screens, a disclosure under the video on small ones. */
export function Curriculum({
  course,
  current,
  open,
  onToggle,
  mobile,
}: {
  course: Course;
  current: string;
  open: boolean;
  onToggle: () => void;
  mobile?: boolean;
}) {
  const { completed } = useProgress();
  const lessons = lessonsOf(course);
  const done = lessons.filter((l) => completed[l.key]).length;
  const active = course.modules.findIndex((m) =>
    m.lessons.some((l) => l.key === current),
  );
  const [expanded, setExpanded] = useState<number[]>([active]);
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open || !list.current) return;
    const link = list.current.querySelector<HTMLElement>(
      '[aria-current="page"]',
    );
    if (link)
      list.current.scrollTop = Math.max(
        0,
        link.offsetTop - list.current.clientHeight / 2,
      );
  }, [open, current]);
  const Icon = mobile ? ChevronDown : open ? PanelLeftClose : PanelLeftOpen;
  return (
    <nav
      aria-label="Curriculum"
      className={cn(
        mobile
          ? "rounded-xl border bg-surface lg:hidden"
          : "sticky top-20 hidden max-h-[calc(100dvh-6rem)] self-start lg:block",
      )}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-label={open ? "Collapse curriculum" : "Expand curriculum"}
        className="flex w-full items-center gap-3 rounded-lg p-3 text-left text-sm font-medium hover:bg-muted"
      >
        {(open || mobile) && (
          <span className="flex-1">
            {course.title}{" "}
            <span className="block text-xs font-normal text-muted-foreground">
              {done} of {lessons.length} complete
            </span>
          </span>
        )}
        <Icon
          className={cn(
            "size-4 shrink-0 transition-transform",
            mobile && open && "rotate-180",
          )}
        />
      </button>
      {open && (
        <div className="px-3 pb-3">
          <StepTrack
            done={done}
            total={lessons.length}
            label="Course progress"
          />
          <div
            ref={list}
            className="relative mt-2 max-h-[52dvh] overflow-y-auto lg:max-h-[calc(100dvh-13rem)]"
          >
            {course.modules.map((m, i) => (
              <div key={m.title} className="border-b py-1">
                <button
                  className="flex w-full items-center gap-2 py-3 text-left text-sm font-medium hover:text-accent-ink"
                  aria-expanded={expanded.includes(i)}
                  onClick={() =>
                    setExpanded((ids) =>
                      ids.includes(i)
                        ? ids.filter((v) => v !== i)
                        : [...ids, i],
                    )
                  }
                >
                  <span className="font-mono text-xs text-accent-ink">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="flex-1">{m.title}</span>
                  <ChevronDown
                    className={cn(
                      "size-4",
                      expanded.includes(i) && "rotate-180",
                    )}
                  />
                </button>
                {expanded.includes(i) && (
                  <>
                    {m.description && (
                      <p className="mb-2 text-xs leading-relaxed text-muted-foreground">
                        {m.description}
                      </p>
                    )}
                    <ul className="mt-1">
                      {m.lessons.map((l) => (
                        <li key={l.key} className="flex items-center">
                          <Completion lesson={l} />
                          <Link
                            href={lessonHref(l)}
                            aria-current={
                              l.key === current ? "page" : undefined
                            }
                            className={cn(
                              "flex min-w-0 flex-1 items-center gap-2.5 rounded-lg px-2 py-2 text-sm hover:bg-muted",
                              l.key === current && "bg-accent-soft font-medium",
                            )}
                          >
                            <span>
                              {l.number && (
                                <span className="mr-1 font-mono text-xs">
                                  {l.number}.
                                </span>
                              )}
                              {l.title}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
