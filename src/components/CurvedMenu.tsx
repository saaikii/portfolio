import React from "react";
import { motion } from "motion/react";
import {
  X,
  Facebook,
  Github,
  ArrowUpRight,
  Sun,
  Moon,
  Languages,
} from "lucide-react";

interface CurvedMenuProps {
  isOpen: boolean;
  onClose: () => void;
  activeSection: string;
  scrollToSection: (e: React.MouseEvent | undefined, id: string) => void;
  currentLang: string;
  isDarkMode: boolean;
  toggleTheme: () => void;
  isFluidEnabled: boolean;
  setIsFluidEnabled: (enabled: boolean) => void;
  LANGUAGES: Array<{ code: string; name: string; initial: string; enName: string }>;
  handleLangChange: (lang: any) => void;
  TRANSLATIONS: Record<string, Record<string, string>>;
  handleContactAction: () => void;
}

export const CurvedMenu: React.FC<CurvedMenuProps> = ({
  isOpen,
  onClose,
  activeSection,
  scrollToSection,
  currentLang,
  isDarkMode,
  toggleTheme,
  isFluidEnabled,
  setIsFluidEnabled,
  LANGUAGES,
  handleLangChange,
  TRANSLATIONS,
  handleContactAction,
}) => {
  const isMenuDark = !isDarkMode;

  // Animation variants for the SVG quadratic bezier curve left edge
  const curveVariants = {
    initial: {
      d: "M100 0 L100 600 L100 600 Q100 300 100 0 Z",
    },
    open: {
      d: "M100 0 L100 600 L0 600 Q100 300 0 0 Z",
      transition: { type: "spring", stiffness: 220, damping: 26, mass: 0.7 },
    },
    closed: {
      d: "M100 0 L100 600 L100 600 Q100 300 100 0 Z",
      transition: { type: "spring", stiffness: 300, damping: 32, mass: 0.6 },
    },
  };

  // Sidebar container slide variants
  const menuVariants = {
    initial: { x: "102%" },
    open: {
      x: "0%",
      transition: { type: "spring", stiffness: 240, damping: 28, mass: 0.8 },
    },
    closed: {
      x: "102%",
      transition: { type: "spring", stiffness: 300, damping: 34, mass: 0.8 },
    },
  };

  // Nav link slide up animations
  const slideUpVariants = {
    initial: { y: 35, opacity: 0 },
    open: (i: number) => ({
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 280,
        damping: 26,
        delay: 0.04 + i * 0.03,
      },
    }),
    closed: {
      y: 15,
      opacity: 0,
      transition: {
        type: "spring",
        stiffness: 350,
        damping: 32,
      },
    },
  };

  const navItems = [
    { id: "home", titleKey: "home", label: "HOME" },
    { id: "about", titleKey: "about", label: "ABOUT" },
    { id: "works", titleKey: "works", label: "WORKS" },
    { id: "experiences", titleKey: "experiences", label: "EXPERIENCES" },
    { id: "contact", titleKey: "letsTalk", label: "CONTACT" },
  ];

  return (
    <motion.div
      initial="initial"
      animate={isOpen ? "open" : "closed"}
      exit="closed"
      className="fixed inset-0 z-[110] pointer-events-none"
    >
      {/* Dimmed Overlay with backdrop-blur */}
      <motion.div
        variants={{
          initial: { opacity: 0 },
          open: { opacity: 0.45 },
          closed: { opacity: 0 },
        }}
        transition={{ duration: 0.32, ease: "linear" }}
        className="absolute inset-0 bg-black/50 backdrop-blur-[2px] cursor-pointer pointer-events-auto"
        onClick={onClose}
      />

      {/* Main Curved Sidebar Container */}
      <motion.nav
        variants={menuVariants}
        style={{ willChange: "transform" }}
        className={`absolute top-0 right-0 h-full w-full sm:w-[500px] md:w-[540px] shadow-2xl flex flex-col justify-between pt-6 pr-6 pb-12 pl-12 md:pt-8 md:pr-8 md:pb-16 md:pl-20 border-l pointer-events-auto transition-colors duration-500 ${
          isMenuDark 
            ? "bg-zinc-950 text-zinc-100 border-zinc-900" 
            : "bg-white text-zinc-900 border-zinc-100"
        }`}
      >
        {/* Dynamic Curved SVG Border */}
        <svg
          className={`absolute top-0 -left-[99px] w-[100px] h-full stroke-none pointer-events-none transition-colors duration-500 ${
            isMenuDark ? "fill-zinc-950" : "fill-white"
          }`}
          viewBox="0 0 100 600"
          preserveAspectRatio="none"
        >
          <motion.path
            variants={curveVariants}
          />
        </svg>

        {/* --- HEADER --- */}
        <div className="flex items-center justify-between pointer-events-auto">
          <span className={`text-[10px] sm:text-[11px] font-mono tracking-[0.25em] font-extrabold uppercase select-none pb-1 border-b transition-colors duration-350 ${
            isMenuDark ? "text-zinc-500 border-zinc-800" : "text-zinc-400 border-zinc-200"
          }`}>
            {TRANSLATIONS[currentLang]?.navigation || "NAVIGATION"}
          </span>
          {/* Spacer of exact dimensions to lay under the overlay button */}
          <div className="w-[46px] h-[46px] md:w-[50px] md:h-[50px] invisible" />
        </div>

        {/* --- LINKS --- */}
        <div className="flex flex-col gap-1 my-auto pr-2">
          {navItems.map((item, index) => {
            const isContact = item.id === "contact";
            const isActive = activeSection === item.id;
            const localizedName =
              (TRANSLATIONS[currentLang] || TRANSLATIONS.en)[item.titleKey] || item.label;

            return (
              <div
                key={item.id}
                className={`overflow-hidden border-b py-3 sm:py-5 transition-colors duration-300 ${
                  isMenuDark ? "border-zinc-900" : "border-zinc-100"
                }`}
              >
                <motion.div
                  custom={index}
                  variants={slideUpVariants}
                  animate={isOpen ? "open" : "closed"}
                  initial="initial"
                >
                  <button
                    onClick={(e) => {
                      if (isContact) {
                        handleContactAction();
                      } else {
                        scrollToSection(e, item.id);
                      }
                      onClose();
                    }}
                    className="group flex items-baseline w-full text-left font-sans text-3xl sm:text-4xl md:text-5xl font-light tracking-tight transition-all duration-350 py-1"
                  >
                    {/* Number label in fine grey font */}
                    <span className={`font-mono text-xs sm:text-sm mr-4 md:mr-6 transition-colors duration-300 ${
                      isMenuDark
                        ? "text-zinc-650 group-hover:text-zinc-400"
                        : "text-zinc-350 group-hover:text-zinc-500"
                    }`}>
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    {/* Navigation Link Text */}
                    <motion.span
                      whileHover={{ x: 10 }}
                      transition={{ type: "spring", stiffness: 300, damping: 20 }}
                      className={`uppercase transition-colors duration-300 ${
                        isActive
                          ? isMenuDark
                            ? "text-white font-regular"
                            : "text-zinc-950 font-regular"
                          : isMenuDark
                            ? "text-zinc-500 hover:text-zinc-100"
                            : "text-zinc-450 hover:text-zinc-900"
                      }`}
                    >
                      {localizedName}
                    </motion.span>

                    {/* Micro hover icon indicator */}
                    <ArrowUpRight
                      size={16}
                      className="ml-3 opacity-0 group-hover:opacity-40 transition-all duration-300 transform translate-y-1 group-hover:-translate-y-1 group-hover:translate-x-1"
                    />
                  </button>
                </motion.div>
              </div>
            );
          })}
        </div>

        {/* --- FOOTER: EXTRA SETTINGS & SOCIAL ACTIONS --- */}
        <div className={`flex flex-col gap-6 pt-6 border-t transition-colors duration-300 ${
          isMenuDark ? "border-zinc-900" : "border-zinc-100"
        }`}>
          {/* Quick controls row (theme, fluid, language) */}
          <div className="flex items-center justify-between flex-wrap gap-4">
            {/* Lang switcher in a clean row */}
            <div className={`flex flex-wrap items-center gap-1 p-1 rounded-lg border transition-colors duration-300 ${
              isMenuDark ? "bg-zinc-900/60 border-zinc-850" : "bg-zinc-50 border-zinc-100"
            }`}>
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => handleLangChange(lang)}
                  className={`px-2 py-1 rounded-sm text-[9px] font-mono font-extrabold tracking-wider transition-all ${
                    currentLang === lang.code
                      ? isMenuDark
                        ? "bg-white text-zinc-950 shadow-sm"
                        : "bg-zinc-950 text-white shadow-sm"
                      : isMenuDark
                        ? "text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800/40"
                        : "text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100/50"
                  }`}
                >
                  {lang.initial}
                </button>
              ))}
            </div>

            {/* Micro visual settings and theme selectors */}
            <div className="flex items-center gap-2">
              {/* Fluid Trail Toggle */}
              <button
                onClick={() => setIsFluidEnabled(!isFluidEnabled)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-all font-mono text-[9px] uppercase tracking-wider ${
                  isMenuDark
                    ? "border-zinc-805 bg-transparent text-zinc-400 hover:text-white hover:bg-zinc-900 border-zinc-800"
                    : "border-zinc-205 bg-transparent text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50 border-zinc-200"
                }`}
                title="Toggle WebGL Fluid Canvas mouse trail"
              >
                <span className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${isFluidEnabled ? "bg-emerald-500 animate-pulse" : "bg-neutral-400"}`} />
                <span>FLUID: {isFluidEnabled ? "ON" : "OFF"}</span>
              </button>

              {/* Theme Toggle code in Sidebar */}
              <button
                onClick={toggleTheme}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-all font-mono text-[9px] uppercase tracking-wider ${
                  isMenuDark
                    ? "border-zinc-800 hover:bg-zinc-900 text-zinc-400 hover:text-white"
                    : "border-zinc-200 hover:bg-zinc-50 text-zinc-500 hover:text-zinc-900"
                }`}
                title="Toggle visual style"
              >
                {isDarkMode ? (
                  <>
                    <Sun size={12} />
                    <span>LIGHT MODE</span>
                  </>
                ) : (
                  <>
                    <Moon size={12} />
                    <span>DARK MODE</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Social icons row */}
          <div className="flex items-center justify-between w-full">
            <div className={`flex items-center gap-4 transition-colors duration-350 ${
              isMenuDark ? "text-zinc-500" : "text-zinc-400"
            }`}>
              <a
                href="https://www.facebook.com/saikiiiiii/"
                target="_blank"
                rel="noreferrer"
                className={`hover:scale-110 transition-all p-1.5 rounded-full border ${
                  isMenuDark
                    ? "border-zinc-900 hover:bg-zinc-900 hover:text-white"
                    : "border-zinc-100 hover:bg-zinc-50 hover:text-zinc-900"
                }`}
                aria-label="Facebook"
              >
                <Facebook size={15} />
              </a>
              <a
                href="https://github.com/saaikii"
                target="_blank"
                rel="noreferrer"
                className={`hover:scale-110 transition-all p-1.5 rounded-full border ${
                  isMenuDark
                    ? "border-zinc-900 hover:bg-zinc-900 hover:text-white"
                    : "border-zinc-100 hover:bg-zinc-50 hover:text-zinc-900"
                }`}
                aria-label="GitHub"
              >
                <Github size={15} />
              </a>
              <a
                href="https://x.com/saitokki13"
                target="_blank"
                rel="noreferrer"
                className={`hover:scale-110 transition-all p-1.5 rounded-full border ${
                  isMenuDark
                    ? "border-zinc-900 hover:bg-zinc-900 hover:text-white"
                    : "border-zinc-100 hover:bg-zinc-50 hover:text-zinc-900"
                }`}
                aria-label="Twitter / X"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-[15.2px] h-[15.2px] fill-current"
                  aria-hidden="true"
                >
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
            </div>

            {/* Minor branding citation */}
            <span className={`font-mono text-[9px] tracking-wider transition-colors duration-300 ${
              isMenuDark ? "text-zinc-655" : "text-zinc-350"
            }`}>
              SAAIKII © 2026
            </span>
          </div>
        </div>
      </motion.nav>
    </motion.div>
  );
};
