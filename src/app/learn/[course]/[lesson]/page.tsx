import patterns from "@/lib/data/patterns.json";
import { notes } from "@/lib/data/notes";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LessonView } from "@/components/lesson/lesson-view";
import { allLessons, getLesson } from "@/lib/data";

type P = { params: Promise<{ course: string; lesson: string }> };
export const generateStaticParams = () => allLessons.map((l) => ({ course: l.courseSlug, lesson: l.slug }));
const find = async (params: P["params"]) => { const p = await params; return getLesson(`${p.course}/${p.lesson}`); };
export async function generateMetadata({ params }: P): Promise<Metadata> { return { title: (await find(params))?.title }; }
export default async function LessonPage({ params }: P) {
  const lesson = await find(params);
  if (!lesson) notFound();
  const p = patterns[lesson.slug as keyof typeof patterns];
  // Before launch, premium bodies must be fetched server-side after an entitlement check.
  return <LessonView key={lesson.key} lessonKey={lesson.key} note={lesson.preview ? [p.trace,p.syntax,p.time+". "+p.cost,p.trap] : notes[lesson.scene]} />;
}
