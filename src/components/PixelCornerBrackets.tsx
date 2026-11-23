import React from "react";

export interface PixelCornerBracketsProps {
  isDarkMode?: boolean;
  accentHex?: string;
  size?: "sm" | "md" | "lg";
  interactive?: boolean;
  active?: boolean;
  insetClass?: string;
  zIndexClass?: string;
  alwaysAccent?: boolean;
  className?: string;
}

const SIZE_CONFIG = {
  sm: { px: 10, viewBox: "0 0 10 10", arm: "M0,0 H9 V2 H2 V9 H0 Z", pipX: 4, pipY: 4, pipSize: 2, cap: 2 },
  md: { px: 14, viewBox: "0 0 12 12", arm: "M0,0 H11 V3 H3 V11 H0 Z", pipX: 4, pipY: 4, pipSize: 2, cap: 3 },
  lg: { px: 18, viewBox: "0 0 14 14", arm: "M0,0 H13 V3 H3 V13 H0 Z", pipX: 5, pipY: 5, pipSize: 3, cap: 3 },
} as const;

export const PixelCornerBrackets: React.FC<PixelCornerBracketsProps> = ({
  isDarkMode = true,
  accentHex,
  size = "md",
  interactive = true,
  active = false,
  insetClass = "inset-1.5",
  zIndexClass = "z-20",
  alwaysAccent = false,
  className = "",
}) => {
  const cfg = SIZE_CONFIG[size];
  const resolvedAccent = accentHex || "var(--theme-color-hex, #3b82f6)";

  const baseTone = isDarkMode
    ? "text-zinc-200/70"
    : "text-zinc-900/75";

  const colorStateClass =
    active || alwaysAccent
      ? "text-[var(--pcb-accent)]"
      : interactive
        ? `${baseTone} group-hover:text-[var(--pcb-accent)] group-focus-within:text-[var(--pcb-accent)]`
        : baseTone;

  const tlSnap = active
    ? "-translate-x-1 -translate-y-1 scale-110"
    : interactive
      ? "group-hover:-translate-x-1 group-hover:-translate-y-1 group-focus-within:-translate-x-1 group-focus-within:-translate-y-1 group-hover:scale-110"
      : "";
  const trSnap = active
    ? "translate-x-1 -translate-y-1 scale-110"
    : interactive
      ? "group-hover:translate-x-1 group-hover:-translate-y-1 group-focus-within:translate-x-1 group-focus-within:-translate-y-1 group-hover:scale-110"
      : "";
  const blSnap = active
    ? "-translate-x-1 translate-y-1 scale-110"
    : interactive
      ? "group-hover:-translate-x-1 group-hover:translate-y-1 group-focus-within:-translate-x-1 group-focus-within:translate-y-1 group-hover:scale-110"
      : "";
  const brSnap = active
    ? "translate-x-1 translate-y-1 scale-110"
    : interactive
      ? "group-hover:translate-x-1 group-hover:translate-y-1 group-focus-within:translate-x-1 group-focus-within:translate-y-1 group-hover:scale-110"
      : "";

  const commonCornerClass =
    "absolute transition-all duration-150 ease-out pointer-events-none select-none will-change-transform";

  const renderCornerSvg = (rotationDeg: number) => (
    <svg
      width={cfg.px}
      height={cfg.px}
      viewBox={cfg.viewBox}
      fill="none"
      shapeRendering="crispEdges"
      style={{ transform: rotationDeg ? `rotate(${rotationDeg}deg)` : undefined }}
      className="block overflow-visible"
    >
      {/* Main stepped 8-bit bracket L */}
      <path d={cfg.arm} fill="currentColor" />
      {/* Corner pixel anchor block */}
      <rect
        x={0}
        y={0}
        width={cfg.cap}
        height={cfg.cap}
        fill="var(--pcb-accent)"
      />
      {/* Inner target-lock pixel glint */}
      <rect
        x={cfg.pipX}
        y={cfg.pipY}
        width={cfg.pipSize}
        height={cfg.pipSize}
        fill="var(--pcb-accent)"
        className={`transition-opacity duration-150 ${
          active || alwaysAccent
            ? "opacity-100"
            : interactive
              ? "opacity-55 group-hover:opacity-100 group-focus-within:opacity-100"
              : "opacity-75"
        }`}
      />
    </svg>
  );

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute ${insetClass} ${zIndexClass} ${colorStateClass} ${className}`}
      style={{ ["--pcb-accent" as string]: resolvedAccent }}
    >
      <div className={`${commonCornerClass} top-0 left-0 ${tlSnap}`}>
        {renderCornerSvg(0)}
      </div>
      <div className={`${commonCornerClass} top-0 right-0 ${trSnap}`}>
        {renderCornerSvg(90)}
      </div>
      <div className={`${commonCornerClass} bottom-0 left-0 ${blSnap}`}>
        {renderCornerSvg(270)}
      </div>
      <div className={`${commonCornerClass} bottom-0 right-0 ${brSnap}`}>
        {renderCornerSvg(180)}
      </div>
    </div>
  );
};

export default PixelCornerBrackets;
