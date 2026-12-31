import { PatternArt } from "./pattern-art";
import { Lock } from "lucide-react";
import type { Lesson } from "@/lib/types";
import { scenes } from "@/lib/scenes";
import { cn } from "@/lib/utils";
import { Scene } from "./scene";

/** A still frame from the lesson's animation. `poster` adds the hook line, for shorts. */
export function Thumbnail({
  lesson,
  poster,
  className,
}: {
  lesson: Lesson;
  poster?: boolean;
  className?: string;
}) {
  if (lesson.core && !scenes[lesson.scene])
    return (
      <div
        aria-hidden
        className={cn(
          "stage flex aspect-video flex-col items-center justify-center gap-3 rounded-xl border p-4 text-center",
          className,
        )}
      >
        <span className="font-mono text-xs uppercase tracking-widest text-accent-ink">
          {lesson.hook} · {lesson.number}
        </span>
        <code className="line-clamp-3 max-w-full break-words text-sm leading-relaxed">
          {lesson.core.diagram}
        </code>
      </div>
    );
  if (lesson.preview)
    return (
      <div
        aria-hidden
        className={cn(
          "stage flex aspect-video flex-col items-center justify-center gap-2 rounded-xl p-2 text-center",
          className,
        )}
      >
        <PatternArt n={lesson.number!} />
      </div>
    );
  const last = scenes[lesson.scene].length - 1;
  const step = lesson.scene === "bigo" ? 4 : Math.ceil(last * 0.7);
  return (
    <div
      className={cn(
        "stage relative flex flex-col overflow-hidden rounded-xl",
        `stage-${lesson.courseSlug}`,
        poster ? "aspect-[4/5] p-4" : "aspect-video p-2",
        className,
      )}
      aria-hidden
    >
      {poster && (
        <p className="text-xl font-semibold leading-tight tracking-tight sm:text-2xl">
          {lesson.hook}
        </p>
      )}
      <div
        className={cn(
          "grid min-h-0 flex-1 place-items-center",
          poster && "-mx-3",
        )}
      >
        <Scene id={lesson.scene} step={step} className="h-full w-full" />
      </div>
      {lesson.premium && (
        <span className="absolute bottom-2 right-2 grid size-7 place-items-center rounded-full bg-black/55 text-white">
          <Lock className="size-3.5" />
        </span>
      )}
    </div>
  );
}
