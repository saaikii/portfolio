import React, { useEffect, useRef } from "react";
import { motion } from "motion/react";

interface VerticalScrollProgressProps {
  activeSection: string;
  isDarkMode: boolean;
  activeThemeHex?: string;
  isFooterLanded: boolean;
  scrollToSection: (e: React.MouseEvent, id: string) => void;
  heroScroll: any;
  aboutScroll: any;
  worksScroll: any;
  experiencesScroll: any;
}

export const VerticalScrollProgress: React.FC<VerticalScrollProgressProps> = ({
  activeSection,
  isDarkMode,
  isFooterLanded,
  scrollToSection,
}) => {
  const xpFillRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const scrollHeight = document.documentElement.scrollHeight || document.body.scrollHeight;
      const clientHeight = window.innerHeight || document.documentElement.clientHeight;

      const maxScroll = scrollHeight - clientHeight;
      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0;

      if (xpFillRef.current) {
        xpFillRef.current.style.width = `${(progress * 100).toFixed(2)}%`;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const isHidden = isFooterLanded || activeSection === "home";

  return (
    <motion.button
      type="button"
      id="circular-scroll-progress-container"
      aria-label="Scroll progress indicator — click to return to top"
      onClick={(e) => scrollToSection(e, "home")}
      initial={{ opacity: 0 }}
      animate={{
        opacity: isHidden ? 0 : 1,
      }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className={`fixed top-0 left-0 right-0 z-[90] w-full h-[7px] border-y border-[#09090b] select-none cursor-pointer p-0 overflow-hidden transition-colors duration-300 ${
        isDarkMode ? "bg-[#11180f]" : "bg-[#1b2618]"
      } ${isHidden ? "pointer-events-none" : "pointer-events-auto"}`}
    >
      {/* Subtle dark moss inner bevel along the empty XP track */}
      <div className="absolute inset-x-0 top-0 h-[1px] bg-[#24341e]" />
      <div className="absolute inset-x-0 bottom-0 h-[1px] bg-[#090d08]" />

      {/* Dual-tone Minecraft Lime XP Fill */}
      <div
        ref={xpFillRef}
        className="relative h-full will-change-[width]"
        style={{ width: "0%" }}
      >
        <div className="w-full h-[2px] bg-[#B4FF52]" />
        <div className="w-full h-[2px] bg-[#80FF20]" />
        <div className="w-full h-[1px] bg-[#45B810]" />
      </div>

      {/* Classic Minecraft segment notch dividers across the top bar */}
      <div className="absolute inset-0 flex justify-evenly pointer-events-none">
        {Array.from({ length: 19 }).map((_, idx) => (
          <div key={idx} className="w-[2px] h-full bg-[#09090b]/80" />
        ))}
      </div>
    </motion.button>
  );
};
