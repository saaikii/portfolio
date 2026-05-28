import React, { useEffect, useRef } from "react";

interface InteractiveAsciiArtProps {
  isDarkMode?: boolean;
}

export const InteractiveAsciiArt: React.FC<InteractiveAsciiArtProps> = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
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
      mouseRef.current.targetX = e.clientX - rect.left;
      mouseRef.current.targetY = e.clientY - rect.top;
      mouseRef.current.active = true;
    };

    const handleMouseLeave = () => {
      mouseRef.current.targetX = -1000;
      mouseRef.current.targetY = -1000;
      mouseRef.current.active = false;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const rect = container.getBoundingClientRect();
        mouseRef.current.targetX = e.touches[0].clientX - rect.left;
        mouseRef.current.targetY = e.touches[0].clientY - rect.top;
        mouseRef.current.active = true;
      }
    };

    container.addEventListener("mousemove", handleMouseMove, { passive: true });
    container.addEventListener("mouseleave", handleMouseLeave, { passive: true });
    container.addEventListener("touchstart", handleTouchMove, { passive: true });
    container.addEventListener("touchmove", handleTouchMove, { passive: true });
    container.addEventListener("touchend", handleMouseLeave, { passive: true });

    return () => {
      container.removeEventListener("mousemove", handleMouseMove);
      container.removeEventListener("mouseleave", handleMouseLeave);
      container.removeEventListener("touchstart", handleTouchMove);
      container.removeEventListener("touchmove", handleTouchMove);
      container.removeEventListener("touchend", handleMouseLeave);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext("2d", { alpha: false }); // Optimize performance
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
      // Background clear
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, width, height);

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
          const finalVal = Math.min(1.0, Math.max(0.0, (wave + 1.0) / 2.0));

          // Fetch matching character
          const rampIdx = Math.floor(finalVal * (asciiRamp.length - 1));
          const char = asciiRamp[rampIdx];

          // Skip completely empty background characters to optimize performance
          if (char === " " || char === ".") continue;

          // Color Scheme selection
          let color = "rgba(45, 45, 50, 0.25)"; // default subtle shadow

          if (finalVal > 0.15) {
            if (warpFactor > 0.05) {
              // Mouse contact glow: transitions from beautiful electric cyan (rgb 6, 182, 212) to glowing violet (rgb 168, 85, 247)
              const rCol = Math.floor(6 + 162 * warpFactor);
              const gCol = Math.floor(182 - 97 * warpFactor);
              const bCol = Math.floor(212 + 35 * warpFactor);
              const opacity = Math.min(1.0, 0.3 + warpFactor * 0.7);
              color = `rgba(${rCol}, ${gCol}, ${bCol}, ${opacity * finalVal})`;
            } else {
              // High-end portfolio default cobalt cyan-teal organic wave gradient
              const baseOpacity = Math.min(0.65, 0.1 + finalVal * 0.5);
              color = `rgba(6, 182, 212, ${baseOpacity})`;
            }
          }

          ctx.fillStyle = color;
          ctx.fillText(char, rx - 4, ry - 5);
        }
      }

      // Smooth background particle stream to add extra cosmic depth
      const starAmt = 20;
      ctx.fillStyle = "rgba(6, 182, 212, 0.1)";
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
  }, []);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full pointer-events-auto overflow-hidden z-0"
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full block opacity-60 md:opacity-80 transition-opacity duration-500"
      />
    </div>
  );
};
