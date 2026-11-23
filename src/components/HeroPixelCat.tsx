import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";

interface HeroPixelCatProps {
  visible: boolean;
  isDarkMode: boolean;
  accentHex?: string;
}

type CatFrame = "walk1" | "walk2" | "walk3" | "sit" | "blink" | "happy";

// 18x14 pixel grid facing RIGHT
// O = outline, W = coat, S = shadow/belly, P = inner ear, E = eyes, A = theme accent collar/nose
const CAT_FRAMES: Record<CatFrame, string[]> = {
  // Stride wide: outer legs extended, tail curled high
  walk1: [
    ".........OO...OO..",
    ".........OPO.OPO..",
    "........OWWWOWWWO.",
    ".OO.....OWWWWWWWO.",
    "OWO.....OWWEWWEWO.",
    "OWO.....OWWWWAWWO.",
    ".OWO.OOOOOWWWWWWO.",
    "..OWOOOOOWWAAAAWO.",
    "...OWWWWWWWWWWWWO.",
    "...OWWWWWWWWWWWWO.",
    "...OWWWSWWWWWSWWO.",
    "..OWO..OOOOOO..OWO",
    ".OWO............OW",
    ".OOO............OO",
  ],
  // Stride passing: legs tucked together beneath body, tail mid-height
  walk2: [
    ".........OO...OO..",
    ".........OPO.OPO..",
    "........OWWWOWWWO.",
    "........OWWWWWWWO.",
    ".OO.....OWWEWWEWO.",
    "OWO.....OWWWWAWWO.",
    "OWO..OOOOOWWWWWWO.",
    ".OWOOOOOOWWAAAAWO.",
    "..OWWWWWWWWWWWWWO.",
    "...OWWWWWWWWWWWWO.",
    "...OWWWSWWWWWSWWO.",
    ".....OWO.OOO.OWO..",
    ".....OWO.....OWO..",
    ".....OOO.....OOO..",
  ],
  // Stride gather/push: inner legs planted, tail tipped forward
  walk3: [
    "..OO.....OO...OO..",
    ".OWO.....OPO.OPO..",
    ".OWO....OWWWOWWWO.",
    "..OWO...OWWWWWWWO.",
    "..OWO...OWWEWWEWO.",
    "...OWO..OWWWWAWWO.",
    "...OWOOOOOWWWWWWO.",
    "...OOOOOOWWAAAAWO.",
    "...OWWWWWWWWWWWWO.",
    "...OWWWWWWWWWWWWO.",
    "...OWWWSWWWWWSWWO.",
    "....OWO.OOOO.OWO..",
    "...OWO.......OWO..",
    "...OOO.......OOO..",
  ],
  sit: [
    ".........OO...OO..",
    ".........OPO.OPO..",
    "........OWWWOWWWO.",
    "........OWWWWWWWO.",
    "........OWWEWWEWO.",
    "........OWWWWAWWO.",
    ".....OOOOOWWWWWWO.",
    "....OWWWOWWAAAAWO.",
    "...OWWWWWWWWWWWWO.",
    "..OWWWWWWWWWWWWWO.",
    ".OWWSWWWWWWWWWSWO.",
    "OWWOOOWWWWWWWOOOO.",
    "OO..OOOOOOOOOOOOO.",
    "....OOO.....OOO...",
  ],
  blink: [
    ".........OO...OO..",
    ".........OPO.OPO..",
    "........OWWWOWWWO.",
    "........OWWWWWWWO.",
    "........OWWOWWWOO.",
    "........OWWWWAWWO.",
    ".....OOOOOWWWWWWO.",
    "....OWWWOWWAAAAWO.",
    "...OWWWWWWWWWWWWO.",
    "..OWWWWWWWWWWWWWO.",
    ".OWWSWWWWWWWWWSWO.",
    "OWWOOOWWWWWWWOOOO.",
    "OO..OOOOOOOOOOOOO.",
    "....OOO.....OOO...",
  ],
  happy: [
    ".........OO...OO..",
    ".........OPO.OPO..",
    "........OWWWOWWWO.",
    "........OWWWWWWWO.",
    "........OWWOWWWOO.",
    "........OWWWWAWWO.",
    "....OOOOOOWWWWWWO.",
    "...OWWWWOWWAAAAWO.",
    "..OWWWWWWWWWWWWWO.",
    "..OWWWWWWWWWWWWWO.",
    ".OWWSWWWWWWWWWSWO.",
    ".OO.OOWWWWWWWOO.O.",
    "....OWO.....OWO...",
    "....OOO.....OOO...",
  ],
};

const WALK_CYCLE: CatFrame[] = ["walk1", "walk2", "walk3", "walk2"];

const HEART_GRID = [
  ".OO.OO.",
  "OAAOAAO",
  "OAAAAAO",
  ".OAAAO.",
  "..OAO..",
  "...O...",
];

const renderRects = (
  grid: string[],
  palette: Record<string, string>
): React.ReactNode[] => {
  const rects: React.ReactNode[] = [];
  for (let y = 0; y < grid.length; y++) {
    const row = grid[y];
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      if (ch !== "." && palette[ch]) {
        let span = 1;
        while (x + span < row.length && row[x + span] === ch) {
          span++;
        }
        rects.push(
          <rect
            key={`${x}-${y}`}
            x={x}
            y={y}
            width={span}
            height={1}
            fill={palette[ch]}
          />
        );
        x += span;
      } else {
        x++;
      }
    }
  }
  return rects;
};

export const HeroPixelCat: React.FC<HeroPixelCatProps> = ({
  visible,
  isDarkMode,
  accentHex = "#ec4899",
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const catWrapRef = useRef<HTMLDivElement | null>(null);
  const [frame, setFrame] = useState<CatFrame>("walk1");
  const [showHeart, setShowHeart] = useState(false);

  const stateRef = useRef({
    x: -70,
    targetX: 160,
    dir: 1 as 1 | -1,
    phase: "entering" as "entering" | "walk" | "sit",
    pauseTimer: 0,
    stepAccum: 0,
    walkIdx: 0,
    blinkTimer: 1.5,
    isBlinking: false,
    hopY: 0,
    hopVel: 0,
    happyUntil: 0,
  });

  const palette = useMemo(
    () => ({
      O: isDarkMode ? "#27272a" : "#18181b",
      W: isDarkMode ? "#f4f4f5" : "#ffffff",
      S: isDarkMode ? "#a1a1aa" : "#d4d4d8",
      P: "#fda4af",
      E: "#09090b",
      A: accentHex,
    }),
    [isDarkMode, accentHex]
  );

  const heartPalette = useMemo(
    () => ({
      O: "#09090b",
      A: accentHex,
    }),
    [accentHex]
  );

  const frameRects = useMemo(
    () => renderRects(CAT_FRAMES[frame], palette),
    [frame, palette]
  );

  const heartRects = useMemo(
    () => renderRects(HEART_GRID, heartPalette),
    [heartPalette]
  );

  useEffect(() => {
    if (!visible) return;

    let animId = 0;
    let lastTime = performance.now();
    let currentRenderedFrame: CatFrame = "walk1";

    const getBounds = () => {
      const trackWidth = trackRef.current?.clientWidth || window.innerWidth || 800;
      const catWidth = trackWidth < 768 ? 44 : 54;
      const pad = Math.max(20, Math.min(56, trackWidth * 0.05));
      const minX = pad;
      const maxX = Math.max(minX + 60, trackWidth - catWidth - pad);
      return { minX, maxX, trackWidth, catWidth };
    };

    const pickNextTarget = (curX: number, minX: number, maxX: number) => {
      const span = maxX - minX;
      for (let i = 0; i < 8; i++) {
        const candidate = minX + Math.random() * span;
        if (Math.abs(candidate - curX) > span * 0.25) {
          return candidate;
        }
      }
      return curX < (minX + maxX) / 2 ? maxX - 8 : minX + 8;
    };

    // Always spawn off the left edge of the screen and walk onto the stage
    const { minX, maxX, trackWidth, catWidth } = getBounds();
    const s = stateRef.current;
    s.x = -catWidth - 16;
    s.targetX = Math.min(maxX, Math.max(minX + 36, trackWidth * 0.18));
    s.dir = 1;
    s.phase = "entering";
    s.stepAccum = 0;
    s.walkIdx = 0;
    s.pauseTimer = 0;
    s.blinkTimer = 1.4;
    s.isBlinking = false;
    s.hopY = 0;
    s.hopVel = 0;

    const applyTransform = () => {
      const el = catWrapRef.current;
      if (!el) return;
      const activeWalkFrame = WALK_CYCLE[s.walkIdx];
      const bounceY =
        (s.phase === "entering" || s.phase === "walk") &&
        activeWalkFrame === "walk2" &&
        performance.now() > s.happyUntil
          ? -2
          : 0;
      const totalY = Math.round(bounceY + s.hopY);
      el.style.transform = `translate3d(${s.x.toFixed(1)}px, ${totalY}px, 0) scaleX(${s.dir})`;
      if (el.style.visibility !== "visible") {
        el.style.visibility = "visible";
      }
    };

    const syncFrame = (next: CatFrame) => {
      if (next !== currentRenderedFrame) {
        currentRenderedFrame = next;
        setFrame(next);
      }
    };

    syncFrame("walk1");
    applyTransform();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const { minX: bMin, maxX: bMax, trackWidth: tW } = getBounds();

      // Hop physics when petted
      if (s.hopY < 0 || s.hopVel !== 0) {
        s.hopY += s.hopVel * dt;
        s.hopVel += 640 * dt;
        if (s.hopY >= 0) {
          s.hopY = 0;
          s.hopVel = 0;
        }
      }

      if (now < s.happyUntil) {
        syncFrame("happy");
        applyTransform();
        animId = requestAnimationFrame(tick);
        return;
      }

      const speed = tW < 768 ? 58 : 78;

      if (s.phase === "entering") {
        // Walk onto screen from off-screen left edge
        const dx = s.targetX - s.x;
        if (dx <= speed * dt + 1.5) {
          s.x = s.targetX;
          s.phase = "sit";
          s.pauseTimer = 1.15 + Math.random() * 0.7;
          s.blinkTimer = 0.45;
          s.isBlinking = false;
          syncFrame("sit");
        } else {
          s.dir = 1;
          s.x += speed * dt;
          s.stepAccum += dt;
          if (s.stepAccum >= 0.135) {
            s.stepAccum = 0;
            s.walkIdx = (s.walkIdx + 1) % WALK_CYCLE.length;
          }
          syncFrame(WALK_CYCLE[s.walkIdx]);
        }
      } else if (s.phase === "walk") {
        s.targetX = Math.max(bMin, Math.min(bMax, s.targetX));
        const dx = s.targetX - s.x;
        if (Math.abs(dx) <= speed * dt + 2) {
          s.x = s.targetX;
          s.phase = "sit";
          s.pauseTimer = 1.3 + Math.random() * 1.9;
          s.blinkTimer = 0.55 + Math.random() * 0.9;
          s.isBlinking = false;
          syncFrame("sit");
        } else {
          s.dir = dx >= 0 ? 1 : -1;
          s.x += s.dir * speed * dt;
          s.stepAccum += dt;
          if (s.stepAccum >= 0.14) {
            s.stepAccum = 0;
            s.walkIdx = (s.walkIdx + 1) % WALK_CYCLE.length;
          }
          syncFrame(WALK_CYCLE[s.walkIdx]);
        }
      } else {
        // Sitting idle pause, then resume patrol loop
        s.pauseTimer -= dt;
        s.blinkTimer -= dt;
        if (s.blinkTimer <= 0) {
          s.isBlinking = !s.isBlinking;
          s.blinkTimer = s.isBlinking ? 0.16 : 1.1 + Math.random() * 1.4;
        }
        syncFrame(s.isBlinking ? "blink" : "sit");

        if (s.pauseTimer <= 0) {
          s.targetX = pickNextTarget(s.x, bMin, bMax);
          s.dir = s.targetX >= s.x ? 1 : -1;
          s.phase = "walk";
          s.stepAccum = 0;
        }
      }

      applyTransform();
      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);

    const handleResize = () => {
      const { minX: rMin, maxX: rMax } = getBounds();
      if (s.phase !== "entering") {
        s.x = Math.max(rMin, Math.min(rMax, s.x));
      }
      s.targetX = Math.max(rMin, Math.min(rMax, s.targetX));
      applyTransform();
    };

    window.addEventListener("resize", handleResize, { passive: true });
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
    };
  }, [visible]);

  const handlePetCat = (e: React.MouseEvent) => {
    e.stopPropagation();
    const s = stateRef.current;
    s.happyUntil = performance.now() + 950;
    s.hopVel = -165;
    s.hopY = -1;
    setFrame("happy");
    setShowHeart(true);
    window.setTimeout(() => {
      setShowHeart(false);
    }, 850);
  };

  if (!visible) return null;

  return (
    <div
      ref={trackRef}
      className="absolute inset-x-0 bottom-4 md:bottom-3 h-14 pointer-events-none select-none z-30 overflow-visible"
    >
      <div
        ref={catWrapRef}
        onClick={handlePetCat}
        role="button"
        tabIndex={-1}
        aria-label="Pixel cat companion"
        className="absolute bottom-0 left-0 w-[44px] h-[34px] md:w-[54px] md:h-[42px] pointer-events-auto cursor-pointer will-change-transform"
        style={{
          visibility: "hidden",
          transformOrigin: "center bottom",
        }}
      >
        {/* Floating pixel heart on click */}
        <AnimatePresence>
          {showHeart && (
            <motion.div
              initial={{ opacity: 1, y: 2, scale: 0.8 }}
              animate={{ opacity: 0, y: -18, scale: 1.15 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, ease: "linear" }}
              className="absolute -top-4 left-1/2 -translate-x-1/2 pointer-events-none"
            >
              <svg
                width="14"
                height="12"
                viewBox="0 0 7 6"
                shapeRendering="crispEdges"
              >
                {heartRects}
              </svg>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Subtle grounded pixel shadow */}
        <div
          className={`absolute -bottom-[2px] left-1/2 -translate-x-1/2 w-[72%] h-[3px] ${
            isDarkMode ? "bg-black/60" : "bg-zinc-900/15"
          }`}
        />

        {/* Crisp pixel cat sprite */}
        <svg
          className="w-full h-full block"
          viewBox="0 0 18 14"
          shapeRendering="crispEdges"
        >
          {frameRects}
        </svg>
      </div>
    </div>
  );
};
