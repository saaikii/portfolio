import React from "react";
import { motion } from "motion/react";

interface SleepingCatProps {
  isDarkMode: boolean;
}

export const SleepingCat: React.FC<SleepingCatProps> = ({
  isDarkMode,
}) => {
  const [isMobile, setIsMobile] = React.useState(true);

  React.useEffect(() => {
    // Check if matching mobile screens (less than 640px wide)
    const mediaQuery = window.matchMedia("(min-width: 640px)");
    setIsMobile(!mediaQuery.matches);

    const listener = (e: MediaQueryListEvent) => {
      setIsMobile(!e.matches);
    };

    mediaQuery.addEventListener("change", listener);
    return () => mediaQuery.removeEventListener("change", listener);
  }, []);

  // Completely omit rendering on mobile screens
  if (isMobile) {
    return null;
  }

  return (
    <motion.div
      className="absolute pointer-events-none select-none overflow-visible z-[9999] flex flex-col items-center justify-end"
      style={{
        top: "9%",
        left: "67%",
        transform: "translate(-50%, -100%)",
      }}
      // Gentle breathing float
      animate={{
        y: [0, -0.6, 0],
      }}
      transition={{
        duration: 3.2,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    >
      {/* Self-contained styling for the crisp retro pixel cat sprite sheet */}
      <style>{`
        @keyframes oneko-sleep {
          0%, 50% {
            background-position: -64px 0px;
          }
          50.0001%, 100% {
            background-position: -64px -32px;
          }
        }
        .oneko-pixel-cat {
          image-rendering: pixelated;
          image-rendering: crisp-edges;
          background-image: url('https://cdn.jsdelivr.net/gh/adryd325/oneko.js@14bab15a755d0e35cd4ae19c931d96d306f99f42/oneko.gif');
          background-size: 256px 128px;
          width: 32px;
          height: 32px;
          animation: oneko-sleep 1s infinite steps(1);
        }
      `}</style>

      {/* The Oneko sleeping sprite scaled responsively & slightly smaller */}
      <div
        className="oneko-pixel-cat scale-[0.75] sm:scale-[0.9] md:scale-[1.1] lg:scale-[1.3]"
        style={{
          filter: isDarkMode
            ? "drop-shadow(0 2px 3px rgba(0,0,0,0.85)) drop-shadow(0 0 4px rgba(255,255,255,0.08))"
            : "drop-shadow(0 1px 2px rgba(0,0,0,0.12))",
          transformOrigin: "bottom center",
        }}
      />
    </motion.div>
  );
};

