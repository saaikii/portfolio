import React, { useEffect, useMemo, useRef, useState } from "react";

interface PixelCursorProps {
  accentHex?: string;
}

const PIXEL_SCALE = 2; // 2px per grid cell keeps all sprites <= 32x32 CSS px for universal OS hardware cursor support

const ARROW_GRID = [
  "BB..........",
  "BWB.........",
  "BWWB........",
  "BWWWB.......",
  "BWWWWB......",
  "BWWWWWB.....",
  "BWWAAWWB....",
  "BWWAAWWWB...",
  "BWWWWWWWWWB.",
  "BWWWWWWBBBB.",
  "BWWBWWB.....",
  "BWB.BWWB....",
  "BB..BWWB....",
  ".....BWWB...",
  "......BBB...",
];

const POINTER_GRID = [
  ".....BB........",
  "....BWWB.......",
  "....BWWB.......",
  "....BWWB.......",
  "....BWWBBB.....",
  "....BWWBWWBB...",
  ".BB.BWWBWWBWB..",
  "BWWBBWWGWWGWBB.",
  "BWWWWWWGWWGWGB.",
  ".BWWWWWWWWWWWB.",
  "..BWWWWWWWWWWB.",
  "..BWWWWWWWWWWB.",
  "...BWWWWWWWWB..",
  "...BAAAAAAAAB..",
  "....BBBBBBBB...",
];

const GRAB_GRID = [
  ".....BB........",
  "..BBBWBBBBB....",
  ".BWWBWWBWWBB...",
  ".BWWBWWBWWBWB..",
  ".BWWGWWGWWGWWB.",
  ".BWWWWWWWWWWWB.",
  "BBWWWWWWWWWWWB.",
  "BWWBWWWWWWWWWB.",
  "BWWWWWWWWWWWWB.",
  ".BWWWWWWWWWWWB.",
  "..BWWWWWWWWWWB.",
  "..BWWWWWWWWWB..",
  "...BWWWWWWWWB..",
  "...BAAAAAAAAB..",
  "....BBBBBBBB...",
];

const GRABBING_GRID = [
  "...............",
  "...............",
  "...............",
  "....BBBBBBBB...",
  "...BWWWWWWWWB..",
  "..BWWWGWWGWWWB.",
  "..BWWWGWWGWWWB.",
  ".BBWWWWWWWWWWB.",
  "BWWBWWWWWWWWWB.",
  ".BWWWWWWWWWWWB.",
  "..BWWWWWWWWWWB.",
  "..BWWWWWWWWWB..",
  "...BWWWWWWWWB..",
  "...BAAAAAAAAB..",
  "....BBBBBBBB...",
];

const TEXT_GRID = [
  "BBBB.BBBB",
  "BWWBBBWWB",
  ".BBWWWB..",
  "...BWB...",
  "...BWB...",
  "...BWB...",
  "...BAB...",
  "...BAB...",
  "...BAB...",
  "...BWB...",
  "...BWB...",
  "...BWB...",
  ".BBWWWB..",
  "BWWBBBWWB",
  "BBBB.BBBB",
];

const renderBitmapCursorPng = (grid: string[], accentHex: string): string => {
  if (typeof document === "undefined") return "";
  const cols = grid[0]?.length ?? 15;
  const rows = grid.length;
  // +1 cell right/bottom for crisp 1-cell pixel drop shadow
  const canvas = document.createElement("canvas");
  canvas.width = (cols + 1) * PIXEL_SCALE;
  canvas.height = (rows + 1) * PIXEL_SCALE;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  ctx.imageSmoothingEnabled = false;

  // 1. Baked 1px-grid bottom-right pixel shadow (no filter/compositor cost)
  ctx.fillStyle = "rgba(9, 9, 11, 0.42)";
  for (let y = 0; y < rows; y++) {
    const row = grid[y];
    for (let x = 0; x < cols; x++) {
      if (row[x] !== ".") {
        ctx.fillRect((x + 1) * PIXEL_SCALE, (y + 1) * PIXEL_SCALE, PIXEL_SCALE, PIXEL_SCALE);
      }
    }
  }

  // 2. Crisp pixel sprite cells
  const palette: Record<string, string> = {
    B: "#09090b",
    W: "#fafafa",
    G: "#a1a1aa",
    A: accentHex,
  };

  for (let y = 0; y < rows; y++) {
    const row = grid[y];
    for (let x = 0; x < cols; x++) {
      const ch = row[x];
      const fill = palette[ch];
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fillRect(x * PIXEL_SCALE, y * PIXEL_SCALE, PIXEL_SCALE, PIXEL_SCALE);
      }
    }
  }

  return canvas.toDataURL("image/png");
};

export const PixelCursor: React.FC<PixelCursorProps> = ({ accentHex = "#ec4899" }) => {
  const [isEnabled, setIsEnabled] = useState(false);
  const sparkLayerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;

    const mq = window.matchMedia("(pointer: fine) and (hover: hover)");
    const syncAvailability = () => {
      const fine = mq.matches;
      setIsEnabled(fine);
      if (fine) {
        document.documentElement.classList.add("pixel-cursor-enabled");
      } else {
        document.documentElement.classList.remove("pixel-cursor-enabled", "pixel-cursor-grabbing");
      }
    };

    syncAvailability();
    mq.addEventListener("change", syncAvailability);

    return () => {
      mq.removeEventListener("change", syncAvailability);
      document.documentElement.classList.remove("pixel-cursor-enabled", "pixel-cursor-grabbing");
    };
  }, []);

  // Build true hardware-accelerated PNG cursor stylesheets per theme accent
  const cursorCss = useMemo(() => {
    if (!isEnabled) return "";

    const defaultUri = renderBitmapCursorPng(ARROW_GRID, accentHex);
    const pointerUri = renderBitmapCursorPng(POINTER_GRID, accentHex);
    const grabUri = renderBitmapCursorPng(GRAB_GRID, accentHex);
    const grabbingUri = renderBitmapCursorPng(GRABBING_GRID, accentHex);
    const textUri = renderBitmapCursorPng(TEXT_GRID, accentHex);

    if (!defaultUri) return "";

    return `
@media (pointer: fine) and (hover: hover) {
  html.pixel-cursor-enabled,
  html.pixel-cursor-enabled * {
    cursor: url("${defaultUri}") 1 1, auto !important;
  }

  html.pixel-cursor-enabled input:not([type="button"]):not([type="submit"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]),
  html.pixel-cursor-enabled textarea,
  html.pixel-cursor-enabled [contenteditable="true"],
  html.pixel-cursor-enabled .cursor-text,
  html.pixel-cursor-enabled [style*="cursor: text"],
  html.pixel-cursor-enabled [style*="cursor:text"] {
    cursor: url("${textUri}") 9 15, text !important;
  }

  html.pixel-cursor-enabled [data-cursor="grab"],
  html.pixel-cursor-enabled [data-cursor="grab"] *,
  html.pixel-cursor-enabled .cursor-grab,
  html.pixel-cursor-enabled .cursor-grab *,
  html.pixel-cursor-enabled #hero-vinyl-disc,
  html.pixel-cursor-enabled #hero-vinyl-disc *,
  html.pixel-cursor-enabled [style*="cursor: grab"],
  html.pixel-cursor-enabled [style*="cursor:grab"] {
    cursor: url("${grabUri}") 15 16, grab !important;
  }

  html.pixel-cursor-enabled a:not([aria-disabled="true"]),
  html.pixel-cursor-enabled a:not([aria-disabled="true"]) *,
  html.pixel-cursor-enabled button:not(:disabled):not([aria-disabled="true"]),
  html.pixel-cursor-enabled button:not(:disabled):not([aria-disabled="true"]) *,
  html.pixel-cursor-enabled [role="button"]:not([aria-disabled="true"]),
  html.pixel-cursor-enabled [role="button"]:not([aria-disabled="true"]) *,
  html.pixel-cursor-enabled summary,
  html.pixel-cursor-enabled summary *,
  html.pixel-cursor-enabled select:not(:disabled),
  html.pixel-cursor-enabled label,
  html.pixel-cursor-enabled label *,
  html.pixel-cursor-enabled input[type="range"],
  html.pixel-cursor-enabled input[type="checkbox"],
  html.pixel-cursor-enabled input[type="radio"],
  html.pixel-cursor-enabled [data-cursor="pointer"],
  html.pixel-cursor-enabled [data-cursor="pointer"] *,
  html.pixel-cursor-enabled .cursor-pointer,
  html.pixel-cursor-enabled .cursor-pointer *,
  html.pixel-cursor-enabled .cursor-grab button:not(:disabled),
  html.pixel-cursor-enabled .cursor-grab button:not(:disabled) *,
  html.pixel-cursor-enabled .cursor-grab a,
  html.pixel-cursor-enabled .cursor-grab a *,
  html.pixel-cursor-enabled .cursor-grab input[type="range"],
  html.pixel-cursor-enabled [style*="cursor: pointer"],
  html.pixel-cursor-enabled [style*="cursor: pointer"] *,
  html.pixel-cursor-enabled [style*="cursor:pointer"],
  html.pixel-cursor-enabled [style*="cursor:pointer"] * {
    cursor: url("${pointerUri}") 11 1, pointer !important;
  }

  html.pixel-cursor-enabled [data-cursor="grabbing"],
  html.pixel-cursor-enabled [data-cursor="grabbing"] *,
  html.pixel-cursor-enabled .cursor-grabbing,
  html.pixel-cursor-enabled .cursor-grabbing *,
  html.pixel-cursor-enabled #hero-vinyl-disc:active,
  html.pixel-cursor-enabled #hero-vinyl-disc:active *,
  html.pixel-cursor-enabled.pixel-cursor-grabbing,
  html.pixel-cursor-enabled.pixel-cursor-grabbing * {
    cursor: url("${grabbingUri}") 15 16, grabbing !important;
  }
}
`;
  }, [isEnabled, accentHex]);

  useEffect(() => {
    if (!isEnabled) return;

    const spawnClickSparks = (x: number, y: number) => {
      const layer = sparkLayerRef.current;
      if (!layer) return;
      const dirs = [
        [-10, -10],
        [10, -10],
        [-10, 10],
        [10, 10],
      ];
      dirs.forEach(([dx, dy]) => {
        const spark = document.createElement("span");
        spark.style.position = "fixed";
        spark.style.left = `${x - 2}px`;
        spark.style.top = `${y - 2}px`;
        spark.style.width = "4px";
        spark.style.height = "4px";
        spark.style.backgroundColor = accentHex;
        spark.style.border = "1px solid #09090b";
        spark.style.pointerEvents = "none";
        layer.appendChild(spark);

        const anim = spark.animate(
          [
            { transform: "translate3d(0,0,0) scale(1)", opacity: 1 },
            { transform: `translate3d(${dx}px,${dy}px,0) scale(0.5)`, opacity: 0 },
          ],
          { duration: 220, easing: "steps(4, end)" }
        );
        anim.onfinish = () => spark.remove();
      });
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      if (e.button !== 0) return;

      if (e.target instanceof Element) {
        const insideInteractive = e.target.closest(
          'button, a, input, select, textarea, [role="button"]'
        );
        const insideGrab = e.target.closest(
          '[data-cursor="grab"], [data-cursor="grabbing"], .cursor-grab, .cursor-grabbing, #hero-vinyl-disc'
        );
        if (insideGrab && !insideInteractive) {
          document.documentElement.classList.add("pixel-cursor-grabbing");
        }
      }

      spawnClickSparks(e.clientX, e.clientY);
    };

    const clearGrabbing = () => {
      document.documentElement.classList.remove("pixel-cursor-grabbing");
    };

    window.addEventListener("pointerdown", handlePointerDown, { passive: true, capture: true });
    window.addEventListener("pointerup", clearGrabbing, { passive: true, capture: true });
    window.addEventListener("pointercancel", clearGrabbing, { passive: true });
    window.addEventListener("blur", clearGrabbing);

    return () => {
      window.removeEventListener("pointerdown", handlePointerDown, { capture: true });
      window.removeEventListener("pointerup", clearGrabbing, { capture: true });
      window.removeEventListener("pointercancel", clearGrabbing);
      window.removeEventListener("blur", clearGrabbing);
      clearGrabbing();
    };
  }, [isEnabled, accentHex]);

  if (!isEnabled) return null;

  return (
    <>
      {cursorCss && <style id="pixel-cursor-hardware-styles">{cursorCss}</style>}
      <div
        ref={sparkLayerRef}
        aria-hidden="true"
        className="fixed inset-0 z-[9998] pointer-events-none select-none overflow-hidden"
      />
    </>
  );
};
