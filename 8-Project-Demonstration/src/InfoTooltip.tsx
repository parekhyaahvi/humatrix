import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Info } from "lucide-react";
import { glossary } from "./glossary";
import type { GlossaryKey } from "./glossary";

const EDGE = 16; // minimum gap between the popover and the viewport edge
const GAP = 8; // gap between the button and the popover
const MAX_WIDTH = 320;
const CLOSE_DELAY = 120;

type Position = { top: number; left: number; width: number; align: "left" | "center" | "right" };

/**
 * Inline ⓘ button with a glossary definition. Opens on hover, keyboard focus or
 * click/tap; closes on Escape, pointer-down outside, or leaving (unless pinned by a click).
 * The popover is portalled to <body> with fixed positioning so scrolling tables cannot clip it.
 */
export default function InfoTooltip({ id }: { id: GlossaryKey }) {
  const { term, summary } = glossary[id];
  const popId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [position, setPosition] = useState<Position | null>(null);

  const cancelClose = () => window.clearTimeout(closeTimer.current);
  const show = () => {
    cancelClose();
    setOpen(true);
  };
  const close = useCallback(() => {
    window.clearTimeout(closeTimer.current);
    setOpen(false);
    setPinned(false);
  }, []);
  const scheduleClose = () => {
    if (pinned) return;
    cancelClose();
    closeTimer.current = window.setTimeout(() => setOpen(false), CLOSE_DELAY);
  };

  const place = useCallback(() => {
    const button = buttonRef.current;
    const pop = popRef.current;
    if (!button || !pop) return;
    const rect = button.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const width = Math.min(MAX_WIDTH, vw - EDGE * 2);
    const centred = rect.left + rect.width / 2 - width / 2;
    const left = Math.max(EDGE, Math.min(centred, vw - EDGE - width));
    const align = left > centred ? "left" : left < centred ? "right" : "center";
    const height = pop.offsetHeight;
    const below = vh - rect.bottom - GAP;
    const above = rect.top - GAP;
    const top =
      height > below && above > below
        ? Math.max(EDGE, rect.top - GAP - height)
        : rect.bottom + GAP;
    setPosition({ top, left, width, align });
  }, []);

  // Measure before paint, so the popover never flashes in the wrong place.
  useLayoutEffect(() => {
    if (open) place();
  }, [open, place]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close();
        buttonRef.current?.focus();
      }
    };
    const onPointer = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!buttonRef.current?.contains(target) && !popRef.current?.contains(target)) close();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open, close, place]);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="info-tip"
        aria-label={`About ${term}`}
        title={`About ${term}`}
        aria-expanded={open}
        aria-describedby={open ? popId : undefined}
        onMouseEnter={show}
        onMouseLeave={scheduleClose}
        onFocus={show}
        onBlur={() => {
          if (!pinned) setOpen(false);
        }}
        onClick={() => {
          if (pinned) close();
          else {
            show();
            setPinned(true);
          }
        }}
      >
        <Info size={16} aria-hidden="true" />
      </button>
      {open &&
        createPortal(
          <div
            ref={popRef}
            id={popId}
            role="tooltip"
            className="info-popover"
            data-align={position?.align ?? "center"}
            style={{
              top: position?.top ?? 0,
              left: position?.left ?? 0,
              width:
                position?.width ??
                Math.min(MAX_WIDTH, document.documentElement.clientWidth - EDGE * 2),
              visibility: position ? "visible" : "hidden",
            }}
            onMouseEnter={cancelClose}
            onMouseLeave={scheduleClose}
          >
            <strong>{term}</strong>
            {summary}
          </div>,
          document.body,
        )}
    </>
  );
}
