"use client";
import { merge, saved, type Saved } from "./merge";
import { createContext, useContext, useSyncExternalStore } from "react";

export type Progress = {
  completed: Record<string, string>; // lesson key -> ISO date
  bookmarks: string[];
  answers: Record<string, number>; // question id -> chosen option
  positions: Record<string, number>; // lesson key -> seconds
  recent: string[]; // lesson keys, newest first
  activeDays: string[]; // local YYYY-MM-DD
  premium: boolean; // prototype-only preview switch; replace with a server entitlement
  user: { id?: string; name: string; email: string } | null;
};

// A Clerk profile is unavailable until its own storage has loaded.
export const ActiveProfile = createContext<string | null>("dryrun:v1");
let KEY = "dryrun:v1";
const EMPTY: Progress = {
  completed: {},
  bookmarks: [],
  answers: {},
  positions: {},
  recent: [],
  activeDays: [],
  premium: false,
  user: null,
};

let cache: Progress | null = null;
const listeners = new Set<() => void>();

let clerkUser: Progress["user"] | undefined;
type Revision = { version: number; data: Saved };
type SyncState = "local" | "loading" | "saving" | "synced" | "offline";
let status: SyncState = "local";
let revision: Revision = { version: 0, data: saved(EMPTY) };
let generation = 0;
let busy = false;
let reset = false;
function notify() {
  listeners.forEach((fn) => fn());
}
function same(a: Saved, b: Saved) {
  return (
    JSON.stringify(saved({ ...EMPTY, ...a })) ===
    JSON.stringify(saved({ ...EMPTY, ...b }))
  );
}
export function selectClerkProfile(user: Progress["user"]) {
  const key = "dryrun:clerk:" + (user?.id ?? "guest");
  if (
    key === KEY &&
    clerkUser?.name === user?.name &&
    clerkUser?.email === user?.email
  )
    return;
  generation++;
  busy = false;
  clerkUser = user;
  KEY = key;
  revision = { version: 0, data: saved(EMPTY) };
  reset = false;
  cache = read();
  status = user?.id ? "loading" : "local";
  notify();
  if (user?.id) void syncProgress();
}
export async function syncProgress() {
  if (busy || !clerkUser?.id) return;
  busy = true;
  const epoch = generation;
  const headers = {
    "x-dryrun-profile": clerkUser.id,
    "Content-Type": "application/json",
  };
  const current = () => epoch === generation;
  try {
    let pull =
      status === "loading" ||
      (!reset && same(saved(snapshot()), revision.data));
    for (let tries = 0; tries < 6; tries++) {
      const sent = saved(snapshot());
      const wasReset = reset;
      const result = await fetch("/api/progress", {
        headers,
        cache: "no-store",
        signal: AbortSignal.timeout(12000),
        ...(pull
          ? {}
          : {
              method: "PUT",
              body: JSON.stringify({ version: revision.version, data: sent }),
              keepalive: true,
            }),
      });
      if (!result.ok && result.status !== 409) throw Error("Sync unavailable");
      const row = await result.json();
      if (!current()) return;
      if (pull || result.status === 409) {
        const remote = row.data ?? saved(EMPTY);
        const local = saved(snapshot());
        const next = reset
          ? local
          : same(local, revision.data)
            ? remote
            : merge(revision.data, local, remote);
        cache = { ...snapshot(), ...next };
        revision = { version: row.version, data: remote };
      } else {
        revision = { version: row.version, data: sent };
        if (wasReset) reset = false;
      }
      pull = false;
      const dirty = reset || !same(saved(snapshot()), revision.data);
      status = dirty ? "saving" : "synced";
      write(snapshot());
      notify();
      if (!dirty) return;
    }
    throw Error("Retry later");
  } catch {
    if (current()) {
      status = "offline";
      notify();
    }
  } finally {
    if (current()) busy = false;
  }
}
export function startSync() {
  const refresh = () => {
    if (!document.hidden && navigator.onLine) void syncProgress();
  };
  const timer = window.setInterval(refresh, 60000);
  window.addEventListener("online", refresh);
  window.addEventListener("focus", refresh);
  document.addEventListener("visibilitychange", refresh);
  return () => {
    clearInterval(timer);
    window.removeEventListener("online", refresh);
    window.removeEventListener("focus", refresh);
    document.removeEventListener("visibilitychange", refresh);
  };
}
function read(): Progress {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    if (clerkUser?.id && stored.revision) {
      revision = stored.revision;
      reset = !!stored.reset;
    }
    const progress = { ...EMPTY, ...stored, premium: false };
    return clerkUser === undefined
      ? progress
      : { ...EMPTY, ...saved(progress), user: clerkUser };
  } catch {
    return { ...EMPTY, user: clerkUser ?? null };
  }
}
function write(p: Progress) {
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify(clerkUser ? { ...saved(p), revision, reset } : p),
    );
  } catch {
    /* private mode: keep in memory */
  }
}
function snapshot() {
  return (cache ??= read());
}
function subscribe(fn: () => void) {
  listeners.add(fn);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY && !busy && status !== "offline") {
      cache = read();
      fn();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", onStorage);
  };
}
function update(fn: (p: Progress) => Progress) {
  const before = snapshot();
  cache = fn(before);
  if (clerkUser?.id && !reset && same(saved(before), saved(cache))) return;
  if (clerkUser?.id) status = "saving";
  write(cache);
  notify();
  if (clerkUser?.id) void syncProgress();
}

export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const withToday = (days: string[]) =>
  days.includes(dayKey()) ? days : [...days, dayKey()];

/** Consecutive active days ending today, or yesterday so a streak survives until midnight. */
export function streak(days: string[]) {
  const set = new Set(days);
  const d = new Date();
  if (!set.has(dayKey(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(dayKey(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export const actions = {
  toggleComplete: (key: string) =>
    update((p) => {
      const completed = { ...p.completed };
      if (completed[key]) {
        delete completed[key];
        return { ...p, completed };
      }
      completed[key] = new Date().toISOString();
      return { ...p, completed, activeDays: withToday(p.activeDays) };
    }),
  toggleBookmark: (key: string) =>
    update((p) => ({
      ...p,
      bookmarks: p.bookmarks.includes(key)
        ? p.bookmarks.filter((k) => k !== key)
        : [key, ...p.bookmarks],
    })),
  answer: (id: string, choice: number) =>
    update((p) => ({
      ...p,
      answers: { ...p.answers, [id]: choice },
      activeDays: withToday(p.activeDays),
    })),
  retry: (id: string) =>
    update((p) => {
      const answers = { ...p.answers };
      delete answers[id];
      return { ...p, answers };
    }),
  visit: (key: string) =>
    update((p) => ({
      ...p,
      recent: [key, ...p.recent.filter((k) => k !== key)].slice(0, 8),
    })),
  position: (key: string, s: number, profile?: string) =>
    (!profile ||
      clerkUser === undefined ||
      profile === (clerkUser?.id ?? "guest")) &&
    update((p) => ({ ...p, positions: { ...p.positions, [key]: s } })),
  setPremium: (premium: boolean) => update((p) => ({ ...p, premium })),
  signIn: (user: Progress["user"]) =>
    update((p) => {
      const current = p.user?.email.toLowerCase() ?? "guest";
      const next = user?.email.toLowerCase() ?? "guest";
      try {
        localStorage.setItem(KEY + ":" + current, JSON.stringify(p));
        const saved = localStorage.getItem(KEY + ":" + next);
        if (!saved && !p.user && user) {
          // Move guest work to the first profile that claims it on this device.
          for (const key of Object.keys(localStorage)) {
            if (!key.startsWith("dryrun:practice:guest:")) continue;
            localStorage.setItem(
              key.replace(":guest:", ":" + next + ":"),
              localStorage.getItem(key)!,
            );
            localStorage.removeItem(key);
          }
          localStorage.removeItem(KEY + ":guest");
          return { ...p, user };
        }
        return { ...EMPTY, ...(saved ? JSON.parse(saved) : {}), user };
      } catch {
        return { ...EMPTY, user };
      }
    }),
  reset: () =>
    update((p) => {
      reset = !!clerkUser?.id;
      try {
        const id = p.user?.id ?? p.user?.email.toLowerCase() ?? "guest";
        localStorage.removeItem(KEY + ":" + id);
        for (const k of Object.keys(localStorage))
          if (k.startsWith("dryrun:practice:" + id + ":"))
            localStorage.removeItem(k);
      } catch {}
      return { ...EMPTY, user: p.user };
    }),
};

/** `ready` is false during server render and hydration, so saved state never causes a mismatch. */
export function useProgress() {
  const expectedKey = useContext(ActiveProfile);
  const progress = useSyncExternalStore(subscribe, snapshot, () => EMPTY);
  const syncStatus = useSyncExternalStore(
    subscribe,
    () => status,
    () => "local" as SyncState,
  );
  const ready = useSyncExternalStore(
    subscribe,
    () => expectedKey === KEY && status !== "loading",
    () => false,
  );
  return { ...(ready ? progress : EMPTY), ready, syncStatus };
}
