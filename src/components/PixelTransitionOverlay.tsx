import React, { useEffect, useRef } from "react";

interface PixelTransitionOverlayProps {
  phase: "idle" | "incoming" | "revealing";
  variant: "curtain" | "ripple" | "garganta";
  mode: "dark" | "light";
  accentHex?: string;
  origin?: { x: number; y: number };
  incomingDurationMs?: number;
  revealingDurationMs?: number;
  onIncomingComplete?: () => void;
  onRevealingComplete?: () => void;
}

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInCubic = (t: number) => t * t * t;
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

const colHash = (a: number, b: number, seed = 17): number => {
  const h = (((a * 73856093) ^ (b * 19349663) ^ (seed * 83492791)) >>> 0) % 10000;
  return h / 10000;
};

export const PixelTransitionOverlay: React.FC<PixelTransitionOverlayProps> = ({
  phase,
  variant,
  mode,
  accentHex = "#ffffff",
  origin,
  incomingDurationMs,
  revealingDurationMs,
  onIncomingComplete,
  onRevealingComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef(phase);
  const phaseStartRef = useRef<number>(performance.now());
  const prevPhaseRef = useRef(phase);
  const needsAnchorRef = useRef(false);
  const accentHexRef = useRef(accentHex);
  const modeRef = useRef(mode);
  const onIncomingCompleteRef = useRef(onIncomingComplete);
  const onRevealingCompleteRef = useRef(onRevealingComplete);
  const incomingNotifiedRef = useRef(false);
  const revealingNotifiedRef = useRef(false);

  accentHexRef.current = accentHex;
  modeRef.current = mode;
  onIncomingCompleteRef.current = onIncomingComplete;
  onRevealingCompleteRef.current = onRevealingComplete;

  if (prevPhaseRef.current !== phase) {
    prevPhaseRef.current = phase;
    phaseRef.current = phase;
    phaseStartRef.current = performance.now();
    needsAnchorRef.current = true;
    if (phase === "incoming") incomingNotifiedRef.current = false;
    if (phase === "revealing") revealingNotifiedRef.current = false;
  }

  const isActive = phase !== "idle";

  useEffect(() => {
    if (!isActive) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const width = window.innerWidth;
    const height = window.innerHeight;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    ctx.imageSmoothingEnabled = false;

    if (variant === "garganta") {
      const px = width < 640 ? 6 : 8;
      const cols = Math.ceil(width / px);
      const rows = Math.ceil(height / px);
      const midRow = origin
        ? Math.round(rows * (0.5 + (origin.y / Math.max(1, height) - 0.5) * 0.24))
        : Math.floor(rows * 0.5);

      const inDur = incomingDurationMs ?? 880;
      const revDur = revealingDurationMs ?? 1680;

      // Build bold stepped rectangular jagged terraces + razor vertical spires (Bleach Garganta profile)
      const colTopStep = new Float32Array(cols);
      const colBotStep = new Float32Array(cols);
      const colSpireTop = new Uint8Array(cols);
      const colSpireBot = new Uint8Array(cols);
      const colFrayTop = new Uint8Array(cols);
      const colFrayBot = new Uint8Array(cols);
      const colEdgeFlag = new Uint8Array(cols);

      let c = 0;
      let tIdx = 0;
      while (c < cols) {
        const span = 3 + Math.floor(colHash(tIdx, 3, 91) * 5); // 3..7 pixel blocks per terrace plateau
        const stepT = 0.58 + colHash(tIdx, 11, 37) * 0.76;
        const stepB = 0.58 + colHash(tIdx, 19, 53) * 0.76;
        const endC = Math.min(cols, c + span);

        for (let k = c; k < endC; k++) {
          const microT = (colHash(k, 5, 13) - 0.5) * 0.08;
          const microB = (colHash(k, 7, 29) - 0.5) * 0.08;
          colTopStep[k] = stepT + microT;
          colBotStep[k] = stepB + microB;

          const isEdge = k === c || k === endC - 1;
          colEdgeFlag[k] = isEdge ? 1 : 0;

          // Tall sharp vertical spires shooting out from jagged plateaus and terrace corners
          const spireRollT = colHash(k, 41, 71);
          const spireRollB = colHash(k, 43, 89);
          if ((isEdge && spireRollT < 0.65) || spireRollT < 0.18) {
            colSpireTop[k] = 4 + Math.floor(colHash(k, 61, 17) * 14);
          }
          if ((isEdge && spireRollB < 0.65) || spireRollB < 0.18) {
            colSpireBot[k] = 4 + Math.floor(colHash(k, 67, 23) * 15);
          }

          // Comb fray teeth along the torn dimensional borders
          colFrayTop[k] = colHash(k, 73, 41) < 0.56 ? 1 + (colHash(k, 79, 43) < 0.38 ? 1 : 0) : 0;
          colFrayBot[k] = colHash(k, 83, 47) < 0.56 ? 1 + (colHash(k, 97, 59) < 0.38 ? 1 : 0) : 0;
        }
        c = endC;
        tIdx++;
      }

      const voidFill = "#030307";

      let rafId = 0;

      const renderGarganta = (now: number, isSyncInitial = false) => {
        const currentPhase = phaseRef.current;
        if (currentPhase === "idle") return;

        if (!isSyncInitial && needsAnchorRef.current) {
          phaseStartRef.current = now;
          needsAnchorRef.current = false;
        }

        const elapsed = Math.max(0, now - phaseStartRef.current);
        ctx.clearRect(0, 0, width, height);

        const rimBase = "#22222b";
        const rimEdge = "#363642";
        const spireTip = "#454554";
        const dur = currentPhase === "incoming" ? inDur : revDur;
        const t = clamp01(elapsed / dur);

        if (currentPhase === "incoming") {
          // Top & bottom stepped Garganta jaws clamp smoothly and completely shut at center line
          if (t >= 0.96) {
            ctx.fillStyle = voidFill;
            ctx.fillRect(0, 0, width, height);
            if (t >= 1 && !incomingNotifiedRef.current) {
              incomingNotifiedRef.current = true;
              onIncomingCompleteRef.current?.();
            }
          } else {
            const closeRaw = clamp01(t / 0.96);
            const closeP =
              closeRaw < 0.5
                ? 2 * closeRaw * closeRaw
                : 1 - Math.pow(-2 * closeRaw + 2, 2) / 2;
            const curveEnv = Math.sin(closeP * Math.PI);
            const topRows = new Int32Array(cols);
            const botRows = new Int32Array(cols);

            for (let col = 0; col < cols; col++) {
              const nx = (col / Math.max(1, cols - 1) - 0.5) * 2;
              const arch = Math.pow(Math.max(0, 1 - nx * nx * 0.92), 0.72);
              const jawOffsetT = ((1 - arch) * 9 + (colTopStep[col] - 0.96) * 8) * curveEnv;
              const jawOffsetB = ((1 - arch) * 9 + (colBotStep[col] - 0.96) * 8) * curveEnv;

              const baseTop = -2 + closeP * (midRow + 2);
              const baseBot = rows + 2 - closeP * (rows + 2 - midRow);

              topRows[col] = Math.min(midRow, Math.round(baseTop + jawOffsetT));
              botRows[col] = Math.max(midRow, Math.round(baseBot - jawOffsetB));
            }

            const spireScale = curveEnv;

            // Fill closing outer jaws (top: 0..topR, bottom: botR..rows) leaving live site visible between them
            ctx.fillStyle = voidFill;
            for (let col = 0; col < cols; col++) {
              const x = col * px;
              const topR = topRows[col];
              const botR = botRows[col];

              if (topR > 0) {
                ctx.fillRect(x, 0, px, Math.min(height, topR * px));
              }
              if (botR < rows) {
                const startY = Math.max(0, botR * px);
                ctx.fillRect(x, startY, px, height - startY);
              }

              // Razor vertical spires extending into the narrowing center strip
              const sT = Math.round(colSpireTop[col] * spireScale);
              if (sT > 0 && topR > -1 && topR < midRow) {
                const spireW = sT >= 7 ? Math.max(2, Math.floor(px * 0.55)) : Math.max(2, Math.floor(px * 0.38));
                for (let s = 0; s < sT; s++) {
                  const sy = (topR + s) * px;
                  if (sy >= midRow * px) break;
                  const taper = s > sT * 0.6 ? Math.max(2, Math.floor(spireW * 0.58)) : spireW;
                  const tOff = Math.floor((px - taper) * 0.5);
                  ctx.fillRect(x + tOff, sy, taper, px);
                }
              }

              const sB = Math.round(colSpireBot[col] * spireScale);
              if (sB > 0 && botR > midRow && botR <= rows + 1) {
                const spireW = sB >= 7 ? Math.max(2, Math.floor(px * 0.55)) : Math.max(2, Math.floor(px * 0.38));
                for (let s = 1; s <= sB; s++) {
                  const sy = (botR - s) * px;
                  if (sy <= midRow * px) break;
                  const taper = s > sB * 0.6 ? Math.max(2, Math.floor(spireW * 0.58)) : spireW;
                  const tOff = Math.floor((px - taper) * 0.5);
                  ctx.fillRect(x + tOff, sy, taper, px);
                }
              }
            }

            // Subtle lighter-black spatial edge rim along the closing stepped jaws
            for (let col = 0; col < cols; col++) {
              const x = col * px;
              const topR = topRows[col];
              const botR = botRows[col];

              if (topR > 0 && topR <= rows) {
                ctx.globalAlpha = colEdgeFlag[col] ? 0.95 : 0.85;
                ctx.fillStyle = colEdgeFlag[col] ? rimEdge : rimBase;
                ctx.fillRect(x, topR * px - Math.max(2, Math.floor(px * 0.35)), px, Math.max(2, Math.floor(px * 0.35)));
                ctx.globalAlpha = 1;
              }
              if (botR >= 0 && botR < rows) {
                ctx.globalAlpha = colEdgeFlag[col] ? 0.95 : 0.85;
                ctx.fillStyle = colEdgeFlag[col] ? rimEdge : rimBase;
                ctx.fillRect(x, botR * px, px, Math.max(2, Math.floor(px * 0.35)));
                ctx.globalAlpha = 1;
              }
            }
          }
        } else {
          // REVEALING: Open smoothly from center slit across full viewport with unhurried jaw travel
          if (t >= 0.97) {
            // Fully revealed — canvas completely transparent
            if (t >= 1 && !revealingNotifiedRef.current) {
              revealingNotifiedRef.current = true;
              onRevealingCompleteRef.current?.();
            }
          } else {
            const slitReach = t < 0.14 ? 0.25 + 0.75 * easeOutCubic(t / 0.14) : 1;
            const openU = clamp01(t / 0.97);
            const easeOpen = 1 - Math.pow(1 - openU, 1.3);
            const jawFactor = 0.03 + easeOpen * 1.92;
            const edgeGlowAlpha = openU > 0.80 ? Math.max(0, 1 - (openU - 0.80) / 0.20) : 0.95;

            const centerCol = (cols - 1) * 0.5;
            const maxSpan = centerCol * slitReach;

            const topRows = new Int32Array(cols);
            const botRows = new Int32Array(cols);
            const activeCol = new Uint8Array(cols);
            const edgeLift = clamp01((jawFactor - 0.72) / 0.58);
            const cornerBase = 0.16 + edgeLift * 0.84;

            for (let col = 0; col < cols; col++) {
              const distCol = Math.abs(col - centerCol);
              if (distCol > maxSpan) continue;
              activeCol[col] = 1;

              const nx = (col / Math.max(1, cols - 1) - 0.5) * 2;
              const arch = cornerBase + (1 - cornerBase) * Math.pow(Math.max(0, 1 - nx * nx * 0.90), 0.72);
              const rawHalfT = jawFactor * rows * 0.62 * arch * colTopStep[col];
              const rawHalfB = jawFactor * rows * 0.62 * arch * colBotStep[col];

              topRows[col] = Math.round(midRow - rawHalfT);
              botRows[col] = Math.round(midRow + Math.max(1, rawHalfB));
            }

            const spireActive = jawFactor > 0.02 && jawFactor < 1.55;
            const spireScale = jawFactor < 0.16 ? jawFactor / 0.16 : jawFactor > 1.15 ? Math.max(0.20, 1 - (jawFactor - 1.15) / 0.40) : 1;

            // 1. Cover outer frame with dark spatial veil, then cut out the jagged Garganta portal + spires
            // so the real website itself is cleanly visible inside the Garganta gate!
            ctx.fillStyle = voidFill;
            ctx.fillRect(0, 0, width, height);

            ctx.save();
            ctx.globalCompositeOperation = "destination-out";
            for (let col = 0; col < cols; col++) {
              if (!activeCol[col]) continue;
              const x = col * px;
              const topR = topRows[col];
              const botR = botRows[col];

              const clampTop = Math.max(0, topR);
              const clampBot = Math.min(rows, botR);
              if (clampBot > clampTop) {
                ctx.fillRect(x, clampTop * px, px, (clampBot - clampTop) * px);
              }

              if (spireActive) {
                const sT = Math.round(colSpireTop[col] * spireScale);
                if (sT > 0 && topR >= -2 && topR < rows + 2) {
                  const spireW = sT >= 7 ? Math.max(2, Math.floor(px * 0.56)) : Math.max(2, Math.floor(px * 0.38));
                  for (let s = 1; s <= sT; s++) {
                    const sy = (topR - s) * px;
                    if (sy + px < 0) break;
                    const taper = s > sT * 0.6 ? Math.max(2, Math.floor(spireW * 0.58)) : spireW;
                    const tOff = Math.floor((px - taper) * 0.5);
                    ctx.fillRect(x + tOff, sy, taper, px);
                  }
                }

                const sB = Math.round(colSpireBot[col] * spireScale);
                if (sB > 0 && botR >= -2 && botR <= rows + 2) {
                  const spireW = sB >= 7 ? Math.max(2, Math.floor(px * 0.56)) : Math.max(2, Math.floor(px * 0.38));
                  for (let s = 1; s <= sB; s++) {
                    const sy = (botR + s - 1) * px;
                    if (sy > height) break;
                    const taper = s > sB * 0.6 ? Math.max(2, Math.floor(spireW * 0.58)) : spireW;
                    const tOff = Math.floor((px - taper) * 0.5);
                    ctx.fillRect(x + tOff, sy, taper, px);
                  }
                }
              }

              const frayT = colFrayTop[col];
              if (frayT > 0 && spireActive && topR >= 0 && topR < rows) {
                for (let f = 1; f <= frayT; f++) {
                  if (((col + f) & 1) === 0) {
                    ctx.fillRect(x, (topR - f) * px, Math.max(2, Math.floor(px * 0.45)), px);
                  }
                }
              }
              const frayB = colFrayBot[col];
              if (frayB > 0 && spireActive && botR >= 0 && botR <= rows) {
                for (let f = 1; f <= frayB; f++) {
                  if (((col + f) & 1) === 1) {
                    ctx.fillRect(x + Math.floor(px * 0.3), (botR + f - 1) * px, Math.max(2, Math.floor(px * 0.45)), px);
                  }
                }
              }
            }
            ctx.restore();

            // 2. Subtle lighter-black spatial rim tracing the torn Garganta portal boundary & spire tips
            if (edgeGlowAlpha > 0.02) {
              for (let col = 0; col < cols; col++) {
                if (!activeCol[col]) continue;
                const x = col * px;
                const topR = topRows[col];
                const botR = botRows[col];

                if (topR >= 0 && topR < rows) {
                  const rimY = topR * px;
                  ctx.globalAlpha = (colEdgeFlag[col] ? 0.95 : 0.85) * edgeGlowAlpha;
                  ctx.fillStyle = colEdgeFlag[col] ? rimEdge : rimBase;
                  ctx.fillRect(x, rimY, px, Math.max(2, Math.floor(px * 0.34)));
                  ctx.globalAlpha = 1;
                }

                if (botR >= 0 && botR <= rows) {
                  const rimY = botR * px;
                  ctx.globalAlpha = (colEdgeFlag[col] ? 0.95 : 0.85) * edgeGlowAlpha;
                  ctx.fillStyle = colEdgeFlag[col] ? rimEdge : rimBase;
                  ctx.fillRect(x, rimY - Math.max(2, Math.floor(px * 0.34)), px, Math.max(2, Math.floor(px * 0.34)));
                  ctx.globalAlpha = 1;
                }

                if (spireActive) {
                  const sT = Math.round(colSpireTop[col] * spireScale);
                  if (sT > 0 && topR >= -2 && topR < rows + 2) {
                    const tipY = (topR - sT) * px;
                    if (tipY + px >= 0) {
                      ctx.globalAlpha = 0.90 * edgeGlowAlpha;
                      ctx.fillStyle = sT >= 10 ? spireTip : rimEdge;
                      ctx.fillRect(x + Math.floor(px * 0.35), tipY, Math.max(1, Math.floor(px * 0.3)), Math.max(2, Math.floor(px * 0.5)));
                      ctx.globalAlpha = 1;
                    }
                  }
                  const sB = Math.round(colSpireBot[col] * spireScale);
                  if (sB > 0 && botR >= -2 && botR <= rows + 2) {
                    const tipY = (botR + sB - 1) * px;
                    if (tipY <= height) {
                      ctx.globalAlpha = 0.90 * edgeGlowAlpha;
                      ctx.fillStyle = sB >= 10 ? spireTip : rimEdge;
                      ctx.fillRect(x + Math.floor(px * 0.35), tipY + Math.floor(px * 0.5), Math.max(1, Math.floor(px * 0.3)), Math.max(2, Math.floor(px * 0.5)));
                      ctx.globalAlpha = 1;
                    }
                  }
                }
              }
            }

            // Subtle dark-charcoal slash glint at slit endpoints during initial cut
            if (slitReach < 0.98) {
              const tipLeft = Math.max(0, Math.round(centerCol - maxSpan)) * px;
              const tipRight = Math.min(width - px, Math.round(centerCol + maxSpan) * px);
              const slitY = midRow * px;
              ctx.fillStyle = spireTip;
              ctx.fillRect(tipLeft, slitY, px * 2, px);
              ctx.fillRect(tipRight - px, slitY, px * 2, px);
              ctx.globalAlpha = 0.85;
              ctx.fillStyle = rimEdge;
              ctx.fillRect(Math.max(0, tipLeft - px), slitY - px, px * 3, px * 3);
              ctx.fillRect(Math.min(width - px * 3, tipRight - px), slitY - px, px * 3, px * 3);
              ctx.globalAlpha = 1;
            }
          }
        }

        rafId = requestAnimationFrame(renderGarganta);
      };

      renderGarganta(performance.now(), true);
      rafId = requestAnimationFrame(renderGarganta);
      return () => cancelAnimationFrame(rafId);
    }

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

                const rawStage = Math.min(1, delta / 0.22);
                const stepIdx = rawStage >= 0.98 ? 3 : rawStage >= 0.62 ? 2 : rawStage >= 0.28 ? 1 : 0;
                if (stepIdx === 0 && rawStage > 0.05) {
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
        const numBands = 5;
        const bandWidth = Math.ceil(cols / numBands);

        if (currentPhase === "incoming") {
          const t = Math.min(1, elapsed / inDur);
          const front = t * 1.16;

          if (t >= 0.96) {
            ctx.fillStyle = bgColor;
            ctx.fillRect(0, 0, width, height);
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
                  const s = Math.round(cellSize * 0.72);
                  const off = Math.floor((cellSize - s) * 0.5);
                  ctx.fillStyle = bgColor;
                  ctx.fillRect(c * cellSize + off, y + off, s, s);
                } else {
                  const s = Math.max(4, Math.floor(cellSize * 0.4));
                  const off = Math.floor((cellSize - s) * 0.5);
                  ctx.fillStyle = cellHash[idx] > 0.72 ? accentHex : bgColor;
                  ctx.fillRect(c * cellSize + off, y + off, s, s);
                }
              }
            }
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

    renderFrame(performance.now());
    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [isActive, variant, mode, accentHex, origin?.x, origin?.y, incomingDurationMs, revealingDurationMs]);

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
