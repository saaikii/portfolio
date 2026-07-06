import React, { useEffect, useRef } from "react";
import { MotionValue } from "motion/react";

interface TopographicBackgroundProps {
  isDarkMode: boolean;
  progress?: MotionValue<number>;
  entranceProgress?: MotionValue<number>;
}

// 2D Noise helper for smooth organic topography using highly optimized Float32 and Int32 flat tables
class SmoothNoise2D {
  private p: Int32Array = new Int32Array(512);
  private pFloat: Float32Array = new Float32Array(512);
  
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
    for (let i = 0; i < 512; i++) {
      this.pFloat[i] = this.p[i] / 255.0;
    }
  }

  private fade(t: number): number {
    return t * t * t * (t * (t * 6 - 15) + 10);
  }

  private lerp(t: number, a: number, b: number): number {
    return a + t * (b - a);
  }

  public noise(x: number, y: number): number {
    // Add positive offsets to ensure inputs are always positive for super-fast bitwise flooring
    const nx = x + 10000;
    const ny = y + 10000;
    const ix = nx | 0;
    const iy = ny | 0;
    const X = ix & 255;
    const Y = iy & 255;

    const xf = nx - ix;
    const yf = ny - iy;

    const u = this.fade(xf);
    const v = this.fade(yf);

    const idxA = this.p[X] + Y;
    const idxB = this.p[X + 1] + Y;

    const valAA = this.pFloat[idxA];
    const valAB = this.pFloat[idxA + 1];
    const valBA = this.pFloat[idxB];
    const valBB = this.pFloat[idxB + 1];

    return this.lerp(v, this.lerp(u, valAA, valBA), this.lerp(u, valAB, valBB));
  }
}

export const TopographicBackground: React.FC<TopographicBackgroundProps> = ({ isDarkMode, progress, entranceProgress }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const noiseGenerator = useRef(new SmoothNoise2D());

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let animationFrameId: number;
    let width = 0;
    let height = 0;

    // Streamlined grid size for beautiful curves with 40% fewer cell evaluations
    let cols = 22;
    let rows = 15;
    let grid: number[][] = [];

    const resizeMatrix = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      
      // Cap devicePixelRatio to 1.3 for buttery smooth framerate on high-res / retina / mobile screens
      const dpr = Math.min(1.3, window.devicePixelRatio || 1);
      width = parent.clientWidth;
      height = parent.clientHeight;
      
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.scale(dpr, dpr);

      // Highly optimized resolution matching screen footprint
      if (width < 640) {
        cols = 14;
        rows = 11;
      } else if (width < 1024) {
        cols = 18;
        rows = 13;
      } else {
        cols = 22;
        rows = 15;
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

    let lastRenderTime = 0;
    const targetFps = 32; // Organic slow-moving patterns look extremely smooth at 32 FPS, slashing CPU/GPU load in half
    const fpsInterval = 1000 / targetFps;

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

    const render = (timestamp: number) => {
      animationFrameId = requestAnimationFrame(render);

      if (!lastRenderTime) {
        lastRenderTime = timestamp;
      }

      // Enforce FPS throttling to prevent unnecessary redraws (saves battery and heating on mobile/high-refresh screens)
      const elapsed = timestamp - lastRenderTime;
      if (elapsed < fpsInterval) return;

      // Adjust elapsed time to keep animation speeds perfectly consistent across any frame timing
      lastRenderTime = timestamp - (elapsed % fpsInterval);

      // Gently step time based on how much real time has passed (16.66ms is the baseline of 60 FPS)
      const frameMultiplier = Math.min(3, elapsed / 16.66);
      time += 0.0006 * frameMultiplier;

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
        return;
      }

      const cellW = width / (cols - 1);
      const cellH = height / (rows - 1);

      // Precompute Y-coordinates
      const gyArr = new Float32Array(rows);
      for (let r = 0; r < rows; r++) {
        gyArr[r] = r * cellH;
      }

      const isMobile = width < 768;

      // Adjust coordinate frequency scale for mobile/tablet screens so they match the beautiful desktop aspect ratio and zoom
      const coordScale = width < 1024 ? Math.min(2.4, 960 / width) : 1.0;

      // Generate Altitude field at grid coordinates with fluid domain warping for a liquid metal marble flow
      for (let c = 0; c < cols; c++) {
        const gx = c * cellW;
        for (let r = 0; r < rows; r++) {
          const gy = gyArr[r];

          const sx = gx * coordScale;
          const sy = gy * coordScale;

          // Domain warping (liquid marble flow effect matching the reference photo)
          const warpX = noiseGenerator.current.noise(sx * 0.003 + time * 0.18, sy * 0.003 + time * 0.12) * 150.0;
          const warpY = noiseGenerator.current.noise(sx * 0.003 - time * 0.12, sy * 0.003 + time * 0.18) * 150.0;

          const wx = sx + warpX;
          const wy = sy + warpY;

          // Single-octave noise sample on mobile to double rendering speed, dual-octave details on desktop
          const val1 = noiseGenerator.current.noise(wx * 0.0016 + time * 0.15, wy * 0.0018 + time * 0.12);
          
          let altitude = val1;
          if (!isMobile) {
            const val2 = noiseGenerator.current.noise(wx * 0.0042 - time * 0.22, wy * 0.0045 + time * 0.18);
            altitude = val1 * 0.65 + val2 * 0.35;
          }

          grid[c][r] = altitude * smoothFormation;
        }
      }

      // Beautiful elevation thresholds (topographic contour lines)
      const levels = [0.25, 0.31, 0.37, 0.43, 0.49, 0.55, 0.61, 0.67, 0.73, 0.79, 0.85];

      // Ultra-Realistic Liquid Chrome Gradient based on the reference photo:
      const shineShift = Math.sin(time * 2.5) * 0.15; // smooth slow sliding highlights
      const grad = ctx.createLinearGradient(0, 0, width, height);
      
      const stops = isDarkMode ? [
        { pos: 0.0, color: "rgba(10, 10, 16, 0.95)" },      // Dark Obsidian Valley
        { pos: 0.12, color: "rgba(125, 135, 165, 0.9)" },    // Muted steel blue
        { pos: 0.22, color: "rgba(255, 255, 255, 1.0)" },    // Specular silver highlight
        { pos: 0.32, color: "rgba(180, 165, 215, 0.95)" },   // Molten lavender-lilac
        { pos: 0.45, color: "rgba(8, 8, 12, 1.0)" },         // Glossy black valley
        { pos: 0.58, color: "rgba(240, 245, 255, 1.0)" },    // Platinum highlight
        { pos: 0.70, color: "rgba(150, 180, 215, 0.9)" },    // Electric sky-blue
        { pos: 0.82, color: "rgba(255, 255, 255, 1.0)" },    // Secondary hot specular highlight
        { pos: 0.92, color: "rgba(110, 115, 135, 0.9)" },    // Soft gray brushed chrome
        { pos: 1.0, color: "rgba(15, 15, 22, 0.95)" }        // Dark obsidian valley
      ] : [
        // Light Mode Chrome: high reflection, sky blues and lavenders with polished steel cuts
        { pos: 0.0, color: "rgba(20, 20, 35, 0.95)" },       // Deep graphite steel
        { pos: 0.15, color: "rgba(185, 175, 215, 0.95)" },   // Soft liquid lavender
        { pos: 0.28, color: "rgba(255, 255, 255, 1.0)" },    // Specular platinum white
        { pos: 0.40, color: "rgba(60, 65, 85, 0.95)" },      // Cool graphite valley
        { pos: 0.52, color: "rgba(255, 255, 255, 1.0)" },    // Secondary hot highlight
        { pos: 0.65, color: "rgba(155, 185, 220, 0.9)" },    // Reflected sky-blue
        { pos: 0.78, color: "rgba(30, 32, 45, 0.95)" },      // Dark charcoal crease
        { pos: 0.90, color: "rgba(240, 242, 250, 1.0)" },    // Silver-white highlight
        { pos: 1.0, color: "rgba(40, 42, 55, 0.95)" }        // Steel/graphite edge
      ];

      stops.forEach(s => {
        let shiftedPos = s.pos + shineShift;
        if (shiftedPos < 0) shiftedPos = 0;
        if (shiftedPos > 1) shiftedPos = 1;
        grad.addColorStop(shiftedPos, s.color);
      });

      levels.forEach((threshold) => {
        const isMajor = Math.abs(threshold * 100 % 3) < 0.1; 
        
        // Multiplied by smoothFormation to fade gracefully
        const strokeAlpha = (isDarkMode 
          ? (isMajor ? 0.38 : 0.24)
          : (isMajor ? 0.52 : 0.36)) * smoothFormation;

        // Apply alpha globally
        ctx.globalAlpha = strokeAlpha;

        ctx.beginPath();

        // Perform Marching Squares contouring
        for (let c = 0; c < cols - 1; c++) {
          const x0 = c * cellW;
          const x1 = (c + 1) * cellW;
          
          for (let r = 0; r < rows - 1; r++) {
            const y0 = r * cellH;
            const y1 = (r + 1) * cellH;

            const v00 = grid[c][r];
            const v10 = grid[c + 1][r];
            const v11 = grid[c + 1][r + 1];
            const v01 = grid[c][r + 1];

            let mask = 0;
            if (v00 >= threshold) mask |= 1;
            if (v10 >= threshold) mask |= 2;
            if (v11 >= threshold) mask |= 4;
            if (v01 >= threshold) mask |= 8;

            if (mask === 0 || mask === 15) continue;

            const pTop = getIntersection(x0, y0, v00, x1, y0, v10, threshold);
            const pRight = getIntersection(x1, y0, v10, x1, y1, v11, threshold);
            const pBottom = getIntersection(x0, y1, v01, x1, y1, v11, threshold);
            const pLeft = getIntersection(x0, y0, v00, x0, y1, v01, threshold);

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

        // --- 3D DUAL-STROKE METAL TUBE EFFECT ---
        // Step 1: Draw the underlying shadow with manual transformation translation (avoiding extremely slow native canvas shadows)
        const shadowOffsetX = isDarkMode ? 3.0 : 1.5;
        const shadowOffsetY = isDarkMode ? 3.0 : 1.5;
        
        ctx.save();
        ctx.translate(shadowOffsetX, shadowOffsetY);
        ctx.lineWidth = isMajor ? 11.0 : 7.0;
        ctx.strokeStyle = isDarkMode ? "rgba(5, 5, 10, 0.85)" : "rgba(25, 25, 35, 0.35)"; // Slightly transparent shadow looks more organic
        ctx.stroke();
        ctx.restore();

        // Step 2: Draw the gleaming multi-stop liquid chrome gradient core right down the center
        ctx.lineWidth = isMajor ? 5.5 : 3.5;
        ctx.strokeStyle = grad;
        ctx.stroke();
      });

      // Reset global alpha and shadows to ensure clean state for subsequent rendering frames
      ctx.globalAlpha = 1.0;
    };

    // First frame initialization trigger
    animationFrameId = requestAnimationFrame(render);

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
