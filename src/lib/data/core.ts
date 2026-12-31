import roadmap from "./roadmap.json";
import { videoSources } from "./videos";
import type { Course, Lesson, Question } from "../types";

export function expandCore(course: Course): Course {
  if (!Object.hasOwn(roadmap, course.slug)) return course;
  const modules = roadmap[course.slug as keyof typeof roadmap];
  const original = course.modules.flatMap((m) => m.lessons);
  let index = 0;
  return {
    ...course,
    title:
      course.slug === "oop"
        ? "Object-Oriented Programming (C++)"
        : course.title,
    modules: modules.map((m, i) => ({
      title: m.title,
      description: m.description,
      lessons: m.lessons.map((entry): Lesson => {
        const { slug, title, summary, example, diagram, check, claim, reason } =
          entry;
        const number = ++index;
        const key = course.slug + "/" + slug;
        const old = original.find((l) => l.slug === slug);
        const [prompt, right, wrong, why] = check;
        const make = (
          id: string,
          prompt: string,
          right: string,
          wrong: string,
          why: string,
          flip: number,
        ): Question => ({
          id: key + "#" + id,
          prompt,
          options: flip ? [wrong, right] : [right, wrong],
          answer: flip,
          why,
        });
        const main = make("concept", prompt, right, wrong, why, number % 2);
        const valid = number % 3 === 1;
        const applied = make(
          "scenario",
          "True or false? " + (valid ? summary : claim),
          valid ? "True" : "False",
          valid ? "False" : "True",
          valid ? example : reason,
          Math.floor(number / 2) % 2,
        );
        return {
          ...old,
          slug,
          title,
          key,
          courseSlug: course.slug,
          number,
          scene: old?.scene ?? key,
          videoSrc: videoSources[key],
          premium: old?.premium ?? false,
          minutes: old?.minutes ?? (i < 2 ? 4 : 6),
          difficulty:
            old?.difficulty ??
            (i < 2 ? "Beginner" : i === 4 ? "Advanced" : "Intermediate"),
          hook: m.title,
          summary,
          core: {
            example,
            diagram,
            objective: entry.objective,
            prompt,
            answer: right + ". " + why,
          },
          takeaways: old?.takeaways ?? [why, reason],
          quiz: old ? [...old.quiz, applied].slice(0, 2) : [main, applied],
        };
      }),
    })),
  };
}
