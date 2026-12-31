import {patternProblems} from "./patterns"
export const languages = ["JavaScript", "Python", "C++", "Java"] as const;
export type Language = (typeof languages)[number];
export type Example = [number[], number];
export type Problem = { expected?:number[];
  name: string;
  arg: string;
  task: string;
  cases: Example[];
  evaluate: (a: number[], k: number) => number;
  valid?: (a: number[], k: number) => boolean;
};
const account: Example[] = [
  [[5, 3], 10],
  [[4, -6], 5],
  [[], 0],
  [[0], 3],
  [[-8, 2], 5],
  [[10, -10], 0],
];
const shapes: Example[] = [
  [[2, 3], 1],
  [[3, 4], 0],
  [[0, 2], 1],
  [[], 1],
  [[5], 0],
  [[1, 2, 3], 1],
];
export const problems: Record<string, Problem> = { ...patternProblems,
  "binary-search": {
    name: "search",
    arg: "target",
    task: "Return the zero-based index of target in a strictly increasing array, or −1 if absent. Aim for logarithmic time.",
    valid: (a) => a.every((v, i) => !i || v > a[i - 1]),
    evaluate: (a, t) => a.indexOf(t),
    cases: [
      [[3, 7, 11, 18, 24, 31, 42, 56], 31],
      [[1, 3, 5], 4],
      [[], 2],
      [[2], 2],
      [[2], 1],
      [[-7, 0, 6], -7],
      [[2, 5, 8, 11], 11],
      [[1, 2, 3], 9],
      [[-9, -5, -1, 2], -1],
    ],
  },
  "big-o": {
    name: "countMatches",
    arg: "target",
    task: "Count occurrences of target in one pass, using constant extra space.",
    evaluate: (a, t) => a.filter((x) => x === t).length,
    cases: [
      [[1, 2, 2], 2],
      [[3], 2],
      [[], 0],
      [[0, 0], 0],
      [[-1], -1],
    ],
  },
  "sliding-window": {
    name: "maxSum",
    arg: "k",
    task: "Find the largest sum of k consecutive numbers. Return 0 for an invalid width.",
    evaluate: (a, k) =>
      k < 1 || k > a.length
        ? 0
        : Math.max(
            ...a
              .slice(k - 1)
              .map((_, i) => a.slice(i, i + k).reduce((x, y) => x + y)),
          ),
    cases: [
      [[2, 1, 5, 1], 2],
      [[-4, -1], 1],
      [[], 1],
      [[1, 2], 0],
      [[2], 2],
      [[3, 4], 2],
    ],
  },
  "reverse-linked-list": {
    name: "reverseNext",
    arg: "node",
    task: "Model links by index. nums[i] points to the next node, with −1 at the tail. Reverse the chain from index 0 and return the new next index of node, or −1 for an absent node.",
    valid: (a) => {
      const seen = new Set<number>();
      let i = a.length ? 0 : -1;
      while (i >= 0 && i < a.length && !seen.has(i)) {
        seen.add(i);
        i = a[i];
      }
      return i === -1 && seen.size === a.length;
    },
    evaluate: (a, t) => a.indexOf(t < 0 ? a.length : t),
    cases: [
      [[2, -1, 1], 1],
      [[1, 2, -1], 0],
      [[], 0],
      [[-1], 0],
      [[1, -1], 1],
      [[3, 2, -1, 1], 1],
    ],
  },
  "classes-objects": {
    name: "totalBalance",
    arg: "opening",
    task: "Create an Account object per entry. Start each at opening, apply its signed adjustment, then return the total across all accounts. Allow overdrafts.",
    evaluate: (a, k) => a.reduce((s, v) => s + k + v, 0),
    cases: account,
  },
  encapsulation: {
    name: "balance",
    arg: "opening",
    task: "Implement a single account that starts at max(0, opening). Apply signed adjustments in order, rejecting each that would make the balance negative. Return the final balance.",
    evaluate: (a, k) =>
      a.reduce((s, v) => (s + v < 0 ? s : s + v), Math.max(0, k)),
    cases: account,
  },
  inheritance: {
    name: "totalArea",
    arg: "height",
    task: "Implement a Rectangle and derived Square for this calculation. Sum areas for widths in nums. Use height for rectangles, or treat every width as a square side when height is zero.",
    valid: (a, k) => k >= 0 && a.every((x) => x >= 0),
    evaluate: (a, k) => a.reduce((s, v) => s + v * (k || v), 0),
    cases: shapes,
  },
  polymorphism: {
    name: "cost",
    arg: "rate",
    task: "Give Standard and Express a shared cost method. Standard costs weight × rate and Express adds 5. Alternate types starting with Standard for the weights in nums. Return the total.",
    valid: (a, k) => k >= 0 && a.every((x) => x >= 0),
    evaluate: (a, k) => a.reduce((s, v, i) => s + v * k + (i % 2) * 5, 0),
    cases: shapes,
  },
};
export function template(p: Problem, l: Language) {
  const args = "nums, " + p.arg;
  switch (l) {
    case "JavaScript":
      return `function ${p.name}(${args}) {\n  // Write your code here\n}\n`;
    case "Python":
      return `def ${p.name}(${args}):\n    # Write your code here\n    pass\n`;
    case "Java":
      return `class Solution {\n    public int ${p.name}(int[] nums, int ${p.arg}) {\n        // Write your code here\n    }\n}\n`;
    case "C++":
      return `class Solution {\npublic:\n    int ${p.name}(vector<int>& nums, int ${p.arg}) {\n        // Write your code here\n    }\n};\n`;
  }
}
