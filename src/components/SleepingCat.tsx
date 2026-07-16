import React from "react";
import { motion } from "motion/react";

interface SleepingCatProps {
  isDarkMode: boolean;
}

export const SleepingCat: React.FC<SleepingCatProps> = ({
  isDarkMode,
}) => {
  return (
    <div
      className="sleeping-cat-wrapper absolute pointer-events-none select-none overflow-visible z-[9999]"
      style={{
        top: "0%", // Align to the absolute top of the letter container
        left: "65%", // Position near the slanted top-right of italic "l"
        transform: "translate(-50%, -100%)", // Center horizontally and offset completely above the top edge
        overflow: "visible",
      }}
    >
      <motion.div
        className="flex flex-col items-center justify-end overflow-visible"
        // Gentle breathing float animation
        animate={{
          y: [0, -1.8, 0],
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
              background-position: -64px -96px;
            }
            50.0001%, 100% {
              background-position: -96px -96px;
            }
          }
          .oneko-pixel-cat {
            image-rendering: pixelated;
            image-rendering: crisp-edges;
            background-image: url('https://cdn.jsdelivr.net/gh/adryd325/oneko.js@14bab15a755d0e35cd4ae19c931d96d306f99f42/oneko.gif');
            background-size: 256px 128px;
            width: 32px;
            height: 32px;
            animation: oneko-sleep 1.2s infinite steps(1);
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
    </div>
  );
};


