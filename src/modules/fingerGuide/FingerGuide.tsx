import { useMemo } from "react";
import { FINGER_NAMES, getLayout, locateChar } from "./fingers";
import { Hands } from "./Hands";
import { Keyboard } from "./Keyboard";

interface Props {
  nextChar: string | null;
  layoutId: string;
  showHands: boolean;
  showKeyboard: boolean;
  compact?: boolean;
}

const keyName = (c: string) => (c === " " ? "Space" : c === "\n" ? "Enter" : c === "\t" ? "Tab" : c);

export function FingerGuide({ nextChar, layoutId, showHands, showKeyboard, compact = false }: Props) {
  const layout = getLayout(layoutId);
  const loc = useMemo(() => locateChar(layout, nextChar), [layout, nextChar]);
  if (!showHands && !showKeyboard) return null;

  const description = nextChar
    ? loc
      ? `Next key: ${keyName(nextChar)}. Use your ${FINGER_NAMES[loc.finger].toLowerCase()}${
          loc.shift && loc.shiftFinger ? `, holding Shift with your ${FINGER_NAMES[loc.shiftFinger].toLowerCase()}` : ""
        }.`
      : `Next key: ${keyName(nextChar)}.`
    : "Finished.";

  return (
    <section
      aria-label="Finger guide"
      className={compact ? "flex min-h-0 flex-1 flex-col rounded-2xl border border-border bg-surface p-3 sm:p-4" : "rounded-2xl border border-border bg-surface p-4 sm:p-5"}
    >
      <p className={compact ? "mb-2 shrink-0 text-center text-sm text-muted" : "mb-3 text-center text-sm text-muted"} aria-live="polite">
        {nextChar && loc ? (
          <>
            <kbd className="mr-1 rounded-md border border-border bg-surface-2 px-1.5 py-0.5 font-mono text-xs text-fg">{keyName(nextChar)}</kbd>
            {FINGER_NAMES[loc.finger]}
            {loc.shift && loc.shiftFinger && <span> with {FINGER_NAMES[loc.shiftFinger].toLowerCase()} on Shift</span>}
          </>
        ) : (
          description
        )}
      </p>
      <div className={compact ? "flex min-h-0 flex-1 flex-col items-center gap-2 lg:flex-row lg:items-center lg:gap-4" : "flex flex-col items-center gap-4 lg:flex-row lg:items-center lg:gap-6"}>
        {showKeyboard && (
          <div className={showHands ? "w-full max-w-[760px] flex-1" : "w-full flex-1"}>
            <Keyboard layout={layout} target={loc} />
          </div>
        )}
        {showHands && (
          <div className={showKeyboard ? "w-full max-w-[300px] lg:w-[300px] lg:flex-none" : "w-full"}>
            <Hands layout={layout} active={loc?.finger} shiftFinger={loc?.shiftFinger} label={description} />
          </div>
        )}
      </div>
    </section>
  );
}
