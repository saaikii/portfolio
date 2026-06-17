import React, { useEffect, useRef } from "react";

interface AsciiRainBackgroundProps {
  isDarkMode: boolean;
  themeColorRgb?: [number, number, number];
}

export const AsciiRainBackground: React.FC<AsciiRainBackgroundProps> = ({ isDarkMode, themeColorRgb }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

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

    const draw = (timestamp: number) => {
      animationFrameId = requestAnimationFrame(draw);

      // Clear layout completely on each frame to guarantee zero trailing vertical line artifacts
      ctx.clearRect(0, 0, width, height);

      ctx.font = `${fontSize}px monospace`;

      const trailLength = 16;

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
              const r = themeColorRgb ? themeColorRgb[0] : 255;
              const g = themeColorRgb ? themeColorRgb[1] : 255;
              const b = themeColorRgb ? themeColorRgb[2] : 255;
              
              if (j === 0) {
                // Highly visible leading head
                ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.55)`;
              } else {
                // Brightened trails
                ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${0.25 * decay})`;
              }
            } else {
              const r = themeColorRgb ? themeColorRgb[0] : 9;
              const g = themeColorRgb ? themeColorRgb[1] : 9;
              const b = themeColorRgb ? themeColorRgb[2] : 11;

              if (j === 0) {
                ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.45)`;
              } else {
                ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${0.18 * decay})`;
              }
            }

            ctx.fillText(text, x, y);
          }
        }

        // Move drop downwards smoothly by speed pixels per frame
        dropsY[i] += speeds[i];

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
  }, [isDarkMode, themeColorRgb]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none z-0 opacity-80"
      style={{
        mixBlendMode: isDarkMode ? "screen" : "multiply",
        filter: "blur(0.2px)",
      }}
    />
  );
};
