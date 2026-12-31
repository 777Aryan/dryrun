import Link from "next/link";
import { notFound } from "next/navigation";
import { stories } from "@/lib/data/hood";
import { videoSources } from "@/lib/data/videos";
import { getLesson, lessonHref } from "@/lib/data";
import { VideoPlayer } from "@/components/video/player";
import { Quiz } from "@/components/lesson/quiz";
import { StoryArt } from "@/components/marketing/story-art";
export const generateStaticParams = () => stories.map(({ slug }) => ({ slug }));
type Props = { params: Promise<{ slug: string }> };
async function story({ params }: Props) {
  const { slug } = await params;
  return stories.find((s) => s.slug === slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const s = await story(props);
  return { title: s.title, description: s.intro };
}
export default async function Page(props: Props) {
  const s = await story(props);
  const id = "under-the-hood/" + s.slug;
  const src = videoSources[id];
  const [prompt, right, wrong, why] = s.check;
  const answer = stories.indexOf(s) % 2;
  return (
    <article className="mx-auto max-w-5xl px-5 py-10">
      <Link href="/under-the-hood" className="text-accent-ink">
        ← Under the Hood
      </Link>
      <h1 className="my-5 max-w-3xl text-3xl font-semibold tracking-tight sm:text-5xl">
        {s.title}
      </h1>
      <p className="text-sm text-accent-ink">
        {s.topics.join(" · ")} · {s.minutes} min
      </p>
      <p className="my-6 max-w-2xl text-lg">{s.intro}</p>
      <div className="grid items-center gap-8 md:grid-cols-2">
        {src ? (
          <div className="mx-auto w-full max-w-[clamp(280px,41svh,340px)]">
            <VideoPlayer
              scene=""
              portrait
              title={s.title}
              courseSlug="under-the-hood"
              src={src}
            />
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border bg-surface">
            <StoryArt slug={s.slug} />
            <p className="px-3 py-3 text-center text-sm font-medium text-muted-foreground">
              Animation coming soon
            </p>
          </div>
        )}
        <div>
          <h2 className="text-xl font-semibold">How it works</h2>
          <ol className="mt-5 space-y-5">
            {s.steps.map((step, i) => (
              <li key={step} className="flex gap-4">
                <span className="font-mono text-accent-ink">0{i + 1}</span>
                {step}
              </li>
            ))}
          </ol>
        </div>
      </div>
      <div className="mx-auto mt-10 max-w-2xl space-y-4">
        <h2 className="text-xl font-semibold">A closer look</h2>
        <p>{s.detail}</p>
        <h2 className="pt-4 text-xl font-semibold">Quick check</h2>
        <Quiz
          question={{
            id,
            prompt,
            answer,
            options: answer ? [wrong, right] : [right, wrong],
            why,
          }}
        />
        <h2 className="pt-4 text-xl font-semibold">Related lessons</h2>
        {s.related.map((key) => {
          const lesson = getLesson(key);
          if (!lesson) throw Error("Missing lesson " + key);
          return (
            <Link
              key={key}
              className="block text-accent-ink hover:underline"
              href={lessonHref(lesson)}
            >
              {lesson.title} →
            </Link>
          );
        })}
      </div>
    </article>
  );
}
