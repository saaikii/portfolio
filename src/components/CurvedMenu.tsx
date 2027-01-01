import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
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

const SMOOTH_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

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

  const boxVariants = {
    initial: { opacity: 0, scale: 0.88, y: 12 },
    open: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: { duration: 0.26, ease: SMOOTH_EASE },
    },
    closed: {
      opacity: 0,
      scale: 0.9,
      y: 10,
      transition: { duration: 0.18, ease: SMOOTH_EASE },
    },
  };

  const itemVariants = {
    initial: { opacity: 0, y: 5 },
    open: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.22,
        ease: SMOOTH_EASE,
        delay: 0.03 + i * 0.03,
      },
    }),
    closed: {
      opacity: 0,
      y: 3,
      transition: { duration: 0.12, ease: SMOOTH_EASE },
    },
  };

  const frameClass = isBloodMoonActive
    ? isDarkMode
      ? "bg-[#120407] border-red-700/85 text-red-50"
      : "bg-[#fff8f8] border-red-700 text-red-950"
    : isDarkMode
      ? "bg-[#111115] border-zinc-700/90 text-zinc-100"
      : "bg-[#fafafa] border-zinc-800 text-zinc-900";

  const frameShadow = isBloodMoonActive
    ? isDarkMode
      ? "4px 4px 0 0 #450a0a"
      : "4px 4px 0 0 #7f1d1d"
    : isDarkMode
      ? "4px 4px 0 0 #000000"
      : "4px 4px 0 0 #18181b";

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

  return (
    <motion.div
      id="curved-menu-root"
      initial="initial"
      animate={isOpen ? "open" : "closed"}
      exit="closed"
      className="fixed inset-0 z-[110] pointer-events-none"
    >
      {/* Subtle click-outside backdrop */}
      <motion.div
        variants={{
          initial: { opacity: 0 },
          open: { opacity: 1 },
          closed: { opacity: 0 },
        }}
        transition={{ duration: 0.22, ease: SMOOTH_EASE }}
        className="absolute inset-0 bg-black/20 cursor-pointer pointer-events-auto"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Minimal Architectural Pixel Menu Box */}
      <motion.nav
        id="curved-menu-box"
        aria-label="Site navigation and preferences"
        variants={boxVariants}
        style={{
          transformOrigin: "bottom right",
          willChange: "transform, opacity",
          boxShadow: frameShadow,
        }}
        className={`fixed bottom-[76px] right-5 sm:bottom-[84px] sm:right-6 md:bottom-[96px] md:right-8 z-[115] w-[224px] sm:w-[238px] max-w-[calc(100vw-2.5rem)] rounded-none border-2 pointer-events-auto select-none overflow-hidden ${frameClass}`}
      >
        {/* Navigation Section Links */}
        <div className="p-1.5 flex flex-col gap-0.5">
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
                custom={index}
                variants={itemVariants}
                initial="initial"
                animate={isOpen ? "open" : "closed"}
              >
                <button
                  type="button"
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
                  {/* Crisp active vertical pixel bar */}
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

        {/* Minimal Split Utility Controls (Blood Moon / Theme) */}
        <div className={`grid grid-cols-2 border-t divide-x ${hairlineClass} ${divideXClass}`}>
          <button
            type="button"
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

        {/* Unboxed Balanced Social Links Strip */}
        <div className={`grid grid-cols-4 border-t ${hairlineClass}`}>
          <a
            href="https://www.facebook.com/saikiiiiii/"
            target="_blank"
            rel="noreferrer"
            className={`h-9 flex items-center justify-center transition-colors duration-150 ${socialIconClass}`}
            aria-label="Facebook"
          >
            <PixelFacebookIcon className="w-3.5 h-3.5" />
          </a>
          <a
            href="https://www.linkedin.com/in/rafael-abad-1ba458417"
            target="_blank"
            rel="noreferrer"
            className={`h-9 flex items-center justify-center transition-colors duration-150 ${socialIconClass}`}
            aria-label="LinkedIn"
          >
            <PixelLinkedInIcon className="w-3.5 h-3.5" />
          </a>
          <a
            href="https://github.com/saaikii"
            target="_blank"
            rel="noreferrer"
            className={`h-9 flex items-center justify-center transition-colors duration-150 ${socialIconClass}`}
            aria-label="GitHub"
          >
            <PixelGitHubIcon className="w-3.5 h-3.5" />
          </a>
          <a
            href="https://x.com/saitokki13"
            target="_blank"
            rel="noreferrer"
            className={`h-9 flex items-center justify-center transition-colors duration-150 ${socialIconClass}`}
            aria-label="Twitter / X"
          >
            <PixelXIcon className="w-3.5 h-3.5" />
          </a>
        </div>
      </motion.nav>
    </motion.div>
  );
};
