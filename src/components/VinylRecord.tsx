import React, { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";

interface VinylRecordProps {
  isDarkMode?: boolean;
  isAttached?: boolean;
  paused?: boolean;
}

const ART_SIZE = 64;

function bakePixelVinyl(
  canvas: HTMLCanvasElement,
  flowerImg: HTMLImageElement | null
) {
  canvas.width = ART_SIZE;
  canvas.height = ART_SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, ART_SIZE, ART_SIZE);

  const img = ctx.createImageData(ART_SIZE, ART_SIZE);
  const data = img.data;
  const cx = (ART_SIZE - 1) / 2;
  const cy = (ART_SIZE - 1) / 2;

  const setPx = (x: number, y: number, r: number, g: number, b: number, a = 255) => {
    const i = (y * ART_SIZE + x) * 4;
    data[i] = r;
    data[i + 1] = g;
    data[i + 2] = b;
    data[i + 3] = a;
  };

  for (let y = 0; y < ART_SIZE; y++) {
    for (let x = 0; x < ART_SIZE; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const d = Math.sqrt(dx * dx + dy * dy);

      if (d > 31.6) continue;

      // Outer stepped pixel rim
      if (d > 30.2) {
        if (dx + dy < -18) {
          setPx(x, y, 63, 63, 70); // Subtle top-left rim highlight
        } else {
          setPx(x, y, 6, 6, 9);
        }
        continue;
      }

      // Inner center label boundary & dark label background
      if (d <= 15.2) {
        if (d > 14.0) {
          setPx(x, y, 28, 28, 34); // Stepped inner label groove
        } else {
          setPx(x, y, 8, 8, 11);
        }
        continue;
      }

      // Concentric stepped vinyl grooves
      const ring = Math.round(d) % 3;
      let r = ring === 1 ? 22 : ring === 2 ? 15 : 10;
      let g = ring === 1 ? 22 : ring === 2 ? 15 : 10;
      let b = ring === 1 ? 27 : ring === 2 ? 19 : 13;

      // Retro diagonal pixel specular reflections
      const angle = Math.atan2(dy, dx);
      const dTopLeft = Math.abs(Math.atan2(Math.sin(angle + 2.356), Math.cos(angle + 2.356)));
      const dBottomRight = Math.abs(Math.atan2(Math.sin(angle - 0.785), Math.cos(angle - 0.785)));
      const dHighlight = Math.min(dTopLeft, dBottomRight);

      const dCross = Math.abs(Math.atan2(Math.sin(angle + 0.785), Math.cos(angle + 0.785)));
      const checker = (x + y) & 1;

      if (dHighlight < 0.22) {
        const boost = ring === 1 ? 46 : ring === 2 ? 34 : 26;
        r += boost;
        g += boost;
        b += boost + 3;
      } else if (dHighlight < 0.38 && (dHighlight < 0.3 || checker === 0)) {
        const boost = ring === 1 ? 22 : 14;
        r += boost;
        g += boost;
        b += boost + 2;
      } else if (dCross < 0.18 && checker === 0) {
        r += 14;
        g += 14;
        b += 18;
      }

      setPx(x, y, r, g, b);
    }
  }

  ctx.putImageData(img, 0, 0);

  // Stamp crisp pixel-snapped NewJeans Murakami flower center asset
  if (flowerImg && flowerImg.complete && flowerImg.naturalWidth > 0) {
    const labelSize = 26;
    const offset = Math.floor((ART_SIZE - labelSize) / 2);
    const tmp = document.createElement("canvas");
    tmp.width = labelSize;
    tmp.height = labelSize;
    const tctx = tmp.getContext("2d");
    if (tctx) {
      tctx.imageSmoothingEnabled = false;
      tctx.clearRect(0, 0, labelSize, labelSize);
      tctx.drawImage(flowerImg, 0, 0, labelSize, labelSize);

      // Snap semi-transparent antialiasing edges to crisp pixel art
      const lImg = tctx.getImageData(0, 0, labelSize, labelSize);
      const ld = lImg.data;
      const lcx = (labelSize - 1) / 2;
      const lcy = (labelSize - 1) / 2;
      for (let py = 0; py < labelSize; py++) {
        for (let px = 0; px < labelSize; px++) {
          const i = (py * labelSize + px) * 4;
          const dist = Math.hypot(px - lcx, py - lcy);
          if (dist > 13.3 || ld[i + 3] < 96) {
            ld[i + 3] = 0;
          } else {
            ld[i + 3] = 255;
          }
        }
      }
      tctx.putImageData(lImg, 0, 0);
      ctx.drawImage(tmp, offset, offset);
    }
  }

  // Crisp 2x2 pixel center spindle hole
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(ART_SIZE / 2 - 1, ART_SIZE / 2 - 1, 2, 2);
}

const PixelNoteSingle: React.FC<{ className?: string }> = React.memo(({ className = "" }) => (
  <svg
    viewBox="0 0 8 10"
    fill="none"
    shapeRendering="crispEdges"
    aria-hidden="true"
    className={`w-3.5 h-4 ${className}`}
  >
    <path
      d="M4,0h2v1H4z M3,1h1v5H3z M6,1h1v2H6z M4,3h2v1H4z M1,5h2v1H1z M4,5h1v3H4z M0,6h1v2H0z M1,8h3v1H1z"
      fill="#09090b"
    />
    <path
      d="M4,1h2v2H4z M1,6h3v2H1z M3,4h1v2H3z"
      fill="#22d3ee"
    />
    <rect x="1" y="6" width="1" height="1" fill="#a5f3fc" />
  </svg>
));

const PixelNoteDouble: React.FC<{ className?: string }> = React.memo(({ className = "" }) => (
  <svg
    viewBox="0 0 11 10"
    fill="none"
    shapeRendering="crispEdges"
    aria-hidden="true"
    className={`w-4 h-3.5 ${className}`}
  >
    <path
      d="M3,0h7v1H3z M2,1h1v5H2z M10,1h1v5H10z M3,3h6v1H3z M9,3h1v3H9z M1,5h1v1H1z M7,5h2v1H7z M0,6h1v2H0z M3,6h1v2H3z M6,6h1v2H6z M1,8h2v1H1z M7,8h3v1H7z"
      fill="#09090b"
    />
    <path
      d="M3,1h7v2H3z M1,6h2v2H1z M7,6h3v2H7z M3,3h1v3H3z M9,3h1v3H9z"
      fill="#f472b6"
    />
    <rect x="1" y="6" width="1" height="1" fill="#fbcfe8" />
    <rect x="7" y="6" width="1" height="1" fill="#fbcfe8" />
  </svg>
));

export const VinylRecord: React.FC<VinylRecordProps> = React.memo(({ isAttached = false, paused = false }) => {
  const [isHovered, setIsHovered] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const shouldSpin = isAttached && !paused;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let cancelled = false;
    bakePixelVinyl(canvas, null);

    const flower = new Image();
    flower.crossOrigin = "anonymous";
    flower.onload = () => {
      if (!cancelled && canvasRef.current) {
        bakePixelVinyl(canvasRef.current, flower);
      }
    };
    flower.src = "/supernatural_logo.png";

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <motion.div
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className="w-full h-full flex items-center justify-center group"
      id="vinyl-record-block"
      style={{ touchAction: "none" }}
    >
      <div className="relative w-32 h-32 md:w-40 md:h-40 flex items-center justify-center">
        {/* Static subtle drop shadow behind the spinning pixel disc */}
        <div className="absolute inset-2 rounded-full bg-black/55 blur-md pointer-events-none" />

        {/* PIXEL-ART VINYL DISC */}
        <motion.div
          animate={{
            rotate: shouldSpin ? [0, 360] : isHovered ? 15 : 0,
            scale: isHovered ? 1.02 : 1.0,
          }}
          transition={{
            rotate: shouldSpin
              ? { repeat: Infinity, duration: 4, ease: "linear" }
              : { type: "spring", stiffness: 100, damping: 15 },
            scale: { duration: 0.2 },
          }}
          className="relative w-32 h-32 md:w-40 md:h-40 flex items-center justify-center cursor-grab transform-gpu will-change-transform"
        >
          <canvas
            ref={canvasRef}
            width={ART_SIZE}
            height={ART_SIZE}
            aria-label="Supernatural Pixel Vinyl Disc"
            className="w-full h-full block pointer-events-none select-none"
            style={{ imageRendering: "pixelated" }}
          />
        </motion.div>

        {/* Pixelated floating music notes while playing */}
        {shouldSpin && (
          <>
            <motion.div
              initial={{ y: -5, x: 10, opacity: 0, scale: 0.5 }}
              animate={{ y: -65, x: 25, opacity: 0.9, scale: 1.2 }}
              transition={{ repeat: Infinity, duration: 2.2, ease: "easeOut" }}
              className="absolute z-30 pointer-events-none"
            >
              <PixelNoteSingle />
            </motion.div>
            <motion.div
              initial={{ y: 5, x: -10, opacity: 0, scale: 0.5 }}
              animate={{ y: -75, x: -25, opacity: 0.9, scale: 1.15 }}
              transition={{ repeat: Infinity, duration: 2.5, delay: 0.6, ease: "easeOut" }}
              className="absolute z-30 pointer-events-none"
            >
              <PixelNoteDouble />
            </motion.div>
          </>
        )}
      </div>
    </motion.div>
  );
});
