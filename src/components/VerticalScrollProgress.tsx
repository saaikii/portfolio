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
  const [imgError, setImgError] = useState(false);
  const vinylRef = useRef<HTMLDivElement | null>(null);
  const tonearmRef = useRef<SVGGElement | null>(null);
  const progressCircleRef = useRef<SVGCircleElement | null>(null);
  const percentTextRef = useRef<HTMLSpanElement | null>(null);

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
    const handleScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const scrollHeight = document.documentElement.scrollHeight || document.body.scrollHeight;
      const clientHeight = window.innerHeight || document.documentElement.clientHeight;

      const maxScroll = scrollHeight - clientHeight;
      const progress = maxScroll > 0 ? scrollTop / maxScroll : 0;

      // Update vinyl rotation
      if (vinylRef.current) {
        vinylRef.current.style.transform = `rotate(${progress * 360}deg)`;
      }

      // Update tonearm rotation (pivoting from 12deg to 34deg)
      if (tonearmRef.current) {
        const tonearmRotation = 12 + progress * 22;
        tonearmRef.current.style.transform = `rotate(${tonearmRotation}deg)`;
      }

      // Update progress ring strokeDashoffset (circumference is 138.2)
      if (progressCircleRef.current) {
        progressCircleRef.current.style.strokeDashoffset = `${138.2 * (1 - progress)}`;
      }

      // Update percentage text
      if (percentTextRef.current) {
        percentTextRef.current.innerText = `${Math.round(progress * 100)}%`;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    // Run once on mount to initialize
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <motion.div
      id="circular-scroll-progress-container"
      initial={{ opacity: 0 }}
      animate={{
        opacity: (isFooterLanded || activeSection === "home") ? 0 : 1,
      }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className={`fixed top-6 left-6 md:top-8 md:left-8 z-40 select-none hidden md:flex items-center gap-2.5 transition-colors duration-300 group cursor-pointer ${
        (isFooterLanded || activeSection === "home") ? "pointer-events-none" : "pointer-events-auto"
      } ${
        isDarkMode ? "text-white" : "text-black"
      }`}
    >
      {/* Vinyl Progress Circle Disc */}
      <div className="relative w-14 h-14 flex items-center justify-center shrink-0 transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-115 group-active:scale-95">
        <svg viewBox="0 0 48 48" className="w-full h-full -rotate-90">
          {/* Background track circle */}
          <circle
            cx="24"
            cy="24"
            r="22"
            stroke="currentColor"
            strokeWidth="2.5"
            fill="transparent"
            className="opacity-10"
          />
          {/* Glowing Progress Circle */}
          <circle
            ref={progressCircleRef}
            cx="24"
            cy="24"
            r="22"
            stroke="var(--theme-color-hex, #3b82f6)"
            strokeWidth="2.5"
            fill="transparent"
            strokeDasharray="138.2"
            strokeDashoffset="138.2"
            strokeLinecap="round"
            className="transition-all duration-75"
          />
        </svg>

        {/* Outer gloss rim overlay around vinyl */}
        <div className="absolute inset-[3px] rounded-full border border-white/5 pointer-events-none z-20" />

        {/* The Black Vinyl Disc itself inside the circle */}
        <div
          ref={vinylRef}
          className="absolute inset-[6px] rounded-full bg-radial from-zinc-800 via-zinc-950 to-black flex items-center justify-center overflow-hidden shadow-[inset_0_1px_3px_rgba(255,255,255,0.1),0_2px_5px_rgba(0,0,0,0.5)] z-10 transition-shadow duration-500 group-hover:shadow-[inset_0_1px_3px_rgba(255,255,255,0.25),0_6px_14px_rgba(0,0,0,0.7)]"
          style={{
            transformOrigin: "center",
            willChange: "transform",
          }}
        >
          {/* Concentric Vinyl grooves */}
          <div className="absolute inset-[4px] rounded-full border border-white/5 pointer-events-none opacity-40" />
          <div className="absolute inset-[9px] rounded-full border border-black/60 pointer-events-none" />
          <div className="absolute inset-[13px] rounded-full border border-white/5 pointer-events-none opacity-30" />
          <div className="absolute inset-[17px] rounded-full border border-black/60 pointer-events-none" />

          {/* Holographic light sheen reflections */}
          <div className="absolute inset-0 bg-[conic-gradient(from_0deg,transparent_0deg,rgba(255,255,255,0.12)_35deg,transparent_75deg,transparent_180deg,rgba(255,255,255,0.12)_215deg,transparent_255deg)] pointer-events-none rounded-full mix-blend-screen opacity-90" />
          <div className="absolute inset-0 bg-[conic-gradient(from_120deg,transparent_0deg,rgba(255,255,255,0.08)_25deg,transparent_55deg,transparent_180deg,rgba(255,255,255,0.08)_205deg,transparent_235deg)] pointer-events-none mix-blend-overlay rounded-full opacity-100" />

          {/* Miniature Supernatural custom center label sticker matching the hero section vinyl */}
          <div className="absolute inset-[10px] rounded-full bg-black shadow-[0_1px_3px_rgba(0,0,0,0.4)] border border-black/30 flex items-center justify-center overflow-hidden">
            {!imgError ? (
              <img
                src="/supernatural_logo.png"
                alt="Supernatural Logo"
                loading="lazy"
                className="absolute inset-0 w-full h-full object-contain z-0 rounded-full"
                onError={() => setImgError(true)}
                referrerPolicy="no-referrer"
              />
            ) : (
              <>
                {/* Colorful custom floral/disco background matching NewJeans Murakami theme */}
                <div className="absolute inset-0 bg-gradient-to-tr from-pink-400 via-yellow-200 to-cyan-400 opacity-95" />
                {/* Mini flower ring indicator */}
                <div className="absolute inset-[2px] rounded-full border border-dashed border-white/35 opacity-40" />
              </>
            )}
            
            {/* Glossy overlay layer */}
            <div className="absolute inset-0 bg-black/10 z-10 rounded-full pointer-events-none" />
            
            {/* Center Spindle Hole */}
            <div className="absolute w-1.5 h-1.5 bg-neutral-900 rounded-full z-20 shadow-[inset_0_0.5px_1px_rgba(255,255,255,0.4)]" />
          </div>
        </div>

        {/* Tonearm Assembly Overlay */}
        <svg
          viewBox="0 0 56 56"
          className="absolute inset-0 w-full h-full pointer-events-none z-30"
        >
          {/* Base / Pivot Assembly (Fixed) - Sleek brushed aluminum ring */}
          <circle
            cx="48"
            cy="8"
            r="5.5"
            fill={isDarkMode ? "#71717a" : "#cbd5e1"}
            stroke={isDarkMode ? "#cbd5e1" : "#94a3b8"}
            strokeWidth="1"
          />
          <circle
            cx="48"
            cy="8"
            r="3.5"
            fill={isDarkMode ? "#a1a1aa" : "#e2e8f0"}
            stroke={isDarkMode ? "#cbd5e1" : "#94a3b8"}
            strokeWidth="0.75"
            opacity="0.85"
          />
          <circle
            cx="48"
            cy="8"
            r="1.5"
            fill={isDarkMode ? "#d4d4d8" : "#64748b"}
          />
          <circle cx="48" cy="8" r="0.5" fill="#ffffff" className="opacity-90" />

          {/* Rotating Tonearm Group */}
          <g
            ref={tonearmRef}
            style={{
              transformOrigin: "48px 8px",
              willChange: "transform",
              transform: "rotate(12deg)",
              transition: "transform 0.15s cubic-bezier(0.16, 1, 0.3, 1)",
            }}
          >
            {/* Sleek cylindrical counterweight extending backwards */}
            <line
              x1="48"
              y1="8"
              x2="48"
              y2="1.5"
              stroke={isDarkMode ? "#a1a1aa" : "#94a3b8"}
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            {/* Elegant weighted ring */}
            <rect
              x="46.5"
              y="1"
              width="3"
              height="2"
              rx="0.4"
              fill={isDarkMode ? "#e4e4e7" : "#cbd5e1"}
              className="opacity-95"
            />

            {/* Main Tonearm Shaft: Sleek metallic straight needle with reflection layer */}
            <path
              d="M 48 8 L 44.5 32"
              fill="none"
              stroke={isDarkMode ? "#cbd5e1" : "#64748b"}
              strokeWidth="1"
              strokeLinecap="round"
            />
            {/* Glare line for metallic 3D sheen */}
            <path
              d="M 48 8 L 44.5 32"
              fill="none"
              stroke="#ffffff"
              strokeWidth="0.3"
              opacity="0.6"
              strokeLinecap="round"
            />

            {/* Modern Integrated Stylus (Ortofon Concorde inspired tapered geometry) */}
            <g transform="translate(44.5, 32) rotate(-6)">
              {/* Sleek streamlined cartridge body tapered down */}
              <path
                d="M -0.8,0 L 0.8,0 L 0.5,5.5 L -0.5,5.5 Z"
                fill={isDarkMode ? "#a1a1aa" : "#e2e8f0"}
                stroke={isDarkMode ? "#cbd5e1" : "#94a3b8"}
                strokeWidth="0.4"
              />
              {/* Highlight branding strip in the middle */}
              <rect
                x="-0.6"
                y="1.5"
                width="1.2"
                height="0.8"
                fill={isDarkMode ? "#e4e4e7" : "#cbd5e1"}
              />
              {/* Needle/stylus tip dot (sleek metallic silver/white) */}
              <circle
                cx="0"
                cy="5"
                r="0.4"
                fill="#ffffff"
              />
              {/* Curved minimalist finger lift */}
              <path
                d="M 0.6,1 C 1.8,0.8 1.8,2.2 1.3,2.8"
                fill="none"
                stroke={isDarkMode ? "#cbd5e1" : "#64748b"}
                strokeWidth="0.4"
                strokeLinecap="round"
              />
            </g>
          </g>
        </svg>
      </div>

      {/* Info labels to the right of the vinyl (only show percentage now) */}
      <div className="flex items-center leading-none select-none pr-1">
        <span
          ref={percentTextRef}
          className={`font-mono text-xs md:text-[13px] font-bold tracking-wider ${
            isDarkMode ? "text-zinc-200" : "text-zinc-800"
          }`}
        >
          0%
        </span>
      </div>
    </motion.div>
  );
};
