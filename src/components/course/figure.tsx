export function Figure({ slug }: { slug: string }) {
  const paper = "var(--surface)",
    blue = "var(--primary)",
    tint = "var(--accent-soft)";
  function box(
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    hot = false,
  ) {
    return (
      <g key={x + ":" + y} transform={`translate(${x} ${y})`}>
        <rect width={w} height={h} rx="5" fill={hot ? blue : paper} />
        <text
          x={slug === "operating-systems" ? 21 : w / 2}
          y={h / 2 + 5}
          textAnchor="middle"
          stroke="none"
          fill={hot ? "white" : "currentColor"}
        >
          {label}
        </text>
      </g>
    );
  }
  return (
    <svg
      viewBox="0 0 320 142"
      aria-hidden
      className="w-full font-mono text-sm text-accent-ink"
      stroke="currentColor"
      strokeWidth="1.5"
      fill="none"
    >
      <defs>
        <pattern
          id={slug}
          width="5"
          height="5"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(35)"
        >
          <path d="M0 0V5" opacity=".6" />
        </pattern>
      </defs>
      {slug === "cpp-dsa" ? (
        <>
          {[4, 8, 15, 16, 23, 42].map((n, i) => (
            <g key={i}>
              {box(34 + 43 * i, 49, 38, 42, String(n), i === 2)}
              <path d={`M${34 + 43 * i} 98h38`} opacity=".45" />
            </g>
          ))}
          <path d="M139 20v21m-6-6 6 6 6-6M34 105v5h124v-5m5 0v5h124v-5" />
        </>
      ) : slug === "oop" ? (
        <>
          <path d="M160 40v18H85v25m75-25h75v25m-81-37 6-6 6 6" />
          {box(113, 12, 94, 30, "Shape", true)}
          {box(33, 83, 104, 38, "Circle")}
          {box(183, 83, 104, 38, "Square")}
        </>
      ) : slug === "dbms-sql" ? (
        <>
          <path d="M126 65h30v21h35m-5-5 5 5-5 5" strokeDasharray="4 2" />
          {[32, 191].map((x, i) => (
            <g key={x} transform={`translate(${x},${i ? 39 : 18})`}>
              <rect width="96" height="87" rx="5" fill={paper} />
              <path d="M0 25h96M0 46h96M0 66h96M29 25v62" />
              <path d="M1 1h94v23H1Z" fill={i ? tint : blue} />
              <text
                x="12"
                y="17"
                fill={i ? "currentColor" : "white"}
                stroke="none"
              >
                {i ? "orders" : "users"}
              </text>
              <path
                d="M8 35h12m19 0h43M8 56h12m19 0h31M8 76h12m19 0h38"
                opacity=".6"
              />
            </g>
          ))}
        </>
      ) : slug === "operating-systems" ? (
        <>
          {["P1", "P2", "P3"].map((v, i) => (
            <g key={v}>
              {box(26 + i * 96, 51, 74, 40, v, i === 1)}
              <path d={`M${69 + i * 96} 51v40`} />
              <circle cx={83 + i * 96} cy="71" r="3" fill={paper} />
            </g>
          ))}
          <path d="M86 71h34l-6-6m6 6-6 6M186 71h30l-6-6m6 6-6 6M276 71h15v36m-8 0h16m-12 5h8" />
        </>
      ) : slug === "computer-networks" ? (
        <>
          <path
            d="M42 68Q160 -30 278 68M42 75Q160 167 278 75M42 71h236"
            strokeDasharray="4 4"
          />
          {[42, 278].map((x) => (
            <circle key={x} cx={x} cy="71" r="17" fill={tint} />
          ))}
          {[90, 149, 209].map((x, i) => (
            <rect
              key={x}
              x={x}
              y={[25, 63, 99][i]}
              width="22"
              height="15"
              fill={i ? blue : paper}
              rx="2"
            />
          ))}
        </>
      ) : (
        <>
          <path d="M160 30 88 72l-37 38m37-38 36 38m36-80 72 42-36 38m36-38 37 38" />
          {[
            [160, 30],
            [88, 72],
            [232, 72],
            [51, 110],
            [124, 110],
            [196, 110],
            [269, 110],
          ].map(([x, y], i) => (
            <circle
              key={x}
              cx={x}
              cy={y}
              r={i < 3 ? 17 : 12}
              fill={i === 0 ? blue : i < 3 ? tint : `url(#${slug})`}
            />
          ))}
        </>
      )}
    </svg>
  );
}
