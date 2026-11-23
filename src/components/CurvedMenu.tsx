import React from "react";
import { motion } from "motion/react";
import {
  Facebook,
  Github,
  Linkedin,
  ArrowUpRight,
  Sun,
  Moon,
} from "lucide-react";

interface CurvedMenuProps {
  isOpen: boolean;
  onClose: () => void;
  activeSection: string;
  scrollToSection: (e: React.MouseEvent | undefined, id: string) => void;
  currentLang: string;
  isDarkMode: boolean;
  toggleTheme: () => void;
  LANGUAGES?: Array<{ code: string; name: string; initial: string; enName: string }>;
  handleLangChange?: (lang: any) => void;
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
      transition: { duration: 0.48, ease: [0.16, 1, 0.3, 1] },
    },
    closed: {
      d: "M100 0 L100 600 L100 600 Q100 300 100 0 Z",
      transition: { duration: 0.38, ease: [0.16, 1, 0.3, 1] },
    },
  };

  // Sidebar container slide variants
  const menuVariants = {
    initial: { x: "100%" },
    open: {
      x: "0%",
      transition: { duration: 0.48, ease: [0.16, 1, 0.3, 1] },
    },
    closed: {
      x: "100%",
      transition: { duration: 0.38, ease: [0.16, 1, 0.3, 1] },
    },
  };

  // Nav link slide up animations
  const slideUpVariants = {
    initial: { y: 24, opacity: 0 },
    open: (i: number) => ({
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.45,
        ease: [0.16, 1, 0.3, 1],
        delay: 0.05 + i * 0.025,
      },
    }),
    closed: {
      y: 12,
      opacity: 0,
      transition: {
        duration: 0.25,
        ease: [0.16, 1, 0.3, 1],
      },
    },
  };

  const navItems = [
    { id: "home", titleKey: "home", label: "HOME" },
    { id: "about", titleKey: "about", label: "ABOUT" },
    { id: "works", titleKey: "works", label: "WORKS" },
    { id: "contact", titleKey: "letsTalk", label: "CONTACT" },
  ];

  return (
    <motion.div
      id="curved-menu-root"
      initial="initial"
      animate={isOpen ? "open" : "closed"}
      exit="closed"
      className="fixed inset-0 z-[110] pointer-events-none"
    >
      {/* Dimmed Overlay */}
      <motion.div
        variants={{
          initial: { opacity: 0 },
          open: { opacity: 0.65 },
          closed: { opacity: 0 },
        }}
        transition={{ duration: 0.32, ease: "linear" }}
        className="absolute inset-0 bg-black/65 cursor-pointer pointer-events-auto"
        onClick={onClose}
      />

      {/* Main Curved Sidebar Container */}
      <motion.nav
        variants={menuVariants}
        style={{ willChange: "transform" }}
        className={`absolute top-0 right-0 h-full w-full sm:w-[500px] md:w-[540px] shadow-2xl flex flex-col justify-between pt-6 pr-6 pb-12 pl-8 sm:pl-12 md:pt-8 md:pr-8 md:pb-16 md:pl-20 border-l pointer-events-auto transition-colors duration-500 ${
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
                    className="group flex items-baseline w-full text-left font-sans text-4xl sm:text-4xl md:text-5xl font-light tracking-tight transition-all duration-350 py-1"
                  >
                     {/* Number label in fine grey font */}
                    <span className={`font-mono text-xs sm:text-sm mr-3 sm:mr-4 md:mr-6 transition-colors duration-300 ${
                      isMenuDark
                        ? "text-zinc-600 group-hover:text-zinc-400"
                        : "text-zinc-400 group-hover:text-zinc-600"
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
                            ? "text-white font-semibold"
                            : "text-zinc-950 font-semibold"
                          : isMenuDark
                            ? "text-zinc-500 hover:text-white"
                            : "text-zinc-400 hover:text-zinc-950"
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
        <div className={`flex flex-col gap-4 pt-6 border-t transition-colors duration-300 ${
          isMenuDark ? "border-zinc-900" : "border-zinc-100"
        }`}>
          {/* Controls & Socials Row */}
          <div className="flex items-center justify-between flex-wrap gap-4">
            {/* Social icons group */}
            <div className={`flex items-center gap-3 transition-colors duration-350 ${
              isMenuDark ? "text-zinc-400" : "text-zinc-500"
            }`}>
              <a
                href="https://www.facebook.com/saikiiiiii/"
                target="_blank"
                rel="noreferrer"
                className={`hover:-translate-y-[1px] active:translate-x-[1px] active:translate-y-[1px] transition-all p-2.5 rounded-none border-2 ${
                  isMenuDark
                    ? "border-zinc-800 bg-zinc-900/60 hover:bg-zinc-900 hover:text-white shadow-[2px_2px_0_0_#000]"
                    : "border-zinc-300 bg-zinc-50 hover:bg-zinc-100 hover:text-zinc-900 shadow-[2px_2px_0_0_#18181b]"
                }`}
                aria-label="Facebook"
              >
                <Facebook size={22} />
              </a>
              <a
                href="https://www.linkedin.com/in/rafael-abad-1ba458417"
                target="_blank"
                rel="noreferrer"
                className={`hover:-translate-y-[1px] active:translate-x-[1px] active:translate-y-[1px] transition-all p-2.5 rounded-none border-2 ${
                  isMenuDark
                    ? "border-zinc-800 bg-zinc-900/60 hover:bg-zinc-900 hover:text-white shadow-[2px_2px_0_0_#000]"
                    : "border-zinc-300 bg-zinc-50 hover:bg-zinc-100 hover:text-zinc-900 shadow-[2px_2px_0_0_#18181b]"
                }`}
                aria-label="LinkedIn"
              >
                <Linkedin size={22} />
              </a>
              <a
                href="https://github.com/saaikii"
                target="_blank"
                rel="noreferrer"
                className={`hover:-translate-y-[1px] active:translate-x-[1px] active:translate-y-[1px] transition-all p-2.5 rounded-none border-2 ${
                  isMenuDark
                    ? "border-zinc-800 bg-zinc-900/60 hover:bg-zinc-900 hover:text-white shadow-[2px_2px_0_0_#000]"
                    : "border-zinc-300 bg-zinc-50 hover:bg-zinc-100 hover:text-zinc-900 shadow-[2px_2px_0_0_#18181b]"
                }`}
                aria-label="GitHub"
              >
                <Github size={22} />
              </a>
              <a
                href="https://x.com/saitokki13"
                target="_blank"
                rel="noreferrer"
                className={`hover:-translate-y-[1px] active:translate-x-[1px] active:translate-y-[1px] transition-all p-2.5 rounded-none border-2 ${
                  isMenuDark
                    ? "border-zinc-800 bg-zinc-900/60 hover:bg-zinc-900 hover:text-white shadow-[2px_2px_0_0_#000]"
                    : "border-zinc-300 bg-zinc-50 hover:bg-zinc-100 hover:text-zinc-900 shadow-[2px_2px_0_0_#18181b]"
                }`}
                aria-label="Twitter / X"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-[22px] h-[22px] fill-current"
                  aria-hidden="true"
                >
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
            </div>

            {/* Quick controls group */}
            <div className="flex items-center gap-2">
              {/* Theme Toggle code in Sidebar */}
              <button
                onClick={(e) => toggleTheme(e)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-none border-2 transition-all font-mono text-[9px] font-bold uppercase tracking-wider hover:-translate-y-[1px] active:translate-x-[1px] active:translate-y-[1px] ${
                  isMenuDark
                    ? "border-zinc-700 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 hover:text-white shadow-[2px_2px_0_0_#000]"
                    : "border-zinc-800 bg-zinc-50 hover:bg-zinc-100 text-zinc-800 hover:text-black shadow-[2px_2px_0_0_#18181b]"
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

          {/* Minor branding citation */}
          <div className="flex justify-end w-full">
            <span className={`font-mono text-[9px] tracking-wider transition-colors duration-300 ${
              isMenuDark ? "text-zinc-600" : "text-zinc-400"
            }`}>
              SAAIKII © 2026
            </span>
          </div>
        </div>
      </motion.nav>
    </motion.div>
  );
};
