/** Content access layer. Swap these for Supabase queries later; pages only import from here. */
import { courses } from "./courses";
import type { Course, Lesson } from "@/lib/types";

export { courses };
export const lessonsOf = (c: Course): Lesson[] => c.modules.flatMap((m) => m.lessons);
export const allLessons: Lesson[] = courses.flatMap(lessonsOf);
export const getCourse = (slug: string) => courses.find((c) => c.slug === slug);
export const getLesson = (key: string) => allLessons.find((l) => l.key === key);
export const lessonHref = (l: Lesson) => `/learn/${l.courseSlug}/${l.slug}`;
export const PRICE = "₹149";
