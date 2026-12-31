/**
 * Placeholder animations, described as data. Each step positions the same nodes,
 * so shapes glide between steps. Canvas is 320 x 180.
 */
export type Tone = "idle" | "active" | "done" | "dim";
export type Node = { id: string; x: number; y: number; w?: number; h?: number; label?: string; tone?: Tone; round?: boolean };
export type Edge = [from: string, to: string, tone?: Tone];
export type Frame = { caption: string; nodes: Node[]; edges?: Edge[] };

const n = (id: string, x: number, y: number, label = id, tone: Tone = "idle", extra: Partial<Node> = {}): Node => ({ id, x, y, label, tone, ...extra });
const row = (items: (string | number)[], y: number, tone: (i: number) => Tone, w = 32, gap = 4): Node[] => {
  const x0 = (320 - items.length * w - (items.length - 1) * gap) / 2 + w / 2;
  return items.map((v, i) => n(`r${y}-${i}`, x0 + i * (w + gap), y, String(v), tone(i), { w }));
};
const span = (lo: number, hi: number) => (i: number): Tone => (i >= lo && i <= hi ? "idle" : "dim");
const circle = { round: true, w: 34, h: 34 };

const nums = [3, 7, 11, 18, 24, 31, 42, 56];
const bsearch = (lo: number, hi: number, mid: number, caption: string, found = false): Frame => ({
  caption,
  nodes: [
    ...row(nums, 98, (i) => (i === mid ? (found ? "done" : "active") : span(lo, hi)(i))),
    n("t", 160, 40, "target 31", "idle", { w: 90 }),
    n("m", 34 + mid * 36, 138, "mid", "active", { w: 32, h: 20 }),
  ],
});

const win = (s: number, sum: number, best: number): Frame => ({
  caption: `Window sum ${sum}. Best so far ${best}.`,
  nodes: [...row([2, 1, 5, 1, 3, 2, 6], 90, (i) => (i >= s && i < s + 3 ? "active" : "idle")), n("sum", 160, 40, `sum = ${sum}`, "done", { w: 80 })],
});

const linked = (k: number): Frame => ({
  caption: ["Start: every node points right.", "Turn the first link backwards.", "Move on and flip the next link.", "Keep going with prev and curr.", "Done. The last node is the new head."][k],
  nodes: [1, 2, 3, 4].map((v, i) => n(`${v}`, 55 + i * 70, 90, `${v}`, i < k - 1 || k === 4 ? "done" : i === k - 1 ? "active" : "idle", circle)),
  edges: [0, 1, 2].map((i): Edge => (i < k - 1 ? [`${i + 2}`, `${i + 1}`, "done"] : [`${i + 1}`, `${i + 2}`])),
});

/** Generic "walk through these stops" builder for request-style diagrams. */
const flow = (base: Node[], edges: Edge[], steps: [caption: string, active: string[], done?: string[]][]): Frame[] =>
  steps.map(([caption, active, done = []]) => ({
    caption,
    nodes: base.map((b) => ({ ...b, tone: active.includes(b.id) ? "active" : done.includes(b.id) ? "done" : "idle" })),
    edges: edges.map(([a, b]): Edge => [a, b, active.includes(a) && active.includes(b) ? "active" : "idle"]),
  }));

const msg = (from: "l" | "r", text: string, y: number, tone: Tone = "active"): Node => n(`msg${y}`, from === "l" ? 190 : 130, y, text, tone, { w: 92, h: 22 });
const exchange = (a: string, b: string, steps: [string, ["l" | "r", string]][]): Frame[] =>
  steps.map(([caption], k) => ({
    caption,
    nodes: [
      n("a", 40, 90, a, "idle", { w: 64, h: 150 }), n("b", 280, 90, b, k === steps.length - 1 ? "done" : "idle", { w: 64, h: 150 }),
      ...steps.slice(0, k + 1).map(([, [f, t]], i) => msg(f, t, 40 + i * 33, i === k ? "active" : "dim")),
    ],
  }));

const bars = (values: number[], caption: (k: number) => string): Frame[] =>
  values.map((_, k) => ({
    caption: caption(k),
    nodes: values.map((v, i) => n(`b${i}`, 40 + i * (240 / (values.length - 1)), 160 - (i <= k ? v * 9 : 6) / 2, i <= k ? String(v) : "", i === k ? "active" : i < k ? "idle" : "dim", { w: 22, h: i <= k ? Math.max(v * 9, 18) : 6 })),
  }));

export const scenes: Record<string, Frame[]> = {
  bigo: bars([1, 2, 4, 8, 16], (k) => `n = ${[1, 2, 4, 8, 16][k]}: a linear scan takes ${[1, 2, 4, 8, 16][k]} steps.`),
  binary: [
    bsearch(0, 7, 3, "Check the middle: 18 is smaller than 31."),
    bsearch(4, 7, 3, "Throw away the left half."),
    bsearch(4, 7, 5, "New middle: 31."),
    bsearch(4, 7, 5, "Found at index 5.", true),
  ],
  window: [win(0, 8, 8), win(1, 7, 8), win(2, 9, 9), win(3, 6, 9), win(4, 11, 11)],
  linked: [0, 1, 2, 3, 4].map(linked),
  objects: flow(
    [n("class", 160, 35, "class Car", "idle", { w: 110 }), n("a", 60, 130, "red car", "idle", { w: 80, h: 44 }), n("b", 160, 130, "blue car", "idle", { w: 80, h: 44 }), n("c", 260, 130, "taxi", "idle", { w: 80, h: 44 })],
    [["class", "a"], ["class", "b"], ["class", "c"]],
    [["The class is the blueprint.", ["class"]], ["Create one object from it.", ["class", "a"]], ["Another, with its own data.", ["class", "b"], ["a"]], ["Same behaviour, different state.", ["class", "c"], ["a", "b"]]],
  ),
  capsule: flow(
    [n("out", 40, 90, "caller", "idle", { w: 60 }), n("dep", 150, 90, "deposit()", "idle", { w: 80 }), n("bal", 265, 90, "balance", "idle", { w: 76, h: 60 })],
    [["out", "dep"], ["dep", "bal"]],
    [["balance is private.", ["bal"]], ["The caller asks through a method.", ["out", "dep"]], ["The method checks the rules.", ["dep"]], ["Only then does the state change.", ["dep", "bal"]]],
  ),
  inherit: flow(
    [n("animal", 160, 40, "Animal", "idle", { w: 90 }), n("dog", 85, 135, "Dog", "idle", { w: 80 }), n("cat", 235, 135, "Cat", "idle", { w: 80 })],
    [["animal", "dog"], ["animal", "cat"]],
    [["Animal holds what all animals share.", ["animal"]], ["Dog inherits it.", ["animal", "dog"]], ["So does Cat.", ["animal", "cat"], ["dog"]], ["Each adds its own behaviour.", ["dog", "cat"]]],
  ),
  dispatch: flow(
    [n("p", 45, 90, "Shape* p", "idle", { w: 74 }), n("v", 155, 90, "vtable", "idle", { w: 64 }), n("c", 270, 50, "Circle::area", "idle", { w: 90 }), n("s", 270, 130, "Square::area", "idle", { w: 90 })],
    [["p", "v"], ["v", "c"], ["v", "s"]],
    [["A base pointer calls area().", ["p"]], ["The object's table is consulted.", ["p", "v"]], ["A Circle runs Circle::area.", ["v", "c"]], ["A Square runs Square::area.", ["v", "s"]]],
  ),
  keys: flow(
    [n("u1", 60, 55, "id 1  Asha", "idle", { w: 88 }), n("u2", 60, 125, "id 2  Ravi", "idle", { w: 88 }), n("o1", 250, 40, "order, user 1", "idle", { w: 102 }), n("o2", 250, 90, "order, user 2", "idle", { w: 102 }), n("o3", 250, 140, "order, user 1", "idle", { w: 102 })],
    [["o1", "u1"], ["o2", "u2"], ["o3", "u1"]],
    [["Each user has a primary key.", ["u1", "u2"]], ["An order points to its user.", ["o1", "u1"]], ["Another order, another user.", ["o2", "u2"]], ["Many orders can share one user.", ["o3", "u1", "o1"]]],
  ),
  join: flow(
    [n("a", 70, 40, "Asha", "idle", { w: 70 }), n("b", 70, 90, "Ravi", "idle", { w: 70 }), n("c", 70, 140, "Meera", "idle", { w: 70 }), n("x", 250, 40, "book", "idle", { w: 70 }), n("y", 250, 90, "pen", "idle", { w: 70 }), n("z", 250, 140, "NULL", "idle", { w: 70 })],
    [["a", "x"], ["b", "y"], ["c", "z"]],
    [["Match users to orders.", []], ["Asha matches a book.", ["a", "x"]], ["Ravi matches a pen.", ["b", "y"], ["a", "x"]], ["LEFT JOIN keeps Meera, with NULL.", ["c", "z"], ["a", "x", "b", "y"]]],
  ),
  btree: flow(
    [n("root", 160, 30, "40", "idle", { w: 56 }), n("l", 85, 90, "20", "idle", { w: 56 }), n("r", 235, 90, "60", "idle", { w: 56 }), n("a", 45, 150, "10"), n("b", 120, 150, "30"), n("c", 200, 150, "50"), n("d", 275, 150, "70")].map((x) => ({ w: 40, ...x })),
    [["root", "l"], ["root", "r"], ["l", "a"], ["l", "b"], ["r", "c"], ["r", "d"]],
    [["Find the row with id 50.", []], ["50 is above 40: go right.", ["root", "r"]], ["50 is below 60: go left.", ["r", "c"], ["root"]], ["Found after reading three nodes.", ["c"], ["root", "r"]]],
  ),
  acid: flow(
    [n("a", 60, 90, "A: ₹500", "idle", { w: 80, h: 50 }), n("t", 160, 90, "transfer", "idle", { w: 70 }), n("b", 260, 90, "B: ₹200", "idle", { w: 80, h: 50 })],
    [["a", "t"], ["t", "b"]],
    [["Move ₹100 from A to B.", ["t"]], ["Debit A inside the transaction.", ["a", "t"]], ["Credit B inside the same one.", ["t", "b"]], ["COMMIT: both changes, together.", [], ["a", "t", "b"]]],
  ),
  threads: flow(
    [n("heap", 160, 45, "shared heap and code", "idle", { w: 220 }), n("a", 75, 135, "stack 1", "idle", { w: 80, h: 50 }), n("b", 160, 135, "stack 2", "idle", { w: 80, h: 50 }), n("c", 245, 135, "stack 3", "idle", { w: 80, h: 50 })],
    [["heap", "a"], ["heap", "b"], ["heap", "c"]],
    [["One process, one address space.", ["heap"]], ["Thread 1 has its own stack.", ["a", "heap"]], ["So does thread 2.", ["b", "heap"]], ["All threads see the same heap.", ["heap", "a", "b", "c"]]],
  ),
  sched: [0, 1, 2, 3].map((k): Frame => {
    const order = [["P1", "P2", "P3"], ["P2", "P3", "P1"], ["P3", "P1", "P2"], ["P1", "P2", "P3"]][k];
    return {
      caption: ["P1 runs for one time slice.", "P1 rejoins the queue. P2 runs.", "Now P3 gets its slice.", "Back to P1. Everyone progresses."][k],
      nodes: [n("cpu", 70, 70, "CPU", "idle", { w: 70, h: 70 }), ...order.map((p, i) => n(p, i === 0 ? 70 : 120 + i * 55, i === 0 ? 135 : 70, p, i === 0 ? "active" : "idle", { w: 44 }))],
    };
  }),
  deadlock: flow(
    [n("p1", 70, 45, "P1", "idle", circle), n("r1", 250, 45, "lock A", "idle", { w: 64 }), n("p2", 250, 140, "P2", "idle", circle), n("r2", 70, 140, "lock B", "idle", { w: 64 })],
    [["p1", "r1"], ["r1", "p2"], ["p2", "r2"], ["r2", "p1"]],
    [["P1 holds lock B.", ["r2", "p1"]], ["P2 holds lock A.", ["r1", "p2"]], ["P1 now wants lock A.", ["p1", "r1"]], ["P2 wants B. A cycle: deadlock.", ["p1", "r1", "p2", "r2"]]],
  ),
  paging: flow(
    [n("v0", 55, 40, "page 0", "idle", { w: 68 }), n("v1", 55, 90, "page 1", "idle", { w: 68 }), n("v2", 55, 140, "page 2", "idle", { w: 68 }), n("f0", 190, 60, "frame 7", "idle", { w: 68 }), n("f1", 190, 120, "frame 2", "idle", { w: 68 }), n("d", 285, 140, "disk", "idle", { w: 48, h: 48 })],
    [["v0", "f0"], ["v1", "f1"], ["v2", "d"]],
    [["Virtual pages map to frames.", []], ["Page 0 is in frame 7.", ["v0", "f0"]], ["Page 2 is not in memory.", ["v2", "d"]], ["Page fault: load it from disk.", ["v2", "d", "f1"]]],
  ),
  dns: flow(
    [n("you", 45, 90, "resolver", "idle", { w: 70 }), n("root", 240, 30, "root", "idle", { w: 108 }), n("tld", 240, 90, ".com", "idle", { w: 108 }), n("auth", 240, 150, "authoritative", "idle", { w: 108 })],
    [["you", "root"], ["you", "tld"], ["you", "auth"]],
    [["The resolver needs an IP address.", ["you"]], ["Ask a root server.", ["you", "root"]], ["Then the .com server.", ["you", "tld"], ["root"]], ["The authoritative server answers.", ["you", "auth"], ["root", "tld"]]],
  ),
  tcp: exchange("client", "server", [["The client asks to connect.", ["l", "SYN"]], ["The server agrees and asks back.", ["r", "SYN-ACK"]], ["The client confirms. Connected.", ["l", "ACK"]]]),
  tls: exchange("browser", "server", [["The browser says hello.", ["l", "hello"]], ["The server shows its certificate.", ["r", "certificate"]], ["Both derive shared keys.", ["l", "key share"]], ["Data now travels encrypted.", ["r", "encrypted"]]]),
  cwnd: bars([1, 2, 4, 8, 9, 10, 5, 6], (k) => ["Slow start.", "The window doubles.", "Doubles again.", "Threshold reached.", "Now grow by one.", "Still growing.", "Loss: cut the window.", "Climb again."][k]),
  balance: flow(
    [n("u", 40, 90, "users", "idle", { w: 56 }), n("lb", 140, 90, "balancer", "idle", { w: 76, h: 50 }), n("s1", 270, 35, "server 1", "idle", { w: 74 }), n("s2", 270, 90, "server 2", "idle", { w: 74 }), n("s3", 270, 145, "server 3", "idle", { w: 74 })],
    [["u", "lb"], ["lb", "s1"], ["lb", "s2"], ["lb", "s3"]],
    [["Requests arrive at one address.", ["u", "lb"]], ["First request: server 1.", ["lb", "s1"]], ["Second: server 2.", ["lb", "s2"]], ["Third: server 3.", ["lb", "s3"]]],
  ),
  lru: [["A", "B", "C"], ["B", "C", "A"], ["C", "A", "D"], ["A", "D", "C"]].map((keys, k): Frame => ({
    caption: ["The cache is full. Oldest on the left.", "Read A: it becomes the newest.", "Add D: B was oldest, so it goes.", "Read C: now A is next to go."][k],
    nodes: keys.map((x, i) => n(x, 90 + i * 70, 90, x, i === 2 && k ? "active" : "idle", { w: 56, h: 56 })),
  })),
  shard: flow(
    [n("k", 160, 30, "user_id", "idle", { w: 80 }), n("a", 60, 135, "shard 0", "idle", { w: 80, h: 56 }), n("b", 160, 135, "shard 1", "idle", { w: 80, h: 56 }), n("c", 260, 135, "shard 2", "idle", { w: 80, h: 56 })],
    [["k", "a"], ["k", "b"], ["k", "c"]],
    [["Hash the key to pick a shard.", ["k"]], ["User 9 goes to shard 0.", ["k", "a"]], ["User 4 goes to shard 1.", ["k", "b"]], ["User 5 goes to shard 2.", ["k", "c"]]],
  ),
  queue: [0, 1, 2, 3].map((k): Frame => ({
    caption: ["The app publishes a job.", "It replies to the user at once.", "A worker takes the oldest job.", "Spikes wait safely in the queue."][k],
    nodes: [
      n("app", 40, 90, "app", k < 2 ? "active" : "idle", { w: 52, h: 52 }), n("w", 280, 90, "worker", k === 2 ? "active" : "idle", { w: 60, h: 52 }),
      ...["j1", "j2", "j3"].map((j, i) => n(j, k >= 2 && i === 0 ? 280 : 200 - i * 36, k >= 2 && i === 0 ? 40 : 90, j, i <= k ? "done" : "dim", { w: 30 })),
    ],
  })),
};
