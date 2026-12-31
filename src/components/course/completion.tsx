"use client";
import { Check, Lock } from "lucide-react";
import type { Lesson } from "@/lib/types";
import { actions, useProgress } from "@/lib/store/progress";
export function Completion({ lesson }: { lesson: Lesson }) {
  const { ready, premium, completed } = useProgress();
  const checked = !!completed[lesson.key];
  if (lesson.premium && !premium && !checked)
    return (
      <span className="grid size-9 shrink-0 place-items-center">
        <Lock aria-label="Premium" className="size-4 text-muted-foreground" />
      </span>
    );
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      disabled={!ready}
      aria-label={`Completed: ${lesson.title}`}
      onClick={() => actions.toggleComplete(lesson.key)}
      className="grid size-9 shrink-0 place-items-center rounded-full hover:bg-accent-soft"
    >
      <span
        className={
          checked
            ? "grid size-5 place-items-center rounded-full bg-primary text-white"
            : "size-5 rounded-full border-2 border-muted-foreground/60"
        }
      >
        {checked && <Check className="size-3.5" strokeWidth={3} />}
      </span>
    </button>
  );
}
