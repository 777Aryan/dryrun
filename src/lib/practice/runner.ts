import type { Example, Language } from "./problems";

type Result =
  { values: number[]; error?: never } | { error: string; values?: never };
export async function run(
  language: Language,
  code: string,
  name: string,
  cases: Example[],
): Promise<Result> {
  if (code.length > 16000)
    return { error: "Source exceeds 16,000 characters." };
  if (language !== "JavaScript") {
    const res = await fetch("/api/run", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ language, code, name, cases }),
      signal: AbortSignal.timeout(18000),
    });
    if (!res.headers.get("content-type")?.includes("application/json"))
      throw Error("Sandbox unavailable");
    return res.json();
  }
  const worker = new Worker(
    new URL("./javascript.worker.ts", import.meta.url),
    { type: "module" },
  );
  return new Promise<Result>((resolve) => {
    const timer = setTimeout(
      () => resolve({ error: "Execution timed out." }),
      5000,
    );
    worker.onmessage = (e) => {
      clearTimeout(timer);
      resolve(e.data);
    };
    worker.onerror = () => {
      clearTimeout(timer);
      resolve({ error: "Could not load JavaScript sandbox." });
    };
    worker.postMessage({ code, name, cases });
  }).finally(() => worker.terminate());
}
