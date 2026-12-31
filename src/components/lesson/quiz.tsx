"use client";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { actions, useProgress } from "@/lib/store/progress";
import type { Question } from "@/lib/types";
import { cn } from "@/lib/utils";

export function Quiz({ question }: { question: Question }) {
  const { ready, answers } = useProgress();
  const choice = answers[question.id];
  const answered = choice !== undefined;
  return (
    <fieldset className="rounded-xl border bg-surface p-4 sm:p-5">
      <legend className="sr-only">{question.prompt}</legend>
      <p className="font-medium" aria-hidden>{question.prompt}</p>
      <div className="mt-3 grid gap-2">
        {question.options.map((o, i) => {
          const right = answered && i === question.answer, wrong = answered && i === choice && !right;
          return (
            <button key={o} type="button" disabled={!ready} aria-disabled={!ready || answered} aria-pressed={choice === i} onClick={() => !answered && actions.answer(question.id, i)}
              className={cn("flex min-h-11 items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left text-sm transition-colors", !answered && "hover:border-primary hover:bg-accent-soft", right && "border-success bg-success-soft", wrong && "border-danger bg-danger-soft", answered && !right && !wrong && "opacity-60")}>
              {o}
              {right && <Check className="size-4 shrink-0 text-success" aria-label="Correct answer" />}
              {wrong && <X className="size-4 shrink-0 text-danger" aria-label="Your answer, incorrect" />}
            </button>
          );
        })}
      </div>
      <div aria-live="polite">
        {answered && (
          <div className="mt-3 text-sm">
            <p><strong>{choice === question.answer ? "Correct." : "Not quite."}</strong> {question.why}</p>
            <Button variant="ghost" size="sm" className="-ml-3 mt-1" onClick={() => actions.retry(question.id)}>Try again</Button>
          </div>
        )}
      </div>
    </fieldset>
  );
}
