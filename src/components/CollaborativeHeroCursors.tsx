import React, { useEffect, useMemo, useRef, useState } from "react";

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
  // Haerin: Drags Vinyl Record and places it on the ground outside the Music Player
  {
    id: "vinyl-disc",
    cursorId: "haerin",
    label: "Vinyl · 160 x 160",
    domSelector: "#hero-vinyl-disc",
    offset: { x: -260, y: -160 },
    curveOffset: -30,
    startDelay: 280,
    flightDur: 540,
    dragDur: 840,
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
    offset: { x: -70, y: 90 },
    curveOffset: 30,
    startDelay: 40,
    flightDur: 500,
    dragDur: 800,
  },
  // Minji: Flies in near top-left without overwriting Danielle's element transform
  {
    id: "rafael-assist-minji",
    cursorId: "minji",
    label: "Pixel · Hero",
    domSelector: "",
    offset: { x: -90, y: -110 },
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
    offset: { x: 80, y: -60 },
    curveOffset: -35,
    startDelay: 160,
    flightDur: 540,
    dragDur: 820,
  },
  // Haerin: Flies in near bottom-right without overwriting Hanni's element transform
  {
    id: "abad-assist-haerin",
    cursorId: "haerin",
    label: "Pixel · Night",
    domSelector: "",
    offset: { x: 85, y: 95 },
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
    offset: { x: 40, y: -40 },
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
  isVinylAttached?: boolean;
  isVinylDocked?: boolean;
  paused?: boolean;
}

const getIsVinylAlreadyAttached = () => {
  try {
    const consent = localStorage.getItem("cookieConsent");
    const storage = consent === "true" ? localStorage : sessionStorage;
    return storage.getItem("vinylAttached") === "true";
  } catch {
    return false;
  }
};

export const CollaborativeHeroCursors: React.FC<CollaborativeHeroCursorsProps> = ({
  onComplete,
  isVinylAttached,
  isVinylDocked: isVinylDockedProp,
  paused = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isFinished, setIsFinished] = useState(false);
  const onCompleteRef = useRef(onComplete);
  const isPausedRef = useRef(paused);
  const syncLoopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    isPausedRef.current = paused;
    syncLoopRef.current?.();
  }, [paused]);

  const isVinylDocked = isVinylDockedProp ?? isVinylAttached ?? getIsVinylAlreadyAttached();

  // If vinyl record is already placed in the music player, hide the cursor assigned to it (Haerin)
  const activeCursors = useMemo(() => {
    if (isVinylDocked) {
      return HERO_CURSORS.filter((c) => c.id !== "haerin");
    }
    return HERO_CURSORS;
  }, [isVinylDocked]);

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
  const vinylElRef = useRef<HTMLElement | null>(null);
  const dockStationRef = useRef<HTMLElement | null>(null);
  const dimensionsRef = useRef({ w: 1200, h: 800 });

  useEffect(() => {
    let active = true;
    let animId = 0;
    let startTime: number | null = null;
    let pausedAt: number | null = null;
    let isInViewport = true;

    const measure = () => {
      if (!containerRef.current) return;
      const cBox = containerRef.current.getBoundingClientRect();
      const w = cBox.width || window.innerWidth;
      const h = cBox.height || window.innerHeight;
      dimensionsRef.current = { w, h };

      const isMobile = w < 768;
      let targets = isMobile ? MOBILE_TARGETS : DESKTOP_TARGETS;

      // When the user has already placed the vinyl disc, do not animate/drag it from outside
      if (isVinylDocked) {
        targets = targets.filter((t) => t.id !== "vinyl-disc");
      }
      activeTargetsRef.current = targets;

      const dockStation = document.getElementById("dock-station");
      dockStationRef.current = dockStation;
      vinylElRef.current = document.getElementById("hero-vinyl-disc");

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
      const floorTop = h - 30;
      const vinylFinalX = isMobile ? w * 0.5 - vinylW / 2 : playerFinalX - vinylW - 40;
      const vinylFinalY = floorTop - vinylH;

      // Cache target DOM elements and their base positions
      targetElsRef.current = targets.map((t) =>
        t.domSelector ? (document.querySelector(t.domSelector) as HTMLElement | null) : null
      );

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
        } else if (!target.domSelector) {
          // Ambient mobile helper cursor target box near center-top / bottom-right
          const isMinji = target.cursorId === "minji";
          baseRect = {
            x: isMinji ? Math.max(24, w * 0.14) : Math.min(w - 144, w * 0.62),
            y: isMinji ? h * 0.24 : h * 0.68,
            w: 110,
            h: 44,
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

      // Pre-set static width & height on selEls and static label text so RAF loop never touches DOM layouts or querySelector
      activeCursors.forEach((cursor, idx) => {
        const item = cachedBoxesRef.current.find((b) => b.target.cursorId === cursor.id);
        const selEl = selElsRef.current[idx];
        if (item && selEl) {
          selEl.style.width = `${item.baseRect.w + 6}px`;
          selEl.style.height = `${item.baseRect.h + 6}px`;
          const span = selEl.querySelector("span");
          if (span && span.textContent !== item.target.label) {
            span.textContent = item.target.label;
          }
        }
      });
    };

    // Initial measure + re-measure once web fonts finish loading
    measure();
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (active) measure();
      });
    }
    window.addEventListener("resize", measure);

    const stopLoop = () => {
      if (animId) {
        cancelAnimationFrame(animId);
        animId = 0;
      }
      if (pausedAt === null) {
        pausedAt = performance.now();
      }
    };

    const startLoop = () => {
      if (!active || animId || !isInViewport || document.hidden || isPausedRef.current) return;
      if (pausedAt !== null && startTime !== null) {
        startTime += performance.now() - pausedAt;
      }
      pausedAt = null;
      animId = requestAnimationFrame(tick);
    };

    const syncLoop = () => {
      if (active && isInViewport && !document.hidden && !isPausedRef.current) {
        startLoop();
      } else {
        stopLoop();
      }
    };
    syncLoopRef.current = syncLoop;

    const io = new IntersectionObserver(
      (entries) => {
        isInViewport = entries[0]?.isIntersecting ?? false;
        syncLoop();
      },
      { threshold: 0 }
    );
    if (containerRef.current) {
      io.observe(containerRef.current);
    }

    const onVisibility = () => {
      syncLoop();
    };
    document.addEventListener("visibilitychange", onVisibility);

    // High-performance RAF animation loop: pure direct GPU manipulation, ZERO React state re-renders!
    const tick = (now: number) => {
      if (!active || !isInViewport || document.hidden || isPausedRef.current) {
        animId = 0;
        return;
      }
      if (startTime === null) startTime = now;
      const frameTime = now - startTime;

      const currentTargets = activeTargetsRef.current;
      const isMobile = dimensionsRef.current.w < 768;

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

        if (isVinylDocked) {
          const vinylEl = vinylElRef.current;
          const playerBox = cachedBoxesRef.current.find((b) => b.target.id === "music-player");
          if (vinylEl && playerBox) {
            const vOffset = isMobile ? 24 : 28;
            const vOffsetY = isMobile ? 6 : 10;
            vinylEl.style.transform = `translate3d(${playerBox.baseRect.x - vOffset}px, ${playerBox.baseRect.y + vOffsetY}px, 0px)`;
            vinylEl.style.opacity = "1";
          }
        }

        const dockStation = dockStationRef.current;
        if (dockStation) {
          dockStation.classList.remove("border-dashed", "border-zinc-500", "opacity-50");
        }
        setIsFinished(true);
        onCompleteRef.current?.();
        return; // stop RAF loop
      }

      const { w, h } = dimensionsRef.current;

      // Update all active cursors and their target elements
      activeCursors.forEach((cursor, idx) => {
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

        // Apply style to cursor element (direct GPU transform without layout thrash)
        if (cursorOpacity > 0) {
          cursorEl.style.opacity = `${cursorOpacity}`;
          cursorEl.style.transform = `translate3d(${posX}px, ${posY}px, 0px) scale(${isPulse ? 0.84 : 1})`;
        } else if (cursorEl.style.opacity !== "0") {
          cursorEl.style.opacity = "0";
        }

        // Apply style to Figma selection badge via GPU transform & scale (zero CPU layout calculation)
        if (selEl) {
          if (isSelected && selectionOpacity > 0) {
            const boxX = baseRect.x + currentDragOffsetX;
            const boxY = baseRect.y + currentDragOffsetY;

            selEl.style.opacity = `${selectionOpacity}`;
            selEl.style.transform = `translate3d(${boxX - 3}px, ${boxY - 3}px, 0px) scale(${currentScale})`;
            selEl.style.transformOrigin = "top left";
          } else if (selEl.style.opacity !== "0") {
            selEl.style.opacity = "0";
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

            // If vinyl is already attached in the music player, make the vinyl disc track cleanly with the music player
            if (isVinylDocked && target.id === "music-player") {
              const vinylEl = vinylElRef.current;
              if (vinylEl) {
                const vOffset = isMobile ? 24 : 28;
                const vOffsetY = isMobile ? 6 : 10;
                if (frameTime < tDropEnd) {
                  vinylEl.style.transform = `translate3d(${curX - vOffset}px, ${curY + vOffsetY}px, 0px) scale(${currentScale})`;
                  vinylEl.style.opacity = `${currentOpacity}`;
                } else {
                  vinylEl.style.transform = `translate3d(${baseRect.x - vOffset}px, ${baseRect.y + vOffsetY}px, 0px)`;
                  vinylEl.style.opacity = "1";
                }
              }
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

      if (active && isInViewport && !document.hidden && !isPausedRef.current) {
        animId = requestAnimationFrame(tick);
      } else {
        animId = 0;
      }
    };

    syncLoop();

    return () => {
      active = false;
      syncLoopRef.current = null;
      stopLoop();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", measure);
      const isMobile = dimensionsRef.current.w < 768;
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

      if (isVinylDocked) {
        const vinylEl = vinylElRef.current;
        const playerBox = cachedBoxesRef.current.find((b) => b.target.id === "music-player");
        if (vinylEl && playerBox) {
          const vOffset = isMobile ? 24 : 28;
          const vOffsetY = isMobile ? 6 : 10;
          vinylEl.style.transform = `translate3d(${playerBox.baseRect.x - vOffset}px, ${playerBox.baseRect.y + vOffsetY}px, 0px)`;
          vinylEl.style.opacity = "1";
        }
      }
    };
  }, [isVinylDocked, activeCursors]);

  if (isFinished) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 pointer-events-none z-[89] overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* 1. Figma Selection Boxes actively moving with the components */}
      {activeCursors.map((cursor, idx) => (
        <div
          key={`sel-${cursor.id}`}
          ref={(el) => {
            selElsRef.current[idx] = el;
          }}
          className="absolute pointer-events-none will-change-transform transform-gpu"
          style={{
            opacity: 0,
            left: 0,
            top: 0,
            outline: `1.5px solid ${cursor.color}`,
          }}
        >
          {/* Crisp Pixel Selection Label Badge */}
          <div
            className="absolute -top-[20px] left-0 px-2 py-0.5 rounded-none border border-black/40 text-[10px] font-mono font-bold text-white shadow-[2px_2px_0_0_rgba(0,0,0,0.45)] flex items-center whitespace-nowrap"
            style={{ backgroundColor: cursor.color }}
          >
            <span>{cursor.name}</span>
          </div>

          {/* 4 White Corner Pixel Handles */}
          <div
            className="absolute -top-1 -left-1 w-2 h-2 bg-white border"
            style={{ borderColor: cursor.color }}
          />
          <div
            className="absolute -top-1 -right-1 w-2 h-2 bg-white border"
            style={{ borderColor: cursor.color }}
          />
          <div
            className="absolute -bottom-1 -left-1 w-2 h-2 bg-white border"
            style={{ borderColor: cursor.color }}
          />
          <div
            className="absolute -bottom-1 -right-1 w-2 h-2 bg-white border"
            style={{ borderColor: cursor.color }}
          />
        </div>
      ))}

      {/* 2. Collaborative Named Pixel Cursors */}
      {activeCursors.map((cursor, idx) => (
        <div
          key={cursor.id}
          ref={(el) => {
            cursorElsRef.current[idx] = el;
          }}
          className="absolute pointer-events-none will-change-transform transform-gpu z-50 flex items-start"
          style={{
            opacity: 0,
            left: 0,
            top: 0,
          }}
        >
          {/* Crisp Pixel-Art Arrow Pointer */}
          <svg
            width="20"
            height="20"
            viewBox="0 0 11 12"
            fill="none"
            shapeRendering="crispEdges"
            className="shrink-0"
            style={{ filter: "drop-shadow(1px 2px 0 rgba(0,0,0,0.45))" }}
          >
            {/* White outer pixel edge */}
            <path
              d="M0,0h2v10H0z M2,1h1v1H2z M3,2h1v1H3z M4,3h1v1H4z M5,4h1v1H5z M6,5h1v1H6z M7,6h2v2H7z M4,8h2v2H4z M5,10h2v2H5z M1,9h2v1H1z M2,8h2v1H2z"
              fill="#ffffff"
            />
            {/* Member colored pixel interior */}
            <path
              d="M1,1h1v8H1z M2,2h1v6H2z M3,3h1v4H3z M4,4h1v4H4z M5,5h1v2H5z M6,6h2v1H6z M4,8h1v2H4z M5,9h1v2H5z"
              fill={cursor.color}
            />
          </svg>

          {/* Crisp Pixel Member Name Tag */}
          <div
            className="ml-1 -mt-0.5 px-2 py-0.5 rounded-none border-2 border-white text-[10px] font-mono font-bold text-white select-none whitespace-nowrap tracking-wide flex items-center"
            style={{
              backgroundColor: cursor.color,
              boxShadow: "2px 2px 0 0 rgba(0,0,0,0.5)",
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
