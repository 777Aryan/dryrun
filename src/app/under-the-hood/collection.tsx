"use client";
import { useState } from "react";
import { stories } from "@/lib/data/hood";
import { StoryCard } from "@/components/marketing/story-card";
const topics = [...new Set(stories.flatMap((s) => s.topics))].sort();
export function Collection() {
  const [query, search] = useState("");
  const [topic, filter] = useState("");
  const matches = stories.filter(
    (s) =>
      (!topic || s.topics.includes(topic)) &&
      [s.title, s.intro, ...s.topics, ...s.steps, s.detail]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          aria-label="Search explainers"
          placeholder="Search explainers"
          value={query}
          onChange={(e) => search(e.target.value)}
          className="min-w-0 flex-1 rounded-lg border bg-surface p-3"
        />
        <select
          aria-label="Topic"
          className="rounded-lg border bg-surface p-3"
          value={topic}
          onChange={(e) => filter(e.target.value)}
        >
          <option value="">All topics</option>
          {topics.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </div>
      <p role="status" className="my-5 text-sm text-muted-foreground">
        {matches.length} {matches.length === 1 ? "explainer" : "explainers"}{" "}
        {!matches.length && (
          <button
            className="text-accent-ink"
            onClick={() => {
              search("");
              filter("");
            }}
          >
            Clear filters
          </button>
        )}
      </p>
      <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {matches.map((s) => (
          <StoryCard key={s.slug} story={s} />
        ))}
      </div>
    </>
  );
}
