"use client";
import { useEffect, useState, useMemo } from "react";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { tags } from "@lezer/highlight";
import CodeMirror, { EditorView } from "@uiw/react-codemirror";
import { cpp } from "@codemirror/lang-cpp";
import { java } from "@codemirror/lang-java";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import {
  languages,
  problems,
  template,
  type Language,
  type Example,
} from "@/lib/practice/problems";
import { run } from "@/lib/practice/runner";
import { Button } from "../ui/button";
import { RotateCcw, Play } from "lucide-react";
const syntax = syntaxHighlighting(
  HighlightStyle.define([
    {
      tag: [tags.keyword, tags.typeName],
      color: "var(--accent-ink)",
      fontWeight: "600",
    },
    { tag: [tags.string, tags.number, tags.bool], color: "var(--success)" },
    {
      tag: tags.comment,
      color: "var(--muted-foreground)",
      fontStyle: "italic",
    },
    { tag: tags.function(tags.variableName), color: "var(--danger)" },
  ]),
);
const modes = {
  JavaScript: javascript,
  Python: python,
  Java: java,
  "C++": cpp,
};
const integer = (x: unknown) =>
  typeof x === "number" && Number.isInteger(x) && Math.abs(x) <= 1000;
export default function Playground({
  slug,
  profile,
}: {
  slug: string;
  profile: string;
}) {
  const problem = problems[slug];
  const key = "dryrun:practice:" + profile + ":" + slug + ":";
  const [warning, warn] = useState(false);
  function read(k: string) {
    try {
      return localStorage.getItem(key + k);
    } catch {
      return null;
    }
  }
  function save(k: string, value: string) {
    try {
      localStorage.setItem(key + k, value);
    } catch {
      warn(true);
    }
  }
  const [lang, setLang] = useState<Language>(
    () => languages.find((l) => l === read("lang")) ?? "JavaScript",
  );
  const [code, setCode] = useState(() => read(lang) ?? template(problem, lang));
  const [solved, setSolved] = useState(() => read("passed") === "yes");
  const [custom, setCustom] = useState(false);
  const [nums, setNums] = useState(JSON.stringify(problem.cases[0][0]));
  const [arg, setArg] = useState(String(problem.cases[0][1]));
  const [available, setAvailable] = useState<boolean | null>(null);
  useEffect(() => {
    if (lang === "JavaScript") return;
    const controller = new AbortController();
    fetch("/api/run", { cache: "no-store", signal: controller.signal })
      .then((res) => res.json())
      .then((data) => setAvailable(Boolean(data.available)))
      .catch(() => {
        if (!controller.signal.aborted) setAvailable(false);
      });
    return () => controller.abort();
  }, [lang]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [rows, setRows] = useState<
    { input: string; expected: number; actual: number }[]
  >([]);

  const extensions = useMemo(
    () => [
      modes[lang](),
      syntax,
      EditorView.lineWrapping,
      EditorView.contentAttributes.of({ "aria-label": "Code editor" }),
    ],
    [lang],
  );
  function clear() {
    setRows([]);
    setError("");
  }
  function edit(value: string) {
    setCode(value);
    save(lang, value);
    clear();
  }
  async function execute(submit: boolean) {
    clear();
    let cases = submit ? problem.cases : problem.cases.slice(0, 2);
    if (custom && !submit) {
      let a;
      try {
        a = JSON.parse(nums);
      } catch {}
      const k = Number(arg);
      if (
        !Array.isArray(a) ||
        a.length > 100 ||
        !a.every(integer) ||
        !arg.trim() ||
        !integer(k) ||
        (problem.valid && !problem.valid(a, k))
      ) {
        setError(
          "Check the task constraints. Use a JSON array of up to 100 integers and an integer argument, all between −1000 and 1000.",
        );
        return;
      }
      cases = [[a, k] as Example];
    }
    setBusy(true);
    try {
      const result = await run(lang, code, problem.name, cases);
      if (result.error !== undefined) {
        if (lang !== "JavaScript" && result.error.includes("unavailable"))
          setAvailable(false);
        setError(result.error);
        return;
      }
      if (lang !== "JavaScript") setAvailable(true);
      const checked = cases.map(([a, k], i) => ({
        input: `[${a}], ${k}`,
        expected: problem.evaluate(a, k),
        actual: result.values[i],
      }));
      setRows(checked);
      if (submit && checked.every((r) => r.expected === r.actual)) {
        save("passed", "yes");
        setSolved(true);
      }
    } catch {
      setError(
        "Cannot reach the isolated runner. Try again or use JavaScript locally.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section id="practice" className="mt-10 scroll-mt-20">
      <h2 className="text-2xl">Coding playground</h2>
      <p className="my-3">{problem.task}</p>
      <div className="overflow-hidden rounded-xl border bg-surface text-sm">
        <div className="flex items-center justify-between border-b p-2">
          <select
            disabled={busy}
            aria-label="Language"
            className="rounded-md border bg-surface p-2"
            value={lang}
            onChange={(e) => {
              const l = e.target.value as Language;
              setAvailable(null);
              setLang(l);
              save("lang", l);
              setCode(read(l) ?? template(problem, l));
              clear();
            }}
          >
            {languages.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
          <Button
            disabled={busy}
            size="sm"
            variant="ghost"
            onClick={() => {
              if (confirm("Replace this draft with the starter code?"))
                edit(template(problem, lang));
            }}
          >
            <RotateCcw />
            Reset
          </Button>
        </div>
        <CodeMirror
          key={lang}
          theme="none"
          value={code}
          onChange={edit}
          height="255px"
          extensions={extensions}
          editable={!busy}
          indentWithTab={false}
          basicSetup={{ foldGutter: false, autocompletion: false }}
        />
        <div className="space-y-3 border-t p-3">
          <div className="flex flex-wrap items-center gap-2">
            {["Examples", "Custom input"].map((v, i) => (
              <Button
                disabled={busy}
                key={v}
                size="sm"
                variant={custom === !!i ? "outline" : "ghost"}
                aria-pressed={custom === !!i}
                onClick={() => {
                  setCustom(!!i);
                  clear();
                }}
              >
                {v}
              </Button>
            ))}
          </div>
          {custom ? (
            <div className="flex gap-3">
              <label className="min-w-0 flex-1">
                nums
                <input
                  disabled={busy}
                  className="w-full rounded border p-2 font-mono"
                  value={nums}
                  onChange={(e) => {
                    setNums(e.target.value);
                    clear();
                  }}
                />
              </label>
              <label className="w-24">
                {problem.arg}
                <input
                  disabled={busy}
                  className="w-full rounded border p-2 font-mono"
                  value={arg}
                  onChange={(e) => {
                    setArg(e.target.value);
                    clear();
                  }}
                />
              </label>
            </div>
          ) : (
            problem.cases.slice(0, 2).map(([a, k]) => (
              <p className="break-words font-mono text-xs" key={String(a)}>
                {problem.name}([{a.join(", ")}], {k}) → {problem.evaluate(a, k)}
              </p>
            ))
          )}
          {custom && (
            <p className="text-xs text-muted-foreground">
              Enter a JSON array of up to 100 integers. Values must be between
              −1000 and 1000.
            </p>
          )}
          <p className="text-xs text-muted-foreground">
            {lang === "JavaScript"
              ? "Runs locally in WebAssembly."
              : available === null
                ? "Checking local sandbox…"
                : available
                  ? "Runs in a local Docker sandbox."
                  : "Sandbox offline. Start the local VM or choose JavaScript."}{" "}
            Submit checks all {problem.cases.length} cases for correct output.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              disabled={busy}
              variant="outline"
              onClick={() => execute(false)}
            >
              <Play />
              Run Code
            </Button>
            <Button disabled={busy} onClick={() => execute(true)}>
              Submit
            </Button>
            {solved && <span className="text-success">Previously solved</span>}
          </div>
          <div role="status">
            {busy && "Running…"}
            {warning && "Unable to save drafts on this device."}
            {error && (
              <pre className="max-h-52 overflow-auto whitespace-pre-wrap break-all text-danger">
                {error}
              </pre>
            )}
            {!!rows.length && (
              <>
                <strong>
                  {rows.filter((r) => r.expected === r.actual).length} /{" "}
                  {rows.length} passed
                </strong>
                {rows.map((r, i) => (
                  <div
                    key={i}
                    className="mt-2 break-words border-t pt-2 font-mono text-xs"
                  >
                    <span
                      className={
                        r.actual === r.expected ? "text-success" : "text-danger"
                      }
                    >
                      {r.actual === r.expected ? "Passed" : "Failed"}
                    </span>{" "}
                    · {r.input} · Expected {r.expected} · Actual {r.actual}
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
