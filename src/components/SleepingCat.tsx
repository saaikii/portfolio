import React from "react";
import { motion } from "motion/react";

interface SleepingCatProps {
  isDarkMode: boolean;
}

export const SleepingCat: React.FC<SleepingCatProps> = ({ isDarkMode }) => {
  return (
    <motion.div
      className="sleeping-cat-wrapper absolute pointer-events-none select-none overflow-visible z-[9999]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      style={{
        top: "9px", // Sits perfectly on the top edge of the music player block without any airspace below it
        left: "75%", // Positioned on the flat top surface on the right side of the block
        transform: "translate(-50%, -100%)",
        width: "48px",
        height: "36px",
        overflow: "visible",
      }}
    >
      <motion.div
        className="relative w-full h-full flex flex-col items-center justify-end overflow-visible"
        animate={{
          y: [0, -1.5, 0],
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
          className="zzz-bubble-1 absolute text-[8px] font-bold text-rose-300/90 pointer-events-none"
          style={{ left: "4px", top: "-4px" }}
        >
          z
        </span>
        <span
          className="zzz-bubble-2 absolute text-[10px] font-bold text-rose-300/90 pointer-events-none"
          style={{ left: "12px", top: "-10px" }}
        >
          Z
        </span>
        <span
          className="zzz-bubble-3 absolute text-[12px] font-bold text-rose-300/90 pointer-events-none"
          style={{ left: "20px", top: "-16px" }}
        >
          Z
        </span>

        {/* High-fidelity self-contained SVG Sleeping White Cat */}
        <svg
          width="44"
          height="32"
          viewBox="0 0 44 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{
            filter: isDarkMode
              ? "drop-shadow(0 3px 5px rgba(0,0,0,0.85)) drop-shadow(0 0 8px rgba(255,255,255,0.12))"
              : "drop-shadow(0 2px 4px rgba(0,0,0,0.12))",
          }}
        >
          {/* Main body (Curled up ellipse) - Fluffy White */}
          <ellipse cx="22" cy="18" rx="14" ry="10" fill="#ffffff" />
          
          {/* Soft silver fur shadow for three-dimensional depth */}
          <path
            d="M12 22C16 25 24 25 28 23"
            stroke="#e2e8f0"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.9"
          />
          <path
            d="M26 10C30 12 34 16 33 20"
            stroke="#f1f5f9"
            strokeWidth="1.5"
            strokeLinecap="round"
          />

          {/* Cute pink/rose details on the body */}
          <ellipse cx="17" cy="21" rx="6" ry="4.5" fill="#fff1f2" opacity="0.6" />

          {/* Curled tail wrapped around body */}
          <path
            d="M33 19C34.5 22 31 26 24 26C18 26 15 24 15 24"
            stroke="#ffffff"
            strokeWidth="4"
            strokeLinecap="round"
          />
          {/* Soft tail shadow line */}
          <path
            d="M32 20C33.5 22.5 30 25 24 25"
            stroke="#e2e8f0"
            strokeWidth="1"
            strokeLinecap="round"
            fill="none"
          />

          {/* Head tucked in on the left - White */}
          <circle cx="14" cy="14" r="8" fill="#ffffff" />

          {/* Left Ear */}
          <polygon points="7,10 11,3 13,9" fill="#ffffff" />
          <polygon points="8,9 11,4 12,8" fill="#fecdd3" />

          {/* Right Ear */}
          <polygon points="14,9 17,2 19,9" fill="#ffffff" />
          <polygon points="15,8 17,3 18,8" fill="#fecdd3" />

          {/* Closed Eyes (soft charcoal sleeping curves) */}
          <path
            d="M9 13.5C9.8 14.8 11.2 14.8 12 13.5"
            stroke="#475569"
            strokeWidth="1.2"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M16 13.5C16.8 14.8 18.2 14.8 19 13.5"
            stroke="#475569"
            strokeWidth="1.2"
            strokeLinecap="round"
            fill="none"
          />

          {/* Cute pink nose */}
          <polygon points="13,15 14,16.5 15,15" fill="#fda4af" />
          
          {/* Soft chubby cheek blush */}
          <circle cx="10" cy="16" r="1.2" fill="#fda4af" opacity="0.6" />
          <circle cx="17" cy="16" r="1.2" fill="#fda4af" opacity="0.6" />

          {/* Delicate silver whiskers */}
          <line x1="9" y1="16" x2="3" y2="15" stroke="#cbd5e1" strokeWidth="0.8" />
          <line x1="9" y1="17" x2="4" y2="18.5" stroke="#cbd5e1" strokeWidth="0.8" />
          <line x1="19" y1="16" x2="25" y2="15" stroke="#cbd5e1" strokeWidth="0.8" />
          <line x1="19" y1="17" x2="24" y2="18.5" stroke="#cbd5e1" strokeWidth="0.8" />
        </svg>
      </motion.div>
    </motion.div>
  );
};
