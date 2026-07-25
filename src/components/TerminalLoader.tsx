import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";

interface TerminalLoaderProps {
  onComplete: () => void;
  setProgress: React.Dispatch<React.SetStateAction<number>>;
  themeHex?: string;
  isDarkMode?: boolean;
  currentLang?: string;
}

export default function TerminalLoader({
  onComplete,
  setProgress,
  isDarkMode = true,
}: TerminalLoaderProps) {
  const [displayProgress, setDisplayProgress] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const onCompleteRef = useRef(onComplete);
  const setProgressRef = useRef(setProgress);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    setProgressRef.current = setProgress;
  }, [setProgress]);

  // Smooth numerical counter animation from 0 to 100
  useEffect(() => {
    let animationFrameId: number;
    let startTime: number | null = null;
    const DURATION = 1500; // 1.5s smooth duration

    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progressRatio = Math.min(elapsed / DURATION, 1);
      
      // Smooth cubic-bezier-like easing curve
      const easedProgress = Math.round(
        (progressRatio < 0.5
          ? 2 * progressRatio * progressRatio
          : 1 - Math.pow(-2 * progressRatio + 2, 2) / 2) * 100
      );

      setDisplayProgress(easedProgress);
      setProgressRef.current(easedProgress);

      if (progressRatio < 1) {
        animationFrameId = requestAnimationFrame(step);
      } else {
        setIsFinished(true);
        setTimeout(() => {
          onCompleteRef.current();
        }, 80);
      }
    };

    animationFrameId = requestAnimationFrame(step);

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, []);

  // Pure high-contrast bar fill color (White for dark mode, Dark Zinc for light mode)
  const barFillColor = isDarkMode ? "#ffffff" : "#18181b";

  return (
    <AnimatePresence>
      {!isFinished && (
        <motion.div
          key="minimalist-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className={`fixed inset-0 z-[110] flex items-center justify-center p-6 sm:p-10 font-mono select-none overflow-hidden transition-colors duration-300 ${
            isDarkMode ? "bg-[#09090b] text-zinc-100" : "bg-[#fafafa] text-zinc-900"
          }`}
        >
          {/* Center Stage: Pure Percentage & Progress Bar */}
          <div className="relative z-10 flex flex-col items-center justify-center w-full max-w-sm sm:max-w-md mx-auto text-center space-y-6 sm:space-y-8 p-8">
            {/* Numerical Display Counter */}
            <div className="relative flex items-baseline justify-center">
              <span className="font-sans font-extralight text-7xl sm:text-8xl md:text-9xl leading-none tracking-tighter tabular-nums select-none">
                {String(displayProgress).padStart(3, "0")}
              </span>
              <span className="font-mono text-lg sm:text-2xl font-light opacity-40 ml-2">
                %
              </span>
            </div>

            {/* Progress Bar */}
            <div className="w-full">
              <div
                className={`relative w-full h-[2px] rounded-full overflow-hidden ${
                  isDarkMode ? "bg-zinc-800/80" : "bg-zinc-200"
                }`}
              >
                <motion.div
                  className="absolute top-0 left-0 bottom-0 rounded-full"
                  style={{
                    width: `${displayProgress}%`,
                    backgroundColor: barFillColor,
                  }}
                  transition={{ ease: "linear", duration: 0.05 }}
                />
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
