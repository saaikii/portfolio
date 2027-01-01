import React from "react";
import { motion } from "motion/react";

interface PixelBackToTopButtonProps {
  onClick: () => void;
  isDarkMode: boolean;
  isBloodMoonActive: boolean;
}

// Pointed upward pixel-art crest/gable silhouette (distinct from the nav button's scalloped octagon).
// ViewBox 28x29 at 2px per unit leaves exact room for the +2,+2 offset drop shadow with zero clipping.
const OUTER_CREST_PATH =
  "M12,2 h2 v1 h1 v1 h1 v1 h1 v1 h1 v1 h1 v1 h1 v1 h1 v1 h1 v1 h1 v1 h1 v11 h-1 v1 h-1 v1 h-18 v-1 h-1 v-1 h-1 v-11 h1 v-1 h1 v-1 h1 v-1 h1 v-1 h1 v-1 h1 v-1 h1 v-1 h1 v-1 h1 v-1 h1 v-1 z";

const INNER_CREST_PATH =
  "M12,3 h2 v1 h1 v1 h1 v1 h1 v1 h1 v1 h1 v1 h1 v1 h1 v1 h1 v1 h1 v11 h-1 v1 h-18 v-1 h-1 v-11 h1 v-1 h1 v-1 h1 v-1 h1 v-1 h1 v-1 h1 v-1 h1 v-1 h1 v-1 h1 v-1 z";

// Crisp 16-bit upward arrow centered inside the crest chamber (symmetric around x = 13)
const PIXEL_ARROW_PATH =
  "M12,10 h2 v1 h1 v1 h1 v1 h1 v1 h-3 v6 h-2 v-6 h-3 v-1 h1 v-1 h1 v-1 h1 z";

export const PixelBackToTopButton: React.FC<PixelBackToTopButtonProps> = ({
  onClick,
  isDarkMode,
  isBloodMoonActive,
}) => {
  const palette = isBloodMoonActive
    ? isDarkMode
      ? {
          bg: "#120407",
          bgHover: "#24080e",
          border: "#b91c1c",
          shadow: "#450a0a",
          arrow: "#fee2e2",
          arrowShadow: "#7f1d1d",
        }
      : {
          bg: "#fff8f8",
          bgHover: "#fee2e2",
          border: "#b91c1c",
          shadow: "#7f1d1d",
          arrow: "#7f1d1d",
          arrowShadow: "#fca5a5",
        }
    : isDarkMode
      ? {
          bg: "#111115",
          bgHover: "#1e1e26",
          border: "#3f3f46",
          shadow: "#000000",
          arrow: "#f4f4f5",
          arrowShadow: "#000000",
        }
      : {
          bg: "#fafafa",
          bgHover: "#e4e4e7",
          border: "#27272a",
          shadow: "#18181b",
          arrow: "#18181b",
          arrowShadow: "#d4d4d8",
        };

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, scale: 0.85, y: 18 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.85, y: 18 }}
      whileHover={{ y: -2 }}
      whileTap={{ x: 1, y: 1 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      onClick={onClick}
      aria-label="Scroll to top"
      className="group fixed bottom-5 left-5 sm:bottom-6 sm:left-6 md:bottom-8 md:left-8 z-50 w-[52px] h-[54px] md:w-[56px] md:h-[58px] p-0 bg-transparent border-0 cursor-pointer focus:outline-none select-none"
    >
      <svg
        viewBox="0 0 28 29"
        shapeRendering="crispEdges"
        className="w-full h-full block overflow-visible"
        aria-hidden="true"
      >
        {/* Unified offset pixel drop shadow */}
        <path
          d={OUTER_CREST_PATH}
          transform="translate(2, 2)"
          fill={palette.shadow}
        />

        {/* Crisp 1-unit (2px) outer pixel border */}
        <path d={OUTER_CREST_PATH} fill={palette.border} />

        {/* Solid interior chamber */}
        <path
          d={INNER_CREST_PATH}
          fill={palette.bg}
          className="transition-colors duration-150 group-hover:hidden"
        />
        <path
          d={INNER_CREST_PATH}
          fill={palette.bgHover}
          className="hidden group-hover:block"
        />

        {/* Upward-pointing 16-bit pixel arrow with subtle hover lift */}
        <g className="transition-transform duration-150 ease-out group-hover:-translate-y-[1px]">
          <path
            d={PIXEL_ARROW_PATH}
            transform="translate(1, 1)"
            fill={palette.arrowShadow}
            opacity={0.45}
          />
          <path d={PIXEL_ARROW_PATH} fill={palette.arrow} />
        </g>
      </svg>
    </motion.button>
  );
};
