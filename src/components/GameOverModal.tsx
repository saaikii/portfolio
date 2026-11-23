import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { RotateCcw, Play } from "lucide-react";
import { PixelCornerBrackets } from "./PixelCornerBrackets";

export type GameOverReason = "inactivity" | "failures";

export interface GameOverModalProps {
  isOpen: boolean;
  reason: GameOverReason;
  detail?: string;
  failedAttempts?: number;
  idleSeconds?: number;
  activeSection?: string;
  accentHex?: string;
  onContinue: () => void;
  onRestartFromTop: () => void;
}

// 14x14 crisp 8-bit pixel skull sprite (frame 1 & blink/jaw-drop frame 2)
const SKULL_FRAMES: string[][] = [
  [
    "....OOOOOO....",
    "..OOWWWWWWO...",
    ".OWWWWWWWWWWO.",
    ".OWWWWWWWWWWO.",
    "OWWWWWWWWWWWWO",
    "OWWOOWWWWOOWWO",
    "OWWOOOWWOOOWWO",
    "OWWWWWOWWWWWWO",
    ".OWWWOOOWWWWO.",
    ".OWWWWWWWWWWO.",
    "..OOWWOWOWOO..",
    "...OWOWOWWO...",
    "...OOOOOOOO...",
    "..............",
  ],
  [
    "..............",
    "....OOOOOO....",
    "..OOWWWWWWO...",
    ".OWWWWWWWWWWO.",
    "OWWWWWWWWWWWWO",
    "OWWXXWWWWXXWWO",
    "OWWXXWWWWXXWWO",
    "OWWWWWOWWWWWWO",
    ".OWWWOOOWWWWO.",
    ".OWWWWWWWWWWO.",
    "..OOWWWWWWO...",
    "...OWOWOWWO...",
    "...OWOWOWWO...",
    "...OOOOOOOO...",
  ],
];

// 14x14 crisp 8-bit pixel hourglass / timeout sprite (frames 1 & 2)
const HOURGLASS_FRAMES: string[][] = [
  [
    "..OOOOOOOOOO..",
    ".OYYYYYYYYYYO.",
    "..OOOOOOOOOO..",
    "..OWWSSSSWWO..",
    "...OWSSSSWO...",
    "....OWSSWO....",
    ".....OWWO.....",
    "....OWSSWO....",
    "...OWWWWWWO...",
    "..OWWWSSWWWO..",
    "..OWSSSSSSWO..",
    "..OOOOOOOOOO..",
    ".OYYYYYYYYYYO.",
    "..OOOOOOOOOO..",
  ],
  [
    "..OOOOOOOOOO..",
    ".OYYYYYYYYYYO.",
    "..OOOOOOOOOO..",
    "..OWWWWWWWWO..",
    "...OWWWWWWO...",
    "....OWSSWO....",
    ".....OSSO.....",
    "....OWSSWO....",
    "...OWWSSWWO...",
    "..OWSSSSSSWO..",
    "..OSSSSSSSSO..",
    "..OOOOOOOOOO..",
    ".OYYYYYYYYYYO.",
    "..OOOOOOOOOO..",
  ],
];

// 11x10 pixel empty/shattered arcade heart
const EMPTY_HEART_GRID: string[] = [
  ".OOO...OOO.",
  "O...O.O...O",
  "O.R..O..R.O",
  "O.........O",
  "O...R.....O",
  ".O...R...O.",
  "..O.....O..",
  "...O...O...",
  "....O.O....",
  ".....O.....",
];

const renderPixelGrid = (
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

export const GameOverModal: React.FC<GameOverModalProps> = ({
  isOpen,
  reason,
  detail,
  failedAttempts = 3,
  idleSeconds = 90,
  activeSection = "home",
  accentHex = "#3b82f6",
  onContinue,
  onRestartFromTop,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [countdown, setCountdown] = useState(9);
  const [spriteFrame, setSpriteFrame] = useState(0);
  const continueBtnRef = useRef<HTMLButtonElement>(null);

  const highlightHex = reason === "failures" ? "#ef4444" : accentHex || "#f59e0b";

  useEffect(() => {
    if (!isOpen) return;
    setCountdown(9);
    setSpriteFrame(0);

    const focusTimer = window.setTimeout(() => {
      continueBtnRef.current?.focus({ preventScroll: true });
    }, 60);

    const countdownInterval = window.setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    const spriteInterval = prefersReducedMotion
      ? undefined
      : window.setInterval(() => {
          setSpriteFrame((prev) => (prev === 0 ? 1 : 0));
        }, 460);

    return () => {
      window.clearTimeout(focusTimer);
      window.clearInterval(countdownInterval);
      if (spriteInterval) window.clearInterval(spriteInterval);
    };
  }, [isOpen, prefersReducedMotion]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onContinue();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onContinue]);

  const spriteRects = useMemo(() => {
    if (reason === "failures") {
      return renderPixelGrid(SKULL_FRAMES[spriteFrame], {
        O: "#18181b",
        W: "#f4f4f5",
        X: "#ef4444",
      });
    }
    return renderPixelGrid(HOURGLASS_FRAMES[spriteFrame], {
      O: "#18181b",
      Y: highlightHex,
      W: "#e4e4e7",
      S: "#fbbf24",
    });
  }, [reason, spriteFrame, highlightHex]);

  const heartRects = useMemo(
    () =>
      renderPixelGrid(EMPTY_HEART_GRID, {
        O: "#7f1d1d",
        R: "#ef4444",
      }),
    []
  );

  if (typeof window === "undefined") return null;

  const headlineSummary =
    reason === "inactivity"
      ? `IDLE TIMEOUT (${idleSeconds}S)`
      : `ACTION STREAK FAILED (${failedAttempts}/3)`;

  const readableBody =
    detail ||
    (reason === "inactivity"
      ? "No player input was detected for 90 seconds, so the arcade cabinet switched to standby."
      : "Three consecutive invalid or failed actions drained all remaining pixel hearts.");

  const stageLabel = (activeSection || "home").toUpperCase();

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="arcade-gameover-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.05 : 0.22 }}
          onClick={onContinue}
          className="fixed inset-0 z-[150] flex items-center justify-center p-4 sm:p-6 bg-black/88 cursor-pointer select-none"
          data-lenis-prevent
        >
          {/* Subtle CRT arcade scanline raster overlay */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-65"
            style={{
              backgroundImage:
                "repeating-linear-gradient(0deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 2px, transparent 2px, transparent 4px)",
            }}
          />

          {/* Cabinet Frame */}
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.92, y: 14 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.95, y: 10 }
            }
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[540px] bg-[#09090d] text-zinc-100 border-4 border-zinc-700 rounded-none p-6 sm:p-8 cursor-default overflow-hidden"
            style={{
              boxShadow: `0 0 0 2px #000000, 8px 8px 0 0 #000000`,
            }}
          >
            <PixelCornerBrackets
              isDarkMode={true}
              accentHex={highlightHex}
              size="lg"
              interactive={false}
              active={true}
              insetClass="inset-2 sm:inset-3"
              zIndexClass="z-20"
            />

            {/* Top Arcade Scoreboard Strip */}
            <div className="relative z-10 flex items-center justify-between gap-3 pb-4 border-b-2 border-zinc-800 font-mono text-[10px] sm:text-xs tracking-wider text-zinc-400 tabular-nums">
              <span className="whitespace-nowrap text-zinc-200">1UP</span>
              <span className="whitespace-nowrap truncate">
                STAGE · {stageLabel}
              </span>
              <span className="whitespace-nowrap text-zinc-300">
                CREDITS 00
              </span>
            </div>

            {/* Central Arcade Screen Content */}
            <div className="relative z-10 flex flex-col items-center text-center pt-6 pb-2 gap-4 sm:gap-5">
              {/* 8-bit Animated Sprite */}
              <div className="flex items-center justify-center p-2.5 bg-zinc-950 border-2 border-zinc-800 shadow-[3px_3px_0_0_#000000]">
                <svg
                  width="48"
                  height="48"
                  viewBox="0 0 14 14"
                  shapeRendering="crispEdges"
                  aria-hidden="true"
                >
                  {spriteRects}
                </svg>
              </div>

              {/* Giant Stepped Arcade Title */}
              <div className="flex flex-col items-center gap-2">
                <h2
                  id="arcade-gameover-title"
                  className="font-display text-6xl sm:text-7xl md:text-[5.25rem] leading-[0.88] tracking-wide uppercase text-white"
                  style={{
                    textShadow:
                      reason === "failures"
                        ? "4px 4px 0 #991b1b, -2px -2px 0 #18181b"
                        : `4px 4px 0 #7f1d1d, -2px -2px 0 #18181b`,
                  }}
                >
                  GAME OVER
                </h2>

                {/* Empty Pixel Hearts Row (0 / 3 Lives) */}
                <div
                  className="flex items-center justify-center gap-3 mt-1"
                  aria-label="0 of 3 lives remaining"
                >
                  {[0, 1, 2].map((heartIdx) => (
                    <svg
                      key={heartIdx}
                      width="22"
                      height="20"
                      viewBox="0 0 11 10"
                      shapeRendering="crispEdges"
                      aria-hidden="true"
                    >
                      {heartRects}
                    </svg>
                  ))}
                </div>
              </div>

              {/* Diagnostic Cause Label & Prose */}
              <div className="flex flex-col items-center gap-1.5 max-w-md px-1">
                <span
                  className="font-mono text-xs sm:text-[13px] tracking-widest uppercase"
                  style={{ color: highlightHex }}
                >
                  {headlineSummary}
                </span>
                <p className="font-sans text-sm sm:text-base text-zinc-300 leading-relaxed font-normal">
                  {readableBody}
                </p>
              </div>

              {/* Continue Countdown Marquee */}
              <div className="w-full py-3 px-4 bg-zinc-950 border-2 border-zinc-800 flex items-center justify-between gap-4 shadow-[inset_2px_2px_0_0_#000000]">
                <span className="font-mono text-xs sm:text-sm tracking-widest uppercase text-zinc-200 whitespace-nowrap">
                  {countdown > 0 ? "CONTINUE?" : "TIME OVER"}
                </span>
                <span
                  className={`font-display text-3xl sm:text-4xl leading-none tabular-nums ${
                    countdown > 0 && countdown <= 3
                      ? "text-red-400"
                      : "text-white"
                  }`}
                >
                  {countdown > 0 ? `0${countdown}` : "RETRY"}
                </span>
              </div>

              {/* Primary & Secondary Action Buttons */}
              <div className="w-full flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <button
                  ref={continueBtnRef}
                  type="button"
                  onClick={onContinue}
                  className="flex-1 min-h-[44px] px-5 py-2.5 rounded-none border-2 border-zinc-950 bg-[#ef4444] hover:bg-[#dc2626] text-white font-mono text-xs sm:text-sm uppercase tracking-wider font-bold flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-all duration-150 hover:-translate-y-[1px] active:translate-x-[1px] active:translate-y-[1px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  style={{ boxShadow: "3px 3px 0 0 #000000" }}
                >
                  <Play size={14} className="fill-current shrink-0" />
                  <span>Continue</span>
                </button>

                <button
                  type="button"
                  onClick={onRestartFromTop}
                  className="flex-1 min-h-[44px] px-5 py-2.5 rounded-none border-2 border-zinc-700 bg-zinc-900 hover:bg-zinc-800 text-zinc-100 hover:text-white font-mono text-xs sm:text-sm uppercase tracking-wider font-bold flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-all duration-150 hover:-translate-y-[1px] active:translate-x-[1px] active:translate-y-[1px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  style={{ boxShadow: "3px 3px 0 0 #000000" }}
                >
                  <RotateCcw size={14} className="shrink-0" />
                  <span>Restart</span>
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default GameOverModal;
