import { clerkEnabled } from "@/lib/clerk";
import { auth } from "@clerk/nextjs/server";
import { neon } from "@neondatabase/serverless";
import { allLessons } from "@/lib/data";
import { videoSources } from "@/lib/data/videos";

const lessons = new Set(allLessons.map((l) => l.key));
const positions = new Set([...lessons, ...Object.values(videoSources)]);
const questions = new Map(
  allLessons.flatMap((l) =>
    [...l.quiz, ...(l.advanced ? [l.advanced] : [])].map(
      (q) => [q.id, q.options.length] as const,
    ),
  ),
);
const respond = (body: unknown, status = 200) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
const record = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);
function valid(data: unknown) {
  if (!record(data) || Object.keys(data).length !== 6) return false;
  const {
    completed,
    bookmarks,
    answers,
    positions: times,
    recent,
    activeDays,
  } = data;
  return (
    record(completed) &&
    Object.entries(completed).every(
      ([k, v]) =>
        lessons.has(k) &&
        typeof v === "string" &&
        /^\d{4}-\d\d-\d\dT/.test(v) &&
        v.length === 24 &&
        Number.isFinite(Date.parse(v)),
    ) &&
    record(times) &&
    Object.entries(times).every(
      ([k, v]) =>
        positions.has(k) && typeof v === "number" && v >= 0 && v < 86400,
    ) &&
    record(answers) &&
    Object.entries(answers).every(
      ([k, v]) =>
        typeof v === "number" &&
        Number.isInteger(v) &&
        v >= 0 &&
        v < (questions.get(k) ?? 0),
    ) &&
    [bookmarks, recent].every(
      (a) =>
        Array.isArray(a) &&
        new Set(a).size === a.length &&
        a.every((k) => lessons.has(k)),
    ) &&
    Array.isArray(recent) &&
    recent.length <= 8 &&
    Array.isArray(activeDays) &&
    activeDays.every(
      (d) => typeof d === "string" && /^\d{4}-\d\d-\d\d$/.test(d),
    )
  );
}
let initialized: Promise<unknown> | undefined;
async function handle(req: Request) {
  if (!clerkEnabled || !process.env.DATABASE_URL || !["preview","production"].includes(process.env.VERCEL_ENV ?? ""))
    return respond(null, 503);
  const { userId } = await auth();
  if (!userId) return respond(null, 401);
  // Reject delayed writes from a browser which has switched accounts.
  if (req.headers.get("x-dryrun-profile") !== userId) return respond(null, 403);
  const sql = neon(process.env.DATABASE_URL);
  try {
    let input;
    if (req.method === "PUT") {
      if (
        req.headers.get("origin") !== new URL(req.url).origin ||
        req.headers.get("content-type") !== "application/json"
      )
        return respond(null, 403);
      const text = await req.text();
      if (text.length > 60000) return respond(null, 413);
      input = JSON.parse(text);
      if (
        !input ||
        !Number.isSafeInteger(input.version) ||
        input.version < 0 ||
        !valid(input.data)
      )
        return respond(null, 400);
    }
    initialized ??= Promise.resolve(
      sql`CREATE TABLE IF NOT EXISTS dryrun_progress (
      owner_id text PRIMARY KEY, version bigint NOT NULL, data jsonb NOT NULL,
      updated_at timestamptz NOT NULL DEFAULT now())`,
    ).catch((e) => {
      initialized = undefined;
      throw e;
    });
    await initialized;
    if (input) {
      const body = JSON.stringify(input.data);
      const rows =
        input.version === 0
          ? await sql`INSERT INTO dryrun_progress(owner_id, version, data) VALUES (${userId},1,${body}::jsonb)
            ON CONFLICT DO NOTHING RETURNING version::int`
          : await sql`UPDATE dryrun_progress SET data=${body}::jsonb, version=version+1, updated_at=now()
            WHERE owner_id=${userId} AND version=${input.version} RETURNING version::int`;
      if (rows.length) return respond(rows[0]);
    }
    const [row] =
      await sql`SELECT version::int,data FROM dryrun_progress WHERE owner_id=${userId}`;
    return respond(row ?? { version: 0, data: null }, input ? 409 : 200);
  } catch (error) {
    return respond(null, error instanceof SyntaxError ? 400 : 503);
  }
}
export { handle as GET, handle as PUT };
