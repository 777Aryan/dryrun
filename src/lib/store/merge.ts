import type { Progress } from "./progress";
export type Saved = Omit<Progress, "premium" | "user">;

export function saved(p: Progress): Saved {
  const { completed, bookmarks, answers, positions, recent, activeDays } = p;
  return { completed, bookmarks, answers, positions, recent, activeDays };
}

// Replay only this device's edits over the current database revision.
export function merge(base: Saved, local: Saved, remote: Saved): Saved {
  function map<T>(
    before: Record<string, T>,
    after: Record<string, T>,
    cloud: Record<string, T>,
  ) {
    const out = { ...cloud };
    for (const key of Object.keys(before)) if (!(key in after)) delete out[key];
    for (const [key, value] of Object.entries(after))
      if (before[key] !== value) out[key] = value;
    return out;
  }
  const list = (before: string[], after: string[], cloud: string[]) => [
    ...new Set([
      ...after.filter((k) => !before.includes(k)),
      ...cloud.filter((k) => !before.includes(k) || after.includes(k)),
    ]),
  ];
  return {
    completed: map(base.completed, local.completed, remote.completed),
    answers: map(base.answers, local.answers, remote.answers),
    positions: map(base.positions, local.positions, remote.positions),
    bookmarks: list(base.bookmarks, local.bookmarks, remote.bookmarks),
    activeDays: list(
      base.activeDays,
      local.activeDays,
      remote.activeDays,
    ).sort(),
    recent:
      local.recent[0] && local.recent[0] !== base.recent[0]
        ? [
            ...new Set([local.recent[0], ...remote.recent, ...local.recent]),
          ].slice(0, 8)
        : remote.recent,
  };
}
