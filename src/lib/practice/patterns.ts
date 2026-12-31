import type { Problem } from "./problems";
type A = number[];
type Check = (a: A, k: number) => boolean;
const sorted: Check = (a) => a.every((x, i) => !i || a[i - 1] <= x);
const positive: Check = (a) => a.every((x) => x > 0);
const natural: Check = (a) => a.every((x) => x >= 0);
const unique = (a: A) => [...new Set(a)];
const sum = (a: A) => a.reduce((s, x) => s + x, 0);
const pairs = (a: A) => a.flatMap((x, i) => (i % 2 ? [] : [[x, a[i + 1]]]));
const intervals: Check = (a) =>
  a.length % 2 === 0 && pairs(a).every(([x, y]) => x < y);
const edges: Check = (a, n) =>
  n > 0 && n <= 100 && a.length % 2 === 0 && a.every((x) => x >= 0 && x < n);
const pair: Problem["evaluate"] = (a, k) =>
  +a.some((x, i) => a.slice(i + 1).includes(k - x));
const digit: Check = (a) => a.every((x) => x >= 0 && x <= 9);
const list: Check = (a) => a.every((x) => x >= -1 && x < a.length);
function walk(a: A) {
  const seen = new Set<number>();
  let i = a.length ? 0 : -1;
  while (i !== -1 && !seen.has(i)) {
    seen.add(i);
    i = a[i];
  }
  return { seen, i };
}
function graph(a: A, n: number) {
  const adj = Array.from({ length: n }, () => [] as A);
  for (const [u, v] of pairs(a)) {
    adj[u].push(v);
    adj[v].push(u);
  }
  const dist = Array(n).fill(-1);
  let groups = 0;
  for (let i = 0; i < n; i++)
    if (dist[i] < 0) {
      groups++;
      dist[i] = 0;
      const q = [i];
      for (const u of q)
        for (const v of adj[u])
          if (dist[v] < 0) {
            dist[v] = dist[u] + 1;
            q.push(v);
          }
    }
  return { groups, dist };
}
function solve(
  slug: string,
  arg: string,
  task: string,
  cases: [A, number, number][],
  evaluate: Problem["evaluate"],
  valid?: Check,
) {
  const name = slug.replace(/-([a-z])/g, (_, x) => x.toUpperCase());
  return [
    slug,
    {
      name,
      arg,
      task,
      cases: cases.map(([a, k]) => [a, k] as [A, number]),
      expected: cases.map((c) => c[2]),
      evaluate,
      valid,
    },
  ] as const;
}
const yes = " Return 1 for yes and 0 for no.";
const tree =
  "Use a complete binary tree in level order, with children at 2i+1 and 2i+2. ";
const network =
  "nums contains flat undirected edge pairs on vertices 0 through n−1. ";
const times = "Read consecutive pairs as intervals with start < end. ";
export const patternProblems: Record<string, Problem> = Object.fromEntries([
  solve(
    "pseudocode",
    "cutoff",
    "Count scores at least cutoff.",
    [
      [[40, 60, 85], 60, 2],
      [[], 0, 0],
      [[3, 3], 3, 2],
      [[1], 2, 0],
    ],
    (a, k) => a.filter((x) => x >= k).length,
  ),
  solve(
    "arrays-strings",
    "index",
    "Return the digit at index or −1 outside the array.",
    [
      [[4, 8, 9], 1, 8],
      [[], 0, -1],
      [[7], -1, -1],
      [[5], 1, -1],
    ],
    (a, k) => a[k] ?? -1,
    digit,
  ),
  solve(
    "time-complexity",
    "start",
    "Count doublings from positive start while the value is below nums.length.",
    [
      [[1, 2, 3, 4, 5], 1, 3],
      [[], 1, 0],
      [[2, 2], 2, 0],
      [[1, 2, 3], 2, 1],
    ],
    (a, k) => Math.max(0, Math.ceil(Math.log2(a.length / k))),
    (_, k) => k > 0,
  ),
  solve(
    "space-complexity",
    "initial",
    "Add every number to initial using constant extra space.",
    [
      [[4, 2, 7], 1, 14],
      [[], 3, 3],
      [[-2, 2], 0, 0],
      [[-4], 1, -3],
    ],
    (a, k) => sum(a) + k,
  ),
  solve(
    "sorting",
    "index",
    "Sort ascending and return the value at zero-based index, or −1 if absent.",
    [
      [[3, 1, 2], 1, 2],
      [[2, 2, 1], 0, 1],
      [[], 0, -1],
      [[-2, 0], 0, -2],
    ],
    (a, k) => [...a].sort((x, y) => x - y)[k] ?? -1,
  ),
  solve(
    "linear-scan",
    "fallback",
    "Return the maximum, using fallback only for empty input.",
    [
      [[-4, -2, -7], 0, -2],
      [[], 9, 9],
      [[1], 8, 1],
      [[2, 2], 0, 2],
    ],
    (a, k) => (a.length ? Math.max(...a) : k),
  ),
  solve(
    "hash-map-set",
    "minimum",
    "Count distinct values occurring at least minimum times.",
    [
      [[4, 2, 4], 2, 1],
      [[2, 3], 1, 2],
      [[], 1, 0],
      [[0], 3, 0],
    ],
    (a, k) =>
      unique(a).filter((x) => a.filter((y) => y === x).length >= k).length,
    (_, k) => k > 0,
  ),
  solve(
    "two-sum",
    "target",
    "Do two distinct indices sum to target? Use hashing." + yes,
    [
      [[3, 2, 4], 6, 1],
      [[3], 6, 0],
      [[3, 3], 6, 1],
      [[], 0, 0],
      [[-2, 5], 3, 1],
    ],
    pair,
  ),
  solve(
    "opposite-pointers",
    "length",
    "Is the prefix containing the first `length` elements a palindrome?" + yes,
    [
      [[1, 3, 3, 1], 4, 1],
      [[1, 2], 2, 0],
      [[], 0, 1],
      [[2, 1, 2, 3], 3, 1],
    ],
    (a, k) => +a.slice(0, k).every((x, i) => x === a[k - i - 1]),
    (a, k) => k >= 0 && k <= a.length,
  ),
  solve(
    "sorted-two-sum",
    "target",
    "Do two distinct positions in sorted nums sum to target? Use opposite ends." +
      yes,
    [
      [[1, 3, 4, 8], 7, 1],
      [[1, 2], 6, 0],
      [[2, 2], 4, 1],
      [[], 0, 0],
    ],
    pair,
    sorted,
  ),
  solve(
    "remove-duplicates",
    "limit",
    "Compact sorted nums keeping up to limit copies per value. Return the new length.",
    [
      [[1, 1, 3, 3, 5], 1, 3],
      [[2, 2, 2], 2, 2],
      [[], 1, 0],
      [[3], 0, 0],
    ],
    (a, k) =>
      sum(unique(a).map((x) => Math.min(k, a.filter((v) => v === x).length))),
    (a, k) => sorted(a, k) && k >= 0,
  ),
  solve(
    "variable-window",
    "target",
    "Find the shortest contiguous sum ≥ positive target in nonnegative nums. Return its length or 0 if impossible.",
    [
      [[2, 3, 1, 4, 3], 7, 2],
      [[1, 2], 4, 0],
      [[], 2, 0],
      [[0, 7], 7, 1],
    ],
    (a, k) => {
      for (let n = 1; n <= a.length; n++)
        if (a.some((_, i) => sum(a.slice(i, i + n)) >= k)) return n;
      return 0;
    },
    (a, k) => natural(a, k) && k > 0,
  ),
  solve(
    "longest-substring",
    "start",
    "Treat numbers as character IDs. Find the longest contiguous distinct run in the suffix starting at start.",
    [
      [[1, 2, 2, 1], 0, 2],
      [[1, 1, 1], 1, 1],
      [[], 0, 0],
      [[1, 2, 3], 0, 3],
    ],
    (a, k) => {
      let best = 0;
      for (let i = k; i < a.length; i++) {
        const s = new Set();
        for (let j = i; j < a.length && !s.has(a[j]); j++) s.add(a[j]);
        best = Math.max(best, s.size);
      }
      return best;
    },
    (a, k) => k >= 0 && k <= a.length,
  ),
  solve(
    "prefix-sums",
    "left",
    "Return the sum from left through the last element using prefix differences. An empty suffix sums to 0.",
    [
      [[3, -1, 4], 1, 3],
      [[2], 1, 0],
      [[], 0, 0],
      [[-1, 4], 0, 3],
    ],
    (a, k) => sum(a.slice(k)),
    (a, k) => k >= 0 && k <= a.length,
  ),
  solve(
    "subarray-sum-k",
    "k",
    "Count nonempty contiguous ranges summing to k.",
    [
      [[1, -1, 1], 1, 3],
      [[0, 0], 0, 3],
      [[], 0, 0],
      [[2, 3], 7, 0],
    ],
    (a, k) => {
      let n = 0;
      for (let i = 0; i < a.length; i++) {
        let total = 0;
        for (const x of a.slice(i)) if ((total += x) === k) n++;
      }
      return n;
    },
  ),
  solve(
    "first-last",
    "target",
    "Use both boundaries to count target in sorted nums.",
    [
      [[1, 2, 2, 2, 5], 2, 3],
      [[1], 2, 0],
      [[], 0, 0],
      [[3, 3], 3, 2],
    ],
    (a, k) => a.filter((x) => x === k).length,
    sorted,
  ),
  solve(
    "search-on-answer",
    "days",
    "Return minimum daily capacity to ship positive weights in order within the specified number of days. Empty input costs 0.",
    [
      [[3, 2, 4], 2, 5],
      [[5, 1], 1, 6],
      [[], 1, 0],
      [[1, 2], 4, 2],
    ],
    (a, k) => {
      let l = Math.max(0, ...a),
        r = sum(a);
      while (l < r) {
        let d = 1,
          w = 0;
        const m = (l + r) >> 1;
        for (const x of a) {
          if (w + x > m) {
            w = 0;
            d++;
          }
          w += x;
        }
        if (d <= k) r = m;
        else l = m + 1;
      }
      return l;
    },
    (a, k) => positive(a, k) && k > 0,
  ),
  solve(
    "list-traversal",
    "head",
    "nums[i] is the next index or −1. Count distinct nodes visited from head, stopping at −1 or a repeat.",
    [
      [[2, -1, 1], 0, 3],
      [[], -1, 0],
      [[1, 0], 1, 2],
      [[-1], 0, 1],
    ],
    (a, k) => {
      const seen = new Set();
      while (k !== -1 && !seen.has(k)) {
        seen.add(k);
        k = a[k];
      }
      return seen.size;
    },
    (a, k) => list(a, k) && k >= -1 && k < a.length,
  ),
  solve(
    "fast-slow",
    "head",
    "Follow nums[i] from head with −1 as null. Is there a reachable cycle?" +
      yes,
    [
      [[1, 2, 1], 0, 1],
      [[1, -1], 0, 0],
      [[], -1, 0],
      [[0], 0, 1],
    ],
    (a, k) =>
      +(
        k >= 0 && walk([k + 1, ...a.map((x) => (x < 0 ? -1 : x + 1))]).i !== -1
      ),
    (a, k) => list(a, k) && k >= -1 && k < a.length,
  ),
  solve(
    "stack-queue",
    "mode",
    "Insert nums in order. Return the first removal from a stack (0) or queue (1), or −1 if empty.",
    [
      [[1, 2, 3], 0, 3],
      [[1, 2, 3], 1, 1],
      [[], 0, -1],
      [[4], 1, 4],
    ],
    (a, k) => a[k ? 0 : a.length - 1] ?? -1,
    (_, k) => k === 0 || k === 1,
  ),
  solve(
    "valid-parentheses",
    "depth",
    "Positive 1 and 2 open two bracket types. Negative values close the matching type. Is nesting valid within maximum depth?" +
      yes,
    [
      [[1, 2, -2, -1], 2, 1],
      [[1, 2, -1, -2], 2, 0],
      [[], 0, 1],
      [[1], 1, 0],
      [[1, -1], 0, 0],
    ],
    (a, k) => {
      const s = [];
      for (const x of a) {
        if (x > 0) s.push(x);
        else if (s.pop() !== -x) return 0;
        if (s.length > k) return 0;
      }
      return +!s.length;
    },
    (a, k) => k >= 0 && a.every((x) => [1, 2, -1, -2].includes(x)),
  ),
  solve(
    "next-greater",
    "index",
    "Return the first strictly greater value to the right of index or −1 if missing or invalid.",
    [
      [[2, 1, 4, 3], 0, 4],
      [[5, 5, 6], 0, 6],
      [[], 0, -1],
      [[4, 2], 0, -1],
    ],
    (a, k) => a.slice(k + 1).find((x) => x > a[k]) ?? -1,
  ),
  solve(
    "merge-intervals",
    "gap",
    times +
      "Merge closed intervals whenever the gap is at most gap (≥ 0). Return the group count.",
    [
      [[5, 7, 1, 4, 3, 6], 0, 1],
      [[1, 2, 3, 4], 0, 2],
      [[], 0, 0],
      [[1, 2, 3, 4], 1, 1],
    ],
    (a, k) => {
      let end = -Infinity,
        n = 0;
      for (const [l, r] of pairs(a).sort((x, y) => x[0] - y[0])) {
        if (l > end + k) n++;
        end = Math.max(end, r);
      }
      return n;
    },
    (a, k) => intervals(a, k) && k >= 0,
  ),
  solve(
    "activity-selection",
    "start",
    times +
      "Maximise the count starting no earlier than start. Touching is allowed.",
    [
      [[1, 3, 2, 6, 3, 5], 1, 2],
      [[1, 4, 2, 3], 2, 1],
      [[], 0, 0],
      [[1, 2], 3, 0],
    ],
    (a, k) => {
      let n = 0;
      for (const [l, r] of pairs(a).sort((x, y) => x[1] - y[1]))
        if (l >= k) {
          k = r;
          n++;
        }
      return n;
    },
    intervals,
  ),
  solve(
    "jump-game",
    "start",
    "Can you reach the last index from start using nonnegative maximum forward jumps? Invalid starts fail." +
      yes,
    [
      [[2, 3, 1, 1, 4], 0, 1],
      [[1, 0, 2], 0, 0],
      [[], 0, 0],
      [[0], 0, 1],
    ],
    (a, k) => {
      if (k < 0 || k >= a.length) return 0;
      let r = k;
      for (let i = k; i <= r && i < a.length; i++) r = Math.max(r, i + a[i]);
      return +(r >= a.length - 1);
    },
    natural,
  ),
  solve(
    "recursion",
    "length",
    "Recursively sum the first `length` entries.",
    [
      [[2, 3, 4], 2, 5],
      [[], 0, 0],
      [[-3, 2], 2, -1],
      [[9], 0, 0],
    ],
    (a, k) => sum(a.slice(0, k)),
    (a, k) => k >= 0 && k <= a.length,
  ),
  solve(
    "subsets-permutations",
    "k",
    "Count size-k subsets of positions in up to 15 items. Order does not matter.",
    [
      [[1, 2, 3], 2, 3],
      [[1, 1], 1, 2],
      [[], 0, 1],
      [[1], 2, 0],
    ],
    (a, k) => {
      let count = 1;
      for (let i = 1; i <= k; i++) count = (count * (a.length - i + 1)) / i;
      return count;
    },
    (a, k) => a.length <= 15 && k >= 0,
  ),
  solve(
    "combination-sum",
    "target",
    "Count unordered ways to reach target (0–30) using reusable distinct positive values. The empty choice makes zero.",
    [
      [[2, 3, 7], 7, 2],
      [[2], 3, 0],
      [[], 0, 1],
      [[1, 2], 4, 3],
    ],
    (a, k) => {
      const d = Array(k + 1).fill(0);
      d[0] = 1;
      for (const x of a) for (let i = x; i <= k; i++) d[i] += d[i - x];
      return d[k];
    },
    (a, k) =>
      positive(a, k) && unique(a).length === a.length && k >= 0 && k <= 30,
  ),
  solve(
    "tree-dfs",
    "index",
    tree +
      "Return the value at zero-based inorder position index, or −1 if absent.",
    [
      [[1, 2, 3, 4], 0, 4],
      [[1, 2, 3], 1, 1],
      [[], 0, -1],
      [[7], 1, -1],
    ],
    (a, k) => {
      const order: A = [];
      function visit(i: number) {
        if (i >= a.length) return;
        visit(2 * i + 1);
        order.push(a[i]);
        visit(2 * i + 2);
      }
      visit(0);
      return order[k] ?? -1;
    },
  ),
  solve(
    "tree-bfs",
    "level",
    tree +
      "Return the level sum, starting at level 0. Missing levels sum to zero.",
    [
      [[1, 2, 3, 4, 5], 1, 5],
      [[1, 2, 3, 4, 5], 2, 9],
      [[], 0, 0],
      [[7], 0, 7],
    ],
    (a, k) => sum(a.filter((_, i) => Math.floor(Math.log2(i + 1)) === k)),
  ),
  solve(
    "bst-validation",
    "root",
    tree +
      "Is the subtree starting at root a strict BST? An absent root is an empty valid tree." +
      yes,
    [
      [[8, 4, 12, 2, 5, 6], 0, 0],
      [[8, 4, 12], 0, 1],
      [[], 0, 1],
      [[1, 1], 0, 0],
    ],
    (a, k) => {
      function check(i: number, l: number, r: number): boolean {
        return (
          i >= a.length ||
          (a[i] > l &&
            a[i] < r &&
            check(2 * i + 1, l, a[i]) &&
            check(2 * i + 2, a[i], r))
        );
      }
      return +check(k, -Infinity, Infinity);
    },
    (_, k) => k >= 0,
  ),
  solve(
    "heaps",
    "mode",
    "Build a min-heap (0) or max-heap (1). Return its root or −1 for empty input.",
    [
      [[3, 5, 4, 2], 0, 2],
      [[3, 5, 4, 2], 1, 5],
      [[], 1, -1],
      [[-2, -5], 1, -2],
    ],
    (a, k) => (a.length ? (k ? Math.max(...a) : Math.min(...a)) : -1),
    (_, k) => k === 0 || k === 1,
  ),
  solve(
    "top-k",
    "k",
    "Return the kth largest number counting repeats, or −1 for an invalid rank.",
    [
      [[4, 1, 7, 3], 2, 4],
      [[2, 2], 2, 2],
      [[], 1, -1],
      [[1], 0, -1],
    ],
    (a, k) => [...a].sort((x, y) => y - x)[k - 1] ?? -1,
  ),
  solve(
    "graph-bfs",
    "n",
    network +
      "Return the largest shortest distance from 0 among reachable vertices.",
    [
      [[0, 1, 0, 2, 1, 3], 4, 2],
      [[], 3, 0],
      [[1, 2], 3, 0],
      [[0, 1, 1, 2, 0, 2], 3, 1],
    ],
    (a, n) => {
      const seen = new Set([0]);
      let depth = -1,
        q = [0];
      while (q.length) {
        depth++;
        const next = [];
        for (const [u, v] of pairs(a)) {
          if (q.includes(u) && !seen.has(v)) {
            seen.add(v);
            next.push(v);
          }
          if (q.includes(v) && !seen.has(u)) {
            seen.add(u);
            next.push(u);
          }
        }
        q = next;
      }
      return depth;
    },
    edges,
  ),
  solve(
    "components",
    "n",
    network +
      "Return the number of connected components including isolated vertices.",
    [
      [[0, 1, 1, 2], 5, 3],
      [[], 3, 3],
      [[0, 1, 1, 0], 2, 1],
      [[0, 0], 1, 1],
    ],
    (a, n) => graph(a, n).groups,
    edges,
  ),
  solve(
    "topological-sort",
    "n",
    "Read directed edge pairs on vertices 0 through n−1. Can every vertex be ordered before its successors?" +
      yes,
    [
      [[0, 2, 1, 2], 3, 1],
      [[0, 1, 1, 0], 2, 0],
      [[], 1, 1],
      [[0, 0], 1, 0],
    ],
    (a, n) => {
      const state = Array(n).fill(0);
      function visit(u: number): boolean {
        if (state[u]) return state[u] === 2;
        state[u] = 1;
        for (const [x, y] of pairs(a)) if (x === u && !visit(y)) return false;
        state[u] = 2;
        return true;
      }
      return +state.every((_, i) => visit(i));
    },
    edges,
  ),
  solve(
    "dijkstra",
    "n",
    "Read directed triples [from,to,cost] with nonnegative costs on vertices 0 through n−1. Return shortest cost from 0 to n−1, or −1 if unreachable.",
    [
      [[0, 2, 7, 0, 1, 2, 1, 2, 3], 3, 5],
      [[], 2, -1],
      [[], 1, 0],
      [[0, 1, 0], 2, 0],
    ],
    (a, n) => {
      const d = Array(n).fill(Infinity);
      d[0] = 0;
      for (let j = 1; j < n; j++)
        for (let i = 0; i < a.length; i += 3)
          d[a[i + 1]] = Math.min(d[a[i + 1]], d[a[i]] + a[i + 2]);
      return isFinite(d[n - 1]) ? d[n - 1] : -1;
    },
    (a, n) =>
      n >= 1 &&
      n <= 100 &&
      a.length % 3 === 0 &&
      a.every((x, i) => x >= 0 && (i % 3 === 2 || x < n)),
  ),
  solve(
    "memoization",
    "n",
    "Given two seeds [F0,F1], return F(n) by adding the previous two values. Use memoization for 0 ≤ n ≤ 30.",
    [
      [[0, 1], 5, 5],
      [[2, 3], 0, 2],
      [[2, 3], 1, 3],
      [[1, 1], 6, 13],
    ],
    ([a, b], n) => {
      while (n-- > 0) [a, b] = [b, a + b];
      return a;
    },
    (a, n) => a.length === 2 && n >= 0 && n <= 30,
  ),
  solve(
    "climbing-stairs",
    "n",
    "Climb n steps (0–40) by ones and twos. nums lists forbidden landing steps between 1 and n. Count valid routes.",
    [
      [[], 4, 5],
      [[2], 4, 1],
      [[], 0, 1],
      [[3], 3, 0],
    ],
    (a, n) => {
      let x = 0,
        y = 1;
      for (let i = 1; i <= n; i++) [x, y] = [y, a.includes(i) ? 0 : x + y];
      return y;
    },
    (a, n) => n >= 0 && n <= 40 && a.every((x) => x > 0 && x <= n),
  ),
  solve(
    "coin-change",
    "amount",
    "Use reusable positive coins to make a nonnegative amount. Return the fewest coins or −1 if impossible.",
    [
      [[1, 3, 4], 6, 2],
      [[2, 4], 7, -1],
      [[], 0, 0],
      [[], 3, -1],
    ],
    (a, k) => {
      const d = [0];
      for (let i = 1; i <= k; i++)
        d.push(1 + Math.min(...a.filter((x) => x <= i).map((x) => d[i - x])));
      return isFinite(d[k]) ? d[k] : -1;
    },
    (a, k) => positive(a, k) && k >= 0,
  ),
  solve(
    "unique-paths",
    "columns",
    "nums lists blocked cell indices in a square grid of side columns (1–17), numbered row by row from 0. Count paths from top left to bottom right moving right or down.",
    [
      [[], 3, 6],
      [[4], 3, 2],
      [[0], 1, 0],
      [[], 1, 1],
    ],
    (a, n) => {
      const d = Array(n).fill(0);
      d[0] = 1;
      for (let i = 0; i < n * n; i++)
        d[i % n] = a.includes(i) ? 0 : d[i % n] + (d[(i % n) - 1] ?? 0);
      return d[n - 1];
    },
    (a, n) => n >= 1 && n <= 17 && a.every((x) => x >= 0 && x < n * n),
  ),
  solve(
    "unique-xor",
    "fallback",
    "Return the lone unpaired number when all others occur twice. Empty input returns fallback.",
    [
      [[4, 1, 4], 0, 1],
      [[0], 9, 0],
      [[], 7, 7],
      [[-2, 3, 3], 0, -2],
    ],
    (a, k) => (a.length ? a.reduce((x, y) => x ^ y) : k),
    (a) =>
      !a.length ||
      unique(a)
        .map((x) => a.filter((y) => x === y).length)
        .sort()
        .join("") ===
        "1" + "2".repeat(unique(a).length - 1),
  ),
  solve(
    "tries",
    "prefix",
    "Treat nonnegative integers as decimal words without leading zeros. Count entries beginning with the decimal prefix, including duplicates.",
    [
      [[123, 124, 12, 2], 12, 3],
      [[0, 10], 0, 1],
      [[], 1, 0],
      [[2, 2, 3], 2, 2],
    ],
    (a, k) => a.filter((x) => String(x).startsWith(String(k))).length,
    (a, k) => natural(a, k) && k >= 0,
  ),
]);
