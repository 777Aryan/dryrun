import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
});
try {
  const p = await browser.newPage();
  const base = process.env.BASE_URL ?? "http://localhost:3000";
  const lesson = base + "/learn/cpp-dsa/binary-search";
  await p.goto(base);
  const button = (name) => p.getByRole("button", { name, exact: true });
  await button("Next step").click();
  await p.getByText("38 > 23, so search the left half.").waitFor();
  await p.getByLabel("Search target").selectOption("99");
  await button("Play search").click();
  await p.getByText(/No elements left/).waitFor();
  await p.goto(lesson);
  const editor = p.locator(".cm-content");
  const result = p.locator("#practice [role=status]");
  async function enter(text) {
    await editor.click();
    await p.keyboard.press("ControlOrMeta+a");
    await p.keyboard.insertText(text);
  }
  async function check(message, action = "Run Code") {
    await button(action).click();
    await result
      .filter({ hasText: message })
      .waitFor({ timeout: 20000 })
      .catch(async () => {
        throw Error(await result.innerText());
      });
  }
  await enter("function search(nums, target) {return -1}");
  await check("1 / 2 passed");
  await enter("function search(nums, target) {return nums.indexOf(target)}");
  await check("9 / 9 passed", "Submit");
  await button("Custom input").click();
  await p.getByLabel("nums", { exact: true }).fill("[1, 4, 9]");
  await p.getByLabel("target", { exact: true }).fill("9");
  await check("Expected 2 · Actual 2");
  await p.getByLabel("Language", { exact: true }).selectOption("Python");
  await editor.getByText(/def search/).waitFor();
  await p.reload();
  await editor.getByText(/def search/).waitFor();
  await p.getByLabel("Language", { exact: true }).selectOption("JavaScript");
  await editor.getByText(/indexOf/).waitFor();
  await enter("function search(){ throw new Error('bad input') }");
  await check("bad input");
  await enter("function search(){ while(true){} }");
  await check(/interrupted|timed out/);
  p.once("dialog", (d) => d.accept());
  await button("Reset").click();
  assert.match(await editor.innerText(), /Write your code/);
  console.log(
    "Passed interactive trace, grading, drafts, custom input, reset and JavaScript isolation checks",
  );
  if (process.env.TEST_NATIVE) {
    for (const [lang, source] of Object.entries({
      Python:
        "def search(nums, target):\n    return nums.index(target) if target in nums else -1",
      "C++":
        "class Solution {public: int search(vector<int>& a,int t){ for(int i=0;i<a.size();i++) if(a[i]==t)return i;return -1; }};",
      Java: "class Solution { public int search(int[] a,int t){for(int i=0;i<a.length;i++) if(a[i]==t)return i;return -1;}}",
    })) {
      await p.getByLabel("Language", { exact: true }).selectOption(lang);
      await editor.getByText(/Write your code/).waitFor();
      await enter(source);
      await check("9 / 9 passed", "Submit");
      console.log(lang, "passed");
    }
    await enter("class Solution { broken }");
    await check(/error:/);
    await p.getByLabel("Language", { exact: true }).selectOption("Python");
    await enter("def search(a,t):\n    print('x'*10000)");
    await check("Output limit");
    await enter("def search(a,t):\n    while True: pass");
    await check(/limit|Killed/);
    console.log("Passed compile failure, output cap and time limit checks");
  }
} finally {
  await browser.close();
}
