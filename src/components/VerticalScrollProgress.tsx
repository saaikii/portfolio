import React, { useEffect, useState, useRef } from "react";
import { motion } from "motion/react";

interface VerticalScrollProgressProps {
  activeSection: string;
  isDarkMode: boolean;
  activeThemeHex: string;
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
  activeThemeHex,
  isFooterLanded,
  scrollToSection,
  heroScroll,
  aboutScroll,
  worksScroll,
  experiencesScroll,
}) => {
  const [activeLabel, setActiveLabel] = useState("INTRO");
  const dialRef = useRef<HTMLDivElement | null>(null);

  // Keep references to satisfy any TypeScript unused-locals checks
  useEffect(() => {
    const _dummy = {
      activeSection,
      scrollToSection,
      heroScroll,
      aboutScroll,
      worksScroll,
      experiencesScroll,
    };
  }, [
    activeSection,
    scrollToSection,
    heroScroll,
    aboutScroll,
    worksScroll,
    experiencesScroll,
  ]);

  useEffect(() => {
    const sectionIds = ["home", "about", "works", "experiences"];
    const sectionLabels: { [key: string]: string } = {
      home: "INTRO",
      about: "ABOUT",
      works: "PROJECTS",
      experiences: "EXPERIENCE",
    };

    let lastActiveId = "home";

    const handleScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const scrollHeight = document.documentElement.scrollHeight || document.body.scrollHeight;
      const clientHeight = window.innerHeight || document.documentElement.clientHeight;

      const maxScroll = scrollHeight - clientHeight;
      const progress = maxScroll > 0 ? scrollTop / maxScroll : 0;

      // Update rotation directly via ref for maximum 60fps/120fps scrolling performance
      if (dialRef.current) {
        dialRef.current.style.transform = `rotate(${progress * 360}deg)`;
      }

      // Track active section based on threshold (e.g. 60px near top of viewport)
      let activeId = "home";
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          // Find the last section whose top edge has crossed the threshold (<= 60px)
          if (rect.top <= 60) {
            activeId = id;
          }
        }
      }

      // Edge case: scroll completely to bottom -> prioritize last section
      const scrolledToBottom = window.innerHeight + window.scrollY >= scrollHeight - 30;
      if (scrolledToBottom) {
        activeId = "experiences";
      }

      if (activeId !== lastActiveId) {
        lastActiveId = activeId;
        setActiveLabel(sectionLabels[activeId]);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    // Run once on mount to initialize
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Generate 8 ticks around the rim (4 major at cardinal points, 4 minor at diagonals)
  const ticks = Array.from({ length: 8 }).map((_, i) => {
    const angle = i * 45;
    const isMajor = i % 2 === 0;
    return (
      <div
        key={i}
        className="absolute left-1/2 top-1/2"
        style={{
          transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(-67px)`,
          width: isMajor ? "2px" : "1px",
          height: isMajor ? "8px" : "4px",
          backgroundColor: isDarkMode ? "rgba(255, 255, 255, 0.45)" : "rgba(9, 9, 11, 0.22)",
        }}
      />
    );
  });

  return (
    <motion.div
      id="circular-scroll-progress-container"
      initial={{ opacity: 0, x: -20, y: "-50%" }}
      animate={{
        opacity: (isFooterLanded || activeSection === "home") ? 0 : 1,
        x: (isFooterLanded || activeSection === "home") ? -40 : 0,
        y: "-50%",
      }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className={`fixed left-0 z-40 select-none hidden md:block ${
        (isFooterLanded || activeSection === "home") ? "pointer-events-none" : "pointer-events-auto"
      }`}
      style={{
        width: "150px",
        height: "150px",
        left: "-75px", // Center sits exactly on the viewport edge
        top: "50%", // Vertically centered
        filter: isDarkMode
          ? "drop-shadow(6px 4px 16px rgba(0, 0, 0, 0.75))"
          : "drop-shadow(3px 2px 12px rgba(9, 9, 11, 0.08))",
      }}
    >
      {/* Curved dial body clipped to right half */}
      <div
        className={`w-full h-full rounded-full border transition-colors duration-500 relative ${
          isDarkMode
            ? "bg-[#09090b]/95 border-zinc-800/80"
            : "bg-[#fcfcfd]/95 border-zinc-200/85"
        }`}
        style={{
          clipPath: "inset(0 0 0 50%)",
        }}
      >
        {/* Ticks and indicator dot group */}
        <div
          ref={dialRef}
          className="absolute inset-0 w-full h-full"
          style={{
            transformOrigin: "center",
            willChange: "transform",
          }}
        >
          {ticks}

          {/* Accent dot represents the physical knob indicator dot */}
          <div
            className="absolute left-1/2 top-1/2 rounded-full"
            style={{
              transform: `translate(-50%, -50%) rotate(0deg) translateY(-67px)`,
              width: "5px",
              height: "5px",
              backgroundColor: "var(--theme-color-hex, " + (activeThemeHex || "#3b82f6") + ")",
              boxShadow: `0 0 8px var(--theme-color-hex, ${activeThemeHex || "#3b82f6"})`,
            }}
          />
        </div>

        {/* Section Label: vertically oriented & static (does not rotate) */}
        <div
          className="absolute top-1/2 flex flex-col items-center justify-center"
          style={{
            left: "64%", // Positioned relative to the larger 150px container
            transform: "translate(-50%, -50%)",
            pointerEvents: "none",
          }}
        >
          <div
            className={`flex flex-col items-center justify-center gap-[3px] font-mono text-[9px] uppercase font-bold tracking-normal transition-colors duration-300 ${
              isDarkMode ? "text-zinc-200" : "text-zinc-800"
            }`}
            style={{
              textShadow: isDarkMode
                ? `0 0 6px rgba(255, 255, 255, 0.4), 0 0 12px rgba(var(--theme-color-rgb, 6,182,212), 0.5)`
                : `0 0 4px rgba(var(--theme-color-rgb, 6,182,212), 0.4)`,
            }}
          >
            {activeLabel.split("").map((char, index) => (
              <span key={index} className="leading-none select-none">
                {char}
              </span>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
