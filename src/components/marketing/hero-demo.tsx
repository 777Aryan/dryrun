"use client";
import Link from "next/link";
import {
  ArrowUpRight,
  ArrowUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  ScanLine,
} from "lucide-react";
import { useState, useEffect } from "react";

const nums = [2, 5, 8, 12, 16, 23, 38, 56, 72];
function trace(target: number) {
  const steps = [];
  let low = 0,
    high = nums.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const value = nums[mid];
    const message =
      value === target
        ? `Found ${target} at index ${mid}.`
        : `${value} ${value < target ? "<" : ">"} ${target}, so search the ${value < target ? "right" : "left"} half.`;
    steps.push({ low, mid, high, message });
    if (value === target) return steps;
    if (value < target) low = mid + 1;
    else high = mid - 1;
  }
  steps.push({
    low,
    mid: -1,
    high,
    message: "No elements left. The target is absent.",
  });
  return steps;
}
export function HeroDemo() {
  const [target, setTarget] = useState(23);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const steps = trace(target);
  const { low, mid, high, message } = steps[index];
  const end = index === steps.length - 1;
  useEffect(() => {
    if (!playing) return;
    const id = setTimeout(() => {
      setIndex(index + 1);
      if (index + 2 === steps.length) setPlaying(false);
    }, 1700);
    return () => clearTimeout(id);
  }, [playing, index, steps.length]);
  function go(i: number) {
    setPlaying(false);
    setIndex(i);
  }
  return (
    <section className="demo" aria-label="Interactive binary search">
      <div className="flex items-center justify-between gap-1 px-4 pt-4 sm:px-6 sm:pt-5">
        <h2 className="flex items-center gap-2 font-medium tracking-tight sm:text-lg">
          <ScanLine className="size-5 text-accent-ink" />
          Binary Search
        </h2>
        <label className="flex items-center gap-2 font-mono text-xs text-muted-foreground sm:text-sm">
          Target
          <span className="relative">
            <select
              aria-label="Search target"
              value={target}
              onChange={(e) => {
                go(0);
                setTarget(+e.target.value);
              }}
              className="appearance-none rounded-md border bg-surface py-1.5 pl-2.5 pr-7 font-medium text-accent-ink"
            >
              {[...nums, 99].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 size-3.5 -translate-y-1/2" />
          </span>
        </label>
      </div>
      <div className="array">
        {nums.map((n, i) => {
          const markers = [
            i === low && "low",
            i === mid && "mid",
            i === high && "high",
          ].filter(Boolean);
          return (
            <div
              key={n}
              className={
                i === mid ? "current" : i < low || i > high ? "discarded" : ""
              }
            >
              <small>{i}</small>
              <div className="cell">{n}</div>
              {markers.length > 0 && mid >= 0 && (
                <div className="pointer">
                  <ArrowUp strokeWidth={1.6} />
                  {markers.length > 1 ? "mid" : markers[0]}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <p
        aria-live="polite"
        className="px-2 pb-5 text-center text-sm sm:text-base"
      >
        {message}
      </p>
      <div className="transport">
        <button aria-label="Reset search" onClick={() => go(0)}>
          <RotateCcw />
        </button>
        <button
          aria-label="Previous step"
          disabled={!index}
          onClick={() => go(index - 1)}
        >
          <ChevronLeft />
        </button>
        <button
          className="play"
          aria-label={
            playing ? "Pause search" : end ? "Replay search" : "Play search"
          }
          onClick={() => {
            if (end) setIndex(0);
            setPlaying(!playing);
          }}
        >
          {playing ? (
            <Pause fill="currentColor" />
          ) : (
            <Play fill="currentColor" />
          )}
        </button>
        <button
          aria-label="Next step"
          disabled={end}
          onClick={() => go(index + 1)}
        >
          <ChevronRight />
        </button>
        <span className="ml-2 font-mono text-xs text-muted-foreground sm:ml-4">
          Step {index + 1} / {steps.length}
        </span>
        <div className="mx-5 hidden h-[3px] flex-1 overflow-hidden rounded-full bg-muted sm:block">
          <div
            className="h-full bg-primary"
            style={{ width: ((index + 1) * 100) / steps.length + "%" }}
          />
        </div>
        <Link
          href="/learn/cpp-dsa/binary-search"
          className="ml-auto flex items-center gap-1 text-sm font-medium text-accent-ink hover:underline"
        >
          <span className="hidden min-[420px]:inline">Open</span> Lesson{" "}
          <ArrowUpRight className="size-4" />
        </Link>
      </div>
    </section>
  );
}
