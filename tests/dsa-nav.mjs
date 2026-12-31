import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const base = process.env.BASE_URL ?? "http://localhost:3000";
try {
  for (const width of [320, 1280]) {
    const page = await b.newPage({ viewport: { width, height: 840 } });
    page.setDefaultTimeout(8000);
    await page.goto(base + "/courses/cpp-dsa", { waitUntil: "networkidle" });
    assert.equal(await page.locator("main section ul a").count(), 47);
    const key = "cpp-dsa/binary-search";
    await page.evaluate(
      (key) =>
        localStorage.setItem(
          "dryrun:v1",
          JSON.stringify({
            completed: { [key]: "2026-12-25" },
            bookmarks: [key],
            answers: { [key + "#0"]: 1 },
          }),
        ),
      key,
    );
    await page.goto(base + "/learn/" + key, { waitUntil: "networkidle" });
    await page.getByText("Correct.", { exact: true }).waitFor();
    await page
      .getByRole("button", { name: "Remove bookmark: Binary search" })
      .waitFor();
    const nav = page.getByRole("navigation", { name: "Curriculum" });
    if (width === 320)
      await nav.getByRole("button", { name: "Expand curriculum" }).click();
    await nav.getByText("1 of 47 complete").waitFor();
    assert.equal(await nav.getByRole("button").count(), 16);
    assert.match(
      await nav.locator('[aria-current="page"]').innerText(),
      /18\./,
    );
    const moduleButton = nav.getByRole("button", { name: /Bonus interview/ });
    await moduleButton.click();
    await moduleButton.click();
    await moduleButton.click();
    await nav.getByRole("link", { name: /Tries/ }).click();
    await page.waitForURL("**/tries");
    await page.getByText("Animation coming soon").waitFor();
    await page.getByRole("link", { name: "Previous" }).click();
    await page.waitForURL("**/unique-xor");
    await page.getByRole("button", { name: "Mark as complete" }).click();
    await page.reload({ waitUntil: "networkidle" });
    await page
      .getByRole("button", { name: "Completed", exact: true })
      .waitFor();
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
    console.log(width, "navigation, legacy and new progress passed");
  }
} finally {
  await b.close();
}
