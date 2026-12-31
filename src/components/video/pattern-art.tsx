const examples: Record<number, [string, string, string]> = {
  1: ["Input|Loop|Output", "1", "count ≥ 60"],
  2: ["C|O|D|E", "2", "word[2] = D"],
  4: ["1|2|4|8|16", "4", "i × 2"],
  5: ["4|2|7|→|13", "4", "one accumulator"],
  6: ["4|1|3|2|6|5", "13", "swap neighbours"],
  7: ["−4|−2|−7", "1", "max = −2"],
  8: ["4|2|4|→|4:2", "02", "frequency map"],
  9: ["3|2|4", "12", "2 + 4 = 6"],
  10: ["1|3|3|1", "03", "left →     ← right"],
  11: ["1|3|4|8", "12", "target = 7"],
  12: ["1|1|3|3|5", "024", "write →"],
  14: ["2|3|1|4|3", "34", "sum ≥ 7"],
  15: ["a|b|c|a|b", "123", "longest = 3"],
  16: ["0|3|2|6", "13", "6 − 3 = 3"],
  17: ["1|−1|1", "012", "k = 1"],
  19: ["1|2|2|2|5", "123", "first 1 · last 3"],
  20: ["3|2|4", "01", "capacity = 5"],
  21: ["A|C|B|∅", "1", "node.next"],
  23: ["A|B|C|D|E", "24", "slow       fast"],
  24: ["A|B|C", "02", "FIFO         LIFO"],
  25: ["(|[|]|)", "12", "push → pop"],
  26: ["2|1|4|3", "2", "next greater"],
  27: ["1–4|3–6|5–7", "01", "union → 1–7"],
  28: ["1–3|3–5|2–6", "01", "finish first"],
  29: ["2|3|1|1|4", "014", "0 → 1 → 4"],
  30: ["3!|2!|1!", "2", "return 1"],
  32: ["2|2|3", "012", "sum = 7"],
  37: ["4|1|7|3", "02", "top 2"],
  41: ["A|2|C|3|B", "13", "distance = 5"],
  43: ["1|1|2|3|5", "234", "2 + 3 = 5"],
  44: ["1|3|4", "1", "3 + 3 = 6"],
  46: ["4|1|4", "1", "4 ⊕ 1 ⊕ 4"],
};
const trees: Record<number, [string, string, string]> = {
  31: ["∅ A B AB A B", "13", "choose / skip"],
  33: ["A B C D E F", "013", "depth first"],
  34: ["A B C D E F", "12", "level order"],
  35: ["8 4 12 2 5 10", "025", "search 10"],
  36: ["2 3 4 5 8 9", "0", "min heap"],
  38: ["0 1 2 3 4 5", "12", "distance 1"],
  39: ["0 1 2 3 4 5", "0134", "two components"],
  40: ["A B C D E F", "0", "A before B, C"],
  42: ["5 4 3 3 2 2", "23", "reuse F(3)"],
  47: ["c a o t r w", "014", "prefix → car"],
};
export function PatternArt({ n }: { n: number }) {
  const tree = trees[n];
  const [values, active, label] = tree ?? examples[n] ?? ["1|2|3", "1", "scan"];
  const items = values.split(tree ? " " : "|");
  const gap = Math.min(
    275 / items.length,
    items.some((x) => x.length > 3) ? 96 : 76,
  );
  const points = tree
    ? [
        [160, 26],
        [105, 70],
        [215, 70],
        [73, 114],
        [137, 114],
        [245, 114],
      ]
    : items.map((_, i) => [160 + (i - (items.length - 1) / 2) * gap, 79]);
  const linked = [1, 21, 23, 30, 41].includes(n);
  return (
    <svg
      viewBox="0 0 320 180"
      className="h-full w-full font-mono text-accent-ink"
      aria-hidden
    >
      {n === 45 ? (
        Array.from({ length: 9 }, (_, i) => (
          <g
            key={i}
            transform={`translate(${97 + (i % 3) * 43},${14 + Math.floor(i / 3) * 41})`}
          >
            <rect
              width="39"
              height="37"
              rx="6"
              fill={i === 8 ? "var(--primary)" : "var(--accent-soft)"}
            />
            <text
              x="20"
              y="24"
              textAnchor="middle"
              fill={i === 8 ? "white" : "currentColor"}
            >
              {[1, 1, 1, 1, 2, 3, 1, 3, 6][i]}
            </text>
          </g>
        ))
      ) : (
        <>
          {tree &&
            [
              [0, 1],
              [0, 2],
              [1, 3],
              [1, 4],
              [2, 5],
            ].map(([a, b]) =>
              n === 39 && b === 2 ? null : (
                <line
                  key={b}
                  x1={points[a][0]}
                  y1={points[a][1]}
                  x2={points[b][0]}
                  y2={points[b][1]}
                  stroke="currentColor"
                  strokeWidth="2"
                />
              ),
            )}
          {items.map((v, i) => {
            const [x, y] = points[i],
              hot = active.includes(String(i)),
              w = tree ? 34 : linked ? gap - 23 : gap - 7;
            const h = n === 6 ? Number(v) * 16 : tree ? 34 : 43;
            return (
              <g
                key={i}
                transform={`translate(${x},${n === 6 ? 125 - h / 2 : y})`}
              >
                {linked && i > 0 && (
                  <text
                    x={-gap / 2}
                    y="5"
                    textAnchor="middle"
                    fill="currentColor"
                  >
                    →
                  </text>
                )}
                {n === 2 && (
                  <text
                    textAnchor="middle"
                    y="-33"
                    fill="var(--muted-foreground)"
                    fontSize="12"
                  >
                    {i}
                  </text>
                )}
                <rect
                  x={-w / 2}
                  y={-h / 2}
                  width={w}
                  height={h}
                  rx={tree ? 17 : 7}
                  stroke="currentColor"
                  fill={hot ? "var(--primary)" : "var(--accent-soft)"}
                />
                <text
                  textAnchor="middle"
                  y="5"
                  fontSize={v.length > 3 || n === 6 ? 13 : 16}
                  fill={hot ? "white" : "var(--foreground)"}
                >
                  {v}
                </text>
              </g>
            );
          })}
        </>
      )}
      <text
        x="160"
        y={tree || n === 45 ? 160 : 148}
        textAnchor="middle"
        fontSize="13"
        fill="currentColor"
      >
        {n === 45 ? "unique paths" : label}
      </text>
    </svg>
  );
}
