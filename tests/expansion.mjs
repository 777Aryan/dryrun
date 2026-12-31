import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium } from "playwright";
const data = JSON.parse(readFileSync("src/lib/data/roadmap.json", "utf8"));
const base = process.env.BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
});
try {
  for (const width of [1280, 390]) {
    const p = await browser.newPage({ viewport: { width, height: 844 } });
    p.setDefaultTimeout(6500);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message.slice(0, 80)));
    const fits = async () =>
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        p.url(),
      );
    const go = async (path) => {
      const r = await p.goto(base + path, { waitUntil: "domcontentloaded" });
      assert.equal(r.status(), 200, path);
      await fits();
    };
    await go("/");
    await p.getByText("All explainers").waitFor();
    if (width < 600) await p.getByLabel("Menu", { exact: true }).click();
    await p.locator('nav:visible a[href="/under-the-hood"]').click();
    const search = p.getByLabel("Search explainers");
    await search.waitFor();
    await fits();
    const cards = p.locator('main a[href^="/under-the-hood/"]');
    assert.equal(await cards.count(), 12);
    const urls = await cards.evaluateAll((as) => as.map((a) => a.pathname));
    await search.fill("UPI");
    await p.getByText("1 explainer", { exact: true }).waitFor();
    await search.fill("");
    await p.getByLabel("Topic", { exact: true }).selectOption("Row locking");
    assert.equal(await cards.count(), 1);
    for (const path of urls) {
      await go(path);
      assert((await p.locator('article a[href^="/learn/"]').count()) >= 2);
      if (/concert-seat|cricket-score/.test(path)) {
        await p.locator('button[aria-label^="Play "]').click();
        await p.waitForFunction(() => {
          const v = document.querySelector("video");
          return (
            v.currentTime > 0.2 && !v.muted && v.videoHeight > v.videoWidth
          );
        });
        await fits();
      } else await p.getByText("Animation coming soon").waitFor();
      await p.locator("fieldset button").first().click();
      await p.getByLabel("Correct answer").waitFor();
    }
    console.log(
      width,
      "home, collection, 12 explainers, playback and quizzes passed",
    );
    for (const [course, modules] of Object.entries(data)) {
      const lessons = modules.flatMap((m) => m.lessons);
      await go("/courses/" + course);
      await p
        .getByText("0 of " + lessons.length + " lessons complete")
        .first()
        .waitFor();
      const path = "/learn/" + course + "/";
      await go(path + lessons[0].slug);
      await p.getByText("Animation coming soon").waitFor();
      const nav = p.locator('nav[aria-label="Curriculum"]:visible');
      if (width < 600) await nav.getByLabel("Expand curriculum").click();
      const buttons = nav.locator("button[aria-expanded]");
      await buttons.nth(1).click();
      await buttons.nth(1).click();
      await nav.getByRole("checkbox").first().check();
      await nav.locator('a[href="' + path + lessons[1].slug + '"]').click();
      await p.waitForURL("**" + path + lessons[1].slug, {
        waitUntil: "domcontentloaded",
      });
      await p.locator("fieldset button").first().click();
      await p.getByLabel("Correct answer").first().waitFor();
      await fits();
      await go("/courses/" + course);
      await p
        .getByText("1 of " + lessons.length + " lessons complete")
        .first()
        .waitFor();
      console.log(width, course, lessons.length, "passed");
    }
    assert.deepEqual(errors, []);
    await p.close();
  }
} finally {
  await browser.close();
}
