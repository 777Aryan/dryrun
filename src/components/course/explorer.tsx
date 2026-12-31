"use client";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Chip, inputClass, PageHeader } from "@/components/ui/misc";
import { allLessons, courses, getCourse } from "@/lib/data";
import { LessonCard } from "./cards";

export function Explorer() {
  const [query, setQuery] = useState(useSearchParams().get("q") ?? "");
  const [course, setCourse] = useState("all");
  const [freeOnly, setFreeOnly] = useState(false);
  const q = query.trim().toLowerCase();
  const results = allLessons.filter((l) =>
    (course === "all" || l.courseSlug === course) && (!freeOnly || !l.premium) &&
    `${l.title} ${l.hook} ${getCourse(l.courseSlug)!.title}`.toLowerCase().includes(q));
  const clear = () => { setQuery(""); setCourse("all"); setFreeOnly(false); };
  return (
    <div className="container-page">
      <PageHeader title="Explore">Search all lessons by concept.</PageHeader>
      <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search joins, deadlock, caching" aria-label="Search lessons" className={`${inputClass} max-w-md`} />
      <div className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 py-1" role="group" aria-label="Filter by course">
        <Chip active={freeOnly} onClick={() => setFreeOnly(!freeOnly)}>Free only</Chip>
        <Chip active={course === "all"} onClick={() => setCourse("all")}>All topics</Chip>
        {courses.map((c) => <Chip key={c.slug} active={course === c.slug} onClick={() => setCourse(c.slug)}>{c.title}</Chip>)}
      </div>
      <p className="my-4 text-sm text-muted-foreground" role="status">{results.length} {results.length === 1 ? "lesson" : "lessons"}</p>
      {results.length ? (
        <div className="grid grid-cols-1 gap-x-4 gap-y-7 min-[480px]:grid-cols-2 lg:grid-cols-3">{results.map((l) => <LessonCard key={l.key} lesson={l} />)}</div>
      ) : (
        <div className="rounded-xl border p-8"><p>No lessons match those filters.</p><Button variant="outline" className="mt-4" onClick={clear}>Clear filters</Button></div>
      )}
    </div>
  );
}
