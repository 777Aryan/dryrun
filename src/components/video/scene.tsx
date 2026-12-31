import { scenes, type Node, type Tone } from "@/lib/scenes";

const fill: Record<Tone, string> = { idle: "var(--node)", active: "var(--hi)", done: "var(--ok)", dim: "transparent" };
const text: Record<Tone, string> = { idle: "var(--ink)", active: "var(--hi-ink)", done: "var(--ok-ink)", dim: "var(--ink)" };

export function Scene({ id, step, className }: { id: string; step: number; className?: string }) {
  const frames = scenes[id];
  const frame = frames[Math.min(step, frames.length - 1)];
  const at = new Map(frame.nodes.map((n) => [n.id, n]));
  return (
    <svg viewBox="0 0 320 180" className={`scene ${className ?? ""}`} role="img" aria-label={frame.caption}>
      {frame.edges?.map(([a, b, tone]) => <Link key={`${a}-${b}`} a={at.get(a)!} b={at.get(b)!} tone={tone} />)}
      {frame.nodes.map(({ id: key, x, y, w = 36, h = 32, label, tone = "idle", round }) => (
        <g key={key} style={{ transform: `translate(${x}px, ${y}px)`, opacity: tone === "dim" ? 0.35 : 1 }}>
          <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={round ? h / 2 : 7} style={{ fill: fill[tone], stroke: tone === "idle" || tone === "dim" ? "var(--line)" : "transparent" }} />
          <text textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight={600} style={{ fill: text[tone], fontFamily: "var(--font-geist-mono), monospace" }}>{label}</text>
        </g>
      ))}
    </svg>
  );
}

/** A connector that stops at each node's edge and ends in an arrowhead. */
function Link({ a, b, tone = "idle" }: { a: Node; b: Node; tone?: Tone }) {
  const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
  const trim = (n: Node) => Math.min((n.w ?? 36) / 2 / Math.abs(dx / len || 1e-6), (n.h ?? 32) / 2 / Math.abs(dy / len || 1e-6)) + 3;
  const x1 = a.x + (dx / len) * trim(a), y1 = a.y + (dy / len) * trim(a);
  const x2 = b.x - (dx / len) * trim(b), y2 = b.y - (dy / len) * trim(b);
  const color = tone === "active" ? "var(--hi)" : tone === "done" ? "var(--ok)" : "var(--line)";
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  return (
    <g style={{ color }}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth={tone === "idle" ? 1.5 : 2.5} />
      <path d="M0 0 L-7 -4 L-7 4 Z" fill="currentColor" transform={`translate(${x2} ${y2}) rotate(${angle.toFixed(4)})`} />
    </g>
  );
}
