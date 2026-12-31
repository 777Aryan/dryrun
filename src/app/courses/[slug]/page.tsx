import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CourseOverview } from "@/components/course/overview";
import { courses, getCourse } from "@/lib/data";

type P = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => courses.map((c) => ({ slug: c.slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> { return { title: getCourse((await params).slug)?.title }; }
export default async function CoursePage({ params }: P) {
  const course = getCourse((await params).slug);
  if (!course) notFound();
  return <CourseOverview slug={course.slug} />;
}
