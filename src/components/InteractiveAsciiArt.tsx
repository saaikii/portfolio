import React, { useEffect, useRef, useState } from "react";

interface InteractiveAsciiArtProps {
  isDarkMode?: boolean;
  themeColorRgb?: [number, number, number];
}

export const InteractiveAsciiArt: React.FC<InteractiveAsciiArtProps> = ({
  isDarkMode = true,
  themeColorRgb = [6, 182, 212]
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isInView, setIsInView] = useState(false);
  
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
    if (!isInView) return;

    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext("2d"); // Support transparency for seamless background blending desaturated of seams
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = container.clientWidth || window.innerWidth);
    let height = (canvas.height = container.clientHeight || window.innerHeight);

    // Grid cell dimensions for clean spacing
    const cellW = 14; 
    const cellH = 18; 

    const handleResize = () => {
      if (!canvas || !container) return;
      width = canvas.width = container.clientWidth || window.innerWidth;
      height = canvas.height = container.clientHeight || window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    // Premium high-fidelity ASCII ramp ranging from darkest to brightest
    const asciiRamp = " .:-=+*#%@".split("");

    const render = (timeFrame: number) => {
      if (document.body.classList.contains("pause-bg-animations")) {
        animId = requestAnimationFrame(render);
        return;
      }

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

      // Draw the character coordinate grid
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          // Normal screen position of each character cell
          const baseSx = c * cellW + cellW / 2;
          const baseSy = r * cellH + cellH / 2;

          // Normalized spatial fields
          const nx = c / cols;
          const ny = r / rows;

          // Compute overlapping multi-frequency waves for complex interference fluid dynamics
          const distToCenter = Math.sqrt((nx - 0.5) * (nx - 0.5) + (ny - 0.5) * (ny - 0.5));
          
          let wave = Math.sin(nx * 8.0 - t * 2.2) * Math.cos(ny * 6.0 + t * 1.8) * 0.5;
          wave += Math.sin(distToCenter * 12.0 - t * 3.5) * 0.35;
          wave += Math.cos((nx + ny) * 5.0 - t * 1.5) * 0.15;

          // Calculate interactive parameters
          let rx = baseSx;
          let ry = baseSy;
          let warpFactor = 0;

          if (m.targetX > -500) {
            const dx = baseSx - m.x;
            const dy = baseSy - m.y;
            const distToMouse = Math.sqrt(dx * dx + dy * dy);

            if (distToMouse < m.radius) {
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

          // Normalize the final combined field strength [0 to 1]
          let finalVal = Math.min(1.0, Math.max(0.0, (wave + 1.0) / 2.0));

          // Smoothly fade characters approaching the top border of the canvas to completely prevent hard edges
          const topFade = Math.min(1.0, ny * 5.0);
          finalVal = finalVal * topFade;

          // Fetch matching character
          const rampIdx = Math.floor(finalVal * (asciiRamp.length - 1));
          const char = asciiRamp[rampIdx];

          // Skip completely empty background characters to optimize performance
          if (char === " " || char === ".") continue;

          // Color Scheme selection
          let color = isDarkModeRef.current ? "rgba(45, 45, 50, 0.25)" : "rgba(180, 180, 185, 0.20)"; // default subtle shadow

          if (finalVal > 0.15) {
            const [tr, tg, tb] = themeColorRef.current;
            if (warpFactor > 0.05) {
              if (isDarkModeRef.current) {
                // Mouse contact glow: transitions from core theme color to a vibrant spotlight white/glowing tint
                const rCol = Math.floor(tr + (255 - tr) * warpFactor * 0.6);
                const gCol = Math.floor(tg + (255 - tg) * warpFactor * 0.6);
                const bCol = Math.floor(tb + (255 - tb) * warpFactor * 0.6);
                const opacity = Math.min(1.0, 0.3 + warpFactor * 0.7);
                color = `rgba(${rCol}, ${gCol}, ${bCol}, ${opacity * finalVal})`;
              } else {
                // Light mode: transition to a deeper, richer contrast shade when hovered
                const rCol = Math.floor(tr * (1 - warpFactor * 0.35));
                const gCol = Math.floor(tg * (1 - warpFactor * 0.35));
                const bCol = Math.floor(tb * (1 - warpFactor * 0.35));
                const opacity = Math.min(1.0, 0.5 + warpFactor * 0.5);
                color = `rgba(${rCol}, ${gCol}, ${bCol}, ${opacity * finalVal})`;
              }
            } else {
              // High-end portfolio organic wave gradient using chosen theme color
              const baseOpacity = isDarkModeRef.current 
                ? Math.min(0.65, 0.1 + finalVal * 0.5)
                : Math.min(0.8, 0.25 + finalVal * 0.55);
              color = `rgba(${tr}, ${tg}, ${tb}, ${baseOpacity})`;
            }
          }

          ctx.fillStyle = color;
          ctx.fillText(char, rx - 4, ry - 5);
        }
      }

      // Smooth background particle stream to add extra cosmic depth
      const starAmt = 20;
      const [tr, tg, tb] = themeColorRef.current;
      ctx.fillStyle = isDarkModeRef.current 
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
  }, [isInView]);

  return (
    <div
      ref={containerRef}
      className="absolute -top-32 md:-top-48 left-0 right-0 bottom-0 pointer-events-auto overflow-hidden z-0"
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full block opacity-60 md:opacity-80 transition-opacity duration-500"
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
