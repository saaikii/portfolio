import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  PixelFacebookIcon,
  PixelLinkedInIcon,
  PixelGitHubIcon,
  PixelXIcon,
} from "./PixelSocialIcons";
import { PixelMenuTriggerIcon } from "./PixelMenuTriggerIcon";

interface CurvedMenuProps {
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
  activeSection: string;
  scrollToSection: (e: React.MouseEvent | undefined, id: string) => void;
  currentLang: string;
  isDarkMode: boolean;
  toggleTheme: (e?: React.MouseEvent) => void;
  alwaysBloodMoon: boolean;
  onToggleAlwaysBloodMoon: () => void;
  isBloodMoonActive?: boolean;
  LANGUAGES?: Array<{ code: string; name: string; initial: string; enName: string }>;
  handleLangChange?: (lang: unknown) => void;
  TRANSLATIONS: Record<string, Record<string, string>>;
  handleContactAction: () => void;
}

const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

// Deterministic integer hash for organic crawling pixel wobble
function cellHash(x: number, y: number): number {
  let h = (x * 374761393 + y * 668265263) ^ 0x5bd1e995;
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  h = Math.imul(h ^ (h >>> 13), 3266489917);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function easeDramaticOpen(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  // Smooth slow build -> confident organic crawl -> lingering settle
  const smooth = c * c * (3 - 2 * c);
  const out = 1 - Math.pow(1 - c, 2.4);
  return smooth * 0.55 + out * 0.45;
}

function easeInOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

const PixelArrowUpRight: React.FC<{ className?: string }> = ({ className = "" }) => (
  <svg
    viewBox="0 0 8 8"
    fill="currentColor"
    shapeRendering="crispEdges"
    className={`w-2.5 h-2.5 shrink-0 ${className}`}
    aria-hidden="true"
  >
    <rect x="2" y="1" width="5" height="1" />
    <rect x="6" y="2" width="1" height="4" />
    <rect x="5" y="2" width="1" height="1" />
    <rect x="4" y="3" width="1" height="1" />
    <rect x="3" y="4" width="1" height="1" />
    <rect x="2" y="5" width="1" height="1" />
    <rect x="1" y="6" width="1" height="1" />
  </svg>
);

const PixelSunIcon: React.FC = () => (
  <svg viewBox="0 0 11 11" fill="currentColor" shapeRendering="crispEdges" className="w-3 h-3 shrink-0" aria-hidden="true">
    <rect x="5" y="0" width="1" height="2" />
    <rect x="5" y="9" width="1" height="2" />
    <rect x="0" y="5" width="2" height="1" />
    <rect x="9" y="5" width="2" height="1" />
    <rect x="1" y="1" width="1" height="1" />
    <rect x="9" y="1" width="1" height="1" />
    <rect x="1" y="9" width="1" height="1" />
    <rect x="9" y="9" width="1" height="1" />
    <rect x="4" y="3" width="3" height="5" />
    <rect x="3" y="4" width="5" height="3" />
  </svg>
);

const PixelMoonIcon: React.FC = () => (
  <svg viewBox="0 0 11 11" fill="currentColor" shapeRendering="crispEdges" className="w-3 h-3 shrink-0" aria-hidden="true">
    <rect x="4" y="1" width="3" height="1" />
    <rect x="2" y="2" width="3" height="1" />
    <rect x="1" y="3" width="3" height="1" />
    <rect x="1" y="4" width="2" height="3" />
    <rect x="1" y="7" width="3" height="1" />
    <rect x="2" y="8" width="5" height="1" />
    <rect x="4" y="9" width="4" height="1" />
    <rect x="7" y="7" width="2" height="2" />
  </svg>
);

const PixelBloodMoonIcon: React.FC<{ active?: boolean }> = ({ active = false }) => (
  <svg
    viewBox="0 0 11 11"
    fill="none"
    shapeRendering="crispEdges"
    className="w-3 h-3 shrink-0"
    aria-hidden="true"
  >
    <path
      d="M3,1h5v1h1v1h1v5H9v1H8v1H3V9H2V8H1V3h1V2h1z"
      fill={active ? "#ef4444" : "currentColor"}
    />
    <path
      d="M3,1h4v1H3z M2,2h2v1H2z M1,3h1v4H1z"
      fill={active ? "#fca5a5" : "currentColor"}
      opacity={active ? 1 : 0.85}
    />
    <rect x="4" y="4" width="2" height="2" fill={active ? "#7f1d1d" : "#000000"} opacity={active ? 1 : 0.35} />
    <rect x="7" y="6" width="2" height="2" fill={active ? "#7f1d1d" : "#000000"} opacity={active ? 1 : 0.35} />
  </svg>
);

export const CurvedMenu: React.FC<CurvedMenuProps> = ({
  isOpen,
  onToggle,
  onClose,
  activeSection,
  scrollToSection,
  currentLang,
  isDarkMode,
  toggleTheme,
  alwaysBloodMoon,
  onToggleAlwaysBloodMoon,
  isBloodMoonActive = false,
  TRANSLATIONS,
  handleContactAction,
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== "undefined" ? window.innerWidth >= 768 : true
  );
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animProgressRef = useRef<number>(isOpen ? 1 : 0);
  const isOpenRef = useRef<boolean>(isOpen);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 768);
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const navItems = [
    { id: "home", titleKey: "home", label: "HOME" },
    { id: "about", titleKey: "about", label: "ABOUT" },
    { id: "works", titleKey: "works", label: "WORKS" },
    { id: "contact", titleKey: "letsTalk", label: "CONTACT" },
  ];

  // Pixel grid constants: 2px logical unit for crisp 2px borders, 6px macro blocks for organic pixel steps
  const PX = 2;
  const MACRO = 3; // 3 * 2px = 6px pixel block
  const closedSize = isDesktop ? 52 : 48;
  const openWidth = isDesktop ? 248 : 236;
  const openHeight = isDesktop ? 272 : 268;
  const shadowPx = 2; // 2 * 2px = 4px offset drop shadow
  // Generous outer margin on ALL 4 sides so edges & crawling tendrils never flatten/clip against canvas bounds
  const padTopLeftMacro = 4; // 4 * 6px = 24px breathing room on top & left
  const padBottomRightMacro = 3; // 3 * 6px = 18px breathing room on bottom & right (fits safely inside mobile 20px margin)

  const palette = isBloodMoonActive
    ? isDarkMode
      ? {
          bg: "#120407",
          border: "#b91c1c",
          shadow: "#450a0a",
          spark: "#ef4444",
        }
      : {
          bg: "#fff8f8",
          border: "#b91c1c",
          shadow: "#7f1d1d",
          spark: "#dc2626",
        }
    : isDarkMode
      ? {
          bg: "#111115",
          border: "#3f3f46",
          shadow: "#000000",
          spark: "#a1a1aa",
        }
      : {
          bg: "#fafafa",
          border: "#27272a",
          shadow: "#18181b",
          spark: "#52525b",
        };

  useEffect(() => {
    isOpenRef.current = isOpen;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const unitW = Math.round(openWidth / PX);
    const unitH = Math.round(openHeight / PX);
    const padTL = padTopLeftMacro * MACRO;
    const padBR = padBottomRightMacro * MACRO;
    const canvasW = padTL + unitW + padBR + shadowPx;
    const canvasH = padTL + unitH + padBR + shadowPx;

    if (canvas.width !== canvasW || canvas.height !== canvasH) {
      canvas.width = canvasW;
      canvas.height = canvasH;
    }

    const boxMinX = padTL;
    const boxMinY = padTL;
    const boxMaxX = padTL + unitW;
    const boxMaxY = padTL + unitH;

    const closedU = Math.round(closedSize / PX);
    const closedStartX = boxMaxX - closedU;
    const closedStartY = boxMaxY - closedU;

    const macroCols = Math.ceil((padTL + unitW + padBR) / MACRO);
    const macroRows = Math.ceil((padTL + unitH + padBR) / MACRO);

    // Anchor centered inside the bottom-right trigger icon button
    const originX = closedStartX + closedU * 0.5;
    const originY = closedStartY + closedU * 0.5;

    // Max radial distance from bottom-right trigger center to outer top-left corner
    const maxDist = Math.hypot(originX - 0, originY - 0);

    // Precompute settled organic stepped rim depth (in macro blocks) for any point outside the content core.
    // Guarantees EVERY edge (top, right, bottom, left) has deliberate, non-flat stepped pixel contours at rest.
    const boxCenterX = (boxMinX + boxMaxX) * 0.5;
    const boxCenterY = (boxMinY + boxMaxY) * 0.5;

    const getRestRimDepth = (cx: number, cy: number): number => {
      const rx = cx - boxCenterX;
      const ry = cy - boxCenterY;
      const ang = Math.atan2(ry, rx);

      // Multi-frequency wave along perimeter produces authentic stepped pixel hills & valleys on all 4 sides
      const wave =
        Math.sin(ang * 5.0 + 0.55) * 0.42 +
        Math.cos(ang * 9.0 - 0.8) * 0.30 +
        Math.sin(ang * 13.0 + 1.9) * 0.19 +
        Math.cos(ang * 17.0 + 0.3) * 0.09;

      // Secondary positional step so long horizontal/vertical spans never read flat
      const spanMod =
        Math.sin(cx * 0.14 + 0.7) * Math.cos(cy * 0.13 - 0.4) * 0.45;

      // Keep right/bottom protrusion slightly tighter so it stays safely inside the mobile viewport edge
      const onRightOrBottom = cx > boxMaxX - MACRO || cy > boxMaxY - MACRO;
      const baseRim = onRightOrBottom ? 0.65 : 1.35;
      const ampRim = onRightOrBottom ? 0.85 : 1.35;

      return Math.max(0.0, (baseRim + ampRim * (wave * 0.75 + spanMod * 0.65)) * MACRO);
    };

    // Sculpted closed trigger badge silhouette on the exact same macro grid as the expanded menu.
    // Replaces the flat square with stepped corners & subtle organic rim variation so expansion is seamless.
    const isInClosedShape = (cx: number, cy: number): boolean => {
      const rx = cx - originX;
      const ry = cy - originY;
      const ax = Math.abs(rx);
      const ay = Math.abs(ry);
      const ang = Math.atan2(ry, rx);

      // Subtle organic perimeter step echoing the expanded menu's scalloped edges
      const wave =
        Math.sin(ang * 4.0 + 0.7) * 0.55 +
        Math.cos(ang * 8.0 - 0.5) * 0.35 +
        Math.sin(ang * 12.0 + 1.4) * 0.10;

      // Generous clearance around the 26-28px trigger icon while stepping all 4 corners cleanly
      const maxExtent = closedU * 0.55 + wave * MACRO * 0.44;
      const chamferExtent = closedU * 0.82 + wave * MACRO * 0.36;

      return Math.max(ax, ay) <= maxExtent && ax + ay <= chamferExtent;
    };

    // Shared stepped corner chamfer for top-left, top-right, and bottom-left outer corners.
    // Applied identically on every animation frame so corners never pop or form a hollow hole.
    const isCornerCut = (cx: number, cy: number): boolean => {
      const dTL = (cx - boxMinX) + (cy - boxMinY);
      const dTR = (boxMaxX - cx) + (cy - boxMinY);
      const dBL = (cx - boxMinX) + (boxMaxY - cy);
      return dTL < MACRO * 1.1 || dTR < MACRO * 1.1 || dBL < MACRO * 1.1;
    };

    // Determine whether a cell center belongs to the final organic settled pixel silhouette
    const isInRestShape = (cx: number, cy: number): boolean => {
      // Closed trigger badge anchors the bottom-right corner seamlessly
      if (isInClosedShape(cx, cy)) {
        return true;
      }

      if (isCornerCut(cx, cy)) {
        return false;
      }

      // Compute outer distance from the content core
      const qx = Math.max(boxMinX - cx, 0, cx - boxMaxX);
      const qy = Math.max(boxMinY - cy, 0, cy - boxMaxY);
      const outDist = Math.hypot(qx, qy);

      // Inside content core is always filled
      if (outDist <= 0.001) return true;

      // Outside content core, sculpt an undulating stepped pixel rim along all 4 sides
      const rim = getRestRimDepth(cx, cy);
      return outDist <= rim;
    };

    const drawFrame = (rawP: number) => {
      const p = Math.max(0, Math.min(1, rawP));
      const eased = isOpenRef.current ? easeDramaticOpen(p) : easeInOutCubic(p);
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, canvasW, canvasH);

      // Active macro grid mask (shared identically for closed, crawling, and open states — zero snap!)
      const active = new Uint8Array(macroCols * macroRows);
      const wavePhase = p * 6.8;
      // Crawl tendrils bloom mid-expansion and fade completely to 0 by p = 0.82 so the final shape locks cleanly once
      const waveT = Math.min(1, p / 0.82);
      const crawlEnv = Math.sin(waveT * Math.PI);
      const crawlAmp = 0.28 * crawlEnv;
      // Monotonic outer-rim growth so all 4 scalloped edges crawl outward and stop in place with zero recoil
      const rimReveal = Math.min(1, eased / 0.62);
      // Spread evenly from bottom-right trigger anchor straight to full canvas coverage
      const baseRadius = closedU * 0.56 + (maxDist * 1.12 - closedU * 0.56) * eased;

      for (let my = 0; my < macroRows; my++) {
        for (let mx = 0; mx < macroCols; mx++) {
          const cx = mx * MACRO + MACRO * 0.5;
          const cy = my * MACRO + MACRO * 0.5;

          const inClosed = isInClosedShape(cx, cy);

          // Closed badge stays seamlessly anchored at every frame (including pure rest p === 0)
          if (inClosed) {
            active[my * macroCols + mx] = 1;
            continue;
          }

          if (p <= 0.004) {
            continue;
          }

          // Exclude stepped corner notches uniformly across every frame (prevents corner holes & sharp->cut pop)
          if (isCornerCut(cx, cy)) {
            continue;
          }

          const inRest = isInRestShape(cx, cy);

          // Outer edge distance from content core
          const qx = Math.max(boxMinX - cx, 0, cx - boxMaxX);
          const qy = Math.max(boxMinY - cy, 0, cy - boxMaxY);
          const outDist = Math.hypot(qx, qy);

          // Clamp stray tendril reach safely inside canvas bounds on every side
          const maxTendrilReach =
            (cx > boxMaxX || cy > boxMaxY ? padBR : padTL) - MACRO * 0.35;
          if (!inRest && outDist > maxTendrilReach) continue;

          const dx = cx - originX;
          const dy = cy - originY;
          const dist = Math.hypot(dx, dy);
          const ang = Math.atan2(dy, dx);

          // Even radial spread + organic multi-harmonic crawling lobes + travelling grid wave
          const lobe =
            Math.sin(ang * 3.0 + wavePhase) * 0.42 +
            Math.sin(ang * 6.0 - wavePhase * 1.2) * 0.28 +
            Math.cos(ang * 10.0 + p * 4.2) * 0.18 +
            Math.sin(mx * 0.56 - wavePhase * 0.95) * Math.cos(my * 0.52 + wavePhase * 0.85) * 0.12;

          const hash = cellHash(mx, my);
          const jitter = (hash - 0.5) * 0.88;
          const threshold = baseRadius + maxDist * (crawlAmp * lobe + 0.095 * crawlEnv * jitter);

          // Core cells inside the menu footprint fill once and stay locked
          if (outDist <= 0.001) {
            if (dist <= threshold) {
              active[my * macroCols + mx] = 1;
            }
            continue;
          }

          // Final scalloped rim cells grow monotonically into place and STOP immediately (no recoil / double-take)
          if (inRest) {
            const restRim = getRestRimDepth(cx, cy);
            if (dist <= threshold && outDist <= restRim * rimReveal + 0.001) {
              active[my * macroCols + mx] = 1;
            }
            continue;
          }

          // Temporary crawling frontier tendrils & chunky droplets exist ONLY ahead of the moving wave before p = 0.82
          if (crawlEnv > 0.06) {
            const overshoot = threshold - dist;
            const nearFront =
              overshoot > -maxDist * 0.09 && overshoot < maxDist * 0.12;
            const edgeCreep =
              nearFront &&
              outDist <= maxTendrilReach &&
              ((lobe > 0.22 && overshoot > -maxDist * 0.03) || hash > 0.82);

            if (edgeCreep) {
              active[my * macroCols + mx] = 1;
            }
          }
        }
      }

      const isActive = (mx: number, my: number): boolean => {
        if (mx < 0 || my < 0 || mx >= macroCols || my >= macroRows) return false;
        return active[my * macroCols + mx] === 1;
      };

      // Pass 1: Unified offset pixel drop shadow
      ctx.fillStyle = palette.shadow;
      for (let my = 0; my < macroRows; my++) {
        for (let mx = 0; mx < macroCols; mx++) {
          if (!active[my * macroCols + mx]) continue;
          ctx.fillRect(
            mx * MACRO + shadowPx,
            my * MACRO + shadowPx,
            MACRO,
            MACRO
          );
        }
      }

      // Pass 2: Solid interior fill
      ctx.fillStyle = palette.bg;
      for (let my = 0; my < macroRows; my++) {
        for (let mx = 0; mx < macroCols; mx++) {
          if (!active[my * macroCols + mx]) continue;
          ctx.fillRect(mx * MACRO, my * MACRO, MACRO, MACRO);
        }
      }

      // Pass 3: Razor-sharp 2px pixel outline along every exposed outer edge (including detached pixel droplets)
      ctx.fillStyle = palette.border;
      for (let my = 0; my < macroRows; my++) {
        for (let mx = 0; mx < macroCols; mx++) {
          if (!active[my * macroCols + mx]) continue;
          const x = mx * MACRO;
          const y = my * MACRO;
          if (!isActive(mx, my - 1)) ctx.fillRect(x, y, MACRO, 1);
          if (!isActive(mx, my + 1)) ctx.fillRect(x, y + MACRO - 1, MACRO, 1);
          if (!isActive(mx - 1, my)) ctx.fillRect(x, y, 1, MACRO);
          if (!isActive(mx + 1, my)) ctx.fillRect(x + MACRO - 1, y, 1, MACRO);
        }
      }
    };

    const target = isOpen ? 1 : 0;
    // Slower, dramatic crawling expansion so the uneven pixel wave clearly plays out
    const durationMs = isOpen ? 920 : 580;
    const startP = animProgressRef.current;

    if (Math.abs(target - startP) < 0.002) {
      drawFrame(target);
      return;
    }

    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }

    const startTime = performance.now();
    const step = (now: number) => {
      const elapsed = now - startTime;
      const u = Math.min(1, elapsed / durationMs);
      const nextP = startP + (target - startP) * u;
      animProgressRef.current = nextP;
      drawFrame(nextP);

      if (u < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = 0;
        animProgressRef.current = target;
        drawFrame(target);
      }
    };

    rafRef.current = requestAnimationFrame(step);

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, [
    isOpen,
    isDesktop,
    isDarkMode,
    isBloodMoonActive,
    openWidth,
    openHeight,
    closedSize,
    palette.bg,
    palette.border,
    palette.shadow,
  ]);

  const hairlineClass = isBloodMoonActive
    ? isDarkMode
      ? "border-red-900/45"
      : "border-red-200"
    : isDarkMode
      ? "border-zinc-800/90"
      : "border-zinc-200";

  const divideXClass = isBloodMoonActive
    ? isDarkMode
      ? "divide-red-900/45"
      : "divide-red-200"
    : isDarkMode
      ? "divide-zinc-800/90"
      : "divide-zinc-200";

  const accentHex = isBloodMoonActive
    ? "#ef4444"
    : "var(--theme-color-hex, #3b82f6)";

  const socialIconClass = isBloodMoonActive
    ? isDarkMode
      ? "text-red-200/65 hover:text-white hover:bg-red-500/[0.12]"
      : "text-red-800/65 hover:text-red-950 hover:bg-red-600/[0.08]"
    : isDarkMode
      ? "text-zinc-400 hover:text-white hover:bg-white/[0.06]"
      : "text-zinc-500 hover:text-zinc-950 hover:bg-black/[0.05]";

  const padTLCss = padTopLeftMacro * MACRO * PX;
  const padBRCss = padBottomRightMacro * MACRO * PX;
  const shadowCss = shadowPx * PX;

  return (
    <div
      id="curved-menu-root"
      style={{ width: closedSize, height: closedSize }}
      className="relative"
    >
      {/* Subtle click-outside backdrop when expanded */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="menu-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: SMOOTH_EASE }}
            className="fixed inset-0 bg-black/20 cursor-pointer pointer-events-auto z-[-1]"
            onClick={onClose}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Unified Pixelated Crawling Canvas Shell (expands upward-left from exact bottom-right trigger) */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute pointer-events-none block"
        style={{
          width: openWidth + padTLCss + padBRCss + shadowCss,
          height: openHeight + padTLCss + padBRCss + shadowCss,
          right: -(padBRCss + shadowCss),
          bottom: -(padBRCss + shadowCss),
          imageRendering: "pixelated",
        }}
      />

      {/* Unified Interactive Menu Surface anchored over the exact expanded pixel canvas */}
      <nav
        id="curved-menu-box"
        aria-label="Site navigation and preferences"
        style={{
          width: openWidth,
          height: openHeight,
          right: 0,
          bottom: 0,
        }}
        className="absolute flex flex-col justify-end pointer-events-none select-none"
      >
        {/* Expandable content pinned inside the upper area of the single unified shell */}
        <motion.div
          initial={false}
          animate={{
            opacity: isOpen ? 1 : 0,
            scale: isOpen ? 1 : 0.94,
            y: isOpen ? 0 : 8,
          }}
          transition={{
            duration: isOpen ? 0.34 : 0.16,
            delay: isOpen ? 0.42 : 0,
            ease: SMOOTH_EASE,
          }}
          style={{
            width: openWidth - 4,
            marginRight: 2,
            transformOrigin: "bottom right",
          }}
          className={`flex flex-col shrink-0 self-end ${
            isOpen ? "pointer-events-auto" : "pointer-events-none"
          }`}
          aria-hidden={!isOpen}
        >
          {/* Section Links */}
          <div className="p-2 flex flex-col gap-0.5">
            {navItems.map((item, index) => {
              const isContact = item.id === "contact";
              const isActive = activeSection === item.id;
              const isHovered = hoveredId === item.id;
              const localizedName =
                (TRANSLATIONS[currentLang] || TRANSLATIONS.en)[item.titleKey] ||
                item.label;

              const rowToneClass = isActive
                ? isBloodMoonActive
                  ? isDarkMode
                    ? "bg-red-500/[0.13] text-white"
                    : "bg-red-600/[0.10] text-red-950"
                  : isDarkMode
                    ? "bg-white/[0.07] text-white"
                    : "bg-black/[0.06] text-zinc-950"
                : isBloodMoonActive
                  ? isDarkMode
                    ? "text-red-200/60 hover:bg-red-500/[0.08] hover:text-white"
                    : "text-red-900/60 hover:bg-red-600/[0.06] hover:text-red-950"
                  : isDarkMode
                    ? "text-zinc-400 hover:bg-white/[0.04] hover:text-white"
                    : "text-zinc-500 hover:bg-black/[0.04] hover:text-zinc-950";

              return (
                <motion.div
                  key={item.id}
                  initial={false}
                  animate={{
                    opacity: isOpen ? 1 : 0,
                    x: isOpen ? 0 : 8,
                  }}
                  transition={{
                    duration: isOpen ? 0.3 : 0.12,
                    delay: isOpen ? 0.44 + index * 0.055 : 0,
                    ease: SMOOTH_EASE,
                  }}
                >
                  <button
                    type="button"
                    tabIndex={isOpen ? 0 : -1}
                    onMouseEnter={() => setHoveredId(item.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onFocus={() => setHoveredId(item.id)}
                    onBlur={() => setHoveredId(null)}
                    onClick={(e) => {
                      if (isContact) {
                        handleContactAction();
                      } else {
                        scrollToSection(e, item.id);
                      }
                      onClose();
                    }}
                    className={`relative group flex items-center w-full h-10 px-3.5 rounded-none text-left transition-colors duration-150 cursor-pointer focus:outline-none ${rowToneClass}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute left-0 top-2 bottom-2 w-[3px] transition-opacity duration-150 ${
                        isActive ? "opacity-100" : "opacity-0"
                      }`}
                      style={{ backgroundColor: accentHex }}
                    />

                    <motion.span
                      animate={{ x: isHovered ? 3 : 0 }}
                      transition={{ duration: 0.18, ease: SMOOTH_EASE }}
                      className="font-display text-[21px] leading-none tracking-[0.04em] uppercase"
                    >
                      {localizedName}
                    </motion.span>

                    <PixelArrowUpRight
                      className={`ml-auto transition-all duration-150 ease-out ${
                        isHovered
                          ? "opacity-90 translate-x-0"
                          : isActive
                            ? "opacity-45 translate-x-0"
                            : "opacity-0 -translate-x-1"
                      }`}
                    />
                  </button>
                </motion.div>
              );
            })}
          </div>

          {/* Flat Split Utility Row */}
          <div className={`grid grid-cols-2 border-t divide-x ${hairlineClass} ${divideXClass}`}>
            <button
              type="button"
              tabIndex={isOpen ? 0 : -1}
              onClick={onToggleAlwaysBloodMoon}
              aria-pressed={alwaysBloodMoon}
              title="Always use Blood Moon in Dark Mode"
              className={`flex items-center justify-center gap-1.5 h-10 px-2 font-mono text-[9px] font-bold uppercase tracking-wider transition-colors duration-150 cursor-pointer ${
                alwaysBloodMoon
                  ? isDarkMode
                    ? "bg-red-500/[0.14] text-red-100 hover:bg-red-500/[0.2]"
                    : "bg-red-600/[0.10] text-red-900 hover:bg-red-600/[0.16]"
                  : isDarkMode
                    ? "text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.04]"
                    : "text-zinc-600 hover:text-zinc-950 hover:bg-black/[0.04]"
              }`}
            >
              <PixelBloodMoonIcon active={alwaysBloodMoon} />
              <span>BLOOD</span>
              <span
                className={`w-1 h-1 rounded-none shrink-0 transition-opacity ${
                  alwaysBloodMoon ? "bg-red-500 opacity-100" : "bg-current opacity-25"
                }`}
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              tabIndex={isOpen ? 0 : -1}
              onClick={(e) => toggleTheme(e)}
              title="Toggle Dark / Light Mode"
              className={`flex items-center justify-center gap-1.5 h-10 px-2 font-mono text-[9px] font-bold uppercase tracking-wider transition-colors duration-150 cursor-pointer ${
                isBloodMoonActive
                  ? isDarkMode
                    ? "text-red-200/80 hover:text-white hover:bg-red-500/[0.12]"
                    : "text-red-900/80 hover:text-red-950 hover:bg-red-600/[0.08]"
                  : isDarkMode
                    ? "text-zinc-300 hover:text-white hover:bg-white/[0.05]"
                    : "text-zinc-700 hover:text-zinc-950 hover:bg-black/[0.05]"
              }`}
            >
              {isDarkMode ? (
                <>
                  <PixelSunIcon />
                  <span>LIGHT</span>
                </>
              ) : (
                <>
                  <PixelMoonIcon />
                  <span>DARK</span>
                </>
              )}
            </button>
          </div>
        </motion.div>

        {/* Bottom Anchor Row: Social Icons (X placed farthest from close X) + Persistent Trigger */}
        <div
          className="relative flex items-center justify-end shrink-0"
          style={{
            width: openWidth - 4,
            height: closedSize - 4,
            marginRight: 2,
            marginBottom: 2,
          }}
        >
          {/* Animated top hairline divider synced with social icons so it never renders ahead of the crawling shell */}
          <motion.span
            aria-hidden="true"
            initial={false}
            animate={{
              opacity: isOpen ? 1 : 0,
              scaleX: isOpen ? 1 : 0,
            }}
            transition={{
              duration: isOpen ? 0.3 : 0.12,
              delay: isOpen ? 0.5 : 0,
              ease: SMOOTH_EASE,
            }}
            style={{ transformOrigin: "right center" }}
            className={`pointer-events-none absolute top-0 left-0 right-0 border-t ${hairlineClass}`}
          />

          {/* Reordered socials: X → Facebook → LinkedIn → GitHub (GitHub separates X from the close X button) */}
          <motion.div
            initial={false}
            animate={{
              opacity: isOpen ? 1 : 0,
              x: isOpen ? 0 : 10,
            }}
            transition={{
              duration: isOpen ? 0.28 : 0.12,
              delay: isOpen ? 0.56 : 0,
              ease: SMOOTH_EASE,
            }}
            className={`flex-1 min-w-0 h-full flex items-center justify-evenly overflow-hidden pl-1 ${
              isOpen ? "pointer-events-auto" : "pointer-events-none"
            }`}
            aria-hidden={!isOpen}
          >
            <a
              href="https://x.com/saitokki13"
              target="_blank"
              rel="noreferrer"
              tabIndex={isOpen ? 0 : -1}
              className={`h-full flex-1 flex items-center justify-center transition-colors duration-150 ${socialIconClass}`}
              aria-label="Twitter / X"
            >
              <PixelXIcon className="w-3.5 h-3.5" />
            </a>
            <a
              href="https://www.facebook.com/saikiiiiii/"
              target="_blank"
              rel="noreferrer"
              tabIndex={isOpen ? 0 : -1}
              className={`h-full flex-1 flex items-center justify-center transition-colors duration-150 ${socialIconClass}`}
              aria-label="Facebook"
            >
              <PixelFacebookIcon className="w-3.5 h-3.5" />
            </a>
            <a
              href="https://www.linkedin.com/in/rafael-abad-1ba458417"
              target="_blank"
              rel="noreferrer"
              tabIndex={isOpen ? 0 : -1}
              className={`h-full flex-1 flex items-center justify-center transition-colors duration-150 ${socialIconClass}`}
              aria-label="LinkedIn"
            >
              <PixelLinkedInIcon className="w-3.5 h-3.5" />
            </a>
            <a
              href="https://github.com/saaikii"
              target="_blank"
              rel="noreferrer"
              tabIndex={isOpen ? 0 : -1}
              className={`h-full flex-1 flex items-center justify-center transition-colors duration-150 ${socialIconClass}`}
              aria-label="GitHub"
            >
              <PixelGitHubIcon className="w-3.5 h-3.5" />
            </a>
          </motion.div>

          {/* Persistent Trigger Button pinned inside bottom-right of the SAME pixel shell */}
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={isOpen}
            aria-controls="curved-menu-box"
            aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
            style={{ width: closedSize - 4, height: closedSize - 4 }}
            className={`relative shrink-0 flex items-center justify-center cursor-pointer pointer-events-auto focus:outline-none transition-colors duration-150 ${
              isBloodMoonActive
                ? isDarkMode
                  ? isOpen
                    ? "text-red-50 hover:bg-red-500/[0.12]"
                    : "text-red-50"
                  : isOpen
                    ? "text-red-950 hover:bg-red-600/[0.08]"
                    : "text-red-950"
                : isDarkMode
                  ? isOpen
                    ? "text-white hover:bg-white/[0.06]"
                    : "text-white"
                  : isOpen
                    ? "text-zinc-900 hover:bg-black/[0.05]"
                    : "text-zinc-900"
            }`}
          >
            {/* Animated left hairline divider synced with social row reveal */}
            <motion.span
              aria-hidden="true"
              initial={false}
              animate={{ opacity: isOpen ? 1 : 0 }}
              transition={{
                duration: isOpen ? 0.26 : 0.1,
                delay: isOpen ? 0.52 : 0,
                ease: SMOOTH_EASE,
              }}
              className={`pointer-events-none absolute top-0 bottom-0 left-0 border-l ${hairlineClass}`}
            />
            <PixelMenuTriggerIcon isOpen={isOpen} />
          </button>
        </div>
      </nav>
    </div>
  );
};
