import React, { useState } from "react";
import { motion } from "motion/react";
import { PixelCornerBrackets } from "./PixelCornerBrackets";
import {
  PixelFacebookIcon,
  PixelLinkedInIcon,
  PixelGitHubIcon,
  PixelXIcon,
} from "./PixelSocialIcons";

interface CurvedMenuProps {
  isOpen: boolean;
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

// Quantized stepped easing for crisp retro 8-bit animation cadence
const pixelSteps = (count: number) => (t: number) =>
  Math.min(1, Math.floor(t * count) / count);

const CURVE_ROW_COUNT = 24;
const CURVE_STAIRCASE = Array.from({ length: CURVE_ROW_COUNT }, (_, idx) => {
  const norm = (idx - (CURVE_ROW_COUNT - 1) / 2) / ((CURVE_ROW_COUNT - 1) / 2);
  const xStart = Math.round(9 * (1 - norm * norm));
  const width = 16 - xStart;
  const distFromCenter = Math.abs(idx - (CURVE_ROW_COUNT - 1) / 2);
  const hasDitherPip = idx % 2 === 0 && xStart > 0;
  return { idx, xStart, width, distFromCenter, hasDitherPip };
});

const PixelArrowUpRight: React.FC<{ className?: string }> = ({ className = "" }) => (
  <svg
    viewBox="0 0 8 8"
    fill="currentColor"
    shapeRendering="crispEdges"
    className={`w-4 h-4 shrink-0 ${className}`}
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

const PixelMenuCaret: React.FC<{ className?: string }> = ({ className = "" }) => (
  <svg
    viewBox="0 0 5 7"
    fill="currentColor"
    shapeRendering="crispEdges"
    className={`w-3 h-4 shrink-0 ${className}`}
    aria-hidden="true"
  >
    <rect x="0" y="0" width="1" height="7" />
    <rect x="1" y="1" width="1" height="5" />
    <rect x="2" y="2" width="1" height="3" />
    <rect x="3" y="3" width="1" height="1" />
  </svg>
);

const PixelSunIcon: React.FC = () => (
  <svg viewBox="0 0 11 11" fill="currentColor" shapeRendering="crispEdges" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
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
  <svg viewBox="0 0 11 11" fill="currentColor" shapeRendering="crispEdges" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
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
    className="w-3.5 h-3.5 shrink-0"
    aria-hidden="true"
  >
    {/* Full pixel moon orb silhouette */}
    <path
      d="M3,1h5v1h1v1h1v5H9v1H8v1H3V9H2V8H1V3h1V2h1z"
      fill={active ? "#DC2626" : "currentColor"}
    />
    {/* Bright lunar crescent highlight on top-left rim */}
    <path
      d="M3,1h4v1H3z M2,2h2v1H2z M1,3h1v4H1z"
      fill={active ? "#FCA5A5" : "currentColor"}
      opacity={active ? 1 : 0.85}
    />
    {/* Pixel lunar craters / maria */}
    <rect x="4" y="4" width="2" height="2" fill={active ? "#7F1D1D" : "#000000"} opacity={active ? 1 : 0.35} />
    <rect x="7" y="6" width="2" height="2" fill={active ? "#7F1D1D" : "#000000"} opacity={active ? 1 : 0.35} />
    <rect x="3" y="7" width="1" height="1" fill={active ? "#7F1D1D" : "#000000"} opacity={active ? 1 : 0.35} />
  </svg>
);

export const CurvedMenu: React.FC<CurvedMenuProps> = ({
  isOpen,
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
  const isMenuDark = !isDarkMode;
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  // Retro stepped sidebar slide variants
  const menuVariants = {
    initial: { x: "100%" },
    open: {
      x: "0%",
      transition: { duration: 0.42, ease: pixelSteps(10) },
    },
    closed: {
      x: "100%",
      transition: { duration: 0.34, ease: pixelSteps(8) },
    },
  };

  // Stepped nav link pop-in animation
  const slideUpVariants = {
    initial: { y: 20, opacity: 0 },
    open: (i: number) => ({
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.32,
        ease: pixelSteps(5),
        delay: 0.08 + i * 0.045,
      },
    }),
    closed: {
      y: 10,
      opacity: 0,
      transition: {
        duration: 0.2,
        ease: pixelSteps(4),
      },
    },
  };

  const navItems = [
    { id: "home", titleKey: "home", label: "HOME" },
    { id: "about", titleKey: "about", label: "ABOUT" },
    { id: "works", titleKey: "works", label: "WORKS" },
    { id: "contact", titleKey: "letsTalk", label: "CONTACT" },
  ];

  const pixelFill = isMenuDark ? "#09090b" : "#ffffff";
  const pixelEdgeTrim = isBloodMoonActive ? "#dc2626" : isMenuDark ? "#27272a" : "#d4d4d8";

  return (
    <motion.div
      id="curved-menu-root"
      initial="initial"
      animate={isOpen ? "open" : "closed"}
      exit="closed"
      className="fixed inset-0 z-[110] pointer-events-none"
    >
      {/* Dithered Pixel Overlay Backdrop */}
      <motion.div
        variants={{
          initial: { opacity: 0 },
          open: { opacity: 0.72 },
          closed: { opacity: 0 },
        }}
        transition={{ duration: 0.28, ease: pixelSteps(5) }}
        className="absolute inset-0 bg-black/70 cursor-pointer pointer-events-auto"
        style={{
          backgroundImage:
            "radial-gradient(rgba(0, 0, 0, 0.35) 1px, transparent 0)",
          backgroundSize: "4px 4px",
        }}
        onClick={onClose}
      />

      {/* Main Pixelated Curved Sidebar Container */}
      <motion.nav
        variants={menuVariants}
        style={{
          willChange: "transform",
          boxShadow: isBloodMoonActive
            ? undefined
            : isMenuDark
              ? "-6px 0 0 0 rgba(0, 0, 0, 0.55)"
              : "-6px 0 0 0 rgba(24, 24, 27, 0.22)",
        }}
        className={`absolute top-0 right-0 h-full w-full sm:w-[500px] md:w-[540px] rounded-none flex flex-col justify-between pt-6 pr-6 pb-12 pl-8 sm:pl-12 md:pt-8 md:pr-8 md:pb-16 md:pl-20 pointer-events-auto transition-colors duration-300 ${
          isBloodMoonActive ? "blood-moon-pulse-menu" : ""
        } ${
          isMenuDark
            ? "bg-zinc-950 text-zinc-100"
            : "bg-white text-zinc-900"
        }`}
      >
        {/* Pixelated Stepped Staircase Curve Left Edge */}
        <svg
          className={`hidden sm:block absolute top-0 -left-[78px] w-[80px] h-full pointer-events-none overflow-visible ${
            isBloodMoonActive ? "blood-moon-pulse-stair" : ""
          }`}
          viewBox={`0 0 16 ${CURVE_ROW_COUNT}`}
          preserveAspectRatio="none"
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          {CURVE_STAIRCASE.map((row) => (
            <motion.g
              key={row.idx}
              style={{ transformOrigin: "16px 0px" }}
              variants={{
                initial: { scaleX: 0 },
                open: {
                  scaleX: 1,
                  transition: {
                    duration: 0.36,
                    ease: pixelSteps(6),
                    delay: row.distFromCenter * 0.008,
                  },
                },
                closed: {
                  scaleX: 0,
                  transition: {
                    duration: 0.28,
                    ease: pixelSteps(5),
                    delay: (11.5 - row.distFromCenter) * 0.006,
                  },
                },
              }}
            >
              {/* Main staircase row block */}
              <rect
                x={row.xStart}
                y={row.idx}
                width={row.width}
                height={1.05}
                fill={pixelFill}
              />
              {/* 1px crisp pixel outline stair lip */}
              <rect
                x={row.xStart}
                y={row.idx}
                width={0.65}
                height={1.05}
                fill={pixelEdgeTrim}
              />
              {/* Checkerboard dither pixel accent along alternating stair steps */}
              {row.hasDitherPip && (
                <rect
                  x={Math.max(0, row.xStart - 1)}
                  y={row.idx + 0.25}
                  width={0.55}
                  height={0.55}
                  fill={pixelFill}
                  opacity={0.7}
                />
              )}
            </motion.g>
          ))}
        </svg>

        {/* Retro Stepped Pixel Corner Brackets */}
        <PixelCornerBrackets
          isDarkMode={isMenuDark}
          size="md"
          insetClass="inset-3 sm:inset-4"
          interactive={false}
        />

        {/* Subtle 8-bit CRT Scanline Texture */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(0deg, currentColor 0px, currentColor 1px, transparent 1px, transparent 4px)",
          }}
        />

        {/* --- HEADER --- */}
        <div className="relative z-10 flex items-center justify-between pointer-events-auto">
          <div className="flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-none shrink-0"
              style={{ backgroundColor: "var(--theme-color-hex, #3b82f6)" }}
              aria-hidden="true"
            />
            <span
              className={`text-[10px] sm:text-[11px] font-mono tracking-[0.22em] font-bold uppercase select-none pb-1 border-b-2 transition-colors duration-300 ${
                isMenuDark
                  ? "text-zinc-400 border-zinc-800"
                  : "text-zinc-500 border-zinc-200"
              }`}
            >
              {TRANSLATIONS[currentLang]?.navigation || "NAVIGATION"}
            </span>
          </div>
          {/* Spacer of exact dimensions to lay under the overlay button */}
          <div className="w-[46px] h-[46px] md:w-[50px] md:h-[50px] invisible" />
        </div>

        {/* --- LINKS --- */}
        <div className="relative z-10 flex flex-col gap-1 my-auto pr-2">
          {navItems.map((item, index) => {
            const isContact = item.id === "contact";
            const isActive = activeSection === item.id;
            const isHighlighted = hoveredId === item.id || isActive;
            const localizedName =
              (TRANSLATIONS[currentLang] || TRANSLATIONS.en)[item.titleKey] ||
              item.label;

            return (
              <div
                key={item.id}
                className={`overflow-hidden border-b-2 border-dashed py-3 sm:py-4 transition-colors duration-200 ${
                  isMenuDark ? "border-zinc-800/80" : "border-zinc-200"
                }`}
              >
                <motion.div
                  custom={index}
                  variants={slideUpVariants}
                  animate={isOpen ? "open" : "closed"}
                  initial="initial"
                >
                  <button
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
                    className="group flex items-center w-full text-left font-display text-4xl sm:text-5xl md:text-6xl tracking-tight py-1 focus:outline-none"
                  >
                    {/* Retro Pixel Selector Cursor */}
                    <span
                      className={`mr-2 sm:mr-3 transition-opacity duration-150 ${
                        isHighlighted ? "opacity-100" : "opacity-0"
                      }`}
                      style={{ color: "var(--theme-color-hex, #3b82f6)" }}
                    >
                      <PixelMenuCaret />
                    </span>

                    {/* Number label */}
                    <span
                      className={`font-mono text-xs sm:text-sm mr-3 sm:mr-4 md:mr-5 transition-colors duration-150 tabular-nums ${
                        isHighlighted
                          ? isMenuDark
                            ? "text-zinc-300"
                            : "text-zinc-700"
                          : isMenuDark
                            ? "text-zinc-600"
                            : "text-zinc-400"
                      }`}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    {/* Pixel Display Navigation Link Text with Stepped Hover Snap */}
                    <motion.span
                      animate={{ x: hoveredId === item.id ? 8 : 0 }}
                      transition={{ duration: 0.14, ease: pixelSteps(3) }}
                      className={`uppercase transition-colors duration-150 ${
                        isActive
                          ? isMenuDark
                            ? "text-white"
                            : "text-zinc-950"
                          : isMenuDark
                            ? "text-zinc-500 group-hover:text-white"
                            : "text-zinc-400 group-hover:text-zinc-950"
                      }`}
                    >
                      {localizedName}
                    </motion.span>

                    {/* Stepped Pixel Hover Arrow */}
                    <PixelArrowUpRight
                      className={`ml-auto mr-1 transition-all duration-150 ${
                        hoveredId === item.id
                          ? "opacity-80 translate-x-0 -translate-y-0.5"
                          : "opacity-0 -translate-x-2 translate-y-1"
                      }`}
                    />
                  </button>
                </motion.div>
              </div>
            );
          })}
        </div>

        {/* --- FOOTER: EXTRA SETTINGS & SOCIAL ACTIONS --- */}
        <div
          className={`relative z-10 flex flex-col gap-4 pt-6 border-t-2 border-dashed transition-colors duration-300 ${
            isMenuDark ? "border-zinc-800/80" : "border-zinc-200"
          }`}
        >
          {/* Controls & Socials Row */}
          <div className="flex items-center justify-between flex-wrap gap-4">
            {/* Pixel Social icons group */}
            <div
              className={`flex items-center gap-3 ${
                isBloodMoonActive
                  ? "text-red-700"
                  : isMenuDark
                    ? "text-zinc-300"
                    : "text-zinc-700"
              }`}
            >
              <a
                href="https://www.facebook.com/saikiiiiii/"
                target="_blank"
                rel="noreferrer"
                className={`hover:-translate-y-[2px] active:translate-x-[1px] active:translate-y-[1px] transition-transform duration-100 p-2.5 rounded-none border-2 ${
                  isBloodMoonActive
                    ? "border-red-700 bg-red-50/70 hover:bg-red-600 hover:text-white shadow-[3px_3px_0_0_#7f1d1d]"
                    : isMenuDark
                      ? "border-zinc-700 bg-zinc-900 hover:bg-zinc-800 hover:text-white shadow-[3px_3px_0_0_#000]"
                      : "border-zinc-800 bg-zinc-50 hover:bg-zinc-100 hover:text-black shadow-[3px_3px_0_0_#18181b]"
                }`}
                aria-label="Facebook"
              >
                <PixelFacebookIcon className="w-5 h-5" />
              </a>
              <a
                href="https://www.linkedin.com/in/rafael-abad-1ba458417"
                target="_blank"
                rel="noreferrer"
                className={`hover:-translate-y-[2px] active:translate-x-[1px] active:translate-y-[1px] transition-transform duration-100 p-2.5 rounded-none border-2 ${
                  isBloodMoonActive
                    ? "border-red-700 bg-red-50/70 hover:bg-red-600 hover:text-white shadow-[3px_3px_0_0_#7f1d1d]"
                    : isMenuDark
                      ? "border-zinc-700 bg-zinc-900 hover:bg-zinc-800 hover:text-white shadow-[3px_3px_0_0_#000]"
                      : "border-zinc-800 bg-zinc-50 hover:bg-zinc-100 hover:text-black shadow-[3px_3px_0_0_#18181b]"
                }`}
                aria-label="LinkedIn"
              >
                <PixelLinkedInIcon className="w-5 h-5" />
              </a>
              <a
                href="https://github.com/saaikii"
                target="_blank"
                rel="noreferrer"
                className={`hover:-translate-y-[2px] active:translate-x-[1px] active:translate-y-[1px] transition-transform duration-100 p-2.5 rounded-none border-2 ${
                  isBloodMoonActive
                    ? "border-red-700 bg-red-50/70 hover:bg-red-600 hover:text-white shadow-[3px_3px_0_0_#7f1d1d]"
                    : isMenuDark
                      ? "border-zinc-700 bg-zinc-900 hover:bg-zinc-800 hover:text-white shadow-[3px_3px_0_0_#000]"
                      : "border-zinc-800 bg-zinc-50 hover:bg-zinc-100 hover:text-black shadow-[3px_3px_0_0_#18181b]"
                }`}
                aria-label="GitHub"
              >
                <PixelGitHubIcon className="w-5 h-5" />
              </a>
              <a
                href="https://x.com/saitokki13"
                target="_blank"
                rel="noreferrer"
                className={`hover:-translate-y-[2px] active:translate-x-[1px] active:translate-y-[1px] transition-transform duration-100 p-2.5 rounded-none border-2 ${
                  isBloodMoonActive
                    ? "border-red-700 bg-red-50/70 hover:bg-red-600 hover:text-white shadow-[3px_3px_0_0_#7f1d1d]"
                    : isMenuDark
                      ? "border-zinc-700 bg-zinc-900 hover:bg-zinc-800 hover:text-white shadow-[3px_3px_0_0_#000]"
                      : "border-zinc-800 bg-zinc-50 hover:bg-zinc-100 hover:text-black shadow-[3px_3px_0_0_#18181b]"
                }`}
                aria-label="Twitter / X"
              >
                <PixelXIcon className="w-5 h-5" />
              </a>
            </div>

            {/* Blood Moon & Theme Toggles with pixel icons */}
            <div className="flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={onToggleAlwaysBloodMoon}
                aria-pressed={alwaysBloodMoon}
                className={`flex items-center gap-2 px-3 py-2 rounded-none border-2 transition-transform duration-100 font-mono text-[10px] font-bold uppercase tracking-wider hover:-translate-y-[2px] active:translate-x-[1px] active:translate-y-[1px] whitespace-nowrap shrink-0 cursor-pointer ${
                  alwaysBloodMoon
                    ? isMenuDark
                      ? "border-red-500/90 bg-[#2A040A] hover:bg-[#3F0810] text-red-200 hover:text-white shadow-[3px_3px_0_0_#000]"
                      : "border-red-700 bg-[#2A040A] hover:bg-[#3F0810] text-red-100 hover:text-white shadow-[3px_3px_0_0_#18181b]"
                    : isMenuDark
                      ? "border-zinc-700 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 shadow-[3px_3px_0_0_#000]"
                      : "border-zinc-800 bg-zinc-50 hover:bg-zinc-100 text-zinc-600 hover:text-black shadow-[3px_3px_0_0_#18181b]"
                }`}
                title="Always use Blood Moon in Dark Mode"
              >
                <PixelBloodMoonIcon active={alwaysBloodMoon} />
                <span>BLOOD MOON</span>
                <span
                  className={`w-1.5 h-1.5 rounded-none shrink-0 ${
                    alwaysBloodMoon
                      ? "bg-red-500"
                      : isMenuDark
                        ? "bg-zinc-600"
                        : "bg-zinc-400"
                  }`}
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                onClick={(e) => toggleTheme(e)}
                className={`flex items-center gap-2 px-3 py-2 rounded-none border-2 transition-transform duration-100 font-mono text-[10px] font-bold uppercase tracking-wider hover:-translate-y-[2px] active:translate-x-[1px] active:translate-y-[1px] whitespace-nowrap shrink-0 cursor-pointer ${
                  isBloodMoonActive
                    ? "border-red-700 bg-red-600 hover:bg-red-700 text-white shadow-[3px_3px_0_0_#7f1d1d]"
                    : isMenuDark
                      ? "border-zinc-700 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 hover:text-white shadow-[3px_3px_0_0_#000]"
                      : "border-zinc-800 bg-zinc-50 hover:bg-zinc-100 text-zinc-800 hover:text-black shadow-[3px_3px_0_0_#18181b]"
                }`}
                title="Toggle visual style"
              >
                {isDarkMode ? (
                  <>
                    <PixelSunIcon />
                    <span>LIGHT MODE</span>
                  </>
                ) : (
                  <>
                    <PixelMoonIcon />
                    <span>DARK MODE</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Minor branding citation */}
          <div className="flex justify-end w-full">
            <span
              className={`font-mono text-[9px] tracking-wider ${
                isMenuDark ? "text-zinc-500" : "text-zinc-500"
              }`}
            >
              SAAIKII © 2026
            </span>
          </div>
        </div>
      </motion.nav>
    </motion.div>
  );
};
