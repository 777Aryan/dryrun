import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
});
try {
  for (const width of [1280, 390]) {
    const p = await browser.newPage({ viewport: { width, height: 850 } });
    const errors = [];
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text().slice(0, 120));
    });
    p.setDefaultTimeout(9000);
    const go = (path) =>
      p.goto((process.env.BASE_URL ?? "http://localhost:3000") + path, {
        waitUntil: "networkidle",
      });
    const check = p.getByRole("checkbox", { name: /Completed: From problem/ });
    await go("/explore");
    assert.equal(
      (await p.locator("main article a[aria-hidden] svg").count()) >= 67,
      true,
    );
    await check.check();
    assert.equal(new URL(p.url()).pathname, "/explore");
    await p.reload({ waitUntil: "networkidle" });
    assert(await check.isChecked());
    await go("/courses/cpp-dsa");
    await p.getByText("1 of 47 lessons complete").waitFor();
    await check.uncheck();
    await go("/learn/cpp-dsa/pseudocode");
    if (width < 600) await p.getByLabel("Expand curriculum").click();
    await check.check();
    await p.getByRole("button", { name: "Completed", exact: true }).waitFor();
    await go("/dashboard");
    assert.equal(await p.getByTestId("done").innerText(), "1");
    await go("/signin");
    assert.deepEqual(errors, []);
    console.log(
      width,
      await p.locator("h1").first().innerText(),
      "progress and thumbnails passed",
    );
  }
} finally {
  await browser.close();
}
