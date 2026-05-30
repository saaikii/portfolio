import React, { useEffect, useRef } from "react";

interface AsciiLoaderRainProps {
  isDarkMode?: boolean;
  themeColorRgb?: [number, number, number];
}

export const AsciiLoaderRain: React.FC<AsciiLoaderRainProps> = ({
  isDarkMode = true,
  themeColorRgb = [6, 182, 212],
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = container.clientWidth || window.innerWidth);
    let height = (canvas.height = container.clientHeight || window.innerHeight);

    const fontSize = 12;
    const charSpacingX = 14; 
    const charSpacingY = 15; 
    let columns = Math.ceil(width / charSpacingX);

    // Rain drops state
    interface Drop {
      x: number;
      y: number;
      speed: number;
      chars: string[];
      length: number;
      opacityMultiplier: number;
      nextChangeTime: number;
      charSetType: "katakana" | "binary" | "hex" | "symbols" | "letters";
    }

    let drops: Drop[] = [];

    // Distinct character sets for ultimate animation diversity
    const CHAR_SETS = {
      katakana: [
        "ｦ", "ｧ", "ｨ", "ｩ", "ｪ", "ｫ", "ｬ", "ｭ", "ｮ", "ｯ", "ｰ", "ｱ", "ｲ", "ｳ", "ｴ", "ｵ",
        "ｶ", "ｷ", "ｸ", "ｹ", "ｺ", "ｻ", "ｼ", "ｽ", "ｾ", "ｿ", "ﾀ", "ﾁ", "ﾂ", "ﾃ", "ﾄ", "ﾅ",
        "ﾆ", "ﾇ", "ﾈ", "ﾉ", "ﾊ", "ﾋ", "ﾌ", "ﾍ", "ﾎ", "ﾏ", "ﾐ", "ﾑ", "ﾒ", "ﾓ", "ﾔ", "ﾕ",
        "ﾖ", "ﾗ", "ﾘ", "ﾙ", "ﾚ", "ﾛ", "ﾜ", "ﾝ"
      ],
      binary: ["0", "1"],
      hex: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "A", "B", "C", "D", "E", "F", "x", "y", "z"],
      symbols: ["+", "-", "*", "=", ":", "·", "~", "^", "×", "ø", "æ", "{", "}", "[", "]", "(", ")", "<", ">", "%", "#", "@", "§", "?", "/", "\\"],
      letters: ["r", "a", "f", "a", "e", "l", "p", "o", "r", "t", "f", "o", "l", "i", "o", "d", "e", "s", "i", "g", "n", "c", "o", "d", "e"]
    };

    const setTypes = Object.keys(CHAR_SETS) as Array<keyof typeof CHAR_SETS>;

    const initDrops = () => {
      columns = Math.ceil(width / charSpacingX);
      drops = [];
      for (let i = 0; i < columns; i++) {
        const length = Math.floor(Math.random() * 15) + 8; // Drop length
        const charSetType = setTypes[Math.floor(Math.random() * setTypes.length)];
        const currentSet = CHAR_SETS[charSetType];
        
        const dropChars: string[] = [];
        for (let j = 0; j < length; j++) {
          dropChars.push(currentSet[Math.floor(Math.random() * currentSet.length)]);
        }

        drops.push({
          x: i * charSpacingX,
          // Initialize drops distributed throughout the screen height to be visible immediately
          y: Math.random() * (height + 200) - 100,
          speed: Math.random() * 6 + 4.5, // Brisk, responsive fall speeds (4.5 to 10.5 px/fr)
          chars: dropChars,
          length,
          opacityMultiplier: Math.random() * 0.55 + 0.2, // Enhanced visibility contrast
          nextChangeTime: 0,
          charSetType,
        });
      }
    };

    initDrops();

    const handleResize = () => {
      if (!canvas || !container) return;
      width = canvas.width = container.clientWidth || window.innerWidth;
      height = canvas.height = container.clientHeight || window.innerHeight;
      initDrops();
    };

    window.addEventListener("resize", handleResize);

    const render = (time: number) => {
      // Clear with very slight transparency to keep a clean environment,
      // but matching the background perfectly instead of trailing excessively
      ctx.clearRect(0, 0, width, height);

      ctx.font = `${fontSize}px monospace`;
      ctx.textBaseline = "top";

      // Color palette selection based on active theme & dark/light mode
      const r = themeColorRgb[0];
      const g = themeColorRgb[1];
      const b = themeColorRgb[2];

      drops.forEach((drop) => {
        const currentSet = CHAR_SETS[drop.charSetType];

        // Slowly update characters in each drop stream for organic shimmer from its live character set
        if (time > drop.nextChangeTime) {
          const indexToReplace = Math.floor(Math.random() * drop.length);
          drop.chars[indexToReplace] = currentSet[Math.floor(Math.random() * currentSet.length)];
          drop.nextChangeTime = time + Math.random() * 300 + 100;
        }

        // Draw character segments along the stream length
        for (let i = 0; i < drop.length; i++) {
          const charY = drop.y - i * charSpacingY;

          // Skip drawing if character is above or below visible bounds
          if (charY < -20 || charY > height + 20) continue;

          // Calculate gradient-fading opacity: 
          // Code rain streams should be brightest at the head (i = 0) and fade up (i > 0)
          const positionRatio = 1 - i / drop.length; // 1 at head, approaches 0 at tail
          const baseOpacity = positionRatio * drop.opacityMultiplier;

          if (baseOpacity <= 0) continue;

          // Ensure the head of the drop is glowing white, while preceding trail characters transition from bright theme color to faded tail
          const isHead = i === 0;
          const isCloseBody = i > 0 && i <= 3;

          if (isHead) {
            // Glow white head character for standard Matrix style core impact
            ctx.fillStyle = isDarkMode 
              ? `rgba(255, 255, 255, ${baseOpacity * 1.0})` 
              : `rgba(24, 24, 27, ${baseOpacity * 1.0})`;
            
            // Add strong neon shadow of the active theme color around the dropping head
            ctx.shadowColor = `rgb(${r}, ${g}, ${b})`;
            ctx.shadowBlur = isDarkMode ? 8 : 4;
          } else if (isCloseBody) {
            // Bright themed color immediately behind the head character
            ctx.shadowBlur = 0;
            ctx.fillStyle = isDarkMode
              ? `rgba(${r}, ${g}, ${b}, ${baseOpacity * 0.85})`
              : `rgba(${Math.max(10, r - 20)}, ${Math.max(10, g - 20)}, ${Math.max(10, b - 20)}, ${baseOpacity * 0.75})`;
          } else {
            // Soft fading stream tails
            ctx.shadowBlur = 0;
            ctx.fillStyle = isDarkMode
              ? `rgba(${r}, ${g}, ${b}, ${baseOpacity * 0.35})`
              : `rgba(${r}, ${g}, ${b}, ${baseOpacity * 0.22})`;
          }

          // Draw random or cycled character
          const char = drop.chars[i] || "·";
          ctx.fillText(char, drop.x, charY);
        }

        // Reset shadow settings
        ctx.shadowBlur = 0;

        // Move the drop down the screen
        drop.y += drop.speed;

        // Reset drop to the top once off screen fully & dynamically morph character family
        if (drop.y - drop.length * charSpacingY > height) {
          drop.y = -100;
          drop.speed = Math.random() * 6 + 4.5;
          drop.opacityMultiplier = Math.random() * 0.55 + 0.2;
          
          // Randomize character set type for the loop transition
          drop.charSetType = setTypes[Math.floor(Math.random() * setTypes.length)];
          const nextSet = CHAR_SETS[drop.charSetType];
          
          // Populate fresh characters
          const nextChars: string[] = [];
          for (let j = 0; j < drop.length; j++) {
            nextChars.push(nextSet[Math.floor(Math.random() * nextSet.length)]);
          }
          drop.chars = nextChars;
        }
      });

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
    };
  }, [isDarkMode, themeColorRgb]);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden"
      id="ascii-loader-rain-root"
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full block opacity-70"
        id="ascii-loader-rain-canvas"
      />
    </div>
  );
};
