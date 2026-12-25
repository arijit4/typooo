import type { ReactNode } from "react";
import { fingerType } from "./fingers";
import type { FingerId, FingerType, KeyboardLayout } from "./types";

interface Props {
  layout: KeyboardLayout;
  active?: FingerId | null;
  shiftFinger?: FingerId | null;
  label: string;
}

/** Original stylised hand artwork. Fingers are capsules; the palm overlaps their bases. */
const FINGER_SHAPES: { t: Exclude<FingerType, "thumb">; x: number; y: number; w: number; h: number }[] = [
  { t: "pinky", x: 18, y: 78, w: 28, h: 72 },
  { t: "ring", x: 52, y: 48, w: 30, h: 104 },
  { t: "middle", x: 88, y: 32, w: 32, h: 120 },
  { t: "index", x: 126, y: 48, w: 30, h: 104 },
];

const W = 464;

function fillFor(type: FingerType, state: "active" | "shift" | "rest") {
  if (state === "active") return "var(--accent)";
  if (state === "shift") return "color-mix(in oklab, var(--accent) 45%, var(--surface-2))";
  return `color-mix(in oklab, var(--ft-${type}) 24%, var(--surface-2))`;
}

function Hand({ side, active, shiftFinger }: { side: "l" | "r"; active?: FingerId | null; shiftFinger?: FingerId | null }) {
  const state = (type: FingerType): "active" | "shift" | "rest" => {
    const id = `${side}${type[0] === "p" ? "p" : type === "ring" ? "r" : type === "middle" ? "m" : type === "index" ? "i" : "t"}` as FingerId;
    if (active === id) return "active";
    if (shiftFinger === id) return "shift";
    return "rest";
  };
  const render = (type: FingerType, el: (fill: string) => ReactNode, key: string) => {
    const s = state(type);
    return (
      <g key={key} className="hand-finger" data-active={s === "active" ? "true" : undefined}>
        {el(fillFor(type, s))}
      </g>
    );
  };

  return (
    <g>
      {FINGER_SHAPES.map((f) =>
        render(
          f.t,
          (fill) => (
            <>
              <rect className="shape" x={f.x} y={f.y} width={f.w} height={f.h} rx={f.w / 2} fill={fill} stroke="var(--border)" strokeWidth={1.5} />
              <rect x={f.x + f.w * 0.22} y={f.y + 6} width={f.w * 0.56} height={11} rx={5} fill="var(--fg)" opacity={0.28} />
            </>
          ),
          f.t,
        ),
      )}
      {render(
        "thumb",
        (fill) => (
          <g transform="translate(168 168) rotate(42)">
            <rect className="shape" x={-15} y={-70} width={30} height={84} rx={15} fill={fill} stroke="var(--border)" strokeWidth={1.5} />
            <rect x={-8} y={-64} width={16} height={11} rx={5} fill="var(--fg)" opacity={0.28} />
          </g>
        ),
        "thumb",
      )}
      {/* palm */}
      <path
        d="M16 128 Q16 118 30 118 H150 Q170 118 172 138 L172 168 Q172 196 140 196 H54 Q16 196 16 156 Z"
        fill="color-mix(in oklab, var(--fg) 7%, var(--surface))"
        stroke="var(--border)"
        strokeWidth={1.5}
      />
    </g>
  );
}

export function Hands({ layout, active, shiftFinger, label }: Props) {
  const home = layout.rows[2].base;
  const labels: { x: number; text: string }[] = [
    { x: 32, text: home[0] },
    { x: 67, text: home[1] },
    { x: 104, text: home[2] },
    { x: 141, text: home[3] },
    { x: W - 141, text: home[6] },
    { x: W - 104, text: home[7] },
    { x: W - 67, text: home[8] },
    { x: W - 32, text: home[9] },
  ];
  return (
    <svg viewBox={`0 0 ${W} 210`} role="img" aria-label={label} className="mx-auto block h-auto w-full max-w-[420px]">
      <Hand side="l" active={active} shiftFinger={shiftFinger} />
      <g transform={`translate(${W} 0) scale(-1 1)`}>
        <Hand side="r" active={active} shiftFinger={shiftFinger} />
      </g>
      {labels.map((l, i) => (
        <text key={i} x={l.x} y={178} textAnchor="middle" fontSize="15" fontWeight="600" fill="var(--muted)" fontFamily="var(--font-ui)">
          {l.text.toUpperCase()}
        </text>
      ))}
    </svg>
  );
}

export { fingerType };
