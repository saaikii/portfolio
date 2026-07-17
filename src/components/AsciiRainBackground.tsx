import React, { useEffect, useRef } from "react";
import { getPrecalculatedColors } from "../utils/rainbow";

interface AsciiRainBackgroundProps {
  isDarkMode: boolean;
  themeColorRgb?: [number, number, number];
  isRainbow?: boolean;
}

export const AsciiRainBackground: React.FC<AsciiRainBackgroundProps> = ({ isDarkMode, themeColorRgb, isRainbow }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Use a ref to keep the active theme color synced to avoid resetting requestAnimationFrame
  const themeColorRef = useRef(themeColorRgb);
  useEffect(() => {
    themeColorRef.current = themeColorRgb;
  }, [themeColorRgb]);

  const isRainbowRef = useRef(isRainbow);
  useEffect(() => {
    isRainbowRef.current = isRainbow;
  }, [isRainbow]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    // Characters array to choose from
    const chars = "10<>[]{}@#$%&*+-=/\\?!~:;".split("");
    const fontSize = 14;
    const colSpacing = 48; // Spaced out columns so there are far fewer lines of rain (reduced density)
    let columns = Math.ceil(width / colSpacing);

    // Drops coordinates in pixels
    let dropsY: number[] = Array(columns).fill(0).map(() => Math.random() * -300 - 100);
    let speeds: number[] = Array(columns).fill(0).map(() => 0.65 + Math.random() * 0.9);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
      const newColumns = Math.ceil(width / colSpacing);
      if (newColumns > columns) {
        // Expand drops array
        const diff = newColumns - columns;
        for (let i = 0; i < diff; i++) {
          dropsY.push(Math.random() * -300 - 100);
          speeds.push(0.65 + Math.random() * 0.9);
        }
      } else if (newColumns < columns) {
        // Shrink drops array
        dropsY = dropsY.slice(0, newColumns);
        speeds = speeds.slice(0, newColumns);
      }
      columns = newColumns;
    };

    window.addEventListener("resize", handleResize);

    let lastDrawTime = 0;
    const fpsInterval = 1000 / 30; // Cap at 30 FPS for extreme performance saving (up to 75% fewer GPU operations)

    const draw = (timestamp: number) => {
      animationFrameId = requestAnimationFrame(draw);

      if (!lastDrawTime) {
        lastDrawTime = timestamp;
      }
      const elapsed = timestamp - lastDrawTime;

      // Throttle draw calls
      if (elapsed < fpsInterval) return;
      lastDrawTime = timestamp - (elapsed % fpsInterval);

      // Clear layout completely on each frame to guarantee zero trailing vertical line artifacts
      ctx.clearRect(0, 0, width, height);

      ctx.font = `${fontSize}px monospace`;

      const trailLength = 12; // Reduced slightly from 16 to 12 to reduce inner loop canvas draw calls by 25%
      let activeColor = themeColorRef.current;
      if (isRainbowRef.current) {
        const hue = (timestamp / 33.333) % 360; // Smooth 12s cycle exact phase-sync
        activeColor = getPrecalculatedColors(hue).rgb;
      }

      // Physics speed multiplier normalized to standard 60fps (16.67ms per frame)
      // Since we run at 30fps, elapsed is ~33.3ms, so physics speed multiplier is ~2.0
      const physicsMultiplier = Math.min(4.0, elapsed / 16.67);

      for (let i = 0; i < columns; i++) {
        const headY = dropsY[i];

        // Draw the complete trail smoothly matching sub-pixel rendering positions
        for (let j = 0; j < trailLength; j++) {
          const y = headY - j * fontSize;
          const x = i * colSpacing;

          if (y > -fontSize && y < height + fontSize) {
            // Get slightly changing character indexed by grid cell and time
            const gridRow = Math.floor(y / fontSize);
            const charIndex = Math.abs(gridRow + i * 17 + Math.floor(timestamp / 350)) % chars.length;
            const text = chars[charIndex];

            // Linear decay factor for smooth tail fade
            const decay = 1 - j / trailLength;

            if (isDarkMode) {
              const r = activeColor ? activeColor[0] : 255;
              const g = activeColor ? activeColor[1] : 255;
              const b = activeColor ? activeColor[2] : 255;
              
              if (j === 0) {
                // Highly visible leading head
                ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.55)`;
              } else {
                // Brightened trails
                ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${0.22 * decay})`;
              }
            } else {
              const r = activeColor ? activeColor[0] : 9;
              const g = activeColor ? activeColor[1] : 9;
              const b = activeColor ? activeColor[2] : 11;

              if (j === 0) {
                ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.45)`;
              } else {
                ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${0.15 * decay})`;
              }
            }

            ctx.fillText(text, x, y);
          }
        }

        // Move drop downwards smoothly with frame-rate independent physics
        dropsY[i] += speeds[i] * physicsMultiplier;

        // Reset drop index once whole trail goes off-screen
        if (headY - trailLength * fontSize > height) {
          dropsY[i] = Math.random() * -150 - 50;
          speeds[i] = 0.65 + Math.random() * 0.9;
        }
      }
    };

    animationFrameId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
    };
  }, [isDarkMode]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none z-0 opacity-80"
    />
  );
};
