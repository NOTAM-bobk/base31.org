import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type WheelEvent as ReactWheelEvent,
} from "react";
import { cn } from "@/lib/utils";

type DragState = {
  pointerId: number;
  startX: number;
  startY: number;
  lastX: number;
  lastTime: number;
  velocity: number;
  axis: "x" | "y" | null;
};

type Metrics = {
  step: number;
  visible: number;
  maxIndex: number;
};

const INITIAL_METRICS: Metrics = { step: 0, visible: 1, maxIndex: 0 };

/**
 * Horizontal row with one-card-per-gesture swiping. Dragging follows the
 * pointer, clamps to one slide of travel, and always settles on an adjacent
 * slide, so a fast swipe can never skip past cards or bounce off the ends.
 * Arrow buttons do the same one-slide step for mouse and keyboard users.
 */
export function SwipeCarousel<T>({
  label,
  items,
  getKey,
  renderItem,
  className,
  viewportClassName,
  trackClassName,
  slideClassName,
}: {
  label: string;
  items: readonly T[];
  getKey: (item: T, index: number) => string;
  renderItem: (item: T, index: number) => ReactNode;
  className?: string;
  viewportClassName?: string;
  trackClassName?: string;
  slideClassName?: string;
}) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const suppressClickRef = useRef(false);
  const suppressTimerRef = useRef<number | null>(null);
  const wheelLockedRef = useRef(false);
  const wheelDeltaRef = useRef(0);
  const wheelTimerRef = useRef<number | null>(null);

  const [index, setIndex] = useState(0);
  const [metrics, setMetrics] = useState<Metrics>(INITIAL_METRICS);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const safeIndex = Math.min(index, metrics.maxIndex);
  const total = items.length;

  const measure = useCallback(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;
    const first = track.firstElementChild as HTMLElement | null;
    if (!first) {
      setMetrics(INITIAL_METRICS);
      return;
    }
    const slideWidth = first.getBoundingClientRect().width;
    if (slideWidth <= 0) return;
    const styles = window.getComputedStyle(track);
    const gap = Number.parseFloat(styles.columnGap || styles.gap || "0") || 0;
    const step = slideWidth + gap;
    const viewportWidth = viewport.clientWidth;
    const visible = Math.max(1, Math.floor((viewportWidth + gap + 1) / step));
    const maxIndex = Math.max(0, items.length - visible);
    setMetrics((current) =>
      current.step === step && current.visible === visible && current.maxIndex === maxIndex
        ? current
        : { step, visible, maxIndex },
    );
  }, [items.length]);

  useEffect(() => {
    measure();
    const viewport = viewportRef.current;
    if (!viewport) return undefined;

    const handleResize = () => measure();
    window.addEventListener("resize", handleResize);

    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(handleResize);
      observer.observe(viewport);
      const first = trackRef.current?.firstElementChild;
      if (first) observer.observe(first);
    }

    return () => {
      window.removeEventListener("resize", handleResize);
      observer?.disconnect();
    };
  }, [measure]);

  useEffect(() => {
    setIndex((current) => Math.min(current, metrics.maxIndex));
  }, [metrics.maxIndex]);

  useEffect(
    () => () => {
      if (suppressTimerRef.current) window.clearTimeout(suppressTimerRef.current);
      if (wheelTimerRef.current) window.clearTimeout(wheelTimerRef.current);
    },
    [],
  );

  const goTo = (next: number) => {
    setDragOffset(0);
    setIsDragging(false);
    setIndex(Math.max(0, Math.min(metrics.maxIndex, next)));
  };

  const clearWheelLock = () => {
    if (wheelTimerRef.current) {
      window.clearTimeout(wheelTimerRef.current);
      wheelTimerRef.current = null;
    }
    wheelLockedRef.current = false;
    wheelDeltaRef.current = 0;
  };

  const lockWheel = () => {
    wheelLockedRef.current = true;
    if (wheelTimerRef.current) window.clearTimeout(wheelTimerRef.current);
    wheelTimerRef.current = window.setTimeout(clearWheelLock, 160);
  };

  /** Horizontal trackpad swipes and Shift + wheel move one slide per gesture. */
  const handleWheel = (event: ReactWheelEvent<HTMLDivElement>) => {
    if (metrics.maxIndex <= 0) return;
    const absX = Math.abs(event.deltaX);
    if (absX < 2 || absX <= Math.abs(event.deltaY)) return;
    const unit =
      event.deltaMode === 1
        ? 16
        : event.deltaMode === 2
          ? (viewportRef.current?.clientWidth ?? 400)
          : 1;
    const delta = event.deltaX * unit;

    if (wheelLockedRef.current) {
      lockWheel();
      return;
    }
    if (wheelDeltaRef.current !== 0 && Math.sign(wheelDeltaRef.current) !== Math.sign(delta)) {
      wheelDeltaRef.current = 0;
    }
    wheelDeltaRef.current += delta;
    if (Math.abs(wheelDeltaRef.current) < 36) return;

    const direction = wheelDeltaRef.current > 0 ? 1 : -1;
    wheelDeltaRef.current = 0;
    lockWheel();
    if ((direction > 0 && safeIndex >= metrics.maxIndex) || (direction < 0 && safeIndex <= 0)) {
      return;
    }
    goTo(safeIndex + direction);
  };

  const clearDrag = (pointerId: number) => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    try {
      if (viewport.hasPointerCapture(pointerId)) viewport.releasePointerCapture(pointerId);
    } catch {
      // Pointer capture may already be released by the browser.
    }
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const target = event.target as Element | null;
    if (target?.closest("button, input, textarea, select, [data-no-swipe]")) return;
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastTime: performance.now(),
      velocity: 0,
      axis: null,
    };
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;

    if (!drag.axis) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        drag.axis = "y";
        return;
      }
      drag.axis = "x";
      setIsDragging(true);
      try {
        viewportRef.current?.setPointerCapture(event.pointerId);
      } catch {
        // Capture is an enhancement; drag still works while the pointer stays inside.
      }
    }
    if (drag.axis !== "x") return;

    const now = performance.now();
    const elapsed = Math.max(1, now - drag.lastTime);
    drag.velocity = (event.clientX - drag.lastX) / elapsed;
    drag.lastX = event.clientX;
    drag.lastTime = now;

    const step = metrics.step || 280;
    const atStart = safeIndex <= 0;
    const atEnd = safeIndex >= metrics.maxIndex;
    let offset = dx;
    if ((atStart && dx > 0) || (atEnd && dx < 0)) {
      // Soft resistance at the ends instead of free overscroll.
      offset = Math.sign(dx) * Math.min(36, Math.abs(dx) * 0.3);
    } else {
      // Never let a single drag travel farther than one card.
      offset = Math.max(-step, Math.min(step, dx));
    }
    setDragOffset(offset);
  };

  const finishDrag = (event: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    if (drag.axis !== "x") return;

    clearDrag(event.pointerId);
    const step = metrics.step || 280;
    const threshold = Math.min(64, Math.max(36, step * 0.2));
    const finalX = cancelled ? drag.lastX : event.clientX || drag.lastX;
    const dx = finalX - drag.startX;
    const velocity = drag.velocity;

    let next = safeIndex;
    if (!cancelled) {
      const advance = dx <= -threshold || (velocity < -0.45 && dx < -16);
      const retreat = dx >= threshold || (velocity > 0.45 && dx > 16);
      if (advance) next = safeIndex + 1;
      else if (retreat) next = safeIndex - 1;
    }
    next = Math.max(0, Math.min(metrics.maxIndex, next));

    suppressClickRef.current = true;
    if (suppressTimerRef.current) window.clearTimeout(suppressTimerRef.current);
    suppressTimerRef.current = window.setTimeout(() => {
      suppressClickRef.current = false;
    }, 300);

    setDragOffset(0);
    setIsDragging(false);
    setIndex(next);
  };

  const step = metrics.step;
  const transformOffset = -(safeIndex * step) + dragOffset;
  const trackStyle: CSSProperties = {
    transform: `translate3d(${transformOffset}px, 0, 0)`,
    transition:
      isDragging || step === 0 ? "none" : "transform 380ms cubic-bezier(0.22, 1, 0.36, 1)",
    willChange: isDragging ? "transform" : undefined,
  };

  const canScroll = metrics.maxIndex > 0;
  const firstShown = total === 0 ? 0 : safeIndex + 1;
  const lastShown = Math.min(total, safeIndex + metrics.visible);

  return (
    <div className={className} role="region" aria-roledescription="carousel" aria-label={label}>
      <div
        ref={viewportRef}
        className={cn(
          "-my-2 touch-pan-y select-none overflow-hidden py-2 [overscroll-behavior-x:contain]",
          canScroll && !isDragging && "cursor-grab [&_a]:cursor-grab",
          isDragging && "cursor-grabbing [&_a]:cursor-grabbing",
          viewportClassName,
        )}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(event) => finishDrag(event, false)}
        onPointerCancel={(event) => finishDrag(event, true)}
        onClickCapture={(event) => {
          if (!suppressClickRef.current) return;
          event.preventDefault();
          event.stopPropagation();
          suppressClickRef.current = false;
        }}
        onDragStart={(event) => event.preventDefault()}
      >
        <ul
          ref={trackRef}
          className={cn("flex gap-3", isDragging && "cursor-grabbing", trackClassName)}
          style={trackStyle}
        >
          {items.map((item, itemIndex) => (
            <li
              key={getKey(item, itemIndex)}
              className={cn("shrink-0", slideClassName)}
              aria-roledescription="slide"
              aria-label={`${itemIndex + 1} of ${total}`}
            >
              {renderItem(item, itemIndex)}
            </li>
          ))}
        </ul>
      </div>

      {canScroll ? (
        <div className="mt-2.5 flex items-center justify-between gap-4">
          <p
            className="text-[11px] font-medium tabular-nums text-muted-foreground"
            aria-live="polite"
          >
            {firstShown}–{lastShown} of {total}
          </p>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label={`Previous ${label}`}
              disabled={safeIndex <= 0}
              onClick={() => goTo(safeIndex - 1)}
              className="inline-flex size-8 items-center justify-center rounded-full border-[1.5px] border-foreground/70 bg-card text-foreground shadow-[0_2px_0_var(--sketch-shadow)] transition-[transform,box-shadow,border-color,background-color,color] duration-150 motion-safe:hover:-translate-y-0.5 hover:border-foreground hover:bg-brand-soft hover:text-brand hover:shadow-[0_3px_0_var(--sketch-shadow)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-35 disabled:shadow-none disabled:hover:translate-y-0 disabled:hover:border-foreground/70 disabled:hover:bg-card disabled:hover:text-foreground"
            >
              <ChevronLeft className="size-3.5" strokeWidth={2} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label={`Next ${label}`}
              disabled={safeIndex >= metrics.maxIndex}
              onClick={() => goTo(safeIndex + 1)}
              className="inline-flex size-8 items-center justify-center rounded-full border-[1.5px] border-foreground/70 bg-card text-foreground shadow-[0_2px_0_var(--sketch-shadow)] transition-[transform,box-shadow,border-color,background-color,color] duration-150 motion-safe:hover:-translate-y-0.5 hover:border-foreground hover:bg-brand-soft hover:text-brand hover:shadow-[0_3px_0_var(--sketch-shadow)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-35 disabled:shadow-none disabled:hover:translate-y-0 disabled:hover:border-foreground/70 disabled:hover:bg-card disabled:hover:text-foreground"
            >
              <ChevronRight className="size-3.5" strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default SwipeCarousel;
