import React, { useEffect, useRef } from "react";

interface PixelTransitionOverlayProps {
  phase: "idle" | "incoming" | "revealing";
  variant: "curtain" | "ripple";
  mode: "dark" | "light";
  accentHex?: string;
  origin?: { x: number; y: number };
  incomingDurationMs?: number;
  revealingDurationMs?: number;
}

export const PixelTransitionOverlay: React.FC<PixelTransitionOverlayProps> = ({
  phase,
  variant,
  mode,
  accentHex = "#ffffff",
  origin,
  incomingDurationMs,
  revealingDurationMs,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef(phase);
  const phaseStartRef = useRef<number>(performance.now());
  const prevPhaseRef = useRef(phase);

  if (prevPhaseRef.current !== phase) {
    prevPhaseRef.current = phase;
    phaseRef.current = phase;
    phaseStartRef.current = performance.now();
  }

  useEffect(() => {
    if (phase === "idle") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
    ctx.imageSmoothingEnabled = false;

    const cellSize = variant === "ripple"
      ? width < 768 ? 22 : 28
      : width < 768 ? 24 : 32;

    const cols = Math.ceil(width / cellSize);
    const rows = Math.ceil(height / cellSize);

    const originX = origin?.x ?? width / 2;
    const originY = origin?.y ?? height / 2;

    // Maximum radial distance from origin to any corner
    const maxDist = Math.max(
      Math.hypot(originX, originY),
      Math.hypot(width - originX, originY),
      Math.hypot(originX, height - originY),
      Math.hypot(width - originX, height - originY)
    ) || 1;

    // Precompute deterministic per-cell metrics for zero allocation inside rAF
    const cellCount = cols * rows;
    const cellThreshold = new Float32Array(cellCount);
    const cellHash = new Float32Array(cellCount);

    for (let r = 0; r < rows; r++) {
      const cy = (r + 0.5) * cellSize;
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        const cx = (c + 0.5) * cellSize;
        // Deterministic integer hash 0..1
        const h = (((r * 73856093) ^ (c * 19349663) ^ ((r + c) * 83492791)) >>> 0) % 1000;
        const jitter = h / 1000;
        cellHash[idx] = jitter;

        if (variant === "ripple") {
          const distNorm = Math.hypot(cx - originX, cy - originY) / maxDist;
          const checkerBias = ((r + c) & 1) * 0.045;
          cellThreshold[idx] = distNorm * 0.72 + jitter * 0.14 + checkerBias;
        } else {
          // Curtain: retro staggered columns (matches outer-to-inner vertical bands + pixel teeth)
          const bandIndex = Math.min(4, Math.floor((c / cols) * 5));
          const bandDelay = (4 - bandIndex) * 0.055;
          const rowNorm = r / Math.max(1, rows - 1);
          const edgeTooth = (((c & 1) === 0 ? 0.03 : 0) + jitter * 0.05);
          cellThreshold[idx] = bandDelay + rowNorm * 0.68 + edgeTooth;
        }
      }
    }

    const bgColor = mode === "dark" ? "#09090b" : "#fafafa";
    const gridLineColor = mode === "dark" ? "rgba(255, 255, 255, 0.09)" : "rgba(9, 9, 11, 0.08)";
    const ditherStepColors = [0, 0.36, 0.7, 1];

    const inDur = incomingDurationMs ?? (variant === "ripple" ? 400 : 720);
    const revDur = revealingDurationMs ?? (variant === "ripple" ? 760 : 1020);

    let rafId = 0;

    const renderFrame = (now: number) => {
      const currentPhase = phaseRef.current;
      if (currentPhase === "idle") return;

      const elapsed = now - phaseStartRef.current;
      ctx.clearRect(0, 0, width, height);

      if (variant === "ripple") {
        if (currentPhase === "incoming") {
          const t = Math.min(1, elapsed / inDur);
          // Smooth front advancing past 1.0 so screen is 100% solid by t >= 0.9
          const front = t * 1.15;

          if (t >= 0.96) {
            ctx.fillStyle = bgColor;
            ctx.fillRect(0, 0, width, height);
          } else {
            for (let r = 0; r < rows; r++) {
              const y = r * cellSize;
              for (let c = 0; c < cols; c++) {
                const idx = r * cols + c;
                const delta = front - cellThreshold[idx];
                if (delta <= 0) continue;

                // Quantize into 4 discrete pixel growth steps
                const rawStage = Math.min(1, delta / 0.22);
                const stepIdx = rawStage >= 0.98 ? 3 : rawStage >= 0.62 ? 2 : rawStage >= 0.28 ? 1 : 0;
                if (stepIdx === 0 && rawStage > 0.05) {
                  // Leading spark pixel dot
                  const s = Math.max(4, Math.floor(cellSize * 0.32));
                  const off = Math.floor((cellSize - s) * 0.5);
                  ctx.fillStyle = cellHash[idx] > 0.55 ? accentHex : bgColor;
                  ctx.fillRect(c * cellSize + off, y + off, s, s);
                  continue;
                }

                const scale = ditherStepColors[stepIdx];
                if (scale <= 0) continue;

                if (scale >= 1) {
                  ctx.fillStyle = bgColor;
                  ctx.fillRect(c * cellSize, y, cellSize, cellSize);
                } else {
                  const s = Math.max(2, Math.round(cellSize * scale));
                  const off = Math.floor((cellSize - s) * 0.5);
                  ctx.fillStyle = bgColor;
                  ctx.fillRect(c * cellSize + off, y + off, s, s);
                }
              }
            }
          }
        } else if (currentPhase === "revealing") {
          const t = Math.min(1, elapsed / revDur);
          // Dissolve outward from center in quantized pixel steps
          const front = t * 1.18;

          for (let r = 0; r < rows; r++) {
            const y = r * cellSize;
            for (let c = 0; c < cols; c++) {
              const idx = r * cols + c;
              const delta = front - cellThreshold[idx];

              if (delta <= 0) {
                ctx.fillStyle = bgColor;
                ctx.fillRect(c * cellSize, y, cellSize, cellSize);
                continue;
              }

              const remain = 1 - Math.min(1, delta / 0.24);
              if (remain <= 0.04) continue;

              const stepIdx = remain >= 0.72 ? 2 : remain >= 0.35 ? 1 : 0;
              if (stepIdx === 0) {
                const s = Math.max(3, Math.floor(cellSize * 0.26));
                const off = Math.floor((cellSize - s) * 0.5);
                ctx.fillStyle = cellHash[idx] > 0.6 ? accentHex : bgColor;
                ctx.fillRect(c * cellSize + off, y + off, s, s);
              } else {
                const scale = ditherStepColors[stepIdx];
                const s = Math.max(2, Math.round(cellSize * scale));
                const off = Math.floor((cellSize - s) * 0.5);
                ctx.fillStyle = bgColor;
                ctx.fillRect(c * cellSize + off, y + off, s, s);
              }
            }
          }
        }
      } else {
        // Curtain Pixel Wipe (Home Jump & Contact Curtain)
        const numBands = 5;
        const bandWidth = Math.ceil(cols / numBands);

        if (currentPhase === "incoming") {
          const t = Math.min(1, elapsed / inDur);
          // Ease in-out stepped progress
          const front = t * 1.16;

          if (t >= 0.96) {
            ctx.fillStyle = bgColor;
            ctx.fillRect(0, 0, width, height);
            // Crisp vertical column pixel seams matching 5-column signature
            ctx.fillStyle = gridLineColor;
            for (let b = 1; b < numBands; b++) {
              ctx.fillRect(b * bandWidth * cellSize, 0, 2, height);
            }
          } else {
            for (let r = 0; r < rows; r++) {
              const y = r * cellSize;
              for (let c = 0; c < cols; c++) {
                const idx = r * cols + c;
                const delta = front - cellThreshold[idx];
                if (delta <= 0) continue;

                const rawStage = Math.min(1, delta / 0.14);
                if (rawStage >= 0.95) {
                  ctx.fillStyle = bgColor;
                  ctx.fillRect(c * cellSize, y, cellSize, cellSize);
                } else if (rawStage >= 0.5) {
                  // Leading stepped pixel block
                  const s = Math.round(cellSize * 0.72);
                  const off = Math.floor((cellSize - s) * 0.5);
                  ctx.fillStyle = bgColor;
                  ctx.fillRect(c * cellSize + off, y + off, s, s);
                } else {
                  // Trailing checker pixel spark at curtain edge
                  const s = Math.max(4, Math.floor(cellSize * 0.4));
                  const off = Math.floor((cellSize - s) * 0.5);
                  ctx.fillStyle = cellHash[idx] > 0.72 ? accentHex : bgColor;
                  ctx.fillRect(c * cellSize + off, y + off, s, s);
                }
              }
            }
            // Crisp 2px pixel column borders down to filled height
            ctx.fillStyle = gridLineColor;
            for (let b = 1; b < numBands; b++) {
              const seamCol = b * bandWidth;
              const seamHeight = Math.min(height, Math.floor(front * rows * cellSize));
              ctx.fillRect(seamCol * cellSize, 0, 2, seamHeight);
            }
          }
        } else if (currentPhase === "revealing") {
          const t = Math.min(1, elapsed / revDur);
          const front = t * 1.18;

          for (let r = 0; r < rows; r++) {
            const y = r * cellSize;
            const revRowNorm = 1 - r / Math.max(1, rows - 1);
            for (let c = 0; c < cols; c++) {
              const idx = r * cols + c;
              const bandIndex = Math.min(4, Math.floor((c / cols) * 5));
              const bandDelay = bandIndex * 0.065;
              const threshold = bandDelay + revRowNorm * 0.68 + ((c & 1) === 0 ? 0.03 : 0) + cellHash[idx] * 0.05;
              const delta = front - threshold;

              if (delta <= 0) {
                ctx.fillStyle = bgColor;
                ctx.fillRect(c * cellSize, y, cellSize, cellSize);
                continue;
              }

              const remain = 1 - Math.min(1, delta / 0.14);
              if (remain <= 0.04) continue;

              if (remain >= 0.52) {
                const s = Math.round(cellSize * 0.68);
                const off = Math.floor((cellSize - s) * 0.5);
                ctx.fillStyle = bgColor;
                ctx.fillRect(c * cellSize + off, y + off, s, s);
              } else {
                const s = Math.max(4, Math.floor(cellSize * 0.36));
                const off = Math.floor((cellSize - s) * 0.5);
                ctx.fillStyle = cellHash[idx] > 0.72 ? accentHex : bgColor;
                ctx.fillRect(c * cellSize + off, y + off, s, s);
              }
            }
          }
          // Subtle pixel column seam dividers on remaining solid pixels
          ctx.fillStyle = gridLineColor;
          for (let b = 1; b < numBands; b++) {
            const bandDelay = b * 0.065;
            const remainRatio = Math.max(0, 1 - Math.max(0, front - bandDelay) / 0.72);
            const seamH = Math.floor(height * remainRatio);
            if (seamH > 0) {
              ctx.fillRect(b * bandWidth * cellSize, 0, 2, seamH);
            }
          }
        }
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [phase, variant, mode, accentHex, origin?.x, origin?.y, incomingDurationMs, revealingDurationMs]);

  if (phase === "idle") return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-[130] w-full h-full pointer-events-none select-none"
      style={{ imageRendering: "pixelated" }}
    />
  );
};
