"use client";
import { ArrowLeft, ArrowRight, Check, Lock } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BookmarkButton } from "@/components/course/cards";
import { useUpgrade } from "@/components/layout/providers";
import { Button } from "@/components/ui/button";
import { PremiumLock } from "@/components/ui/misc";
import { VideoPlayer } from "@/components/video/player";
import { Thumbnail } from "@/components/video/thumbnail";
import { getCourse, getLesson, lessonHref, lessonsOf } from "@/lib/data";
import { actions, useProgress } from "@/lib/store/progress";
import { Curriculum } from "./curriculum";
import { captionSources } from "@/lib/data/videos";
import { Quiz } from "./quiz";

import dynamic from "next/dynamic";
import type { notes } from "@/lib/data/notes";
const Playground = dynamic(() => import("./playground"), {
  ssr: false,
  loading: () => <p role="status">Loading editor…</p>,
});

export function LessonView({
  lessonKey,
  note,
}: {
  lessonKey: string;
  note: (typeof notes)[string] | [string[], string, string, string];
}) {
  const [trace, syntax, cost, trap, question, answer] = note ?? [
    [],
    "",
    "",
    "",
  ];
  const lesson = getLesson(lessonKey)!;
  const core = lesson.core;
  const practice = process.env.NODE_ENV === "development" && (
    lesson.courseSlug === "cpp-dsa" ||
    (lesson.courseSlug === "oop" && !!lesson.exercise));
  const course = getCourse(lesson.courseSlug)!;
  const all = lessonsOf(course);
  const i = all.findIndex((l) => l.key === lesson.key);
  const prev = all[i - 1],
    next = all[i + 1];
  const { ready, premium, completed, positions, user } = useProgress();
  const positionKey = lesson.videoSrc ?? lesson.key;
  const upgrade = useUpgrade();
  const [side, setSide] = useState(true);
  const [drawer, setDrawer] = useState(false);
  const locked = lesson.premium && !premium;
  const profile = user?.id ?? user?.email.toLowerCase() ?? "guest";
  const done = Boolean(completed[lesson.key]);

  useEffect(() => {
    if (ready && !locked) actions.visit(lesson.key);
  }, [ready, locked, lesson.key, profile]);

  return (
    <div
      className={`mx-auto grid max-w-6xl gap-6 px-0 sm:px-5 lg:pt-6 ${side ? "lg:grid-cols-[16rem_minmax(0,1fr)]" : "lg:grid-cols-[3rem_minmax(0,1fr)]"}`}
    >
      <Curriculum
        course={course}
        current={lesson.key}
        open={side}
        onToggle={() => setSide(!side)}
      />
      <article className="mx-auto w-full min-w-0 max-w-3xl">
        <div className="px-3 pt-3 sm:px-0 lg:pt-0">
          {!ready ? (
            <div className="aspect-video animate-pulse rounded-2xl bg-muted" />
          ) : locked ? (
            <div className="relative">
              <Thumbnail
                lesson={{ ...lesson, premium: false }}
                className="opacity-30"
              />
              <div className="absolute inset-0 grid place-content-center justify-items-center gap-2 p-4 text-center">
                <Lock className="size-6" aria-hidden />
                <p className="font-medium">This is a Premium lesson</p>
                <Button size="sm" onClick={() => upgrade(lesson.title)}>
                  View availability
                </Button>
              </div>
            </div>
          ) : (course.slug === "cpp-dsa" || core) && !lesson.videoSrc ? (
            <div
              data-testid="player"
              className="stage flex aspect-video flex-col items-center justify-center gap-3 rounded-2xl border px-4 text-center"
            >
              <span className="font-mono text-xs uppercase tracking-widest text-accent-ink">
                {course.title} · Lesson {String(lesson.number).padStart(2, "0")}
              </span>
              <h2 className="text-xl sm:text-3xl">Animation coming soon</h2>
              <a
                className="text-sm font-medium text-accent-ink hover:underline"
                href="#trace"
              >
                Read the lesson ↓
              </a>
            </div>
          ) : (
            <VideoPlayer
              scene={lesson.scene}
              courseSlug={lesson.courseSlug}
              title={lesson.title}
              src={lesson.videoSrc}
              captions={captionSources[lesson.key]}
              startAt={positions[positionKey]}
              onSave={(s) => actions.position(positionKey, s, profile)}
            />
          )}
        </div>

        <div className="px-5 sm:px-0">
          <div className="mt-5 flex items-start gap-2">
            <div className="flex-1">
              <h1 className="text-2xl font-semibold sm:text-3xl">
                {lesson.title}
              </h1>
              <p className="mt-1 flex flex-wrap gap-x-4 text-sm text-muted-foreground">
                {lesson.number && (
                  <span>
                    Lesson {lesson.number} of {all.length}
                  </span>
                )}
                <span>{lesson.minutes} min lesson</span>
                <span>{lesson.difficulty}</span>
                {lesson.premium && <PremiumLock />}
              </p>
            </div>
            <BookmarkButton lesson={lesson} />
          </div>
          <div className="mt-4">
            <Curriculum
              mobile
              course={course}
              current={lesson.key}
              open={drawer}
              onToggle={() => setDrawer(!drawer)}
            />
          </div>

          <p className="mt-6 text-[1.05rem] leading-relaxed">
            {lesson.summary}
          </p>

          {!locked && (
            <>
              <nav
                aria-label="Lesson sections"
                className="my-6 flex flex-wrap gap-5 border-y py-3 text-sm font-medium text-accent-ink"
              >
                <a href="#trace">Dry run</a>
                <a href="#questions">Quiz</a>
                {practice && <a href="#practice">Coding playground</a>}
              </nav>
              <section
                id="trace"
                className="scroll-mt-20 space-y-4 leading-relaxed"
              >
                {core ? (
                  <>
                    <h2 className="text-2xl">Learning goals</h2>
                    <p>{core.objective}</p>
                    <h2 className="text-2xl">Worked example</h2>
                    <p>{core.example}</p>
                    <pre className="rounded-xl border bg-surface p-4 font-mono text-sm whitespace-pre-wrap break-words text-accent-ink">
                      {core.diagram}
                    </pre>
                    <details className="rounded-xl border p-4">
                      <summary className="cursor-pointer font-medium">
                        Interview practice · {core.prompt}
                      </summary>
                      <p className="mt-3">{core.answer}</p>
                    </details>
                  </>
                ) : (
                  <>
                    <h2 className="text-2xl">Step by step</h2>
                    <ol className="space-y-3">
                      {trace.map((t, j) => (
                        <li className="flex gap-4" key={t}>
                          <span className="font-mono text-accent-ink">
                            0{j + 1}
                          </span>
                          <span>{t}</span>
                        </li>
                      ))}
                    </ol>
                    <pre className="overflow-x-auto rounded-lg border bg-surface p-5 text-sm text-accent-ink">
                      {syntax}
                    </pre>
                    <h3 className="font-semibold">What does it cost?</h3>
                    <p>{cost}</p>
                    <aside className="border-l-2 border-primary pl-4">
                      <strong>Watch out</strong>
                      <p>{trap}</p>
                    </aside>
                  </>
                )}
              </section>
              {!lesson.preview && (
                <>
                  <h2 className="mt-8 text-lg font-semibold">Key takeaways</h2>
                  <ul className="mt-3 space-y-2">
                    {lesson.takeaways.map((t) => (
                      <li key={t} className="flex gap-3">
                        <Check
                          className="mt-1 size-4 shrink-0 text-accent-ink"
                          aria-hidden
                        />
                        {t}
                      </li>
                    ))}
                  </ul>
                </>
              )}

              <h2
                id="questions"
                className="mb-3 mt-10 scroll-mt-20 text-lg font-semibold"
              >
                Check yourself
              </h2>
              <div className="space-y-3">
                {lesson.quiz.map((q) => (
                  <Quiz key={q.id} question={q} />
                ))}
              </div>

              {lesson.advanced && lesson.interview && (
                <>
                  <h3 className="mb-3 mt-6 flex items-center gap-3 font-semibold">
                    Advanced question {!premium && <PremiumLock />}
                  </h3>
                  {premium ? (
                    <Quiz question={lesson.advanced} />
                  ) : (
                    <Button
                      variant="outline"
                      onClick={() => upgrade("Advanced quizzes")}
                    >
                      <Lock />
                      Unlock advanced question
                    </Button>
                  )}

                  <h2 className="mt-10 text-lg font-semibold">
                    Interview questions
                  </h2>
                  <details className="mb-4 rounded-lg border bg-surface p-4">
                    <summary className="cursor-pointer font-medium">
                      {question}
                    </summary>
                    <p className="mt-3">{answer}</p>
                  </details>
                  <p className="mt-2">{lesson.interview.q}</p>
                  {premium ? (
                    <details className="mt-3 rounded-xl border bg-surface p-4">
                      <summary className="cursor-pointer text-sm font-medium">
                        Show model answer
                      </summary>
                      <p className="mt-2 text-sm">{lesson.interview.a}</p>
                    </details>
                  ) : (
                    <Button
                      variant="outline"
                      className="mt-3"
                      onClick={() => upgrade("Interview model answers")}
                    >
                      <Lock />
                      Unlock model answer
                    </Button>
                  )}
                </>
              )}
              {ready && practice && (
                <Playground
                  key={profile}
                  slug={lesson.slug}
                  profile={profile}
                />
              )}
              {lesson.exercise && (
                <>
                  <h2 className="mt-10 text-lg font-semibold">
                    Further practice
                  </h2>
                  <p className="mt-2 rounded-xl border border-dashed p-4">
                    {lesson.exercise}
                  </p>
                </>
              )}
            </>
          )}

          <div className="mt-10 flex flex-wrap items-center gap-2 border-t pt-5">
            {!locked && (
              <Button
                variant={done ? "outline" : "default"}
                disabled={!ready}
                aria-pressed={done}
                onClick={() => actions.toggleComplete(lesson.key)}
              >
                <Check />
                {done ? "Completed" : "Mark as complete"}
              </Button>
            )}
            <span className="flex-1" />
            {prev && (
              <Button asChild variant="ghost">
                <Link href={lessonHref(prev)}>
                  <ArrowLeft />
                  Previous
                </Link>
              </Button>
            )}
            <Button asChild variant={done || locked ? "default" : "outline"}>
              <Link href={next ? lessonHref(next) : "/courses"}>
                {next ? "Next lesson" : "All courses"}
                <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      </article>
    </div>
  );
}
