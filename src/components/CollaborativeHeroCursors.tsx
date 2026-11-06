import React, { useEffect, useRef, useState } from "react";

interface CursorDef {
  id: string;
  name: string;
  color: string;
  startRatio: { x: number; y: number };
}

const HERO_CURSORS: CursorDef[] = [
  {
    id: "minji",
    name: "Minji",
    color: "#0084FF", // Blue
    startRatio: { x: -0.05, y: 0.15 },
  },
  {
    id: "hanni",
    name: "Hanni",
    color: "#FF4088", // Pink
    startRatio: { x: 1.05, y: 0.35 },
  },
  {
    id: "danielle",
    name: "Danielle",
    color: "#FFB800", // Yellow
    startRatio: { x: 0.1, y: 1.08 },
  },
  {
    id: "haerin",
    name: "Haerin",
    color: "#00D084", // Green
    startRatio: { x: 0.85, y: 1.08 },
  },
  {
    id: "hyein",
    name: "Hyein",
    color: "#9B51E0", // Purple
    startRatio: { x: 0.95, y: -0.08 },
  },
];

interface ElementTarget {
  id: string;
  cursorId: string;
  label: string;
  domSelector: string;
  offset: { x: number; y: number };
  curveOffset: number;
  startDelay: number;
  flightDur: number;
  dragDur: number;
}

const DESKTOP_TARGETS: ElementTarget[] = [
  // Danielle: Drags "rafael" heading
  {
    id: "rafael-heading",
    cursorId: "danielle",
    label: "Heading · rafael",
    domSelector: "#hero-part-rafael",
    offset: { x: -140, y: 180 },
    curveOffset: 45,
    startDelay: 40,
    flightDur: 520,
    dragDur: 800,
  },
  // Hanni: Drags "abad" heading
  {
    id: "abad-heading",
    cursorId: "hanni",
    label: "Heading · abad",
    domSelector: "#hero-part-abad",
    offset: { x: 220, y: -90 },
    curveOffset: -40,
    startDelay: 150,
    flightDur: 540,
    dragDur: 820,
  },
  // Minji: Drags Music Player directly into the Dock Station outline
  {
    id: "music-player",
    cursorId: "minji",
    label: "Player · 384 x 180",
    domSelector: "#hero-music-player",
    offset: { x: -220, y: -140 },
    curveOffset: 35,
    startDelay: 60,
    flightDur: 500,
    dragDur: 780,
  },
  // Haerin: Drags Vinyl Record from outside and slides it smoothly into the docked Music Player
  {
    id: "vinyl-disc",
    cursorId: "haerin",
    label: "Vinyl · 160 x 160",
    domSelector: "#hero-vinyl-disc",
    offset: { x: -280, y: 20 },
    curveOffset: -25,
    startDelay: 320,
    flightDur: 560,
    dragDur: 880,
  },
  // Hyein: Drags the Navigation trigger button
  {
    id: "nav-menu",
    cursorId: "hyein",
    label: "Navigation · 56 x 56",
    domSelector: "#hero-nav-button",
    offset: { x: 70, y: -70 },
    curveOffset: 30,
    startDelay: 200,
    flightDur: 560,
    dragDur: 800,
  },
];

const MOBILE_TARGETS: ElementTarget[] = [
  // Danielle: Drags "rafael" heading on mobile
  {
    id: "rafael-heading",
    cursorId: "danielle",
    label: "Heading · rafael",
    domSelector: "#hero-part-rafael",
    offset: { x: -90, y: 110 },
    curveOffset: 35,
    startDelay: 40,
    flightDur: 500,
    dragDur: 800,
  },
  // Minji: Assists on "rafael" text on mobile
  {
    id: "rafael-text-minji",
    cursorId: "minji",
    label: "Text · rafael",
    domSelector: "#hero-part-rafael",
    offset: { x: 80, y: -80 },
    curveOffset: -30,
    startDelay: 100,
    flightDur: 520,
    dragDur: 800,
  },
  // Hanni: Drags "abad" heading on mobile
  {
    id: "abad-heading",
    cursorId: "hanni",
    label: "Heading · abad",
    domSelector: "#hero-part-abad",
    offset: { x: 100, y: -70 },
    curveOffset: -35,
    startDelay: 160,
    flightDur: 540,
    dragDur: 820,
  },
  // Haerin: Assists on "abad" text on mobile
  {
    id: "abad-text-haerin",
    cursorId: "haerin",
    label: "Text · abad",
    domSelector: "#hero-part-abad",
    offset: { x: -90, y: 80 },
    curveOffset: 25,
    startDelay: 240,
    flightDur: 550,
    dragDur: 840,
  },
  // Hyein: Drags the Navigation trigger button on mobile
  {
    id: "nav-menu",
    cursorId: "hyein",
    label: "Navigation · 48 x 48",
    domSelector: "#hero-nav-button",
    offset: { x: 50, y: -50 },
    curveOffset: 25,
    startDelay: 180,
    flightDur: 540,
    dragDur: 800,
  },
];

function easeInOutCubic(x: number): number {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function getBezierPoint(
  p0: { x: number; y: number },
  p1: { x: number; y: number },
  curvature: number,
  t: number
): { x: number; y: number } {
  const dx = p1.x - p0.x;
  const dy = p1.y - p0.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;

  const cx = (p0.x + p1.x) / 2 + nx * curvature;
  const cy = (p0.y + p1.y) / 2 + ny * curvature;

  const oneMinusT = 1 - t;
  const x = oneMinusT * oneMinusT * p0.x + 2 * oneMinusT * t * cx + t * t * p1.x;
  const y = oneMinusT * oneMinusT * p0.y + 2 * oneMinusT * t * cy + t * t * p1.y;

  return { x, y };
}

interface BaseTargetBox {
  target: ElementTarget;
  baseRect: { x: number; y: number; w: number; h: number };
}

interface CollaborativeHeroCursorsProps {
  onComplete?: () => void;
}

export const CollaborativeHeroCursors: React.FC<CollaborativeHeroCursorsProps> = ({ onComplete }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isFinished, setIsFinished] = useState(false);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  // Direct element references to avoid React render churn on every RAF frame
  const cursorElsRef = useRef<(HTMLDivElement | null)[]>([]);
  const selElsRef = useRef<(HTMLDivElement | null)[]>([]);

  // Cached positions and active targets
  const activeTargetsRef = useRef<ElementTarget[]>(DESKTOP_TARGETS);
  const cachedBoxesRef = useRef<BaseTargetBox[]>([]);
  const targetElsRef = useRef<(HTMLElement | null)[]>([]);
  const dimensionsRef = useRef({ w: 1200, h: 800 });

  useEffect(() => {
    let active = true;
    let animId: number;
    let startTime: number | null = null;

    const measure = () => {
      if (!containerRef.current) return;
      const cBox = containerRef.current.getBoundingClientRect();
      const w = cBox.width || window.innerWidth;
      const h = cBox.height || window.innerHeight;
      dimensionsRef.current = { w, h };

      const isMobile = w < 768;
      const targets = isMobile ? MOBILE_TARGETS : DESKTOP_TARGETS;
      activeTargetsRef.current = targets;

      const dockStation = document.getElementById("dock-station");

      // Calculate dock station position
      let dockDest = {
        x: w - 80 - 370 / 2,
        y: h - 80 - 170 / 2,
        w: 370,
        h: 170,
      };

      if (dockStation) {
        const dRect = dockStation.getBoundingClientRect();
        if (dRect.width > 0 && dRect.height > 0) {
          dockDest = {
            x: dRect.left - cBox.left + dRect.width / 2,
            y: dRect.top - cBox.top + dRect.height / 2,
            w: dRect.width,
            h: dRect.height,
          };
        }
      }

      // Music player and vinyl dimensions & targets
      const playerW = isMobile ? 300 : 384;
      const playerH = isMobile ? 140 : 180;
      const playerFinalX = isMobile ? w * 0.5 - playerW / 2 : dockDest.x - playerW / 2;
      const playerFinalY = isMobile ? 130 - playerH / 2 : dockDest.y - playerH / 2;

      const vinylW = isMobile ? 128 : 160;
      const vinylH = isMobile ? 128 : 160;
      const vinylOffsetPlayer = isMobile ? 110 : 140;
      const vinylFinalX = isMobile ? w * 0.5 - vinylW / 2 : dockDest.x - vinylOffsetPlayer - vinylW / 2;
      const vinylFinalY = isMobile ? 270 - vinylH / 2 : dockDest.y - vinylH / 2;

      // Cache target DOM elements and their base positions
      targetElsRef.current = targets.map((t) => document.querySelector(t.domSelector) as HTMLElement | null);

      cachedBoxesRef.current = targets.map((target, idx) => {
        let baseRect = { x: w * 0.5 - 100, y: h * 0.5 - 40, w: 200, h: 80 };

        if (target.id === "music-player") {
          baseRect = {
            x: playerFinalX,
            y: playerFinalY,
            w: playerW,
            h: playerH,
          };
        } else if (target.id === "vinyl-disc") {
          baseRect = {
            x: vinylFinalX,
            y: vinylFinalY,
            w: vinylW,
            h: vinylH,
          };
        } else {
          const el = targetElsRef.current[idx];
          if (el) {
            const prevTransform = el.style.transform;
            el.style.transform = "none";
            const elBox = el.getBoundingClientRect();
            el.style.transform = prevTransform;

            if (elBox.width > 0 && elBox.height > 0) {
              baseRect = {
                x: elBox.left - cBox.left,
                y: elBox.top - cBox.top,
                w: elBox.width,
                h: elBox.height,
              };
            }
          }
        }

        return { target, baseRect };
      });
    };

    // Initial measure
    measure();
    window.addEventListener("resize", measure);

    // High-performance RAF animation loop: pure direct DOM manipulation, ZERO React state re-renders!
    const tick = (now: number) => {
      if (!active) return;
      if (startTime === null) startTime = now;
      const frameTime = now - startTime;

      const currentTargets = activeTargetsRef.current;

      // Sequence terminates at 2350ms
      if (frameTime >= 2350) {
        // Clean up inline styles: headings return to natural CSS, player and vinyl remain at docked position
        currentTargets.forEach((target, idx) => {
          const el = targetElsRef.current[idx];
          if (el) {
            if (target.id === "music-player" || target.id === "vinyl-disc") {
              const box = cachedBoxesRef.current[idx];
              if (box) {
                el.style.transform = `translate3d(${box.baseRect.x}px, ${box.baseRect.y}px, 0px)`;
              }
              el.style.opacity = "1";
            } else {
              el.style.transform = "";
              el.style.opacity = "1";
            }
          }
        });
        const dockStation = document.getElementById("dock-station");
        if (dockStation) {
          dockStation.classList.remove("border-dashed", "border-zinc-500", "opacity-50");
        }
        setIsFinished(true);
        onCompleteRef.current?.();
        return; // stop RAF loop
      }

      const { w, h } = dimensionsRef.current;

      // Update all 5 cursors and their target elements
      HERO_CURSORS.forEach((cursor, idx) => {
        const item = cachedBoxesRef.current.find((b) => b.target.cursorId === cursor.id);
        const cursorEl = cursorElsRef.current[idx];
        const selEl = selElsRef.current[idx];

        if (!item || !cursorEl) return;

        const { target, baseRect } = item;
        const targetIdx = currentTargets.findIndex((t) => t.id === target.id);
        const targetEl = targetElsRef.current[targetIdx];

        const { offset, curveOffset, startDelay, flightDur, dragDur } = target;
        const isAbsoluteCoord = target.id === "music-player" || target.id === "vinyl-disc";

        const startPos = {
          x: cursor.startRatio.x * w,
          y: cursor.startRatio.y * h,
        };

        const tClick1 = startDelay + flightDur;
        const tDragStart = tClick1 + 90;
        const tClick2 = tDragStart + dragDur;
        const tDropEnd = tClick2 + 90;
        const tFadeEnd = tDropEnd + 350;

        const waitPoint = {
          x: baseRect.x + offset.x + 25,
          y: baseRect.y + offset.y + 18,
        };
        const finalPoint = {
          x: baseRect.x + 25,
          y: baseRect.y + 18,
        };

        let posX = startPos.x;
        let posY = startPos.y;
        let cursorOpacity = 0;
        let isPulse = false;
        let currentDragOffsetX = offset.x;
        let currentDragOffsetY = offset.y;
        let currentScale = 0.94;
        let currentOpacity = 0;
        let isSelected = false;
        let selectionOpacity = 0;

        if (frameTime < startDelay) {
          posX = startPos.x;
          posY = startPos.y;
          cursorOpacity = 0;
          currentDragOffsetX = offset.x;
          currentDragOffsetY = offset.y;
          currentScale = 0.94;
          currentOpacity = 0;
        } else if (frameTime < tClick1) {
          // 1. Flight to waiting component position
          const p = easeInOutCubic((frameTime - startDelay) / flightDur);
          const pt = getBezierPoint(startPos, waitPoint, curveOffset, p);
          posX = pt.x;
          posY = pt.y;
          cursorOpacity = Math.min(1, (frameTime - startDelay) / 120);
          currentDragOffsetX = offset.x;
          currentDragOffsetY = offset.y;
          currentScale = 0.94;
          currentOpacity = 0;
        } else if (frameTime < tDragStart) {
          // 2. Click pulse + Figma selection appears
          posX = waitPoint.x;
          posY = waitPoint.y;
          isPulse = true;
          cursorOpacity = 1;
          isSelected = true;
          selectionOpacity = (frameTime - tClick1) / 90;
          currentDragOffsetX = offset.x;
          currentDragOffsetY = offset.y;
          currentScale = 0.94;
          currentOpacity = 0.7;
        } else if (frameTime < tClick2) {
          // 3. Dragging component to final destination
          const p = easeInOutCubic((frameTime - tDragStart) / dragDur);
          const curOffset = getBezierPoint(
            { x: offset.x, y: offset.y },
            { x: 0, y: 0 },
            curveOffset * 0.65,
            p
          );

          currentDragOffsetX = curOffset.x;
          currentDragOffsetY = curOffset.y;
          currentScale = 0.94 + 0.06 * p;
          currentOpacity = 0.7 + 0.3 * p;

          // Cursor follows moving component rigidly
          posX = baseRect.x + curOffset.x + 25;
          posY = baseRect.y + curOffset.y + 18;

          cursorOpacity = 1;
          isSelected = true;
          selectionOpacity = 1;
        } else if (frameTime < tDropEnd) {
          // 4. Drop click pulse
          posX = finalPoint.x;
          posY = finalPoint.y;
          isPulse = true;
          cursorOpacity = 1;
          currentDragOffsetX = 0;
          currentDragOffsetY = 0;
          currentScale = 1;
          currentOpacity = 1;
          isSelected = true;
          selectionOpacity = 1;
        } else if (frameTime < tFadeEnd) {
          // 5. Cursor drifts slightly and smoothly fades out
          const p = (frameTime - tDropEnd) / 350;
          const driftX = (idx % 2 === 0 ? 20 : -20) * p;
          const driftY = 16 * p;

          posX = finalPoint.x + driftX;
          posY = finalPoint.y + driftY;

          cursorOpacity = Math.max(0, 1 - p);
          currentDragOffsetX = 0;
          currentDragOffsetY = 0;
          currentScale = 1;
          currentOpacity = 1;
          isSelected = true;
          selectionOpacity = Math.max(0, 1 - p * 2.5);
        } else {
          // Finished & gone
          posX = finalPoint.x;
          posY = finalPoint.y;
          cursorOpacity = 0;
          currentDragOffsetX = 0;
          currentDragOffsetY = 0;
          currentScale = 1;
          currentOpacity = 1;
          isSelected = false;
          selectionOpacity = 0;
        }

        // Apply style to cursor element (direct GPU transform)
        if (cursorOpacity > 0) {
          cursorEl.style.display = "flex";
          cursorEl.style.opacity = `${cursorOpacity}`;
          cursorEl.style.transform = `translate3d(${posX}px, ${posY}px, 0px) scale(${isPulse ? 0.84 : 1})`;
        } else {
          cursorEl.style.display = "none";
        }

        // Apply style to Figma selection badge & label text
        if (selEl) {
          if (isSelected && selectionOpacity > 0) {
            const boxX = baseRect.x + currentDragOffsetX;
            const boxY = baseRect.y + currentDragOffsetY;
            const boxW = baseRect.w * currentScale;
            const boxH = baseRect.h * currentScale;

            selEl.style.display = "block";
            selEl.style.opacity = `${selectionOpacity}`;
            selEl.style.transform = `translate3d(${boxX - 3}px, ${boxY - 3}px, 0px)`;
            selEl.style.width = `${boxW + 6}px`;
            selEl.style.height = `${boxH + 6}px`;

            // Update badge text dynamically
            const labelSpan = selEl.querySelector("span");
            if (labelSpan && labelSpan.textContent !== target.label) {
              labelSpan.textContent = target.label;
            }
          } else {
            selEl.style.display = "none";
          }
        }

        // Apply smooth styles directly to target element
        if (targetEl) {
          if (isAbsoluteCoord) {
            const curX = baseRect.x + currentDragOffsetX;
            const curY = baseRect.y + currentDragOffsetY;
            if (frameTime < tDropEnd) {
              targetEl.style.transform = `translate3d(${curX}px, ${curY}px, 0px) scale(${currentScale})`;
              targetEl.style.opacity = `${currentOpacity}`;
            } else {
              targetEl.style.transform = `translate3d(${baseRect.x}px, ${baseRect.y}px, 0px)`;
              targetEl.style.opacity = "1";
            }
          } else {
            if (frameTime < tDropEnd) {
              targetEl.style.transform = `translate3d(${currentDragOffsetX}px, ${currentDragOffsetY}px, 0px) scale(${currentScale})`;
              targetEl.style.opacity = `${currentOpacity}`;
            } else {
              targetEl.style.transform = "";
              targetEl.style.opacity = "1";
            }
          }
        }
      });

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);

    return () => {
      active = false;
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", measure);
      activeTargetsRef.current.forEach((target, idx) => {
        const el = targetElsRef.current[idx];
        if (el) {
          if (target.id === "music-player" || target.id === "vinyl-disc") {
            const box = cachedBoxesRef.current[idx];
            if (box) {
              el.style.transform = `translate3d(${box.baseRect.x}px, ${box.baseRect.y}px, 0px)`;
            }
            el.style.opacity = "1";
          } else {
            el.style.transform = "";
            el.style.opacity = "1";
          }
        }
      });
    };
  }, []);

  if (isFinished) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 pointer-events-none z-40 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* 1. Figma Selection Boxes actively moving with the components */}
      {HERO_CURSORS.map((cursor, idx) => (
        <div
          key={`sel-${cursor.id}`}
          ref={(el) => {
            selElsRef.current[idx] = el;
          }}
          className="absolute pointer-events-none will-change-transform"
          style={{
            display: "none",
            left: 0,
            top: 0,
            outline: `1.5px solid ${cursor.color}`,
          }}
        >
          {/* Clean Figma-style Label Badge (NO hearts) */}
          <div
            className="absolute -top-[20px] left-0 px-2 py-0.5 rounded-t-sm text-[10px] font-mono font-bold text-white shadow-md flex items-center whitespace-nowrap"
            style={{ backgroundColor: cursor.color }}
          >
            <span>Heading</span>
          </div>

          {/* 4 White Corner Handles */}
          <div
            className="absolute -top-1 -left-1 w-2 h-2 bg-white border shadow-sm"
            style={{ borderColor: cursor.color }}
          />
          <div
            className="absolute -top-1 -right-1 w-2 h-2 bg-white border shadow-sm"
            style={{ borderColor: cursor.color }}
          />
          <div
            className="absolute -bottom-1 -left-1 w-2 h-2 bg-white border shadow-sm"
            style={{ borderColor: cursor.color }}
          />
          <div
            className="absolute -bottom-1 -right-1 w-2 h-2 bg-white border shadow-sm"
            style={{ borderColor: cursor.color }}
          />
        </div>
      ))}

      {/* 2. Five Collaborative Named Cursors (NO hearts) */}
      {HERO_CURSORS.map((cursor, idx) => (
        <div
          key={cursor.id}
          ref={(el) => {
            cursorElsRef.current[idx] = el;
          }}
          className="absolute pointer-events-none will-change-transform z-50 flex items-start"
          style={{
            display: "none",
            left: 0,
            top: 0,
          }}
        >
          {/* Crisp Figma Arrow Pointer with White Stroke */}
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            className="shrink-0 drop-shadow-lg"
          >
            <path
              d="M5.5 3.2L18.8 11.2C19.7 11.7 19.4 13.1 18.3 13.3L12.5 14.1L8.9 19.6C8.2 20.6 6.8 20.1 6.7 18.9L5.5 3.2Z"
              fill={cursor.color}
              stroke="white"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          </svg>

          {/* Clean Member Name Tag (NO hearts) */}
          <div
            className="ml-1 -mt-0.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white shadow-xl select-none whitespace-nowrap tracking-wide flex items-center backdrop-blur-sm"
            style={{
              backgroundColor: cursor.color,
              boxShadow: `0 3px 10px ${cursor.color}60`,
            }}
          >
            <span>{cursor.name}</span>
          </div>
        </div>
      ))}
    </div>
  );
};

export default CollaborativeHeroCursors;
