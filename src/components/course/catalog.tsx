"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Chip, inputClass } from "@/components/ui/misc";
import { courses, lessonsOf } from "@/lib/data";
import { PathRow } from "./cards";

const subjects = ["All subjects", "Programming", "Data", "Systems"];
const levels = ["Any level", "Beginner", "Intermediate", "Advanced"];

export function Catalog() {
  const [subject, setSubject] = useState(subjects[0]);
  const [level, setLevel] = useState(levels[0]);
  const [query, setQuery] = useState("");
  const list = courses.filter((c) =>
    (subject === subjects[0] || c.subject === subject) && (level === levels[0] || c.difficulty === level) &&
    `${c.title} ${c.blurb} ${lessonsOf(c).map((l) => l.title).join(" ")}`.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search courses" aria-label="Search courses" className={`${inputClass} sm:max-w-xs`} />
        <select value={level} onChange={(e) => setLevel(e.target.value)} aria-label="Difficulty" className={`${inputClass} sm:w-44`}>{levels.map((l) => <option key={l}>{l}</option>)}</select>
      </div>
      <div className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 py-1 sm:mx-0 sm:px-0" role="group" aria-label="Filter by subject">
        {subjects.map((s) => <Chip key={s} active={s === subject} onClick={() => setSubject(s)}>{s}</Chip>)}
      </div>
      <div className="mt-6 paths">{list.map((c) => <PathRow key={c.slug} course={c} />)}</div>
      {!list.length && (
        <div className="py-8"><p>No courses match those filters.</p><Button variant="outline" className="mt-4" onClick={() => { setSubject(subjects[0]); setLevel(levels[0]); setQuery(""); }}>Clear filters</Button></div>
      )}
    </>
  );
}
