import React, { useEffect, useRef } from "react";
import { MotionValue } from "motion/react";

interface TopographicBackgroundProps {
  isDarkMode: boolean;
  progress?: MotionValue<number>;
  entranceProgress?: MotionValue<number>;
}

// 2D Noise helper for smooth organic topography
class SmoothNoise2D {
  private p: number[] = new Array(512);
  
  constructor() {
    // Deterministic/reproducible seed, but randomized slightly for variation
    const permutation = [
      151,160,137,91,90,15,131,13,201,95,96,53,194,233,7,225,140,36,103,30,69,142,8,99,37,240,21,10,
      23,190, 6,148,247,120,234,75,0,26,197,62,94,252,219,203,117,35,11,32,57,177,33,88,237,149,56,
      87,174,20,125,136,171,168, 68,175,74,165,71,134,139,48,27,166,77,146,158,231,83,111,229,122,
      60,211,133,230,220,105,92,41,55,46,245,40,244,102,143,54, 65,25,63,161, 1,216,80,73,209,76,
      132,187,208, 89,18,169,200,196,135,130,116,188,159,86,164,100,109,198,173,186, 3,64,52,217,226,
      250,124,123,5,202,38,147,118,126,255,82,85,212,207,206,59,227,47,16,58,17,182,189,28,42,223,
      183,170,213,119,248,152, 2,44,154,163, 70,221,153,101,155,167, 43,172,9,129,22,39,253, 19,98,
      108,110,79,113,224,232,178,185, 112,104,218,246,97,228,251,34,242,193,238,210,144,12,191,179,
      162,241, 81,51,145,235,249,14,239,107,49,192,214, 31,181,199,106,157,184, 84,204,176,115,121,
      50,45,127, 4,150,254,138,236,205,93,222,114,67,29,24,72,243,141,128,195,78,66,215,61,156,180
    ];
    for (let i = 0; i < 256; i++) {
      this.p[i] = permutation[i];
      this.p[256 + i] = permutation[i];
    }
  }

  private fade(t: number): number {
    return t * t * t * (t * (t * 6 - 15) + 10);
  }

  private lerp(t: number, a: number, b: number): number {
    return a + t * (b - a);
  }

  public noise(x: number, y: number): number {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const X = ix & 255;
    const Y = iy & 255;

    const xf = x - ix;
    const yf = y - iy;

    const u = this.fade(xf);
    const v = this.fade(yf);

    const aa = this.p[this.p[X] + Y];
    const ab = this.p[this.p[X] + Y + 1];
    const ba = this.p[this.p[X + 1] + Y];
    const bb = this.p[this.p[X + 1] + Y + 1];

    const valAA = aa / 255;
    const valAB = ab / 255;
    const valBA = ba / 255;
    const valBB = bb / 255;

    return this.lerp(v, this.lerp(u, valAA, valBA), this.lerp(u, valAB, valBB));
  }
}

export const TopographicBackground: React.FC<TopographicBackgroundProps> = ({ isDarkMode, progress, entranceProgress }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // High-performance useRef coordinates to prevent unnecessary React re-renders and animation recalculations during mouse movement
  const mouseRef = useRef({ x: -1000, y: -1000, active: false });
  const noiseGenerator = useRef(new SmoothNoise2D());

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      mouseRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        active: true
      };
    };

    const handleMouseLeave = () => {
      mouseRef.current.active = false;
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave, { passive: true });
    
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let animationFrameId: number;
    let width = 0;
    let height = 0;

    // Streamlined grid size for smooth contours with half the CPU footprint
    let cols = 70;
    let rows = 48;
    let grid: number[][] = [];

    const resizeMatrix = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      
      const dpr = window.devicePixelRatio || 1;
      width = parent.clientWidth;
      height = parent.clientHeight;
      
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.scale(dpr, dpr);

      // Adjust resolution for device classes
      if (width < 640) {
        cols = 40;
        rows = 28;
      } else if (width < 1024) {
        cols = 55;
        rows = 38;
      } else {
        cols = 70;
        rows = 48;
      }

      // Initialize grid layout
      grid = Array.from({ length: cols }, () => new Array(rows).fill(0));
    };

    resizeMatrix();

    const resizeObserver = new ResizeObserver(() => {
      resizeMatrix();
    });
    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    let time = 0;
    let smoothFormation = 0; // Starts from 0, grows as the topographic peaks form dynamically

    // Helper for linear interpolation along grid edge
    const getIntersection = (
      x1: number, y1: number, val1: number,
      x2: number, y2: number, val2: number,
      threshold: number
    ) => {
      if (Math.abs(val1 - val2) < 0.00001) {
        return { x: (x1 + x2) / 2, y: (y1 + y2) / 2 };
      }
      const t = (threshold - val1) / (val2 - val1);
      return {
        x: x1 + t * (x2 - x1),
        y: y1 + t * (y2 - y1),
      };
    };

    const render = () => {
      time += 0.0006; // Extremely slow and gentle evolution for an elegant feel

      // Calculate target entrance formation factor (from 0 to 1 as entrance reaches 0.70)
      let entVal = 1.0;
      if (entranceProgress) {
        const rawEnt = typeof entranceProgress.get === "function" ? entranceProgress.get() : 1.0;
        entVal = rawEnt < 0.15 ? 0.0 : rawEnt > 0.70 ? 1.0 : (rawEnt - 0.15) / 0.55;
      }

      // Calculate target scroll/exit formation factor (flatten down to 0 at 0.54)
      let exitVal = 1.0;
      if (progress) {
        const scrollVal = typeof progress.get === "function" ? progress.get() : 0.0;
        if (scrollVal <= 0.48) {
          exitVal = 1.0;
        } else if (scrollVal <= 0.54) {
          const t = (0.54 - scrollVal) / (0.54 - 0.48);
          exitVal = Math.max(0, Math.min(1, t));
        } else {
          exitVal = 0.0;
        }
      }

      const targetFormation = entVal * exitVal;

      // Smoothly interpolate the elevation multiplier to prevent sharp snaps
      smoothFormation += (targetFormation - smoothFormation) * 0.06;

      ctx.clearRect(0, 0, width, height);

      // Early out if fully flattened / invisible to save GPU cycles and battery!
      if (smoothFormation < 0.005) {
        animationFrameId = requestAnimationFrame(render);
        return;
      }

      const cellW = width / (cols - 1);
      const cellH = height / (rows - 1);

      // Precompute Y-coordinates and noise offsets to save heavy operations inside the nested loop
      const yNoise1 = new Float32Array(rows);
      const yNoise2 = new Float32Array(rows);
      const gyArr = new Float32Array(rows);
      for (let r = 0; r < rows; r++) {
        const gy = r * cellH;
        gyArr[r] = gy;
        yNoise1[r] = gy * 0.0018 + time * 0.25;
        yNoise2[r] = gy * 0.0048 - time * 0.5;
      }

      const mouseX = mouseRef.current.x;
      const mouseY = mouseRef.current.y;
      const mouseActive = mouseRef.current.active;

      // Generate Altitude field at grid coordinates
      for (let c = 0; c < cols; c++) {
        const gx = c * cellW;
        const tnx1 = gx * 0.0016 + time * 0.25;
        const tnx2 = gx * 0.0045 + time * 0.4;

        for (let r = 0; r < rows; r++) {
          const val1 = noiseGenerator.current.noise(tnx1, yNoise1[r]);
          const val2 = noiseGenerator.current.noise(tnx2, yNoise2[r]);

          // Combined elevation value in range [0, 1]
          let altitude = val1 * 0.65 + val2 * 0.35;

          // Mouse proximity can modify the elevation field elegantly (create topographic peaks/valleys on hover)
          if (mouseActive) {
            const dx = gx - mouseX;
            const dy = gyArr[r] - mouseY;
            const distSqr = dx * dx + dy * dy;
            const rMax = 280;
            const rMaxSqr = 78400; // 280 * 280
            if (distSqr < rMaxSqr) {
              const dist = Math.sqrt(distSqr);
              const f = Math.pow(1 - dist / rMax, 2.5);
              altitude += f * 0.35;
            }
          }

          // Apply the dynamic formation scaling to the altitude field.
          // This causes mountains to rise from the floor and contours to expand from their peaks!
          grid[c][r] = altitude * smoothFormation;
        }
      }

      // Beautiful elevation thresholds (topographic contour lines)
      // We render about 11 detailed iso-contour rings
      const levels = [0.25, 0.31, 0.37, 0.43, 0.49, 0.55, 0.61, 0.67, 0.73, 0.79, 0.85];

      levels.forEach((threshold) => {
        // Base typography style alpha. The master contours are slightly brighter, lower levels more subtle.
        const isMajor = Math.abs(threshold * 100 % 3) < 0.1; 
        
        // Boosted base opacities for robust legibility as requested (especially in light mode)
        // Multiplied by smoothFormation to fade gracefully while contracting/expanding
        const strokeAlpha = (isDarkMode 
          ? (isMajor ? 0.38 : 0.24)
          : (isMajor ? 0.52 : 0.36)) * smoothFormation;

        // Dynamic metal chrome gradient that flows dynamically across the canvas coordinates
        const shineShift = Math.sin(time * 4.0) * 0.2;
        const grad = ctx.createLinearGradient(0, 0, width, height);
        
        const s = strokeAlpha;
        if (isDarkMode) {
          // Dark Mode Chrome: High specular white highlights, steel grey valleys, blueish silver midtones
          grad.addColorStop(0.0, `rgba(110, 125, 140, ${s * 0.4})`); // Pewter/steel edge
          grad.addColorStop(Math.max(0, Math.min(1, 0.15 + shineShift)), `rgba(255, 255, 255, ${s * 1.5})`); // Intense mirror reflection
          grad.addColorStop(Math.max(0, Math.min(1, 0.35 + shineShift)), `rgba(160, 175, 195, ${s * 0.8})`); // Cool brushed silver
          grad.addColorStop(Math.max(0, Math.min(1, 0.55 + shineShift)), `rgba(50, 60, 70, ${s * 0.3})`);   // Dark reflection line (high contrast)
          grad.addColorStop(Math.max(0, Math.min(1, 0.75 + shineShift)), `rgba(240, 245, 255, ${s * 1.3})`); // Platinum reflection
          grad.addColorStop(1.0, `rgba(120, 135, 150, ${s * 0.5})`); // Steel finish
        } else {
          // Light Mode Chrome: Highly reflective dark steel cuts with gleaming platinum highlights
          grad.addColorStop(0.0, `rgba(20, 30, 50, ${s * 0.9})`); // Deep carbon steel
          grad.addColorStop(Math.max(0, Math.min(1, 0.25 + shineShift)), `rgba(148, 163, 184, ${s * 0.8})`); // Silver gray
          grad.addColorStop(Math.max(0, Math.min(1, 0.5 + shineShift)), `rgba(255, 255, 255, ${s * 1.6})`); // Brilliant light reflection
          grad.addColorStop(Math.max(0, Math.min(1, 0.75 + shineShift)), `rgba(71, 85, 105, ${s * 0.7})`);  // Deep pewter
          grad.addColorStop(1.0, `rgba(35, 45, 65, ${s * 0.95})`); // Polished graphite
        }

        ctx.strokeStyle = grad;
        // Make strokes slightly thicker so the chrome metallic gradient is clearly visible
        ctx.lineWidth = isMajor ? 1.6 : 1.1;

        // Render a subtle 3D metal bevel/shadow to give depth and realism
        ctx.shadowColor = isDarkMode ? "rgba(0, 0, 0, 0.85)" : "rgba(255, 255, 255, 0.75)";
        ctx.shadowBlur = isDarkMode ? 2.5 : 1.5;
        ctx.shadowOffsetX = isDarkMode ? 1.2 : 0.6;
        ctx.shadowOffsetY = isDarkMode ? 1.2 : 0.6;

        ctx.beginPath();

        // Perform Marching Squares contouring
        for (let c = 0; c < cols - 1; c++) {
          const x0 = c * cellW;
          const x1 = (c + 1) * cellW;
          
          for (let r = 0; r < rows - 1; r++) {
            const y0 = r * cellH;
            const y1 = (r + 1) * cellH;

            // Values at cell corners
            const v00 = grid[c][r];
            const v10 = grid[c + 1][r];
            const v11 = grid[c + 1][r + 1];
            const v01 = grid[c][r + 1];

            // Build binary mask
            let mask = 0;
            if (v00 >= threshold) mask |= 1;
            if (v10 >= threshold) mask |= 2;
            if (v11 >= threshold) mask |= 4;
            if (v01 >= threshold) mask |= 8;

            if (mask === 0 || mask === 15) continue;

            // Interpolate coordinates on all 4 corners
            const pTop = getIntersection(x0, y0, v00, x1, y0, v10, threshold);
            const pRight = getIntersection(x1, y0, v10, x1, y1, v11, threshold);
            const pBottom = getIntersection(x0, y1, v01, x1, y1, v11, threshold);
            const pLeft = getIntersection(x0, y0, v00, x0, y1, v01, threshold);

            // Marching squares edge connection logic (14 active states)
            switch (mask) {
              case 1:
              case 14:
                ctx.moveTo(pLeft.x, pLeft.y);
                ctx.lineTo(pTop.x, pTop.y);
                break;
              case 2:
              case 13:
                ctx.moveTo(pTop.x, pTop.y);
                ctx.lineTo(pRight.x, pRight.y);
                break;
              case 4:
              case 11:
                ctx.moveTo(pRight.x, pRight.y);
                ctx.lineTo(pBottom.x, pBottom.y);
                break;
              case 8:
              case 7:
                ctx.moveTo(pLeft.x, pLeft.y);
                ctx.lineTo(pBottom.x, pBottom.y);
                break;
              case 3:
              case 12:
                ctx.moveTo(pLeft.x, pLeft.y);
                ctx.lineTo(pRight.x, pRight.y);
                break;
              case 9:
              case 6:
                ctx.moveTo(pTop.x, pTop.y);
                ctx.lineTo(pBottom.x, pBottom.y);
                break;
              case 5:
                ctx.moveTo(pLeft.x, pLeft.y);
                ctx.lineTo(pTop.x, pTop.y);
                ctx.moveTo(pRight.x, pRight.y);
                ctx.lineTo(pBottom.x, pBottom.y);
                break;
              case 10:
                ctx.moveTo(pTop.x, pTop.y);
                ctx.lineTo(pRight.x, pRight.y);
                ctx.moveTo(pLeft.x, pLeft.y);
                ctx.lineTo(pBottom.x, pBottom.y);
                break;
            }
          }
        }
        ctx.stroke();
      });

      // Reset shadows to ensure clean state for subsequent rendering frames
      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
    };
  }, [isDarkMode]);

  return (
    <div
      ref={containerRef}
      id="topographic-pattern-container"
      className="w-full h-full relative"
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full block opacity-75 md:opacity-100 transition-opacity duration-700 pointer-events-none"
      />
    </div>
  );
};
