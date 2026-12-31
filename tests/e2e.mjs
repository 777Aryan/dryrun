// Run `npm run build && npm start`, then `npm run test:e2e`.
import assert from "node:assert/strict";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const errors = [];
let passed = 0, failed = 0;

async function open(viewport = { width: 1280, height: 850 }) {
  const context = await browser.newContext({ viewport, reducedMotion: "reduce" });
  const page = await context.newPage();
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.setDefaultTimeout(7000);
  return page;
}
async function test(name, fn) {
  try { await fn(); passed++; console.log("ok  ", name); }
  catch (e) { failed++; console.log("FAIL", name, "\n     ", e.message.split("\n").slice(0, 4).join("\n      ")); }
}
const go = async (p, path) => { await p.goto(BASE + path, { waitUntil: "networkidle" }); };
const text = (p, id) => p.getByTestId(id).first().innerText();

const p = await open();

await test("landing navigation and theme toggle persist", async () => {
  await go(p, "/");
  await p.getByRole("button", { name: "Toggle dark mode" }).click();
  assert.match(await p.locator("html").getAttribute("class"), /dark/);
  await p.reload({ waitUntil: "networkidle" });
  assert.match(await p.locator("html").getAttribute("class"), /dark/);
  await p.getByRole("button", { name: "Toggle dark mode" }).click();
  await p.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Courses" }).click();
  await p.waitForURL("**/courses");
});

await test("course search and filters", async () => {
  await go(p, "/courses");
  const rows = p.locator('main a[href^="/courses/"]');
  assert.equal(await rows.count(), 6);
  await p.getByRole("button", { name: "Data", exact: true }).click();
  assert.equal(await rows.count(), 1);
  await p.getByRole("button", { name: "All subjects" }).click();
  await p.getByLabel("Difficulty").selectOption("Advanced");
  assert.equal(await rows.count(), 1);
  await p.getByLabel("Difficulty").selectOption("Any level");
  await p.getByLabel("Search courses").fill("deadlock");
  assert.equal(await rows.count(), 1);
  await p.getByLabel("Search courses").fill("zzzz");
  await p.getByRole("button", { name: "Clear filters" }).click();
  assert.equal(await rows.count(), 6);
});

await test("explore search and free filter", async () => {
  await go(p, "/explore");
  await p.getByLabel("Search lessons").fill("join");
  assert.equal(await p.locator("main article").count(), 1);
  await p.getByLabel("Search lessons").fill("");
  await p.getByRole("button", { name: "Free only" }).click();
  assert.equal(await p.locator("main article").count(), 149);
});

await test("player: play, pause, seek, speed, fullscreen", async () => {
  await go(p, "/learn/cpp-dsa/binary-search");
  const player = p.getByTestId("player");
  await player.getByRole("button", { name: /^Play/ }).click();
  await p.waitForTimeout(1300);
  await player.getByRole("button", { name: "Pause" }).click();
  const a = await text(p, "clock");
  assert.notEqual(a.split(" ")[0], "0:00");
  await p.waitForTimeout(600);
  assert.equal(await text(p, "clock"), a, "clock moved while paused");
  await p.getByLabel("Seek").fill("9");
  assert.match(await text(p, "clock"), /^0:09/);
  await p.getByLabel("Playback speed").selectOption("2");
  await player.getByRole("button", { name: /^Play/ }).click();
  await p.waitForTimeout(1500);
  await player.getByRole("button", { name: "Pause" }).click();
  assert.ok(Number((await text(p, "clock")).slice(2, 4)) >= 11, "2x speed");
  await player.getByRole("button", { name: "Fullscreen" }).click();
  await p.getByRole("button", { name: "Exit fullscreen" }).click();
  await p.getByRole("button", { name: "Fullscreen" }).waitFor();
});

await test("playback position is restored", async () => {
  await p.getByLabel("Seek").fill("6");
  await p.getByLabel("Seek").dispatchEvent("pointerup");
  await p.reload({ waitUntil: "networkidle" });
  assert.match(await text(p, "clock"), /^0:06/);
});

await test("quiz gives feedback, persists, and can be retried", async () => {
  await p.getByRole("button", { name: "It has an even length" }).click();
  await p.getByText("Not quite.").waitFor();
  await p.reload({ waitUntil: "networkidle" });
  await p.getByText("Not quite.").waitFor();
  await p.getByRole("button", { name: "Try again" }).click();
  await p.getByRole("button", { name: "It is sorted" }).click();
  await p.getByText("Correct.", { exact: true }).waitFor();
});

await test("complete, bookmark, next lesson, dashboard reflects it", async () => {
  await p.getByRole("button", { name: "Mark as complete" }).click();
  await p.getByRole("button", { name: "Bookmark: Binary search" }).click();
  await p.getByRole("link", { name: "Next lesson" }).click();
  await p.waitForURL("**/first-last");
  await go(p, "/dashboard");
  assert.equal(await text(p, "done"), "1");
  assert.equal(await text(p, "streak"), "1");
  await p.getByRole("button", { name: "Remove bookmark: Binary search" }).first().waitFor();
  await p.getByRole("heading", { name: "Continue learning" }).waitFor();
});

await test("premium lock, upgrade modal, preview unlocks", async () => {
  await go(p, "/learn/cpp-dsa/sliding-window");
  assert.equal(await p.getByTestId("player").count(), 0);
  await p.getByRole("button", { name: /Unlock for/ }).click();
  const dialog = p.getByRole("dialog");
  await dialog.getByText("₹149").waitFor();
  await p.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  await p.getByRole("button", { name: /Unlock for/ }).click();
  await p.getByRole("button", { name: "Preview Premium" }).click();
  await p.getByTestId("player").waitFor();
});

await test("curriculum sidebar collapses", async () => {
  await p.getByRole("button", { name: "Collapse curriculum" }).click();
  await p.getByRole("button", { name: "Expand curriculum" }).click();
});

await test("local sign in and reset", async () => {
  await go(p, "/signin");
  await p.getByLabel("Name").fill("Asha");
  await p.getByLabel("Email").fill("asha@example.com");
  await p.getByRole("button", { name: "Continue" }).click();
  await p.getByRole("heading", { name: "Welcome back, Asha" }).waitFor();
  p.once("dialog", (d) => d.accept());
  await p.getByRole("button", { name: "Reset progress" }).click();
  assert.equal(await text(p, "done"), "0");
});

await test("corrupt storage does not break the app", async () => {
  await go(p, "/");
  await p.evaluate(() => localStorage.setItem("dryrun:v1", "{oops"));
  await go(p, "/dashboard");
  await p.getByRole("heading", { name: "Start here" }).waitFor();
});

const paths = ["/", "/explore", "/courses", "/courses/dbms-sql", "/learn/oop/classes-objects", "/learn/oop/polymorphism", "/dashboard", "/pricing", "/signin", "/nope"];

await test("no horizontal overflow at 320, 390, 768", async () => {
  const bad = [];
  for (const width of [320, 390, 768]) {
    const m = await open({ width, height: 800 });
    for (const path of paths) {
      await go(m, path);
      const w = await m.evaluate(() => document.documentElement.scrollWidth);
      if (w > width) bad.push(`${path} @${width} -> ${w}`);
    }
    await m.context().close();
  }
  assert.deepEqual(bad, []);
});

await test("mobile menu navigates and closes", async () => {
  const m = await open({ width: 390, height: 800 });
  await go(m, "/");
  await m.getByRole("button", { name: "Menu" }).click();
  await m.getByRole("navigation", { name: "Mobile" }).getByRole("link", { name: "Pricing" }).click();
  await m.waitForURL("**/pricing");
  assert.equal(await m.getByRole("navigation", { name: "Mobile" }).count(), 0);
  await m.context().close();
});

await test("accessibility (axe, WCAG 2 AA), light and dark", async () => {
  const found = new Set();
  for (const theme of ["light", "dark"]) {
    const m = await open();
    await m.addInitScript((t) => localStorage.setItem("theme", t), theme);
    for (const path of paths.filter((x) => x !== "/nope")) {
      await go(m, path);
      const r = await new AxeBuilder({ page: m }).withTags(["wcag2a", "wcag2aa"]).analyze();
      for (const v of r.violations) found.add(`${theme} ${path} ${v.id}: ${v.nodes[0].target} ${v.nodes[0].failureSummary?.split("\n")[1] ?? ""}`);
    }
    await m.context().close();
  }
  assert.equal(found.size, 0, "\n" + [...found].join("\n"));
});

await browser.close();
// The /nope route is expected to log a 404.
const real = errors.filter((e) => !e.includes("404"));
if (real.length) console.log("Console errors:", [...new Set(real)]);
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed || real.length ? 1 : 0);
