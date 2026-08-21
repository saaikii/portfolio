import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "motion/react";
import GalleryTunnel from "./GalleryTunnel";
import { isCrawlerOrAuditBot } from "../utils/isAuditBot";

interface TerminalLoaderProps {
  onComplete: () => void;
  isDarkMode?: boolean;
  themeColorHex?: string;
}

const FOOTER_SWATCH_COLORS = [
  "#06b6d4", // Cyan
  "#10b981", // Emerald
  "#facc15", // Daisy / Yellow
  "#a855f7", // Violet
  "#ec4899", // Rose
  "#94a3b8", // Silver
];

export default function TerminalLoader({
  onComplete,
  isDarkMode = true,
}: TerminalLoaderProps) {
  const [isAccelerating, setIsAccelerating] = useState(false);

  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  // Instantly complete for automated audit bots and search crawlers
  useEffect(() => {
    if (isCrawlerOrAuditBot()) {
      onCompleteRef.current();
    }
  }, []);

  // Handle user press/click to start accelerating into portfolio
  const handleStartAcceleration = useCallback(() => {
    if (isAccelerating) return;
    setIsAccelerating(true);
  }, [isAccelerating]);

  // Animation timer when accelerating into portfolio
  useEffect(() => {
    if (!isAccelerating) return;

    // Trigger onComplete after smooth acceleration warp
    const DURATION = 750; // 0.75s boost warp

    const timerId = setTimeout(() => {
      requestAnimationFrame(() => {
        onCompleteRef.current();
      });
    }, DURATION);

    return () => {
      clearTimeout(timerId);
    };
  }, [isAccelerating]);

  // Theme-aware styles for Light vs Dark mode
  const bgHex = isDarkMode ? "#000000" : "#f8fafc";
  const lineColorHex = isDarkMode ? "#B0B0B0" : "#475569";
  const labelFillHex = isDarkMode ? "#FFFFFF" : "#000000";
  const labelColorHex = isDarkMode ? "#000000" : "#FFFFFF";

  return (
    <div
      onPointerDown={handleStartAcceleration}
      className={`fixed inset-0 z-[110] select-none overflow-hidden cursor-pointer ${
        isDarkMode ? "bg-black text-white" : "bg-slate-50 text-slate-900"
      }`}
    >
      {/* Fullscreen Originkit Gallery Tunnel */}
      <div className="absolute inset-0 z-0">
        <GalleryTunnel
          background={bgHex}
          lineColor={lineColorHex}
          lineOpacity={isDarkMode ? 50 : 60}
          colors={FOOTER_SWATCH_COLORS}
          grid={4}
          speed={100}
          boost={450}
          fade={100}
          label={true}
          labelText={isAccelerating ? "Entering..." : "Press to Start"}
          labelFill={labelFillHex}
          labelColor={labelColorHex}
          labelFont={{
            fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
            fontSize: 13,
            fontWeight: 500,
          }}
          isBoosted={isAccelerating}
          onPressedChange={(pressed) => {
            if (pressed) handleStartAcceleration();
          }}
        />
      </div>

      {/* Readable center text badge for Mobile / Touch screens */}
      <div className="md:hidden absolute inset-0 z-10 flex items-center justify-center pointer-events-none px-4">
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3 }}
          className={`font-sans font-medium text-xs sm:text-sm px-6 py-3 rounded-full tracking-wider uppercase text-center ${
            isDarkMode
              ? "bg-white text-black border border-white/20 shadow-[0_8px_32px_rgba(0,0,0,0.8)]"
              : "bg-black text-white border border-black/20 shadow-[0_8px_32px_rgba(0,0,0,0.15)]"
          }`}
        >
          {isAccelerating ? "Entering..." : "Press to Start"}
        </motion.div>
      </div>
    </div>
  );
}
