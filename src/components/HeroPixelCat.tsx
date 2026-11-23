import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";

export interface CatLiveState {
  x: number;
  phase: "entering" | "walk" | "sit" | "vibe" | "sleep";
  dir: 1 | -1;
}

export interface CatEncounterSignal {
  id: number;
  fromX: number;
}

interface HeroPixelCatProps {
  visible: boolean;
  isDarkMode: boolean;
  accentHex?: string;
  isVibing?: boolean;
  liveStateRef?: React.MutableRefObject<CatLiveState | null>;
  encounterSignalRef?: React.MutableRefObject<CatEncounterSignal | null>;
}

const MOUSE_IDLE_SLEEP_MS = 30_000;

type CatFrame =
  | "walk1"
  | "walk2"
  | "walk3"
  | "sit"
  | "blink"
  | "happy"
  | "vibe1"
  | "vibe2"
  | "sleep1"
  | "sleep2";

// 18x14 pixel grid facing RIGHT
// O = outline, W = coat, S = shadow/belly, P = inner ear / blush, E = eyes, A = theme accent collar/nose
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
  // Music vibe up-beat: head up, happy squinted ^ ^ eyes + rosy cheeks, tail swaying
  vibe1: [
    ".........OO...OO..",
    ".........OPO.OPO..",
    "........OWWWOWWWO.",
    ".OO.....OWWWWWWWO.",
    "OWO.....OWWOWWOWO.",
    "OWO.....OWPWWAPWO.",
    ".OWO.OOOOOWWWWWWO.",
    "..OWOOOOOWWAAAAWO.",
    "...OWWWWWWWWWWWWO.",
    "..OWWWWWWWWWWWWWO.",
    ".OWWSWWWWWWWWWSWO.",
    ".OO.OOWWWWWWWOOOO.",
    "....OOOOOOOOOOOO..",
    "....OOO.....OOO...",
  ],
  // Music vibe down-beat: head bobs down 1px, tail swishes up-right, paw tap
  vibe2: [
    "..................",
    ".........OO...OO..",
    "..OO.....OPO.OPO..",
    ".OWO....OWWWOWWWO.",
    ".OWO....OWWWWWWWO.",
    "..OWO...OWWOWWOWO.",
    "..OWOOOOOWPWWAPWO.",
    "...OOOOOOWWAAAAWO.",
    "...OWWWWWWWWWWWWO.",
    "..OWWWWWWWWWWWWWO.",
    ".OWWSWWWWWWWWWSWO.",
    ".OO.OOWWWWWWWOOOO.",
    "....OO.OOOOOOOO...",
    "....OO......OOO...",
  ],
  // Curled up sleeping breath relaxed
  sleep1: [
    "..................",
    "..................",
    "..................",
    "..................",
    "..................",
    ".........OO...OO..",
    "...OOOOOOOPO.OPO..",
    "..OWWWWWWWWWWWWWO.",
    ".OWWWWWWWWWOWWOWO.",
    ".OWWSWWWWWPWWAWPO.",
    ".OWSOOOOOOWAAAAWO.",
    ".OWOWWWWWWWWWWWWO.",
    "..OWWWWWWWSSWWWWO.",
    "...OOOOOOOOOOOOOO.",
  ],
  // Curled up sleeping slow inhale (back rises 1px)
  sleep2: [
    "..................",
    "..................",
    "..................",
    "..................",
    "....OOOOO.........",
    "...OWWWWWOO...OO..",
    "..OWWWWWWWPO.OPO..",
    "..OWWWWWWWWWWWWWO.",
    ".OWWWWWWWWWOWWOWO.",
    ".OWWSWWWWWPWWAWPO.",
    ".OWSOOOOOOWAAAAWO.",
    ".OWOWWWWWWWWWWWWO.",
    "..OWWWWWWWSSWWWWO.",
    "...OOOOOOOOOOOOOO.",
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

const NOTE_SINGLE_GRID = [
  "..AAA",
  "..A.A",
  "..A..",
  "AAA..",
  "AAA..",
  ".A...",
];

const NOTE_DOUBLE_GRID = [
  "..AAAAA",
  "..A...A",
  "..A...A",
  "AAA.AAA",
  "AAA.AAA",
  ".A...A.",
];

const ZZZ_GRID = [
  "ZZZZZ",
  "...Z.",
  "..Z..",
  ".Z...",
  "ZZZZZ",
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

interface FloatingNote {
  id: number;
  isDouble: boolean;
  offsetX: number;
}

interface FloatingZzz {
  id: number;
  small: boolean;
  offsetX: number;
}

export const HeroPixelCat: React.FC<HeroPixelCatProps> = ({
  visible,
  isDarkMode,
  accentHex = "#ec4899",
  isVibing = false,
  liveStateRef,
  encounterSignalRef,
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const catWrapRef = useRef<HTMLDivElement | null>(null);
  const isVibingRef = useRef(isVibing);
  const lastMouseActivityRef = useRef<number>(
    typeof performance !== "undefined" ? performance.now() : 0
  );
  const [frame, setFrame] = useState<CatFrame>("walk1");
  const [showHeart, setShowHeart] = useState(false);
  const [notes, setNotes] = useState<FloatingNote[]>([]);
  const [zzzList, setZzzList] = useState<FloatingZzz[]>([]);
  const noteIdRef = useRef(1);
  const zzzIdRef = useRef(1);

  useEffect(() => {
    isVibingRef.current = isVibing;
    if (!isVibing) {
      setNotes([]);
    }
  }, [isVibing]);

  const stateRef = useRef({
    x: -70,
    targetX: 160,
    dir: 1 as 1 | -1,
    phase: "entering" as "entering" | "walk" | "sit" | "vibe" | "sleep",
    pauseTimer: 0,
    stepAccum: 0,
    walkIdx: 0,
    vibeAccum: 0,
    vibeBeat: false,
    noteAccum: 0,
    sleepAccum: 0,
    sleepBreath: false,
    zzzAccum: 0,
    blinkTimer: 1.5,
    isBlinking: false,
    hopY: 0,
    hopVel: 0,
    happyUntil: 0,
    wasVibing: false,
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

  const notePalette = useMemo(
    () => ({
      A: accentHex,
    }),
    [accentHex]
  );

  const zzzPalette = useMemo(
    () => ({
      Z: isDarkMode ? "#a1a1aa" : "#52525b",
    }),
    [isDarkMode]
  );

  const frameRects = useMemo(
    () => renderRects(CAT_FRAMES[frame], palette),
    [frame, palette]
  );

  const heartRects = useMemo(
    () => renderRects(HEART_GRID, heartPalette),
    [heartPalette]
  );

  const singleNoteRects = useMemo(
    () => renderRects(NOTE_SINGLE_GRID, notePalette),
    [notePalette]
  );

  const doubleNoteRects = useMemo(
    () => renderRects(NOTE_DOUBLE_GRID, notePalette),
    [notePalette]
  );

  const zzzRects = useMemo(
    () => renderRects(ZZZ_GRID, zzzPalette),
    [zzzPalette]
  );

  useEffect(() => {
    if (!visible) return;

    let animId = 0;
    let lastTime = performance.now();
    lastMouseActivityRef.current = lastTime;
    let currentRenderedFrame: CatFrame = "walk1";
    let lastHandledEncounterId = encounterSignalRef?.current?.id ?? 0;
    const activeTimers: number[] = [];

    const getBounds = () => {
      const trackWidth = trackRef.current?.clientWidth || window.innerWidth || 800;
      const catWidth = trackWidth < 768 ? 44 : 54;
      const pad = Math.max(20, Math.min(56, trackWidth * 0.05));
      const minX = pad;
      const maxX = Math.max(minX + 60, trackWidth - catWidth - pad);
      return { minX, maxX, trackWidth, catWidth };
    };

    const getVibeSpot = (minX: number, maxX: number, trackWidth: number) => {
      if (trackWidth < 768) {
        return minX + (maxX - minX) * 0.5;
      }
      // Hang out comfortably near the bottom-right below the docked music player
      return Math.max(minX + 40, Math.min(maxX - 18, maxX - 140));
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

    const spawnNote = () => {
      const id = noteIdRef.current++;
      const isDouble = id % 2 === 0;
      const offsetX = (Math.random() - 0.5) * 20;
      setNotes((prev) => [...prev.slice(-3), { id, isDouble, offsetX }]);
      const timer = window.setTimeout(() => {
        setNotes((prev) => prev.filter((n) => n.id !== id));
      }, 1150);
      activeTimers.push(timer);
    };

    const spawnZzz = () => {
      const id = zzzIdRef.current++;
      const small = id % 2 === 1;
      const offsetX = (Math.random() - 0.5) * 8 + 10;
      setZzzList((prev) => [...prev.slice(-2), { id, small, offsetX }]);
      const timer = window.setTimeout(() => {
        setZzzList((prev) => prev.filter((z) => z.id !== id));
      }, 1450);
      activeTimers.push(timer);
    };

    // Always spawn off the left edge of the screen and walk onto the stage
    const { minX, maxX, trackWidth, catWidth } = getBounds();
    const s = stateRef.current;
    s.x = -catWidth - 16;
    s.targetX = isVibingRef.current
      ? getVibeSpot(minX, maxX, trackWidth)
      : Math.min(maxX, Math.max(minX + 36, trackWidth * 0.18));
    s.dir = 1;
    s.phase = "entering";
    s.stepAccum = 0;
    s.walkIdx = 0;
    s.vibeAccum = 0;
    s.vibeBeat = false;
    s.noteAccum = 0.2;
    s.sleepAccum = 0;
    s.sleepBreath = false;
    s.zzzAccum = 0;
    s.pauseTimer = 0;
    s.blinkTimer = 1.4;
    s.isBlinking = false;
    s.hopY = 0;
    s.hopVel = 0;
    s.wasVibing = isVibingRef.current;

    const applyTransform = () => {
      const el = catWrapRef.current;
      if (!el) return;
      const activeWalkFrame = WALK_CYCLE[s.walkIdx];
      const walkBounce =
        (s.phase === "entering" || s.phase === "walk") &&
        activeWalkFrame === "walk2" &&
        performance.now() > s.happyUntil
          ? -2
          : 0;
      const vibeBounce =
        s.phase === "vibe" && !s.vibeBeat && performance.now() > s.happyUntil
          ? -1
          : 0;
      const totalY = Math.round(walkBounce + vibeBounce + s.hopY);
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

    const handleMouseWake = () => {
      lastMouseActivityRef.current = performance.now();
      if (s.phase === "sleep") {
        s.phase = "sit";
        s.pauseTimer = isVibingRef.current ? 0.55 : 0.9;
        s.blinkTimer = 0.25;
        s.isBlinking = false;
        s.wasVibing = false;
        setZzzList([]);
        syncFrame("sit");
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const { minX: bMin, maxX: bMax, trackWidth: tW } = getBounds();
      const vibingNow = isVibingRef.current;
      const isMouseIdle =
        now - lastMouseActivityRef.current >= MOUSE_IDLE_SLEEP_MS;

      // Hop physics when petted
      if (s.hopY < 0 || s.hopVel !== 0) {
        s.hopY += s.hopVel * dt;
        s.hopVel += 640 * dt;
        if (s.hopY >= 0) {
          s.hopY = 0;
          s.hopVel = 0;
        }
      }

      // React gently when a NewJeans sprite greets the cat
      const enc = encounterSignalRef?.current;
      if (enc && enc.id !== lastHandledEncounterId) {
        lastHandledEncounterId = enc.id;
        if (s.phase !== "sleep" && s.phase !== "entering") {
          s.dir = enc.fromX >= s.x ? 1 : -1;
          s.phase = "sit";
          s.pauseTimer = 1.9;
          s.happyUntil = now + 950;
          s.hopVel = -130;
          s.hopY = -1;
          setShowHeart(true);
          const ht = window.setTimeout(() => setShowHeart(false), 850);
          activeTimers.push(ht);
        }
      }

      if (now < s.happyUntil) {
        syncFrame("happy");
        applyTransform();
        if (liveStateRef) {
          liveStateRef.current = { x: s.x, phase: s.phase, dir: s.dir };
        }
        animId = requestAnimationFrame(tick);
        return;
      }

      // Transition into curled-up sleep if mouse has been idle > 30s (once on stage)
      if (s.phase !== "entering" && s.phase !== "sleep" && isMouseIdle) {
        s.phase = "sleep";
        s.sleepAccum = 0;
        s.sleepBreath = false;
        s.zzzAccum = 0.3;
        setNotes([]);
        spawnZzz();
        syncFrame("sleep1");
        applyTransform();
        animId = requestAnimationFrame(tick);
        return;
      }

      // Detect transitions into/out of Music Vibe mode while awake on stage
      if (s.phase !== "entering" && s.phase !== "sleep") {
        if (vibingNow && !s.wasVibing) {
          s.wasVibing = true;
          const spot = getVibeSpot(bMin, bMax, tW);
          if (Math.abs(spot - s.x) > 95 && tW >= 768) {
            s.targetX = spot;
            s.dir = s.targetX >= s.x ? 1 : -1;
            s.phase = "walk";
          } else {
            s.phase = "vibe";
            s.dir = 1;
            s.vibeAccum = 0;
            s.noteAccum = 0.55;
            spawnNote();
          }
        } else if (!vibingNow && s.wasVibing) {
          s.wasVibing = false;
          s.phase = "sit";
          s.pauseTimer = 0.6;
        }
      }

      const speed = vibingNow ? (tW < 768 ? 66 : 92) : (tW < 768 ? 58 : 78);

      if (s.phase === "sleep") {
        // Curled up sleeping with calm breathing and floating pixel zZz
        s.sleepAccum += dt;
        if (s.sleepAccum >= 0.85) {
          s.sleepAccum = 0;
          s.sleepBreath = !s.sleepBreath;
        }
        s.zzzAccum += dt;
        if (s.zzzAccum >= 1.15) {
          s.zzzAccum = 0;
          spawnZzz();
        }
        syncFrame(s.sleepBreath ? "sleep2" : "sleep1");
      } else if (s.phase === "entering") {
        // Walk onto screen from off-screen left edge
        const dx = s.targetX - s.x;
        if (dx <= speed * dt + 1.5) {
          s.x = s.targetX;
          if (vibingNow) {
            s.wasVibing = true;
            s.phase = "vibe";
            s.dir = 1;
            s.vibeAccum = 0;
            s.noteAccum = 0.5;
            spawnNote();
            syncFrame("vibe1");
          } else {
            s.phase = "sit";
            s.pauseTimer = 1.15 + Math.random() * 0.7;
            s.blinkTimer = 0.45;
            s.isBlinking = false;
            syncFrame("sit");
          }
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
      } else if (s.phase === "vibe") {
        // Groove rhythmically to the spinning vinyl beat
        s.dir = 1;
        s.vibeAccum += dt;
        if (s.vibeAccum >= 0.225) {
          s.vibeAccum = 0;
          s.vibeBeat = !s.vibeBeat;
        }
        s.noteAccum += dt;
        if (s.noteAccum >= 0.72) {
          s.noteAccum = 0;
          spawnNote();
        }
        syncFrame(s.vibeBeat ? "vibe2" : "vibe1");
      } else if (s.phase === "walk") {
        s.targetX = Math.max(bMin, Math.min(bMax, s.targetX));
        const dx = s.targetX - s.x;
        if (Math.abs(dx) <= speed * dt + 2) {
          s.x = s.targetX;
          if (vibingNow) {
            s.phase = "vibe";
            s.dir = 1;
            s.vibeAccum = 0;
            s.noteAccum = 0.55;
            spawnNote();
            syncFrame("vibe1");
          } else {
            s.phase = "sit";
            s.pauseTimer = 1.3 + Math.random() * 1.9;
            s.blinkTimer = 0.55 + Math.random() * 0.9;
            s.isBlinking = false;
            syncFrame("sit");
          }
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

      if (liveStateRef) {
        liveStateRef.current = { x: s.x, phase: s.phase, dir: s.dir };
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

    window.addEventListener("mousemove", handleMouseWake, { passive: true });
    window.addEventListener("pointermove", handleMouseWake, { passive: true });
    window.addEventListener("resize", handleResize, { passive: true });
    return () => {
      cancelAnimationFrame(animId);
      if (liveStateRef) {
        liveStateRef.current = null;
      }
      window.removeEventListener("mousemove", handleMouseWake);
      window.removeEventListener("pointermove", handleMouseWake);
      window.removeEventListener("resize", handleResize);
      activeTimers.forEach((t) => clearTimeout(t));
    };
  }, [visible]);

  const handlePetCat = (e: React.MouseEvent) => {
    e.stopPropagation();
    const s = stateRef.current;
    lastMouseActivityRef.current = performance.now();
    if (s.phase === "sleep") {
      s.phase = "sit";
      s.pauseTimer = 1.0;
      s.wasVibing = false;
      setZzzList([]);
    }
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
        {/* Floating pixel Zzz when curled up asleep */}
        <AnimatePresence>
          {zzzList.map((z) => (
            <motion.div
              key={z.id}
              initial={{ opacity: 0.9, y: 8, x: z.offsetX, scale: z.small ? 0.75 : 1 }}
              animate={{ opacity: 0, y: -14, x: z.offsetX + 5, scale: z.small ? 0.95 : 1.15 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.4, ease: "linear" }}
              className="absolute -top-2 left-1/2 -translate-x-1/2 pointer-events-none"
            >
              <svg
                width={z.small ? "8" : "10"}
                height={z.small ? "8" : "10"}
                viewBox="0 0 5 5"
                shapeRendering="crispEdges"
              >
                {zzzRects}
              </svg>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Floating pixel music notes when vibing to the vinyl */}
        <AnimatePresence>
          {notes.map((note) => (
            <motion.div
              key={note.id}
              initial={{ opacity: 0.95, y: 0, x: note.offsetX, scale: 0.85 }}
              animate={{ opacity: 0, y: -22, x: note.offsetX + 4, scale: 1.05 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.05, ease: "linear" }}
              className="absolute -top-4 left-1/2 -translate-x-1/2 pointer-events-none"
            >
              <svg
                width={note.isDouble ? "14" : "10"}
                height="12"
                viewBox={note.isDouble ? "0 0 7 6" : "0 0 5 6"}
                shapeRendering="crispEdges"
              >
                {note.isDouble ? doubleNoteRects : singleNoteRects}
              </svg>
            </motion.div>
          ))}
        </AnimatePresence>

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
