import type { Course, Lesson, Question } from "@/lib/types";
import modules from "./modules.json";
import patterns from "./patterns.json";
import { videoSources } from "./videos";

function check(
  id: string,
  [prompt, right, wrong, why]: string[],
  flip: number,
): Question {
  return {
    id,
    prompt,
    options: flip ? [wrong, right] : [right, wrong],
    answer: flip,
    why,
  };
}
const extra: Record<string, string[]> = {
  "big-o": [
    "Which term dominates 4n² + 8n for large n?",
    "4n²",
    "8n",
    "The quadratic term grows faster as n increases.",
  ],
  "sliding-window": [
    "How many width-three windows fit in five items?",
    "3",
    "2",
    "They begin at indices 0, 1 and 2.",
  ],
  "reverse-linked-list": [
    "Where does the original head point after reversal?",
    "Null",
    "The new head",
    "It becomes the tail, with no successor.",
  ],
};
export function expand(course: Course): Course {
  const existing = new Map(
    course.modules.flatMap((m) => m.lessons).map((l) => [l.slug, l]),
  );
  let number = 0;
  return {
    ...course,
    modules: modules.map((m, i) => ({
      ...m,
      lessons: m.lessons.map(([slug, title]): Lesson => {
        number++;
        const key = course.slug + "/" + slug;
        const old = existing.get(slug);
        if (old)
          return {
            ...old,
            title,
            number,
            quiz: extra[slug]
              ? [...old.quiz, check(key + "#1", extra[slug], number % 2)]
              : old.quiz,
          };
        const p = patterns[slug as keyof typeof patterns];

        return {
          slug,
          title,
          key,
          number,
          scene: slug,
          courseSlug: course.slug,
          videoSrc: videoSources[key],
          minutes: 5,
          difficulty: i < 3 ? "Beginner" : i < 12 ? "Intermediate" : "Advanced",
          premium: false,
          preview: true,
          summary: p.summary,
          hook: m.title,
          takeaways: [p.syntax, p.trap],
          quiz: [
            check(key + "#0", p.check, number % 2),
            check(key + "#1", p.apply, Math.floor(number / 2) % 2),
          ],
        };
      }),
    })),
  };
}
