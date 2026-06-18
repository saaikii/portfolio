import React, { useEffect, useRef, useState } from "react";
import { getPrecalculatedColors } from "../utils/rainbow";

interface InteractiveAsciiArtProps {
  isDarkMode?: boolean;
  themeColorRgb?: [number, number, number];
  isLanded?: boolean;
  isRainbow?: boolean;
  animationTrigger?: number;
  containerClassName?: string;
  canvasOpacity?: string;
  isPreview?: boolean;
}

export const InteractiveAsciiArt: React.FC<InteractiveAsciiArtProps> = ({
  isDarkMode = true,
  themeColorRgb = [6, 182, 212],
  isLanded = true,
  isRainbow = false,
  animationTrigger = 0,
  containerClassName,
  canvasOpacity,
  isPreview = false
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const landStartTimeRef = useRef<number | null>(null);

  useEffect(() => {
    landStartTimeRef.current = null;
   }, [animationTrigger]);

  const [isInView, setIsInView] = useState(false);
  const gridCacheRef = useRef<{ cols: number; rows: number; distToCenter: Float32Array } | null>(null);
  
  // Setup intersection observer to track visibility
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      {
        rootMargin: "250px 0px 250px 0px", // Run slightly before/after scroll margins
        threshold: 0.01,
      }
    );

    observer.observe(container);
    return () => {
      observer.unobserve(container);
    };
  }, []);
  
  // Use a ref to keep the active theme color synced to avoid resetting requestAnimationFrame
  const themeColorRef = useRef(themeColorRgb);
  useEffect(() => {
    themeColorRef.current = themeColorRgb;
  }, [themeColorRgb]);

  const isRainbowRef = useRef(isRainbow);
  useEffect(() => {
    isRainbowRef.current = isRainbow;
  }, [isRainbow]);

  const isDarkModeRef = useRef(isDarkMode);
  useEffect(() => {
    isDarkModeRef.current = isDarkMode;
  }, [isDarkMode]);
  
  // High-performance state ref for mouse/touch tracking
  const mouseRef = useRef({ 
    x: -1000, 
    y: -1000, 
    targetX: -1000, 
    targetY: -1000, 
    radius: 200,
    active: false
  });

  // Handle pointer/touch interaction
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const clientX = e.clientX;
      const clientY = e.clientY;
      
      // Determine if mouse is over the container
      if (
        clientX >= rect.left &&
        clientX <= rect.right &&
        clientY >= rect.top &&
        clientY <= rect.bottom
      ) {
        mouseRef.current.targetX = clientX - rect.left;
        mouseRef.current.targetY = clientY - rect.top;
        mouseRef.current.active = true;
      } else {
        mouseRef.current.targetX = -1000;
        mouseRef.current.targetY = -1000;
        mouseRef.current.active = false;
      }
    };

    const handleMouseLeave = () => {
      mouseRef.current.targetX = -1000;
      mouseRef.current.targetY = -1000;
      mouseRef.current.active = false;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const rect = container.getBoundingClientRect();
        const clientX = e.touches[0].clientX;
        const clientY = e.touches[0].clientY;
        
        if (
          clientX >= rect.left &&
          clientX <= rect.right &&
          clientY >= rect.top &&
          clientY <= rect.bottom
        ) {
          mouseRef.current.targetX = clientX - rect.left;
          mouseRef.current.targetY = clientY - rect.top;
          mouseRef.current.active = true;
        } else {
          mouseRef.current.targetX = -1000;
          mouseRef.current.targetY = -1000;
          mouseRef.current.active = false;
        }
      }
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mouseleave", handleMouseLeave, { passive: true });
    window.addEventListener("touchstart", handleTouchMove, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener("touchend", handleMouseLeave, { passive: true });

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("touchstart", handleTouchMove);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleMouseLeave);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d"); // Support transparency for seamless background blending desaturated of seams
    if (!ctx) return;

    if (!isInView || !isLanded) {
      // Clear canvas fully to completely free rendering resources during rapid scrolls
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const container = containerRef.current;
    if (!container) return;

    let animId: number;
    let width = (canvas.width = container.clientWidth || window.innerWidth);
    let height = (canvas.height = container.clientHeight || window.innerHeight);

    // Grid cell dimensions for clean spacing - slightly increased cell size for beautiful density and 40% fewer loops
    const cellW = 15; 
    const cellH = 19; 

    const handleResize = () => {
      if (!canvas || !container) return;
      width = canvas.width = container.clientWidth || window.innerWidth;
      height = canvas.height = container.clientHeight || window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    // Premium high-fidelity ASCII ramp ranging from darkest to brightest
    const asciiRamp = " .:-=+*#%@".split("");

    const render = (timeFrame: number) => {
      if (landStartTimeRef.current === null) {
        landStartTimeRef.current = timeFrame;
      }
      const elapsedLand = timeFrame - landStartTimeRef.current; // in ms
      const landDuration = 1800; // slightly longer duration to let the exquisite organic expansion breathe
      const landProgress = Math.min(1.0, elapsedLand / landDuration);

      // Custom smooth-step ease-in-out progression curve for organic timing: slow pre-charge, swift surge, delicate settle
      const easedProgress = landProgress < 0.5
        ? 4 * landProgress * landProgress * landProgress
        : 1 - Math.pow(-2 * landProgress + 2, 3) / 2;

      // Scale maximum radius slightly beyond the corners (max is ~0.707, let's go to 0.77)
      const currentRadius = easedProgress * 0.77;

      // Clear transparently to integrate seamlessly with the footer background and overlap section transitions
      ctx.clearRect(0, 0, width, height);

      // Smooth mouse tracking interpolation
      const m = mouseRef.current;
      m.x += (m.targetX - m.x) * 0.12;
      m.y += (m.targetY - m.y) * 0.12;

      const cols = Math.floor(width / cellW);
      const rows = Math.floor(height / cellH);

      // Canvas typography configuration
      ctx.font = "bold 11px monospace";
      ctx.textBaseline = "top";

      const t = timeFrame * 0.001; // Scale time coordinate
      const isDark = isDarkModeRef.current;
      let [tr, tg, tb] = themeColorRef.current;
      if (isRainbowRef.current) {
        const hue = (timeFrame / 33.333) % 360; // smooth 12s cycle exact phase-sync
        [tr, tg, tb] = getPrecalculatedColors(hue).rgb;
      }

      const hasActiveMouse = m.targetX > -500;
      const radiusSq = m.radius * m.radius;

      // 1. Precalculate/cache grid distances of center to completely eliminate Math.sqrt from nested loops
      let cache = gridCacheRef.current;
      if (!cache || cache.cols !== cols || cache.rows !== rows) {
        const dists = new Float32Array(cols * rows);
        for (let r = 0; r < rows; r++) {
          const ny = r / rows;
          const dy_to_center = ny - 0.5;
          const dy_sq = dy_to_center * dy_to_center;
          for (let c = 0; c < cols; c++) {
            const nx = c / cols;
            const dx_to_center = nx - 0.5;
            dists[r * cols + c] = Math.sqrt(dx_to_center * dx_to_center + dy_sq);
          }
        }
        cache = { cols, rows, distToCenter: dists };
        gridCacheRef.current = cache;
      }
      const dists = cache.distToCenter;

      // 2. Precompute trigonometric tables for wave components to entirely bypass sine/cosine calculations inside nested loops
      const sin_x = new Float32Array(cols);
      for (let c = 0; c < cols; c++) {
        sin_x[c] = Math.sin((c / cols) * 8.0 - t * 2.2);
      }

      const cos_y = new Float32Array(rows);
      for (let r = 0; r < rows; r++) {
        cos_y[r] = Math.cos((r / rows) * 6.0 + t * 1.8);
      }

      const cos_A = new Float32Array(cols);
      const sin_A = new Float32Array(cols);
      for (let c = 0; c < cols; c++) {
        const A = (c / cols) * 5.0 - t * 1.5;
        cos_A[c] = Math.cos(A) * 0.15;
        sin_A[c] = Math.sin(A) * 0.15;
      }

      const cos_B = new Float32Array(rows);
      const sin_B = new Float32Array(rows);
      for (let r = 0; r < rows; r++) {
        const B = (r / rows) * 5.0;
        cos_B[r] = Math.cos(B);
        sin_B[r] = Math.sin(B);
      }

      // Draw the character coordinate grid
      for (let r = 0; r < rows; r++) {
        const ny = r / rows;
        const baseSy = r * cellH + cellH / 2;
        const cy = cos_y[r];
        const cb = cos_B[r];
        const sb = sin_B[r];

        // Smoothly fade characters approaching the top border of the canvas to completely prevent hard edges
        const topFade = Math.min(1.0, ny * 5.0);

        for (let c = 0; c < cols; c++) {
          const baseSx = c * cellW + cellW / 2;

          // Compute overlapping multi-frequency waves for complex interference fluid dynamics
          const distToCenter = dists[r * cols + c];
          
          let wave = sin_x[c] * cy * 0.5;
          wave += Math.sin(distToCenter * 12.0 - t * 3.5) * 0.35;
          wave += cos_A[c] * cb - sin_A[c] * sb;

          // Compute per-cell spatial stagger delay to give characters an organic 'unfolding' feel
          // Combining low-frequency spatial cosine and sine waves for dynamic staggered offsets
          const cellStagger = Math.sin(c * 0.3 + r * 0.25) * 0.038 + Math.cos(c * 0.15 - r * 0.3) * 0.022;
          const effectiveDist = distToCenter + cellStagger;

          // Compute entrance ripple wave parameters and visibility state
          let revealAlpha = 0;
          let rippleSpike = 0;

          if (effectiveDist < currentRadius) {
            const depth = currentRadius - effectiveDist;
            revealAlpha = Math.min(1.0, depth * 5.0); // smooth reveal fade behind the crest
            rippleSpike = Math.max(0, Math.sin((currentRadius - effectiveDist) * 15.0) * Math.exp(-depth * 4.5));
          } else {
            const aheadDist = effectiveDist - currentRadius;
            if (aheadDist < 0.05) {
              rippleSpike = Math.cos((aheadDist / 0.05) * Math.PI * 0.5);
            }
          }

          // Calculate interactive parameters
          let rx = baseSx;
          let ry = baseSy;
          let warpFactor = 0;

          if (hasActiveMouse) {
            const dx = baseSx - m.x;
            const dy = baseSy - m.y;
            const distToMouseSq = dx * dx + dy * dy;

            // Only perform complex Math.sqrt and trig if the cell is within the mouse radius range
            if (distToMouseSq < radiusSq) {
              const distToMouse = Math.sqrt(distToMouseSq);
              const nd = distToMouse / m.radius;
              const influence = Math.cos(nd * Math.PI * 0.5); // Cosine drop-off

              // Fluid-like physical repulsion away from mouse pointer
              warpFactor = influence;
              const angle = Math.atan2(dy, dx);
              const pushAmt = influence * 18.0;

              rx += Math.cos(angle) * pushAmt;
              ry += Math.sin(angle) * pushAmt;

              // Wave amplification near cursor
              wave += influence * 0.8;
            }
          }

          // Normalize the final combined field strength [0 to 1], modulated by scroll landing reveal
          let finalVal = Math.min(1.0, Math.max(0.0, (wave + 1.0) / 2.0));
          finalVal = finalVal * topFade * revealAlpha;

          // Blend in the high-voltage neon ripple effect right at the expanding wavefront
          const displayVal = Math.min(1.0, finalVal + rippleSpike * 0.45);

          // Fetch matching character
          const rampIdx = Math.floor(displayVal * (asciiRamp.length - 1));
          const char = asciiRamp[rampIdx];

          // Skip completely empty background characters to optimize performance
          if (char === " " || char === ".") continue;

          // Color Scheme selection
          let color = isDark ? "rgba(45, 45, 50, 0.25)" : "rgba(180, 180, 185, 0.20)"; // default subtle shadow

          if (displayVal > 0.15) {
            const highlight = Math.max(warpFactor, rippleSpike);
            if (highlight > 0.05) {
              if (isDark) {
                // Mouse contact or ripple glow: transitions from core theme color to a vibrant spotlight white/glowing tint
                const rCol = Math.floor(tr + (255 - tr) * highlight * 0.6);
                const gCol = Math.floor(tg + (255 - tg) * highlight * 0.6);
                const bCol = Math.floor(tb + (255 - tb) * highlight * 0.6);
                const opacity = Math.min(1.0, 0.3 + highlight * 0.7);
                color = `rgba(${rCol}, ${gCol}, ${bCol}, ${opacity * displayVal})`;
              } else {
                // Light mode highlight transition
                const rCol = Math.floor(tr * (1 - highlight * 0.35));
                const gCol = Math.floor(tg * (1 - highlight * 0.35));
                const bCol = Math.floor(tb * (1 - highlight * 0.35));
                const opacity = Math.min(1.0, 0.5 + highlight * 0.5);
                color = `rgba(${rCol}, ${gCol}, ${bCol}, ${opacity * displayVal})`;
              }
            } else {
              // High-end portfolio organic wave gradient using chosen theme color
              const baseOpacity = isDark 
                ? Math.min(isPreview ? 1.0 : 0.65, (isPreview ? 0.6 : 0.1) + displayVal * (isPreview ? 0.9 : 0.5))
                : Math.min(isPreview ? 1.0 : 0.8, (isPreview ? 0.8 : 0.25) + displayVal * (isPreview ? 0.7 : 0.55));
              color = `rgba(${tr}, ${tg}, ${tb}, ${baseOpacity})`;
            }
          }

          ctx.fillStyle = color;
          ctx.fillText(char, rx - 4, ry - 5);
        }
      }

      // Smooth background particle stream to add extra cosmic depth
      const starAmt = 20;
      ctx.fillStyle = isDark 
        ? `rgba(${tr}, ${tg}, ${tb}, 0.12)`
        : `rgba(${tr}, ${tg}, ${tb}, 0.30)`;
      for (let i = 0; i < starAmt; i++) {
        const starX = (Math.sin(t * 0.08 + i * 37.2) * 0.5 + 0.5) * width;
        const starY = (Math.cos(t * 0.05 + i * 19.8) * 0.5 + 0.5) * height;
        ctx.fillRect(starX, starY, 1.5, 1.5);
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animId);
    };
  }, [isInView, isLanded]);

  return (
    <div
      ref={containerRef}
      className={containerClassName || "absolute -top-32 md:-top-48 left-0 right-0 bottom-0 pointer-events-auto overflow-hidden z-0"}
    >
      <canvas
        ref={canvasRef}
        className={`w-full h-full block transition-opacity duration-1000 ease-out ${
          canvasOpacity || (isLanded ? "opacity-60 md:opacity-80" : "opacity-0")
        }`}
      />
      {/* Atmosphere top gradient fade overlay to integrate with preceding experiences section seamlessly */}
      <div className={`absolute top-0 left-0 right-0 h-48 md:h-64 bg-gradient-to-b ${
        isDarkMode ? "from-black via-black/40" : "from-[#f4f4f5] via-[#f4f4f5]/40"
      } to-transparent pointer-events-none z-10 transition-colors duration-500`} />
      
      {/* Soft bottom gradient to gently fade canvas characters towards the bottom of the footer */}
      <div className={`absolute bottom-0 left-0 right-0 h-32 md:h-48 bg-gradient-to-t ${
        isDarkMode ? "from-black via-black/20" : "from-[#f4f4f5] via-[#f4f4f5]/20"
      } to-transparent pointer-events-none z-10 transition-colors duration-500`} />
    </div>
  );
};
