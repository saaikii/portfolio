import React, { useEffect, useRef, type CSSProperties } from "react";
import { motion, MotionValue } from "motion/react";

type ColorMode = "mono" | "image";
type Fit = "cover" | "contain";

interface RevealOptions {
  size: number;
  softness: number;
}

const DEFAULTS = {
  fit: "cover" as Fit,
  focusY: 19,
  columns: 92,
  invert: false,
  contrast: 105,
  colorMode: "mono" as ColorMode,
  inkColor: "#FFFFFF",
  reveal: true,
  revealOptions: { size: 80, softness: 16 } as RevealOptions,
};

// 4x4 Bayer ordered dithering matrix normalized to [0, 1)
const BAYER_4X4: readonly number[][] = [
  [0 / 16, 8 / 16, 2 / 16, 10 / 16],
  [12 / 16, 4 / 16, 14 / 16, 6 / 16],
  [3 / 16, 11 / 16, 1 / 16, 9 / 16],
  [15 / 16, 7 / 16, 13 / 16, 5 / 16],
];

// Quantized 16-bit pixel alpha ramp (0 = background shows through)
const PIXEL_ALPHA_LEVELS = [0, 0.24, 0.44, 0.66, 0.86, 1] as const;

const contrastAt = (value: number) => 0.5 + (value / 100) * 2;

const clampFocus = (value: number) =>
  Math.min(100, Math.max(0, typeof value === "number" ? value : 50));

function placeRect(
  imgW: number,
  imgH: number,
  boxW: number,
  boxH: number,
  fit: Fit,
  focusY: number
) {
  const scale =
    fit === "contain"
      ? Math.min(boxW / imgW, boxH / imgH)
      : Math.max(boxW / imgW, boxH / imgH);
  const dw = imgW * scale;
  const dh = imgH * scale;
  const f = fit === "cover" ? clampFocus(focusY) / 100 : 0.5;
  return { dx: (boxW - dw) / 2, dy: (boxH - dh) * f, dw, dh };
}

interface PixelImageProps {
  image?: { src: string; srcSet?: string; alt?: string } | string;
  fit?: Fit;
  focusY?: number;
  columns?: number;
  ramp?: string;
  invert?: boolean;
  contrast?: number;
  colorMode?: ColorMode;
  inkColor?: string;
  reveal?: boolean;
  revealOptions?: RevealOptions;
  style?: CSSProperties;
}

function resolveImageSrc(image: unknown): string | undefined {
  if (!image) return undefined;
  if (typeof image === "string") return image.trim() || undefined;
  return (image as { src?: string }).src || undefined;
}

function PixelDitherPortraitCanvas(props: PixelImageProps) {
  const {
    image,
    fit = DEFAULTS.fit,
    focusY = DEFAULTS.focusY,
    columns = DEFAULTS.columns,
    invert = DEFAULTS.invert,
    contrast = DEFAULTS.contrast,
    colorMode = DEFAULTS.colorMode,
    inkColor = DEFAULTS.inkColor,
    reveal = DEFAULTS.reveal,
    revealOptions = DEFAULTS.revealOptions,
    style,
  } = props;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const offRef = useRef<HTMLCanvasElement | null>(null);
  const samplerRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const revealRef = useRef<HTMLCanvasElement | null>(null);
  const maskRef = useRef<HTMLCanvasElement | null>(null);
  const blobsRef = useRef<Array<{ x: number; y: number }>>([]);
  const seededRef = useRef(false);
  const pointer = useRef({ x: -9999, y: -9999, inside: false });

  const src = resolveImageSrc(image);
  const revealSize = revealOptions?.size ?? DEFAULTS.revealOptions.size;
  const revealSoftness =
    revealOptions?.softness ?? DEFAULTS.revealOptions.softness;

  useEffect(() => {
    const canvasEl = canvasRef.current;
    if (!canvasEl) return;
    const context = canvasEl.getContext("2d");
    if (!context) return;
    const canvas: HTMLCanvasElement = canvasEl;
    const ctx: CanvasRenderingContext2D = context;

    const punch = contrastAt(contrast);

    let raf = 0;
    let alive = true;
    let coverRect = { dx: 0, dy: 0, dw: 0, dh: 0 };

    const BLOB_COUNT = 5;
    blobsRef.current = Array.from({ length: BLOB_COUNT }, () => ({
      x: 0,
      y: 0,
    }));
    seededRef.current = false;

    function getSize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || 600;
      const h = canvas.clientHeight || 600;
      return { w, h, dpr };
    }

    function buildPixels() {
      const img = imgRef.current;
      if (!img) return;
      const { w, h, dpr } = getSize();
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));

      const cols = Math.max(16, Math.round(columns));
      const cellSize = (w * dpr) / cols;
      const rows = Math.max(1, Math.ceil((h * dpr) / cellSize));

      let sampler = samplerRef.current;
      if (!sampler) {
        sampler = document.createElement("canvas");
        samplerRef.current = sampler;
      }
      sampler.width = cols;
      sampler.height = rows;
      const sctx = sampler.getContext("2d", { willReadFrequently: true });
      if (!sctx) return;

      const place = placeRect(
        img.width,
        img.height,
        canvas.width,
        canvas.height,
        fit,
        focusY
      );
      sctx.clearRect(0, 0, cols, rows);
      sctx.drawImage(
        img,
        place.dx / cellSize,
        place.dy / cellSize,
        place.dw / cellSize,
        place.dh / cellSize
      );

      let data: Uint8ClampedArray;
      try {
        data = sctx.getImageData(0, 0, cols, rows).data;
      } catch {
        imgRef.current = null;
        return;
      }

      let off = offRef.current;
      if (!off) {
        off = document.createElement("canvas");
        offRef.current = off;
      }
      off.width = canvas.width;
      off.height = canvas.height;
      const octx = off.getContext("2d");
      if (!octx) return;
      octx.clearRect(0, 0, off.width, off.height);
      octx.imageSmoothingEnabled = false;

      const maxLevel = PIXEL_ALPHA_LEVELS.length - 1;
      const fadeMarginX = 0.12;
      const fadeMarginY = 0.12;

      for (let r = 0; r < rows; r++) {
        const normY = rows > 1 ? r / (rows - 1) : 0.5;
        const edgeY = Math.min(normY / fadeMarginY, (1 - normY) / fadeMarginY, 1);
        const y0 = Math.round(r * cellSize);
        const y1 = Math.round((r + 1) * cellSize);
        const ph = y1 - y0;
        if (ph <= 0) continue;

        for (let c = 0; c < cols; c++) {
          const normX = cols > 1 ? c / (cols - 1) : 0.5;
          const edgeX = Math.min(normX / fadeMarginX, (1 - normX) / fadeMarginX, 1);

          const edgeFactor = Math.max(0, Math.min(1, edgeX * edgeY));
          const smoothFade = edgeFactor * edgeFactor * (3 - 2 * edgeFactor);

          const i = (r * cols + c) * 4;
          const rr = data[i];
          const gg = data[i + 1];
          const bb = data[i + 2];
          let lum = (0.299 * rr + 0.587 * gg + 0.114 * bb) / 255;
          lum = (lum - 0.5) * punch + 0.5;
          if (invert) lum = 1 - lum;

          lum = lum * smoothFade;
          lum = lum < 0 ? 0 : lum > 1 ? 1 : lum;

          // Apply 4x4 Bayer ordered dithering to quantize into crisp pixel tone steps
          const scaled = lum * maxLevel;
          const baseLevel = Math.floor(scaled);
          const frac = scaled - baseLevel;
          const bayer = BAYER_4X4[r & 3][c & 3];
          const level =
            frac > bayer ? Math.min(maxLevel, baseLevel + 1) : baseLevel;

          if (level <= 0) continue;

          const x0 = Math.round(c * cellSize);
          const x1 = Math.round((c + 1) * cellSize);
          const pw = x1 - x0;
          if (pw <= 0) continue;

          octx.globalAlpha = PIXEL_ALPHA_LEVELS[level];
          if (colorMode === "image") {
            // 16-bit color quantization (32-step per channel)
            const qr = Math.round(rr / 32) * 32;
            const qg = Math.round(gg / 32) * 32;
            const qb = Math.round(bb / 32) * 32;
            octx.fillStyle = `rgb(${Math.min(255, qr)}, ${Math.min(
              255,
              qg
            )}, ${Math.min(255, qb)})`;
          } else {
            octx.fillStyle = inkColor;
          }
          octx.fillRect(x0, y0, pw, ph);
        }
      }

      octx.globalAlpha = 1;
      coverRect = place;
    }

    function ensureLayer(ref: { current: HTMLCanvasElement | null }) {
      let layer = ref.current;
      if (!layer) {
        layer = document.createElement("canvas");
        ref.current = layer;
      }
      if (
        layer.width !== canvas.width ||
        layer.height !== canvas.height
      ) {
        layer.width = canvas.width;
        layer.height = canvas.height;
      }
      return layer;
    }

    function updateBlobs() {
      const blobs = blobsRef.current;
      if (blobs.length === 0) return;
      const { dpr } = getSize();
      const tx = pointer.current.x * dpr;
      const ty = pointer.current.y * dpr;
      if (!seededRef.current) {
        for (const blob of blobs) {
          blob.x = tx;
          blob.y = ty;
        }
        seededRef.current = true;
        return;
      }
      blobs[0].x += (tx - blobs[0].x) * 0.35;
      blobs[0].y += (ty - blobs[0].y) * 0.35;
      for (let i = 1; i < blobs.length; i++) {
        blobs[i].x += (blobs[i - 1].x - blobs[i].x) * 0.35;
        blobs[i].y += (blobs[i - 1].y - blobs[i].y) * 0.35;
      }
    }

    function paint() {
      const off = offRef.current;
      if (!off) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(off, 0, 0);

      const img = imgRef.current;
      if (!reveal || !pointer.current.inside || !img) return;

      const { dpr } = getSize();
      const blobs = blobsRef.current;
      const photo = ensureLayer(revealRef);
      const pctx = photo.getContext("2d");
      const mask = ensureLayer(maskRef);
      const mctx = mask.getContext("2d");
      if (!pctx || !mctx) return;

      pctx.globalCompositeOperation = "source-over";
      pctx.clearRect(0, 0, photo.width, photo.height);
      pctx.drawImage(
        img,
        coverRect.dx,
        coverRect.dy,
        coverRect.dw,
        coverRect.dh
      );

      mctx.clearRect(0, 0, mask.width, mask.height);
      mctx.save();
      mctx.filter = `blur(${(revealSoftness * dpr).toFixed(1)}px)`;
      mctx.fillStyle = "#FFFFFF";
      for (let i = 0; i < blobs.length; i++) {
        const t = blobs.length <= 1 ? 0 : i / (blobs.length - 1);
        const radius = revealSize * dpr * (1 - t * 0.5);
        mctx.beginPath();
        mctx.arc(blobs[i].x, blobs[i].y, radius, 0, Math.PI * 2);
        mctx.fill();
      }
      mctx.restore();

      pctx.globalCompositeOperation = "destination-in";
      pctx.drawImage(mask, 0, 0);
      pctx.globalCompositeOperation = "source-over";
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(photo, 0, 0);
    }

    let isVisible = false;
    let isLooping = false;

    function startLoop() {
      if (isLooping || !alive || !isVisible) return;
      isLooping = true;
      raf = requestAnimationFrame(loop);
    }

    function stopLoop() {
      isLooping = false;
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    }

    function loop() {
      if (!alive || !isVisible) {
        isLooping = false;
        return;
      }
      updateBlobs();
      paint();

      if (pointer.current.inside && reveal) {
        raf = requestAnimationFrame(loop);
      } else {
        paint();
        isLooping = false;
      }
    }

    function onMove(event: PointerEvent) {
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      pointer.current.x = x;
      pointer.current.y = y;
      pointer.current.inside =
        x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;
      if (pointer.current.inside && reveal && isVisible) {
        startLoop();
      }
    }
    function onLeave() {
      pointer.current.inside = false;
      seededRef.current = false;
      paint();
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) {
          paint();
          if (pointer.current.inside && reveal) {
            startLoop();
          }
        } else {
          stopLoop();
        }
      },
      { threshold: 0.05 }
    );
    io.observe(canvas);

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (!alive) return;
      imgRef.current = img;
      buildPixels();
      paint();
      if (reveal && pointer.current.inside && isVisible) {
        startLoop();
      }
    };
    if (src) img.src = src;

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => {
        buildPixels();
        paint();
      });
      ro.observe(canvas);
    }
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);

    return () => {
      alive = false;
      stopLoop();
      io.disconnect();
      ro?.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, [
    src,
    fit,
    focusY,
    columns,
    invert,
    contrast,
    colorMode,
    inkColor,
    reveal,
    revealSize,
    revealSoftness,
  ]);

  return (
    <canvas
      ref={canvasRef}
      aria-label={
        typeof image === "object"
          ? (image?.alt ?? "Pixel art portrait")
          : "Pixel art portrait"
      }
      style={{
        ...style,
        display: "block",
        width: "100%",
        height: "100%",
        imageRendering: "pixelated",
        cursor: reveal ? "crosshair" : "default",
      }}
    />
  );
}

export function PixelImage(props: PixelImageProps) {
  return (
    <PixelDitherPortraitCanvas
      fit="cover"
      focusY={30}
      columns={92}
      {...props}
    />
  );
}

export function AsciiImage(props: PixelImageProps) {
  return <PixelImage {...props} />;
}

interface InkRevealPortraitProps {
  imgDark: string;
  imgInk?: string;
  isPortraitHovered?: boolean;
  setIsPortraitHovered?: (val: boolean) => void;
  profileImageScale?: MotionValue<number> | number;
  profileImageTranslateX?: MotionValue<number> | number;
  isMobileDevice?: boolean;
  isDarkMode?: boolean;
  onMouseMove?: (event: React.MouseEvent<HTMLDivElement>) => void;
  onMouseLeave?: () => void;
  themeColorRgb?: number[];
}

export const InkRevealPortrait: React.FC<InkRevealPortraitProps> = ({
  imgDark,
  isMobileDevice,
  isDarkMode = true,
  setIsPortraitHovered,
  onMouseMove,
  onMouseLeave,
  themeColorRgb,
}) => {
  if (isMobileDevice) {
    return (
      <div className="relative w-full h-full overflow-hidden select-none">
        <img
          src={imgDark}
          alt="Rafael Portrait"
          loading="lazy"
          className="w-full h-full object-cover select-none pointer-events-none"
          style={{ imageRendering: "pixelated" }}
        />
      </div>
    );
  }

  const inkColor =
    themeColorRgb && themeColorRgb.length === 3
      ? `rgb(${themeColorRgb[0]}, ${themeColorRgb[1]}, ${themeColorRgb[2]})`
      : isDarkMode
      ? "#FFFFFF"
      : "#18181b";

  return (
    <motion.div
      className="relative w-full h-full overflow-hidden select-none border-none outline-none"
      style={{
        maskImage:
          "radial-gradient(ellipse 85% 85% at 50% 50%, black 50%, transparent 92%)",
        WebkitMaskImage:
          "radial-gradient(ellipse 85% 85% at 50% 50%, black 50%, transparent 92%)",
      }}
      onMouseEnter={() => setIsPortraitHovered?.(true)}
      onMouseLeave={() => {
        setIsPortraitHovered?.(false);
        onMouseLeave?.();
      }}
      onMouseMove={onMouseMove}
    >
      <PixelImage
        image={imgDark}
        fit="cover"
        focusY={30}
        columns={92}
        inkColor={inkColor}
        reveal={true}
        revealOptions={{ size: 85, softness: 18 }}
      />
    </motion.div>
  );
};
