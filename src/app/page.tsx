import { Episodes } from "@/components/marketing/episodes";
import { StoryCard } from "@/components/marketing/story-card";
import { stories } from "@/lib/data/hood";
import Link from "next/link";
import { ArrowRight, Code2, Play } from "lucide-react";
import { HeroDemo } from "@/components/marketing/hero-demo";
import { PathRow, LessonCard } from "@/components/course/cards";
import { courses, getLesson } from "@/lib/data";

export default function Home() {
  const featured = [
    "cpp-dsa/binary-search",
    "dbms-sql/sql-joins",
    "operating-systems/processes-threads",
    "computer-networks/tcp-handshake",
  ];

  return (
    <div className="container-page dryrun-home">
      <section className="home-hero">
        <div className="home-hero-copy">
          <span className="home-eyebrow">
            <span />
            COMPUTER SCIENCE, VISUALIZED
          </span>

          <h1>
            Learn the logic.<br />
            <em>See it in action.</em>
          </h1>

          <p>
            Understand the algorithms and systems behind code through
            animated lessons, interactive challenges and hands-on practice.
          </p>

          <div className="home-actions">
            <Link href="/courses" className="home-primary">
              Start learning <ArrowRight size={18} />
            </Link>
            <Link href="#shorts" className="home-secondary">
              <Play size={16} /> Explore free lessons
            </Link>
          </div>
        </div>

        <div className="home-hero-demo">
          <div className="home-demo-label">
            <span><Code2 size={17} /> LIVE ALGORITHM</span>
            <span>01 / BINARY SEARCH</span>
          </div>
          <HeroDemo />
          <div className="home-demo-footer">
            <span>Understand each step. Try it yourself.</span>
            <Link href="/learn/cpp-dsa/binary-search">
              Open lesson <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      <div className="home-method">
        <div><small>01 — WATCH</small><strong>Visual explanations</strong></div>
        <div><small>02 — UNDERSTAND</small><strong>Learn the reasoning</strong></div>
        <div><small>03 — PRACTISE</small><strong>Write real code</strong></div>
      </div>

      <section className="home-content">
        <div className="section-title">
          <h2>Find your learning path.</h2>
          <Link href="/courses">All courses <ArrowRight /></Link>
        </div>
        <div className="paths">
          {courses.map((course) => (
            <PathRow key={course.slug} course={course} />
          ))}
        </div>
      </section>

      <section className="home-content">
        <div className="section-title">
          <h2>Animated stories with Pip &amp; Luma</h2>
          <Link href="/stories">Watch series <ArrowRight /></Link>
        </div>
        <Episodes />
      </section>

      <section className="home-content">
        <div className="section-title">
          <h2>Under the Hood</h2>
          <Link href="/under-the-hood">All explainers <ArrowRight /></Link>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {stories.slice(0, 3).map(story => <StoryCard key={story.slug} story={story} />)}
        </div>
      </section>

      <section className="home-content" id="shorts">
        <div className="section-title">
          <h2>Start with something free.</h2>
          <Link href="/explore">All lessons <ArrowRight /></Link>
        </div>

        <div className="grid grid-cols-1 gap-6 min-[480px]:grid-cols-2 lg:grid-cols-4">
          {featured.map((key) => {
            const lesson = getLesson(key);
            return lesson ? <LessonCard key={key} lesson={lesson} /> : null;
          })}
        </div>
      </section>
    </div>
  );
}