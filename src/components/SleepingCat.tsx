import React from "react";
import { motion } from "motion/react";

interface SleepingCatProps {
  isDarkMode: boolean;
}

export const SleepingCat: React.FC<SleepingCatProps> = ({ isDarkMode }) => {
  return (
    <div
      className="sleeping-cat-wrapper absolute pointer-events-none select-none overflow-visible z-[9999]"
      style={{
        top: "8%", // Slightly adjusted to sit exactly on the top edge of the letter
        left: "70%", // Slanted top-right tip of italic 'l'
        transform: "translate(-50%, -100%)",
        width: "48px",
        height: "36px",
        overflow: "visible",
      }}
    >
      <motion.div
        className="relative w-full h-full flex flex-col items-center justify-end overflow-visible"
        animate={{
          y: [0, -2, 0],
        }}
        transition={{
          duration: 3.5,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        {/* Floating "Zzz" animation */}
        <style>{`
          @keyframes float-zzz {
            0% {
              transform: translate(0, 0) scale(0.6);
              opacity: 0;
            }
            20% {
              opacity: 0.8;
            }
            80% {
              opacity: 0.8;
            }
            100% {
              transform: translate(8px, -24px) scale(1);
              opacity: 0;
            }
          }
          .zzz-bubble-1 {
            animation: float-zzz 3.5s infinite ease-in-out;
            animation-delay: 0s;
          }
          .zzz-bubble-2 {
            animation: float-zzz 3.5s infinite ease-in-out;
            animation-delay: 1.2s;
          }
          .zzz-bubble-3 {
            animation: float-zzz 3.5s infinite ease-in-out;
            animation-delay: 2.4s;
          }
        `}</style>

        {/* Floating Zzz's positioned above cat's head (on the left side) */}
        <span
          className="zzz-bubble-1 absolute text-[8px] font-bold text-orange-400/80 pointer-events-none"
          style={{ left: "4px", top: "-4px" }}
        >
          z
        </span>
        <span
          className="zzz-bubble-2 absolute text-[10px] font-bold text-orange-400/80 pointer-events-none"
          style={{ left: "12px", top: "-10px" }}
        >
          Z
        </span>
        <span
          className="zzz-bubble-3 absolute text-[12px] font-bold text-orange-400/80 pointer-events-none"
          style={{ left: "20px", top: "-16px" }}
        >
          Z
        </span>

        {/* High-fidelity self-contained SVG Sleeping Cat */}
        <svg
          width="44"
          height="32"
          viewBox="0 0 44 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{
            filter: isDarkMode
              ? "drop-shadow(0 3px 5px rgba(0,0,0,0.95)) drop-shadow(0 0 8px rgba(251,146,60,0.2))"
              : "drop-shadow(0 2px 4px rgba(0,0,0,0.18))",
          }}
        >
          {/* Main body (Curled up ellipse) */}
          <ellipse cx="22" cy="18" rx="14" ry="10" fill="#fb923c" />
          
          {/* Back fur details / Tabby stripes */}
          <path
            d="M22 8C23.5 10 24 14 23 17"
            stroke="#ea580c"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M28 10C29.5 12 29.5 15 28.5 17"
            stroke="#ea580c"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M16 9C17 11 17 14 16.5 16"
            stroke="#ea580c"
            strokeWidth="1.5"
            strokeLinecap="round"
          />

          {/* Cozy white underbelly patch */}
          <ellipse cx="15" cy="22" rx="6" ry="4" fill="#ffedd5" />

          {/* Curled tail wrapped around body */}
          <path
            d="M33 19C34.5 22 31 26 24 26C18 26 15 24 15 24"
            stroke="#fb923c"
            strokeWidth="4"
            strokeLinecap="round"
          />
          {/* Tail tip white accent */}
          <path
            d="M33 19C34.5 22 33 24 30 25"
            stroke="#ffedd5"
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          {/* Head tucked in on the left */}
          <circle cx="14" cy="14" r="8" fill="#fb923c" />

          {/* Left Ear */}
          <polygon points="7,10 11,3 13,9" fill="#ea580c" />
          <polygon points="8,9 11,4 12,8" fill="#ffedd5" />

          {/* Right Ear */}
          <polygon points="14,9 17,2 19,9" fill="#ea580c" />
          <polygon points="15,8 17,3 18,8" fill="#ffedd5" />

          {/* Closed Eyes (sleeping curves) */}
          <path
            d="M9 14C10 15.5 11 15.5 12 14"
            stroke="#7c2d12"
            strokeWidth="1.5"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M15 14C16 15.5 17 15.5 18 14"
            stroke="#7c2d12"
            strokeWidth="1.5"
            strokeLinecap="round"
            fill="none"
          />

          {/* Cute pink nose */}
          <polygon points="13,16 14,17.5 15,16" fill="#fda4af" />
          
          {/* Soft chubby cheeks */}
          <circle cx="10" cy="16" r="1.5" fill="#fecdd3" opacity="0.6" />
          <circle cx="17" cy="16" r="1.5" fill="#fecdd3" opacity="0.6" />
        </svg>
      </motion.div>
    </div>
  );
};
