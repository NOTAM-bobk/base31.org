import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type Stop = { offset: number; color: string };

const VBW = 1271;
const VBH = 599;

const RUIXEN_STOPS: Stop[] = [
  { offset: 0, color: "#340B05" },
  { offset: 0.1827, color: "#0358F7" },
  { offset: 0.2837, color: "#5092C7" },
  { offset: 0.4135, color: "#E1ECFE" },
  { offset: 0.5866, color: "#FFD400" },
  { offset: 0.6827, color: "#FA3D1D" },
  { offset: 0.8029, color: "#FD02F5" },
  { offset: 1, color: "#FFC0FD00" },
];

function bellHeights(n: number, peak: number, valley: number): number[] {
  const out: number[] = [];
  const mid = (n - 1) / 2;
  for (let i = 0; i < n; i++) {
    const t = mid === 0 ? 0 : Math.abs(i - mid) / mid;
    const eased = 1 - Math.pow(t, 1.24);
    out.push(peak * VBH * (valley + (1 - valley) * eased));
  }
  return out;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export interface RuixenGradientFooterProps {
  children?: ReactNode;
  gradientHeight?: string;
  minReveal?: number;
  bars?: number;
  blur?: number;
  peak?: number;
  valley?: number;
  stops?: Stop[];
  className?: string;
  style?: CSSProperties;
}

/**
 * Footer with rainbow gradient bars that rise from the bottom edge only when
 * the footer itself reaches the viewport. The bars are positioned inside the
 * footer (absolute, clipped by it) so they never show on other parts of a page.
 */
export function RuixenGradientFooter({
  children,
  gradientHeight = "65vh",
  minReveal = 0,
  bars = 9,
  blur = 15,
  peak = 0.98,
  valley = 0.55,
  stops = RUIXEN_STOPS,
  className,
  style,
}: RuixenGradientFooterProps) {
  const uid = useId().replace(/:/g, "");
  const footerRef = useRef<HTMLElement>(null);
  const bandRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const footer = footerRef.current;
    const band = bandRef.current;
    if (!footer || !band) return;
    const doc = footer.ownerDocument;
    const win = doc.defaultView ?? window;
    let frame = 0;

    const measure = () => {
      frame = 0;
      const bandHeight = band.offsetHeight || 1;
      const rect = footer.getBoundingClientRect();
      const viewport = win.innerHeight || doc.documentElement.clientHeight || 1;
      // How far the footer's bottom edge is below the viewport bottom. The
      // gradient is hidden until that edge is within one band of the viewport,
      // then rises to full height when the page is scrolled to the bottom.
      const belowViewport = Math.max(0, rect.bottom - viewport);
      const t = clamp01(1 - belowViewport / bandHeight);
      setProgress(t <= 0 ? 0 : minReveal + (1 - minReveal) * t);
    };

    const schedule = () => {
      if (frame) return;
      frame = win.requestAnimationFrame(measure);
    };

    measure();
    win.addEventListener("scroll", schedule, { passive: true });
    win.addEventListener("resize", schedule, { passive: true });
    return () => {
      if (frame) win.cancelAnimationFrame(frame);
      win.removeEventListener("scroll", schedule);
      win.removeEventListener("resize", schedule);
    };
  }, [minReveal]);

  const colW = VBW / bars;

  return (
    <footer
      ref={footerRef}
      className={className}
      style={{ position: "relative", paddingBottom: gradientHeight, ...style }}
    >
      {children}

      <div
        ref={bandRef}
        aria-hidden="true"
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: gradientHeight,
          pointerEvents: "none",
          transformOrigin: "bottom",
          transform: `scaleY(${progress})`,
          willChange: "transform",
        }}
      >
        <svg
          style={{ height: "100%", width: "100%", display: "block" }}
          viewBox={`0 0 ${VBW} ${VBH}`}
          preserveAspectRatio="none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id={`grad-${uid}`} x1="0" y1="1" x2="0" y2="0">
              {stops.map((stop) => (
                <stop key={stop.offset} offset={stop.offset} stopColor={stop.color} />
              ))}
            </linearGradient>
            <filter id={`blur-${uid}`} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation={blur} />
            </filter>
          </defs>
          {bellHeights(bars, peak, valley).map((barH, index) => (
            <g key={index} filter={`url(#blur-${uid})`}>
              <rect
                x={index * colW}
                y={VBH - barH}
                width={colW * 1.23}
                height={barH}
                fill={`url(#grad-${uid})`}
              />
            </g>
          ))}
        </svg>
      </div>
    </footer>
  );
}
