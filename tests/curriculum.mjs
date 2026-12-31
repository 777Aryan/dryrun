import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import ts from "typescript";
const local = createRequire(import.meta.url);
local.extensions[".ts"] = (module, file) =>
  module._compile(
    ts.transpileModule(readFileSync(file, "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        esModuleInterop: true,
      },
    }).outputText,
    file,
  );
const { courses } = local("../src/lib/data/courses.ts");
const { problems, languages, template } = local(
  "../src/lib/practice/problems.ts",
);
const course = courses.find((c) => c.slug === "cpp-dsa");
assert.equal(course.modules.length, 15);
const lessons = course.modules.flatMap((m) => m.lessons);
assert.equal(lessons.length, 47);
assert.equal(new Set(lessons.map((l) => l.slug)).size, 47);
assert.deepEqual(
  lessons.filter((l) => l.premium).map((l) => l.slug),
  ["sliding-window", "reverse-linked-list"],
);
const original = {
  "binary-search": [5, -1, -1, 0, -1, 0, 3, -1, 2],
  "big-o": [2, 0, 0, 2, 1],
  "sliding-window": [6, -1, 0, 0, 0, 7],
  "reverse-linked-list": [2, -1, -1, -1, 0, 3],
};
let total = 0;
for (const [i, l] of lessons.entries()) {
  assert.equal(l.number, i + 1);
  assert.equal(l.quiz.length, 2);
  for (const q of l.quiz) {
    assert.ok(q.options[q.answer] && q.why);
    assert.equal(new Set(q.options).size, q.options.length);
  }
  const p = problems[l.slug];
  for (const lang of languages)
    assert.ok(template(p, lang).includes(p.name + "("));
  const expected = original[l.slug] ?? p.expected;
  assert.equal(expected.length, p.cases.length);
  p.cases.forEach(([a, k], j) => {
    assert.ok(!p.valid || p.valid(a, k), l.slug);
    assert.equal(p.evaluate([...a], k), expected[j], l.slug + " " + j);
    total++;
  });
}
console.log(
  "15 modules, 47 lessons, 94 core checks and",
  total,
  "expected outputs passed",
);

const totals = { oop: 24, "operating-systems": 26, "computer-networks": 27, "system-design": 33 };
for (const [slug, total] of Object.entries(totals)) {
  const { modules } = courses.find(c => c.slug === slug);
  assert.equal(modules.length, 5);
  const rows = modules.flatMap(m => m.lessons);
  assert.equal(new Set(rows.map(l => l.key)).size, total);
  assert.equal(rows.length, total);
  rows.forEach((lesson, index) => {
    assert.equal(lesson.number, index + 1);
    assert.ok(lesson.core.objective && lesson.core.diagram && lesson.core.example);
    assert.equal(lesson.quiz.length, 2);
    for (const q of lesson.quiz) assert.ok(q.why && q.options[q.answer]);
  });
}
const all = courses.flatMap(c => c.modules.flatMap(m => m.lessons));
assert.equal(all.filter(l => !l.premium).length,149);
const {stories}=local("../src/lib/data/hood.ts");
assert.equal(new Set(stories.map(s=>s.slug)).size,12);
for(const story of stories) for(const key of story.related) assert.ok(all.some(l=>l.key===key),key);
console.log("110 core lessons and 12 sets of related links passed");
