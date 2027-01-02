import type {
  FocusEvent,
  MouseEvent,
  PointerEvent,
  ReactNode,
} from "react";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import "./tooltip.css";

export type TooltipProps = {
  children: ReactNode
  info?: ReactNode
  delay?: number
  longPressMs?: number
  placement?: "top" | "bottom"
  pinOnClick?: boolean
  disabled?: boolean
}

type Coords = {
  top: number
  left: number
  side: "top" | "bottom"
  arrowX: number
}

const VIEWPORT_MARGIN = 8;
const TOOLTIP_GAP = 8;
const TOUCH_MOVE_THRESHOLD_SQ = 64;

/** Provides extra information on hover, keyboard focus, touch long-press, or optional click-to-pin */
export function Tooltip({
  children,
  info,
  delay = 120,
  longPressMs = 450,
  placement = "top",
  pinOnClick = false,
  disabled = false,
}: TooltipProps) {
  const isDisabled = disabled || info == null || info === false || info === "";
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [coords, setCoords] = useState<Coords | null>(null);

  const tooltipId = useId();
  const anchorRef = useRef<HTMLSpanElement>(null);
  const tooltipRef = useRef<HTMLSpanElement>(null);
  const timerRef = useRef<number | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const suppressClickRef = useRef(false);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const close = useCallback(() => {
    clearTimer();
    setPinned(false);
    setOpen(false);
    setCoords(null);
  }, [clearTimer]);

  useEffect(() => clearTimer, [clearTimer]);

  const isPinned = pinOnClick && pinned && !isDisabled;
  const visible = (open || isPinned) && !isDisabled;

  const updatePosition = useCallback(() => {
    if (!anchorRef.current || !tooltipRef.current) return;

    const anchor = anchorRef.current.getBoundingClientRect();
    const tip = tooltipRef.current.getBoundingClientRect();

    const fitsTop = anchor.top - tip.height - TOOLTIP_GAP >= VIEWPORT_MARGIN;
    const fitsBottom = anchor.bottom + tip.height + TOOLTIP_GAP <= window.innerHeight - VIEWPORT_MARGIN;

    const side: "top" | "bottom" =
      placement === "bottom"
        ? (fitsBottom || !fitsTop ? "bottom" : "top")
        : (fitsTop || !fitsBottom ? "top" : "bottom");

    const rawTop = side === "top"
      ? anchor.top - tip.height - TOOLTIP_GAP
      : anchor.bottom + TOOLTIP_GAP;
    const maxTop = Math.max(VIEWPORT_MARGIN, window.innerHeight - tip.height - VIEWPORT_MARGIN);
    const top = Math.min(Math.max(VIEWPORT_MARGIN, rawTop), maxTop);

    const anchorCenterX = anchor.left + anchor.width / 2;
    const rawLeft = anchorCenterX - tip.width / 2;
    const maxLeft = Math.max(VIEWPORT_MARGIN, window.innerWidth - tip.width - VIEWPORT_MARGIN);
    const left = Math.min(Math.max(VIEWPORT_MARGIN, rawLeft), maxLeft);

    const arrowPad = 10;
    const arrowX = Math.min(
      Math.max(arrowPad, anchorCenterX - left),
      Math.max(arrowPad, tip.width - arrowPad),
    );

    setCoords({ top, left, side, arrowX });
  }, [placement]);

  useEffect(() => {
    if (!visible) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };

    const handlePointerDownOutside = (e: globalThis.PointerEvent) => {
      if (!(e.target instanceof Node)) return;
      const inAnchor = anchorRef.current?.contains(e.target) ?? false;
      const inTooltip = tooltipRef.current?.contains(e.target) ?? false;
      if (!inAnchor && !inTooltip) {
        close();
      }
    };

    const handleViewportChange = () => {
      if (isPinned) {
        updatePosition();
      } else {
        close();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("pointerdown", handlePointerDownOutside, { capture: true });
    window.addEventListener("scroll", handleViewportChange, { capture: true, passive: true });
    window.addEventListener("resize", handleViewportChange, { passive: true });

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("pointerdown", handlePointerDownOutside, { capture: true });
      window.removeEventListener("scroll", handleViewportChange, { capture: true });
      window.removeEventListener("resize", handleViewportChange);
    };
  }, [visible, isPinned, close, updatePosition]);

  useLayoutEffect(() => {
    if (!visible) return;
    updatePosition();
  }, [visible, info, updatePosition]);

  if (isDisabled) {
    return <>{children}</>;
  }

  const handlePointerEnter = (e: PointerEvent<HTMLSpanElement>) => {
    if (e.pointerType === "touch" || isPinned) return;
    clearTimer();
    if (delay <= 0) {
      setOpen(true);
    } else {
      timerRef.current = window.setTimeout(() => setOpen(true), delay);
    }
  };

  const handlePointerLeave = (e: PointerEvent<HTMLSpanElement>) => {
    if (e.pointerType === "touch" || isPinned) return;
    close();
  };

  const handlePointerDown = (e: PointerEvent<HTMLSpanElement>) => {
    if (e.pointerType !== "touch") return;
    suppressClickRef.current = false;
    touchStartRef.current = { x: e.clientX, y: e.clientY };
    clearTimer();
    timerRef.current = window.setTimeout(() => {
      suppressClickRef.current = true;
      setOpen(true);
      if (pinOnClick) setPinned(true);
    }, longPressMs);
  };

  const handlePointerMove = (e: PointerEvent<HTMLSpanElement>) => {
    if (e.pointerType !== "touch" || !touchStartRef.current) return;
    const dx = e.clientX - touchStartRef.current.x;
    const dy = e.clientY - touchStartRef.current.y;
    if (dx * dx + dy * dy > TOUCH_MOVE_THRESHOLD_SQ) {
      touchStartRef.current = null;
      clearTimer();
    }
  };

  const handlePointerEnd = (e: PointerEvent<HTMLSpanElement>) => {
    if (e.pointerType !== "touch") return;
    touchStartRef.current = null;
    clearTimer();
  };

  const handleClickCapture = (e: MouseEvent<HTMLSpanElement>) => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const handleClick = () => {
    if (!pinOnClick) return;
    clearTimer();
    if (isPinned) {
      close();
    } else {
      setPinned(true);
      setOpen(true);
    }
  };

  const handleFocus = (e: FocusEvent<HTMLSpanElement>) => {
    try {
      if (e.target instanceof Element && e.target.matches(":focus-visible")) {
        clearTimer();
        setOpen(true);
      }
    } catch {
      // Ignore selector errors on non-standard targets
    }
  };

  const handleBlur = (e: FocusEvent<HTMLSpanElement>) => {
    if (isPinned) return;
    if (!e.currentTarget.contains(e.relatedTarget)) {
      close();
    }
  };

  return (
    <>
      <span
        ref={anchorRef}
        className="chess-tooltip-anchor"
        data-pinned={isPinned ? "true" : "false"}
        aria-describedby={visible ? tooltipId : undefined}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onClickCapture={handleClickCapture}
        onClick={handleClick}
        onFocus={handleFocus}
        onBlur={handleBlur}
      >
        {children}
      </span>
      {visible && typeof document !== "undefined" && createPortal(
        <span
          ref={tooltipRef}
          id={tooltipId}
          role="tooltip"
          className="chess-tooltip"
          data-side={coords?.side ?? placement}
          data-open={coords ? "true" : "false"}
          data-pinned={isPinned ? "true" : "false"}
          style={{
            top: coords?.top ?? -9999,
            left: coords?.left ?? -9999,
            visibility: coords ? "visible" : "hidden",
            ["--chess-tooltip-arrow-x" as string]: `${coords?.arrowX ?? 0}px`,
          }}
        >
          {info}
        </span>,
        document.body,
      )}
    </>
  );
}
