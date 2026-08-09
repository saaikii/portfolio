import React from "react";
import { motion } from "motion/react";

interface SleepingCatProps {
  isDarkMode: boolean;
}

export const SleepingCat: React.FC<SleepingCatProps> = ({ isDarkMode }) => {
  // Color palette based on theme: White cat for dark mode, Black cat for light mode
  const catColors = isDarkMode
    ? {
        bodyFill: "#ffffff",
        bodyShadow: "#e2e8f0",
        bodyHighlight: "#f1f5f9",
        bellyHighlight: "#fff1f2",
        tailStroke: "#ffffff",
        tailShadow: "#e2e8f0",
        headFill: "#ffffff",
        earOuter: "#ffffff",
        earInner: "#fecdd3",
        eyes: "#475569",
        nose: "#fda4af",
        blush: "#fda4af",
        whiskers: "#cbd5e1",
        zzzColor: "rgba(253, 164, 175, 0.9)",
        filter:
          "drop-shadow(0 3px 5px rgba(0,0,0,0.85)) drop-shadow(0 0 8px rgba(255,255,255,0.12))",
      }
    : {
        bodyFill: "#1e1e24", // Sleek charcoal black
        bodyShadow: "#3f3f46", // Soft dark slate fur contour
        bodyHighlight: "#27272a",
        bellyHighlight: "#27272a",
        tailStroke: "#1e1e24",
        tailShadow: "#3f3f46",
        headFill: "#1e1e24",
        earOuter: "#1e1e24",
        earInner: "#fb7185", // Vibrant pink ear interior
        eyes: "#ffffff", // Bright white sleeping eyes for contrast against black fur
        nose: "#fb7185", // Bright pink nose
        blush: "#f43f5e", // Soft pink blush
        whiskers: "#e4e4e7", // Clear silver-white whiskers
        zzzColor: "rgba(225, 29, 72, 0.9)",
        filter: "drop-shadow(0 2px 5px rgba(0,0,0,0.25))",
      };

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
          className="zzz-bubble-1 absolute text-[8px] font-bold pointer-events-none transition-colors duration-300"
          style={{ left: "4px", top: "-4px", color: catColors.zzzColor }}
        >
          z
        </span>
        <span
          className="zzz-bubble-2 absolute text-[10px] font-bold pointer-events-none transition-colors duration-300"
          style={{ left: "12px", top: "-10px", color: catColors.zzzColor }}
        >
          Z
        </span>
        <span
          className="zzz-bubble-3 absolute text-[12px] font-bold pointer-events-none transition-colors duration-300"
          style={{ left: "20px", top: "-16px", color: catColors.zzzColor }}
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
            filter: catColors.filter,
            transition: "filter 0.3s ease",
          }}
        >
          {/* Main body (Curled up ellipse) */}
          <ellipse
            cx="22"
            cy="18"
            rx="14"
            ry="10"
            fill={catColors.bodyFill}
            style={{ transition: "fill 0.3s ease" }}
          />

          {/* Soft fur shadow for three-dimensional depth */}
          <path
            d="M12 22C16 25 24 25 28 23"
            stroke={catColors.bodyShadow}
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.9"
            style={{ transition: "stroke 0.3s ease" }}
          />
          <path
            d="M26 10C30 12 34 16 33 20"
            stroke={catColors.bodyHighlight}
            strokeWidth="1.5"
            strokeLinecap="round"
            style={{ transition: "stroke 0.3s ease" }}
          />

          {/* Cute belly/body highlight detail */}
          <ellipse
            cx="17"
            cy="21"
            rx="6"
            ry="4.5"
            fill={catColors.bellyHighlight}
            opacity={isDarkMode ? 0.6 : 0.3}
            style={{ transition: "fill 0.3s ease" }}
          />

          {/* Curled tail wrapped around body */}
          <path
            d="M33 19C34.5 22 31 26 24 26C18 26 15 24 15 24"
            stroke={catColors.tailStroke}
            strokeWidth="4"
            strokeLinecap="round"
            style={{ transition: "stroke 0.3s ease" }}
          />
          {/* Soft tail shadow line */}
          <path
            d="M32 20C33.5 22.5 30 25 24 25"
            stroke={catColors.tailShadow}
            strokeWidth="1"
            strokeLinecap="round"
            fill="none"
            style={{ transition: "stroke 0.3s ease" }}
          />

          {/* Head tucked in on the left */}
          <circle
            cx="14"
            cy="14"
            r="8"
            fill={catColors.headFill}
            style={{ transition: "fill 0.3s ease" }}
          />

          {/* Left Ear */}
          <polygon
            points="7,10 11,3 13,9"
            fill={catColors.earOuter}
            style={{ transition: "fill 0.3s ease" }}
          />
          <polygon
            points="8,9 11,4 12,8"
            fill={catColors.earInner}
            style={{ transition: "fill 0.3s ease" }}
          />

          {/* Right Ear */}
          <polygon
            points="14,9 17,2 19,9"
            fill={catColors.earOuter}
            style={{ transition: "fill 0.3s ease" }}
          />
          <polygon
            points="15,8 17,3 18,8"
            fill={catColors.earInner}
            style={{ transition: "fill 0.3s ease" }}
          />

          {/* Closed Eyes */}
          <path
            d="M9 13.5C9.8 14.8 11.2 14.8 12 13.5"
            stroke={catColors.eyes}
            strokeWidth="1.2"
            strokeLinecap="round"
            fill="none"
            style={{ transition: "stroke 0.3s ease" }}
          />
          <path
            d="M16 13.5C16.8 14.8 18.2 14.8 19 13.5"
            stroke={catColors.eyes}
            strokeWidth="1.2"
            strokeLinecap="round"
            fill="none"
            style={{ transition: "stroke 0.3s ease" }}
          />

          {/* Cute pink nose */}
          <polygon
            points="13,15 14,16.5 15,15"
            fill={catColors.nose}
            style={{ transition: "fill 0.3s ease" }}
          />

          {/* Soft chubby cheek blush */}
          <circle
            cx="10"
            cy="16"
            r="1.2"
            fill={catColors.blush}
            opacity={isDarkMode ? 0.6 : 0.7}
            style={{ transition: "fill 0.3s ease" }}
          />
          <circle
            cx="17"
            cy="16"
            r="1.2"
            fill={catColors.blush}
            opacity={isDarkMode ? 0.6 : 0.7}
            style={{ transition: "fill 0.3s ease" }}
          />

          {/* Delicate whiskers */}
          <line
            x1="9"
            y1="16"
            x2="3"
            y2="15"
            stroke={catColors.whiskers}
            strokeWidth="0.8"
            style={{ transition: "stroke 0.3s ease" }}
          />
          <line
            x1="9"
            y1="17"
            x2="4"
            y2="18.5"
            stroke={catColors.whiskers}
            strokeWidth="0.8"
            style={{ transition: "stroke 0.3s ease" }}
          />
          <line
            x1="19"
            y1="16"
            x2="25"
            y2="15"
            stroke={catColors.whiskers}
            strokeWidth="0.8"
            style={{ transition: "stroke 0.3s ease" }}
          />
          <line
            x1="19"
            y1="17"
            x2="24"
            y2="18.5"
            stroke={catColors.whiskers}
            strokeWidth="0.8"
            style={{ transition: "stroke 0.3s ease" }}
          />
        </svg>
      </motion.div>
    </motion.div>
  );
};
