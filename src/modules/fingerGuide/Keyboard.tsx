import type { CSSProperties } from "react";
import { fingerAt, fingerType, keyIdAt, SPECIAL_KEYS } from "./fingers";
import type { KeyboardLayout, KeyLocation } from "./types";

interface Props {
  layout: KeyboardLayout;
  /** where the next character lives */
  target?: KeyLocation | null;
  /** tint keys by the finger that presses them */
  zones?: boolean;
  /** 0..1 intensity per key id; switches the keyboard to heatmap rendering */
  heat?: Record<string, number>;
  className?: string;
}

type Cell =
  | { kind: "key"; id: string; base: string; shift: string; u: number; finger: ReturnType<typeof fingerAt>; home: boolean }
  | { kind: "special"; id: string; label: string; u: number }
  | { kind: "gap"; u: number };

function buildRows(layout: KeyboardLayout): Cell[][] {
  const keys = (r: number): Cell[] =>
    [...layout.rows[r].base].map((base, c) => ({
      kind: "key" as const,
      id: keyIdAt(r, c),
      base,
      shift: layout.rows[r].shift[c],
      u: 1,
      finger: fingerAt(r, c),
      home: r === 2 && (c === 3 || c === 6),
    }));
  const sp = (id: string, label: string, u: number): Cell => ({ kind: "special", id, label, u });
  return [
    [...keys(0), sp("backspace", "Back", 2)],
    [sp("tab", "Tab", 1.5), ...keys(1), { kind: "gap", u: 0.5 }],
    [sp("caps", "Caps", 1.75), ...keys(2), sp("enter", "Enter", 2.25)],
    [sp("shiftL", "Shift", 2.25), ...keys(3), sp("shiftR", "Shift", 2.75)],
    [{ kind: "gap", u: 4 }, sp("space", "Space", 6.25), { kind: "gap", u: 4.75 }],
  ];
}

const isLetter = (c: string) => /[a-z]/i.test(c);

export function Keyboard({ layout, target, zones = true, heat, className }: Props) {
  const rows = buildRows(layout);
  return (
    <div className={`kb ${className ?? ""}`} role="img" aria-label={`${layout.name} keyboard`}>
      {rows.map((row, ri) => (
        <div className="kb-row" key={ri}>
          {row.map((cell, ci) => {
            if (cell.kind === "gap") return <div key={ci} style={{ flex: `${cell.u} 1 0` }} aria-hidden />;
            const id = cell.id;
            const active = target?.keyId === id;
            const shift = !!target?.shift && target.shiftKeyId === id;
            const finger = cell.kind === "key" ? cell.finger : SPECIAL_KEYS[id];
            const h = heat?.[id];
            const style: CSSProperties & Record<string, string | number> = {
              flex: `${cell.u} 1 0`,
              "--fc": `var(--ft-${fingerType(finger)})`,
            };
            if (heat) {
              style.background = h !== undefined ? `color-mix(in oklab, var(--error) ${Math.round(12 + h * 78)}%, var(--surface-2))` : "var(--surface-2)";
            }
            return (
              <div
                key={ci}
                className="kb-key"
                style={style}
                data-zone={zones && !heat ? "true" : undefined}
                data-active={!heat && active ? "true" : undefined}
                data-shift={!heat && shift ? "true" : undefined}
                data-home={cell.kind === "key" && cell.home ? "true" : undefined}
                data-heat={h !== undefined ? h.toFixed(2) : undefined}
                title={heat && h !== undefined ? `${Math.round(h * 100)}% intensity` : undefined}
              >
                {cell.kind === "special" ? (
                  <span>{cell.label}</span>
                ) : isLetter(cell.base) ? (
                  <span>{cell.base.toUpperCase()}</span>
                ) : (
                  <>
                    <small>{cell.shift}</small>
                    <span>{cell.base}</span>
                  </>
                )}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
