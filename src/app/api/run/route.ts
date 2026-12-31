import { spawn, execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import { problems, type Example } from "@/lib/practice/problems";

const invocations = {
  Python: "cat >answer.py && timeout -s KILL 3 python3 -I answer.py",
  "C++":
    "cat >answer.cpp && timeout -s KILL 7 g++ -std=c++17 -Werror=return-type answer.cpp -o answer && timeout -s KILL 3 ./answer",
  Java: "cat >Main.java && timeout -s KILL 7 javac -J-Xmx128m Main.java && timeout -s KILL 3 java -Xmx128m Main",
};
type Native = keyof typeof invocations;
function wrap(lang: Native, code: string, name: string, cases: Example[]) {
  switch (lang) {
    case "Python":
      return (
        code +
        "\n" +
        cases.map(([a, k]) => `print(${name}([${a}],${k}))`).join("\n")
      );
    case "Java":
      return `import java.util.*;\n${code}\nclass Main {public static void main(String[] args){\n${cases.map(([a, k]) => `System.out.println(new Solution().${name}(new int[]{${a}},${k}));`).join("\n")}\n}}`;
    case "C++":
      return `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n${code}\nint main(){\n${cases.map(([a, k]) => `{vector<int> a{${a}}; cout<<Solution().${name}(a,${k})<<endl;}`).join("\n")}\n}`;
  }
}
const unavailable =
  "Local sandbox unavailable. Start the Dryrun VM or use JavaScript.";
const fail = (error: string, status = 400) =>
  Response.json({ error }, { status });
let active = 0;
async function execute(lang: Native, source: string, count: number) {
  const id = "dryrun-" + randomUUID();
  const cli = process.env.DRYRUN_DOCKER!;
  return new Promise<Response>((resolve) => {
    const child = spawn(cli, [
      "run",
      "--pull=never",
      "--rm",
      "--name",
      id,
      "--network=none",
      "--read-only",
      "--tmpfs=/tmp:rw,exec,nosuid,nodev,size=48m",
      "--memory=384m",
      "--memory-swap=384m",
      "--cpus=1",
      "--pids-limit=64",
      "--cap-drop=ALL",
      "--security-opt=no-new-privileges",
      "--ulimit",
      "fsize=8388608:8388608",
      "--log-driver=none",
      "-i",
      "dryrun-lessons:1",
      "sh",
      "-c",
      invocations[lang],
    ]);
    let out = "",
      err = "",
      reason = "",
      bytes = 0;
    function stop(message: string) {
      if (reason) return;
      reason = message;
      execFile(cli, ["rm", "-f", id], { timeout: 3000 }, () => child.kill());
    }
    const timer = setTimeout(() => stop("Time limit exceeded."), 12000);
    child.stdin.on("error", () => {});
    child.stdin.end(source);
    for (const stream of [child.stdout, child.stderr])
      stream.on("data", (chunk) => {
        if (reason) return;
        bytes += chunk.length;
        if (bytes > 8192) return stop("Output limit exceeded (8 KB).");
        if (stream === child.stdout) out += chunk;
        else err += chunk;
      });
    child.on("error", () => {
      clearTimeout(timer);
      resolve(fail(unavailable, 503));
    });
    child.on("close", (status) => {
      clearTimeout(timer);
      if (reason) return resolve(fail(reason));
      if (status === 125 || status === null)
        return resolve(fail(unavailable, 503));
      if (status !== 0)
        return resolve(
          fail(
            status === 137 || status === 143
              ? "Time or memory limit exceeded."
              : err.trim() || "Execution failed.",
          ),
        );
      const lines = out.trim().split(/\r?\n/);
      if (
        lines.length !== count ||
        !lines.every(
          (s) => /^-?\d+$/.test(s) && Number.isSafeInteger(Number(s)),
        )
      )
        return resolve(
          fail(
            "Return one integer per case without printing extra output.\n" +
              out,
          ),
        );
      resolve(Response.json({ values: lines.map(Number) }));
    });
  });
}
export async function GET(req: Request) {
  if (process.env.NODE_ENV !== "development" || process.env.VERCEL) return fail("Execution disabled", 403);
  const cli = process.env.DRYRUN_DOCKER;
  if (
    !cli ||
    !/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.get("host") ?? "")
  )
    return Response.json({ available: false });
  return new Promise<Response>((resolve) => {
    execFile(
      cli,
      ["image", "inspect", "--format", "{{.Id}}", "dryrun-lessons:1"],
      { timeout: 3000 },
      (error) => resolve(Response.json({ available: !error })),
    );
  });
}
// Local development only. No host interpreter or shell fallback.
export async function POST(req: Request) {
  if (process.env.NODE_ENV !== "development" || process.env.VERCEL) return fail("Execution disabled", 403);
  if (!process.env.DRYRUN_DOCKER) return fail(unavailable, 503);
  const origin = req.headers.get("origin");
  if (
    !origin ||
    !/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin) ||
    new URL(origin).host !== req.headers.get("host") ||
    req.headers.get("content-type") !== "application/json"
  )
    return fail("Local requests only.", 403);
  if (!(
    Number(req.headers.get("content-length")) > 0 &&
    Number(req.headers.get("content-length")) <= 65536
  ))
    return fail("Request too large.");
  const body = await req.json().catch(() => null);
  const { language, code, name, cases } = body ?? {};
  if (
    typeof language !== "string" ||
    !Object.hasOwn(invocations, language) ||
    typeof code !== "string" ||
    code.length > 16000 ||
    !Object.values(problems).some((p) => p.name === name) ||
    !Array.isArray(cases) ||
    !cases.length ||
    cases.length > 12 ||
    !cases.every(
      (c) =>
        Array.isArray(c) &&
        c.length === 2 &&
        Array.isArray(c[0]) &&
        c[0].length <= 100 &&
        [...c[0], c[1]].every(
          (n) => Number.isInteger(n) && Math.abs(n) <= 1000,
        ),
    )
  )
    return fail("Invalid source or test inputs.");
  if (active >= 2) return fail("Sandbox busy. Try again shortly.", 429);
  active++;
  try {
    return await execute(
      language as Native,
      wrap(language as Native, code, name, cases),
      cases.length,
    );
  } finally {
    active--;
  }
}
