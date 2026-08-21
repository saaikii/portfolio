import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "motion/react";
import BlockDrift from "./GalleryTunnel";
import { isCrawlerOrAuditBot } from "../utils/isAuditBot";

interface TerminalLoaderProps {
  onComplete: () => void;
  isDarkMode?: boolean;
  themeColorHex?: string;
}

export default function TerminalLoader({
  onComplete,
  themeColorHex = "#029A00",
}: TerminalLoaderProps) {
  const [isAccelerating, setIsAccelerating] = useState(false);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number } | null>(null);
  const [isHovering, setIsHovering] = useState(false);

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
    const DURATION = 650;

    const timerId = setTimeout(() => {
      requestAnimationFrame(() => {
        onCompleteRef.current();
      });
    }, DURATION);

    return () => {
      clearTimeout(timerId);
    };
  }, [isAccelerating]);

  const handlePointerMove = (e: React.PointerEvent) => {
    setCursorPos({ x: e.clientX, y: e.clientY });
    setIsHovering(true);
  };

  const handlePointerLeave = () => {
    setIsHovering(false);
  };

  return (
    <div
      onPointerDown={handleStartAcceleration}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="fixed inset-0 z-[110] select-none overflow-hidden cursor-pointer bg-black text-white"
    >
      {/* Fullscreen Originkit Block Drift Tunnel with Synced Theme Accent */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <BlockDrift
          near="#FFFFFF"
          far={themeColorHex || "#029A00"}
          edge="#000000"
          grid={15}
          blockSize={12}
          gap={20}
          layers={12}
          density={10}
          cluster={10}
          edgeWidth={1}
          fade={1}
          shade={20}
          clearCentre={3}
          speed={isAccelerating ? 34 : 12}
          direction="front"
        />
      </div>

      {/* Floating Interactive Cursor Pill for Desktop */}
      {cursorPos && isHovering && (
        <div
          className="hidden md:block fixed pointer-events-none z-20 transition-transform duration-75 ease-out"
          style={{
            transform: `translate3d(${cursorPos.x}px, ${cursorPos.y}px, 0) translate(-50%, -50%)`,
          }}
        >
          <div
            className={`px-4 py-2 rounded-full text-xs font-mono font-medium tracking-wider uppercase transition-all duration-300 shadow-2xl backdrop-blur-md ${
              isAccelerating
                ? "bg-white text-black scale-110 shadow-[0_0_30px_rgba(255,255,255,0.7)]"
                : "bg-white/90 text-black hover:bg-white shadow-black/80"
            }`}
          >
            {isAccelerating ? "Entering..." : "Press to Start"}
          </div>
        </div>
      )}

      {/* Mobile-only touch badge (hidden on desktop to avoid duplicate UI) */}
      <div className="md:hidden absolute inset-0 z-10 flex items-center justify-center pointer-events-none px-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4 }}
          className={`font-mono font-semibold text-xs px-5 py-2.5 rounded-full tracking-widest uppercase text-center backdrop-blur-md transition-all duration-300 ${
            isAccelerating
              ? "bg-white text-black border border-white/40 scale-105 shadow-[0_0_30px_rgba(255,255,255,0.5)]"
              : "bg-white/90 text-black border border-white/20 shadow-[0_8px_32px_rgba(0,0,0,0.8)]"
          }`}
        >
          {isAccelerating ? "Entering..." : "Tap to Start"}
        </motion.div>
      </div>
    </div>
  );
}
