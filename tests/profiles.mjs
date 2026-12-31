import assert from "node:assert/strict";
import { chromium } from "playwright";
const base = process.env.BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
});
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(7000);
  const go = (path) => page.goto(base + path, { waitUntil: "networkidle" });
  const button = (name) => page.getByRole("button", { name, exact: true });
  async function login(name) {
    await go("/signin");
    await page.getByLabel("Name").fill(name);
    await page.getByLabel("Email").fill(name + "@example.org");
    await button("Continue").click();
    await page.waitForURL("**/dashboard");
  }
  async function logout() {
    await go("/signin");
    await button("Sign out").click();
    await button("Continue").waitFor();
  }
  const path = "/learn/cpp-dsa/binary-search";
  const editor = page.locator(".cm-content");
  await go(path);
  await editor.click();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.insertText("function search(nums,target){return 65}");
  await button("Mark as complete").click();
  await login("First");
  await go(path);
  assert.match(await editor.innerText(), /65/);
  await button("Completed").waitFor();
  await logout();
  await login("Second");
  await go(path);
  assert.doesNotMatch(await editor.innerText(), /65/);
  await button("Mark as complete").waitFor();
  await logout();
  await login("First");
  await go(path);
  assert.match(await editor.innerText(), /65/);
  await button("Completed").waitFor();
  console.log("Guest transfer, profile isolation and restoration passed");
} finally {
  await browser.close();
}
