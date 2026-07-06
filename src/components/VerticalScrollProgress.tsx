import React from "react";
import { motion, MotionValue } from "motion/react";

interface VerticalScrollProgressProps {
  activeSection: string;
  isDarkMode: boolean;
  activeThemeHex: string;
  isFooterLanded: boolean;
  scrollToSection: (e: React.MouseEvent, id: string) => void;
  heroScroll: MotionValue<number>;
  aboutScroll: MotionValue<number>;
  worksScroll: MotionValue<number>;
  experiencesScroll: MotionValue<number>;
}

export const VerticalScrollProgress: React.FC<VerticalScrollProgressProps> = ({
  activeSection,
  isDarkMode,
  activeThemeHex,
  isFooterLanded,
  scrollToSection,
  heroScroll,
  aboutScroll,
  worksScroll,
  experiencesScroll,
}) => {
  const sections = [
    { id: "about", label: "About", progress: aboutScroll },
    { id: "works", label: "Projects", progress: worksScroll },
    { id: "experiences", label: "Experiences", progress: experiencesScroll },
  ];

  // Helper to determine active index for fallback comparison
  const activeIndex = sections.findIndex((s) => s.id === activeSection);

  const fillColor = isDarkMode ? "#ffffff" : "#000000";
  const glowShadow = isDarkMode
    ? "0 0 10px rgba(255, 255, 255, 0.9), 0 0 20px rgba(255, 255, 255, 0.4)"
    : "0 0 8px rgba(0, 0, 0, 0.3)";

  return (
    <div
      id="vertical-scroll-progress-container"
      className={`fixed left-4 md:left-10 top-1/2 z-40 hidden md:flex flex-col gap-2 pointer-events-auto select-none transition-all duration-700 ease-in-out ${
        isFooterLanded || activeSection === "home"
          ? "opacity-0 pointer-events-none -translate-y-[60%] scale-90"
          : "opacity-100 -translate-y-1/2 scale-100"
      }`}
    >
      {sections.map((sec, idx) => {
        const isActive = activeSection === sec.id;

        // Fallback for visual rendering if MotionValue is static or not fully resolved yet
        // If the current section index is less than the active section, it should be fully filled
        const isPreFill = idx < activeIndex;

        return (
          <div
            key={sec.id}
            className="relative flex items-center justify-center cursor-pointer h-28 w-6 py-1 group"
            onClick={(e) => scrollToSection(e, sec.id)}
            aria-label={`Scroll to ${sec.label}`}
          >
            {/* Vertically Oriented Label aligned perfectly on the left side of the bar */}
            <div
              className={`absolute right-full mr-3.5 text-[9px] font-mono tracking-[0.25em] uppercase transition-all duration-300 select-none [writing-mode:vertical-lr] ${
                isActive
                  ? isDarkMode 
                    ? "text-zinc-100 opacity-100 scale-100 font-medium" 
                    : "text-zinc-900 opacity-100 scale-100 font-medium"
                  : "opacity-0 scale-90 pointer-events-none"
              }`}
            >
              {sec.label}
            </div>

            {/* Vertical Bar Line Segment with hover scale animation */}
            <div className="relative w-1 h-24 flex justify-center transition-transform duration-300 group-hover:scale-y-[1.05]">
              {/* Background Track */}
              <div 
                className={`w-[3px] h-full transition-all duration-300 rounded-full ${
                  isDarkMode 
                    ? "bg-zinc-800/60 group-hover:bg-zinc-700/80 group-hover:w-[5px]" 
                    : "bg-zinc-200/90 group-hover:bg-zinc-300 group-hover:w-[5px]"
                }`} 
              />

              {/* Dynamic Scroll Progress Filler */}
              <motion.div
                className={`absolute top-0 w-[3px] h-full rounded-full origin-top transition-all duration-300 group-hover:w-[5px] ${
                  isActive || isPreFill 
                    ? "opacity-100" 
                    : "opacity-30 group-hover:opacity-75"
                }`}
                style={{
                  scaleY: isPreFill ? 1 : sec.progress,
                  backgroundColor: fillColor,
                  boxShadow: isActive ? glowShadow : "none",
                }}
                transition={
                  isActive
                    ? { type: "spring", stiffness: 100, damping: 20 }
                    : { duration: 0.3 }
                }
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

