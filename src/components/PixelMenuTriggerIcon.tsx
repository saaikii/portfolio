import React, { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";

interface PixelMenuTriggerIconProps {
  isOpen: boolean;
  className?: string;
}

// Quantized stepped easing matching CurvedMenu's 8-bit/16-bit animation cadence
const pixelSteps = (count: number) => (t: number) =>
  Math.min(1, Math.floor(t * count) / count);

export const PixelMenuTriggerIcon: React.FC<PixelMenuTriggerIconProps> = ({
  isOpen,
  className = "w-[26px] h-[26px] md:w-[28px] md:h-[28px]",
}) => {
  const [toggleBurstKey, setToggleBurstKey] = useState(0);
  const didMountRef = useRef(false);

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    setToggleBurstKey((prev) => prev + 1);
  }, [isOpen]);

  return (
    <motion.svg
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={`relative z-10 overflow-visible select-none ${className}`}
      aria-hidden="true"
      initial={false}
      animate={{
        scale: isOpen ? [1, 0.9, 1] : [1, 0.92, 1],
      }}
      transition={{ duration: 0.22, ease: pixelSteps(3) }}
    >
      {/* Subtle 16-bit corner dither flash on toggle */}
      {toggleBurstKey > 0 && (
        <motion.g
          key={toggleBurstKey}
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.75, 0] }}
          transition={{ duration: 0.28, ease: pixelSteps(3) }}
          style={{ color: "var(--theme-color-hex, #3b82f6)" }}
        >
          <rect x="0" y="0" width="1" height="1" fill="currentColor" />
          <rect x="15" y="0" width="1" height="1" fill="currentColor" />
          <rect x="0" y="15" width="1" height="1" fill="currentColor" />
          <rect x="15" y="15" width="1" height="1" fill="currentColor" />
        </motion.g>
      )}

      {/* Subtle ambient 16-bit corner frame pips */}
      <g fill="currentColor" opacity={0.22}>
        <rect x="1" y="1" width="1" height="1" />
        <rect x="14" y="1" width="1" height="1" />
        <rect x="1" y="14" width="1" height="1" />
        <rect x="14" y="14" width="1" height="1" />
      </g>

      {/* CLOSED STATE: 16-bit Stepped Menu Bars with 1px drop-shadow */}
      <g>
        {/* Top bar */}
        <motion.g
          initial={false}
          animate={isOpen ? { x: 4, opacity: 0 } : { x: 0, opacity: 1 }}
          transition={{
            duration: 0.22,
            ease: pixelSteps(4),
            delay: isOpen ? 0 : 0.06,
          }}
        >
          <rect x="3" y="5" width="12" height="1" fill="currentColor" opacity={0.22} />
          <rect x="2" y="3" width="12" height="2" fill="currentColor" />
        </motion.g>

        {/* Middle bar (recessed staircase silhouette matching CurvedMenu) */}
        <motion.g
          initial={false}
          animate={isOpen ? { x: 6, opacity: 0 } : { x: 0, opacity: 1 }}
          transition={{
            duration: 0.2,
            ease: pixelSteps(4),
            delay: isOpen ? 0.03 : 0.09,
          }}
        >
          <rect x="6" y="9" width="9" height="1" fill="currentColor" opacity={0.22} />
          <rect x="5" y="7" width="9" height="2" fill="currentColor" />
        </motion.g>

        {/* Bottom bar */}
        <motion.g
          initial={false}
          animate={isOpen ? { x: -4, opacity: 0 } : { x: 0, opacity: 1 }}
          transition={{
            duration: 0.22,
            ease: pixelSteps(4),
            delay: isOpen ? 0 : 0.06,
          }}
        >
          <rect x="3" y="13" width="12" height="1" fill="currentColor" opacity={0.22} />
          <rect x="2" y="11" width="12" height="2" fill="currentColor" />
        </motion.g>
      </g>

      {/* OPEN STATE: Crisp 16-bit Orthogonal Pixel 'X' */}
      <g>
        {/* Top-left leg */}
        <motion.g
          initial={false}
          animate={
            isOpen
              ? { x: 0, y: 0, opacity: 1 }
              : { x: -2, y: -2, opacity: 0 }
          }
          transition={{
            duration: 0.24,
            ease: pixelSteps(4),
            delay: isOpen ? 0.05 : 0,
          }}
        >
          {/* 1px 16-bit shadow */}
          <g fill="currentColor" opacity={0.22} transform="translate(1, 1)">
            <rect x="2" y="2" width="2" height="2" />
            <rect x="4" y="3" width="1" height="2" />
            <rect x="5" y="4" width="1" height="2" />
          </g>
          <rect x="2" y="2" width="2" height="2" fill="currentColor" />
          <rect x="3" y="3" width="2" height="2" fill="currentColor" />
          <rect x="4" y="4" width="2" height="2" fill="currentColor" />
        </motion.g>

        {/* Top-right leg */}
        <motion.g
          initial={false}
          animate={
            isOpen
              ? { x: 0, y: 0, opacity: 1 }
              : { x: 2, y: -2, opacity: 0 }
          }
          transition={{
            duration: 0.24,
            ease: pixelSteps(4),
            delay: isOpen ? 0.05 : 0,
          }}
        >
          <g fill="currentColor" opacity={0.22} transform="translate(1, 1)">
            <rect x="12" y="2" width="2" height="2" />
            <rect x="11" y="3" width="1" height="2" />
            <rect x="10" y="4" width="1" height="2" />
          </g>
          <rect x="12" y="2" width="2" height="2" fill="currentColor" />
          <rect x="11" y="3" width="2" height="2" fill="currentColor" />
          <rect x="10" y="4" width="2" height="2" fill="currentColor" />
        </motion.g>

        {/* Bottom-left leg */}
        <motion.g
          initial={false}
          animate={
            isOpen
              ? { x: 0, y: 0, opacity: 1 }
              : { x: -2, y: 2, opacity: 0 }
          }
          transition={{
            duration: 0.24,
            ease: pixelSteps(4),
            delay: isOpen ? 0.07 : 0,
          }}
        >
          <g fill="currentColor" opacity={0.22} transform="translate(1, 1)">
            <rect x="2" y="12" width="2" height="2" />
            <rect x="3" y="11" width="2" height="2" />
            <rect x="4" y="10" width="2" height="2" />
          </g>
          <rect x="2" y="12" width="2" height="2" fill="currentColor" />
          <rect x="3" y="11" width="2" height="2" fill="currentColor" />
          <rect x="4" y="10" width="2" height="2" fill="currentColor" />
        </motion.g>

        {/* Bottom-right leg */}
        <motion.g
          initial={false}
          animate={
            isOpen
              ? { x: 0, y: 0, opacity: 1 }
              : { x: 2, y: 2, opacity: 0 }
          }
          transition={{
            duration: 0.24,
            ease: pixelSteps(4),
            delay: isOpen ? 0.07 : 0,
          }}
        >
          <g fill="currentColor" opacity={0.22} transform="translate(1, 1)">
            <rect x="12" y="12" width="2" height="2" />
            <rect x="11" y="11" width="2" height="2" />
            <rect x="10" y="10" width="2" height="2" />
          </g>
          <rect x="12" y="12" width="2" height="2" fill="currentColor" />
          <rect x="11" y="11" width="2" height="2" fill="currentColor" />
          <rect x="10" y="10" width="2" height="2" fill="currentColor" />
        </motion.g>

        {/* Center bridge surrounding the accent core */}
        <motion.g
          initial={false}
          animate={isOpen ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.5 }}
          style={{ transformOrigin: "8px 8px" }}
          transition={{
            duration: 0.2,
            ease: pixelSteps(3),
            delay: isOpen ? 0.08 : 0,
          }}
        >
          <rect x="6" y="6" width="4" height="4" fill="currentColor" />
        </motion.g>
      </g>

      {/* Persistent 16-bit Theme Accent Pixel Cursor (steps from menu caret x=2 to X-core x=7) */}
      <motion.g
        initial={false}
        animate={{ x: isOpen ? 5 : 0 }}
        transition={{ duration: 0.26, ease: pixelSteps(5) }}
      >
        <rect x="3" y="9" width="2" height="1" fill="currentColor" opacity={0.24} />
        <rect
          x="2"
          y="7"
          width="2"
          height="2"
          style={{ fill: "var(--theme-color-hex, #3b82f6)" }}
        />
        {/* Crisp 1px top-left 16-bit specular pixel highlight */}
        <rect x="2" y="7" width="1" height="1" fill="#ffffff" opacity={0.45} />
      </motion.g>
    </motion.svg>
  );
};
