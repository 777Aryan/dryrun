import { existsSync } from "node:fs";
import assert from "node:assert/strict";
import { chromium } from "playwright";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
});
const base = process.env.BASE_URL ?? "http://localhost:3000";
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(base + "/explore", { waitUntil: "domcontentloaded" });
  await page.evaluate(() => {
    for (const key of ["dryrun:v1", "dryrun:clerk:guest"])
      localStorage.setItem(key, JSON.stringify({ premium: true }));
  });
  await page.locator("main article").first().waitFor();
  const paths = await page
    .locator("main article")
    .evaluateAll((items) =>
      items.map((item) => item.querySelector("a").pathname),
    );
  assert.equal(new Set(paths).size, 161);
  let editors = 0;
  for (const path of paths) {
    await page.goto(base + path, { waitUntil: "domcontentloaded" });
    await page.getByTestId("player").waitFor();
    await page.locator("#trace pre").waitFor();
    await page.locator("fieldset").first().waitFor();
    if (path.includes("/cpp-dsa/")) {
      assert.ok([2, 3].includes(await page.locator("fieldset").count()));
      const file = "/videos/" + path.split("/").at(-1) + ".mp4";
      if (existsSync("public" + file)) {
        assert.equal(await page.locator("video").getAttribute("src"), file);
      } else await page.getByText("Animation coming soon").waitFor();
    } else if (!path.includes("/dbms-sql/")) {
      await page.getByText("Animation coming soon").waitFor();
      assert.ok([2, 3].includes(await page.locator("fieldset").count()),path);
    } else
      await page
        .getByRole("heading", { name: "Interview questions" })
        .waitFor();
    if (
      path.includes("/cpp-dsa/") ||
      /oop\/(classes-objects|encapsulation|inheritance|polymorphism)$/.test(
        path,
      )
    ) {
      await page.locator(".cm-content").waitFor();
      editors++;
    }
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      390,
      path,
    );
  }
  assert.equal(editors, 51);
  assert.deepEqual(errors, []);
  console.log("161 lessons, 51 editors and all mobile widths passed");
} finally {
  await browser.close();
}
