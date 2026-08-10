import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import GalleryTunnel from "./GalleryTunnel";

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
}: TerminalLoaderProps) {
  const [isAccelerating, setIsAccelerating] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  // Handle user press/click to start accelerating into portfolio
  const handleStartAcceleration = useCallback(() => {
    if (isAccelerating) return;
    setIsAccelerating(true);
  }, [isAccelerating]);

  // Animation timer when accelerating into portfolio
  useEffect(() => {
    if (!isAccelerating) return;

    let timerId: NodeJS.Timeout;
    const DURATION = 900; // 0.9s boost warp

    timerId = setTimeout(() => {
      setIsFinished(true);
      requestAnimationFrame(() => {
        onCompleteRef.current();
      });
    }, DURATION);

    return () => {
      if (timerId) clearTimeout(timerId);
    };
  }, [isAccelerating]);

  return (
    <AnimatePresence>
      {!isFinished && (
        <motion.div
          key="tunnel-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
          onPointerDown={handleStartAcceleration}
          className="fixed inset-0 z-[110] select-none overflow-hidden bg-black text-white cursor-pointer"
        >
          {/* Fullscreen Originkit Gallery Tunnel */}
          <div className="absolute inset-0 z-0">
            <GalleryTunnel
              background="#000000"
              lineColor="#B0B0B0"
              lineOpacity={50}
              colors={FOOTER_SWATCH_COLORS}
              grid={4}
              speed={100}
              boost={500}
              fade={100}
              label={true}
              labelText={isAccelerating ? "Entering..." : "Press to Start"}
              labelFill="#FFFFFF"
              labelColor="#000000"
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
              className="bg-white text-black font-sans font-medium text-xs sm:text-sm px-6 py-3 rounded-full shadow-[0_8px_32px_rgba(0,0,0,0.8)] border border-white/20 tracking-wider uppercase text-center"
            >
              {isAccelerating ? "Entering..." : "Press to Start"}
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
