export type Difficulty = "Beginner" | "Intermediate" | "Advanced";
export type Subject = "Programming" | "Data" | "Systems";
export type Question = { id: string; prompt: string; options: string[]; answer: number; why: string };
export type Lesson = {
  key: string; slug: string; courseSlug: string; title: string; hook: string; minutes: number;
  difficulty: Difficulty; premium: boolean; scene: string; summary: string; takeaways: string[];
  core?: {example:string; diagram:string; prompt:string; objective:string; answer:string};
  number?: number; preview?: boolean; quiz: Question[]; advanced?: Question; interview?: { q: string; a: string }; exercise?: string;
  /** Set to an MP4 path (e.g. "/videos/binary-search.mp4") to replace the placeholder animation. */
  videoSrc?: string;
};
export type Module = { description?: string; title: string; lessons: Lesson[] };
export type Course = { slug: string; title: string; subject: Subject; difficulty: Difficulty; blurb: string; modules: Module[] };
