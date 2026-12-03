import React, {
  useState,
  useEffect,
  useRef,
  forwardRef,
  useImperativeHandle,
} from "react";
import { motion, AnimatePresence } from "motion/react";

const PixelHeart: React.FC<{
  fill: string;
  shadow: string;
  highlight: string;
  className?: string;
  style?: React.CSSProperties;
}> = React.memo(({ fill, shadow, highlight, className = "", style }) => (
  <svg
    viewBox="0 0 9 8"
    fill="none"
    shapeRendering="crispEdges"
    aria-hidden="true"
    className={`w-[15px] h-[13px] md:w-[16px] md:h-[14px] shrink-0 ${className}`}
    style={style}
  >
    {/* Crisp Minecraft dark pixel outline */}
    <path
      d="M2,0h2v1H2z M5,0h2v1H5z M1,1h1v1H1z M4,1h1v1H4z M7,1h1v1H7z M0,2h1v2H0z M8,2h1v2H8z M1,4h1v1H1z M7,4h1v1H7z M2,5h1v1H2z M6,5h1v1H6z M3,6h1v1H3z M5,6h1v1H5z M4,7h1v1H4z"
      fill="#09090b"
    />
    {/* Primary heart fill */}
    <path
      d="M2,1h2v1H2z M5,1h2v1H5z M1,2h7v2H1z M2,4h5v1H2z M3,5h3v1H3z M4,6h1v1H4z"
      fill={fill}
    />
    {/* Bottom-right shading */}
    <path
      d="M7,2h1v2H7z M6,4h1v1H6z M5,5h1v1H5z M4,6h1v1H4z"
      fill={shadow}
    />
    {/* Top-left highlight + white glint */}
    <path d="M2,1h1v1H2z M1,2h1v1H1z" fill={highlight} />
    <rect x="2" y="2" width="1" height="1" fill="#ffffff" />
  </svg>
));

const PixelPlayIcon: React.FC = () => (
  <svg viewBox="0 0 9 10" fill="currentColor" shapeRendering="crispEdges" className="w-4 h-4 translate-x-[1px]" aria-hidden="true">
    <path d="M1,0h1v10H1z M2,1h2v8H2z M4,2h2v6H4z M6,3h1v4H6z M7,4h1v2H7z" />
  </svg>
);

const PixelPauseIcon: React.FC = () => (
  <svg viewBox="0 0 9 10" fill="currentColor" shapeRendering="crispEdges" className="w-4 h-4" aria-hidden="true">
    <rect x="1" y="1" width="2" height="8" />
    <rect x="6" y="1" width="2" height="8" />
  </svg>
);

const PixelSkipBackIcon: React.FC = () => (
  <svg viewBox="0 0 11 10" fill="currentColor" shapeRendering="crispEdges" className="w-4 h-4" aria-hidden="true">
    <rect x="1" y="1" width="2" height="8" />
    <path d="M4,4h1v2H4z M5,3h2v4H5z M7,2h2v6H7z M9,1h1v8H9z" />
  </svg>
);

const PixelSkipForwardIcon: React.FC = () => (
  <svg viewBox="0 0 11 10" fill="currentColor" shapeRendering="crispEdges" className="w-4 h-4" aria-hidden="true">
    <path d="M1,1h1v8H1z M2,2h2v6H2z M4,3h2v4H4z M6,4h1v2H6z" />
    <rect x="8" y="1" width="2" height="8" />
  </svg>
);

const PixelArtwork: React.FC<{
  src: string;
  isDarkMode: boolean;
  className?: string;
}> = React.memo(({ src, isDarkMode, className = "" }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [rendered, setRendered] = useState(false);

  useEffect(() => {
    let active = true;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (!active) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const size = 20;
      canvas.width = size;
      canvas.height = size;
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, size, size);
      ctx.drawImage(img, 0, 0, size, size);

      // Snap alpha lightly for crisp pixel silhouettes
      try {
        const imageData = ctx.getImageData(0, 0, size, size);
        const d = imageData.data;
        for (let i = 3; i < d.length; i += 4) {
          d[i] = d[i] > 120 ? 255 : 0;
        }
        ctx.putImageData(imageData, 0, 0);
      } catch {
        // Ignore CORS if applicable
      }
      setRendered(true);
    };
    img.src = src;
    return () => {
      active = false;
    };
  }, [src]);

  return (
    <div
      className={`relative w-14 h-14 md:w-16 md:h-16 shrink-0 border-2 overflow-hidden ${
        isDarkMode
          ? "border-zinc-950 bg-zinc-800 shadow-[2px_2px_0_0_#09090b]"
          : "border-zinc-900 bg-zinc-200 shadow-[2px_2px_0_0_#18181b]"
      } ${className}`}
    >
      <canvas
        ref={canvasRef}
        className={`w-full h-full block ${rendered ? "opacity-100" : "opacity-0"}`}
        style={{ imageRendering: "pixelated" }}
      />
      {!rendered && (
        <img
          src={src}
          alt="Profile"
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover"
          style={{ imageRendering: "pixelated" }}
        />
      )}
    </div>
  );
});

const MusicPlayerCursorBadge: React.FC<{
  memberName: string;
  memberColor: string;
  show: boolean;
  delay?: number;
  initialOffset?: { x: number; y: number };
}> = React.memo(({ memberName, memberColor, show, delay = 0, initialOffset = { x: 45, y: -30 } }) => {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, x: initialOffset.x, y: initialOffset.y, scale: 0.8 }}
          animate={{
            opacity: 1,
            x: [initialOffset.x, 0, 0, 2, 0],
            y: [initialOffset.y, 0, 0, -2, 0],
            scale: 1,
          }}
          exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.18, ease: "easeOut" } }}
          transition={{
            duration: 1.05,
            delay: delay / 1000,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="absolute -top-3 -right-2.5 flex items-center pointer-events-none select-none z-[89]"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 11 12"
            fill="none"
            shapeRendering="crispEdges"
            className="shrink-0"
          >
            <path
              d="M0,0h2v10H0z M2,1h1v1H2z M3,2h1v1H3z M4,3h1v1H4z M5,4h1v1H5z M6,5h1v1H6z M7,6h2v2H7z M4,8h2v2H4z M5,10h2v2H5z M1,9h2v1H1z M2,8h2v1H2z"
              fill="#ffffff"
            />
            <path
              d="M1,1h1v8H1z M2,2h1v6H2z M3,3h1v4H3z M4,4h1v4H4z M5,5h1v2H5z M6,6h2v1H6z M4,8h1v2H4z M5,9h1v2H5z"
              fill={memberColor}
            />
          </svg>
          <span
            className="ml-0.5 px-1.5 py-0.2 rounded-none border border-white/90 text-[9px] font-mono font-bold text-white whitespace-nowrap shadow-[2px_2px_0_0_rgba(0,0,0,0.45)] tracking-wider"
            style={{ backgroundColor: memberColor }}
          >
            {memberName}
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
});

const MusicPlayerSelectionBox: React.FC<{
  memberColor: string;
  show: boolean;
  className?: string;
  delay?: number;
  label?: string;
}> = React.memo(({ memberColor, show, className = "-inset-1.5", delay = 0, label }) => {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, scale: 1.15 }}
          animate={{ opacity: 0.95, scale: 1.0 }}
          exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.18, ease: "easeOut" } }}
          transition={{
            duration: 0.45,
            delay: delay / 1000,
            ease: [0.16, 1, 0.3, 1],
          }}
          style={{ outline: `1.5px solid ${memberColor}` }}
          className={`absolute ${className} rounded-none pointer-events-none select-none z-[88] bg-transparent`}
        >
          {label && (
            <div
              className="absolute -top-[20px] left-0 px-2 py-0.5 text-[10px] font-mono font-bold text-white shadow-[2px_2px_0_0_rgba(0,0,0,0.4)] flex items-center whitespace-nowrap z-20"
              style={{ backgroundColor: memberColor }}
            >
              <span>{label}</span>
            </div>
          )}
          <span className="absolute -top-1 -left-1 w-2 h-2 bg-white border z-10" style={{ borderColor: memberColor }} />
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-white border z-10" style={{ borderColor: memberColor }} />
          <span className="absolute -bottom-1 -left-1 w-2 h-2 bg-white border z-10" style={{ borderColor: memberColor }} />
          <span className="absolute -bottom-1 -right-1 w-2 h-2 bg-white border z-10" style={{ borderColor: memberColor }} />
        </motion.div>
      )}
    </AnimatePresence>
  );
});

const PlayerProgressBar = React.memo(({
  isPlaying,
  isDarkMode,
  isBloodMoonActive = false,
}: {
  isPlaying: boolean;
  isDarkMode?: boolean;
  isBloodMoonActive?: boolean;
}) => {
  const [progress, setProgress] = useState(45);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setProgress((p) => (p >= 100 ? 0 : p + 0.5));
      }, 150);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  return (
    <div
      className={`relative h-[10px] w-full border-2 mt-2 mb-2.5 ${
        isBloodMoonActive
          ? "bg-[#1b0509] border-red-900"
          : isDarkMode
            ? "bg-zinc-950 border-zinc-800"
            : "bg-zinc-200 border-zinc-400"
      }`}
    >
      {/* Stepped pixel progress fill */}
      <div
        className={`h-full ${
          isBloodMoonActive
            ? "bg-red-600"
            : isDarkMode
              ? "bg-zinc-300"
              : "bg-zinc-800"
        }`}
        style={{ width: `${progress}%` }}
      />
      {/* Square pixel scrubber thumb */}
      <div
        className={`absolute -top-[4px] w-[10px] h-[14px] border-2 ${
          isBloodMoonActive
            ? "bg-red-100 border-red-700 shadow-[1px_1px_0_0_#450a0a]"
            : isDarkMode
              ? "bg-white border-zinc-950 shadow-[1px_1px_0_0_#09090b]"
              : "bg-zinc-900 border-white shadow-[1px_1px_0_0_#18181b]"
        }`}
        style={{ left: `calc(${progress}% - 5px)` }}
      />
    </div>
  );
});

export const MusicPlayerProfile = React.memo(
  forwardRef(
    (
      {
      image,
      isDarkMode,
      isVinylAttached,
      translations,
      isHeroAnimating = true,
      onPlayingChange,
      isBloodMoonActive = false,
      paused = false,
    }: {
      image: string;
      isDarkMode: boolean;
      isVinylAttached: boolean;
      currentLang?: string;
      translations?: any;
      isHeroAnimating?: boolean;
      onPlayingChange?: (playing: boolean) => void;
      isBloodMoonActive?: boolean;
      paused?: boolean;
    },
    ref,
  ) => {
    const getInitialDocked = () => {
      try {
        const consent = localStorage.getItem("cookieConsent");
        const storage = consent === "true" ? localStorage : sessionStorage;
        const val = storage.getItem("musicPlayerDocked");
        if (val !== null) return val === "true";
        return true;
      } catch (e) {
        return true;
      }
    };

    const getInitialPlaying = () => {
      try {
        const consent = localStorage.getItem("cookieConsent");
        const storage = consent === "true" ? localStorage : sessionStorage;
        const isDockedLocal = storage.getItem("musicPlayerDocked");
        const isVinylAttachedLocal = storage.getItem("vinylAttached");
        const docked = isDockedLocal !== null ? isDockedLocal === "true" : true;
        const vinyl = isVinylAttachedLocal !== null ? isVinylAttachedLocal === "true" : false;
        return docked && vinyl;
      } catch (e) {
        return false;
      }
    };

    const [isDocked, setIsDocked] = useState(getInitialDocked);
    const [isPlaying, setIsPlaying] = useState(getInitialPlaying);

    useEffect(() => {
      onPlayingChange?.(isPlaying);
    }, [isPlaying, onPlayingChange]);
    const [showInternalCursors, setShowInternalCursors] = useState(false);
    const [triggerDrag, setTriggerDrag] = useState(false);
    const [dragKey, setDragKey] = useState(0);

    useEffect(() => {
      if (!isHeroAnimating) {
        let hideTimer: ReturnType<typeof setTimeout>;
        const timer = setTimeout(() => {
          setShowInternalCursors(true);
          setTriggerDrag(true);
          setDragKey((k) => k + 1);
          hideTimer = setTimeout(() => {
            setShowInternalCursors(false);
          }, 1600);
        }, 120);
        return () => {
          clearTimeout(timer);
          clearTimeout(hideTimer);
        };
      } else {
        setShowInternalCursors(false);
        setTriggerDrag(false);
      }
    }, [isHeroAnimating]);

    const controlsRef = React.useRef<HTMLDivElement>(null);

    useImperativeHandle(ref, () => ({
      setIsPlaying: (playing: boolean) => {
        setIsPlaying(playing);
      },
      setIsDocked: (docked: boolean) => setIsDocked(docked),
    }));

    useEffect(() => {
      const controls = controlsRef.current;
      if (!controls) return;

      const stopPropagation = (e: Event) => {
        e.stopPropagation();
      };

      controls.addEventListener("mousedown", stopPropagation);
      controls.addEventListener("touchstart", stopPropagation);

      return () => {
        controls.removeEventListener("mousedown", stopPropagation);
        controls.removeEventListener("touchstart", stopPropagation);
      };
    }, []);

    return (
      <div
        className={`p-3.5 md:p-4 rounded-none border-2 flex flex-col justify-between w-full h-full relative ${
          isDarkMode
            ? "bg-[#141418] border-zinc-700 text-white"
            : "bg-[#f6f6f8] border-zinc-800 text-zinc-900"
        }`}
        style={{
          boxShadow: isDarkMode
            ? "inset 2px 2px 0 0 #27272a, inset -2px -2px 0 0 #09090b, 4px 4px 0 0 #09090b"
            : "inset 2px 2px 0 0 #ffffff, inset -2px -2px 0 0 #d4d4d8, 4px 4px 0 0 #18181b",
        }}
      >
        {/* Pixel Corner Studs */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute top-1 left-1 w-1 h-1 ${
            isDarkMode ? "bg-zinc-600" : "bg-zinc-400"
          }`}
        />
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute top-1 right-1 w-1 h-1 ${
            isDarkMode ? "bg-zinc-600" : "bg-zinc-400"
          }`}
        />
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-1 left-1 w-1 h-1 ${
            isDarkMode ? "bg-zinc-600" : "bg-zinc-400"
          }`}
        />
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-1 right-1 w-1 h-1 ${
            isDarkMode ? "bg-zinc-600" : "bg-zinc-400"
          }`}
        />

        <motion.div
          animate={{ opacity: isHeroAnimating ? 0 : 1 }}
          transition={{ duration: 0.25 }}
          className="w-full h-full flex flex-col justify-between relative"
        >
          {/* Top Section: Artwork, Info, Heart */}
          <div className="flex items-center gap-3.5 md:gap-4">
            {/* 1. Artwork Section with Minji Cursor & Drag Animation */}
            <div className="relative shrink-0">
              <MusicPlayerSelectionBox memberColor="#0084FF" show={showInternalCursors} delay={0} className="-inset-2" label="Artwork · Minji" />
              <MusicPlayerCursorBadge memberName="Minji" memberColor="#0084FF" show={showInternalCursors} delay={0} initialOffset={{ x: 50, y: -35 }} />
              <motion.div
                key={`art-${dragKey}`}
                initial={triggerDrag ? { x: -35, y: -22, opacity: 0 } : { x: 0, y: 0, opacity: 1 }}
                animate={{ x: 0, y: 0, opacity: 1 }}
                transition={{ duration: 1.0, delay: 0.0, ease: [0.16, 1, 0.3, 1] }}
              >
                <PixelArtwork
                  src={image}
                  isDarkMode={isDarkMode}
                  className={isDocked && !paused ? "anim-photo-bounce" : ""}
                />
              </motion.div>
            </div>

            <div className="flex-1 min-w-0 flex justify-between items-start gap-2">
              {/* 2. Text Content Section with Hanni Cursor & Drag Animation */}
              <div className="relative min-w-0 flex-1 py-0.5">
                <MusicPlayerSelectionBox memberColor="#FF4088" show={showInternalCursors} delay={180} className="-inset-2" label="Text · Hanni" />
                <MusicPlayerCursorBadge memberName="Hanni" memberColor="#FF4088" show={showInternalCursors} delay={180} initialOffset={{ x: -40, y: -30 }} />
                <motion.div
                  key={`text-${dragKey}`}
                  initial={triggerDrag ? { x: -45, y: 0, opacity: 0 } : { x: 0, y: 0, opacity: 1 }}
                  animate={{ x: 0, y: 0, opacity: 1 }}
                  transition={{ duration: 1.05, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
                >
                  <h3 className="font-mono font-bold text-base md:text-lg truncate leading-tight tracking-tight">
                    hello.
                  </h3>
                  <p
                    className={`font-mono text-xs md:text-[13px] truncate ${isDarkMode ? "text-zinc-400" : "text-zinc-600"}`}
                  >
                    {translations?.newJeansSong || "NewJeans is 5"}
                  </p>
                </motion.div>
              </div>

              {/* 3. Five Hearts Section with Danielle Cursor & Drag Animation */}
              <div className="relative shrink-0 p-1">
                <MusicPlayerSelectionBox memberColor="#FFD600" show={showInternalCursors} delay={340} className="-inset-2" label="Hearts · Danielle" />
                <MusicPlayerCursorBadge memberName="Danielle" memberColor="#FFD600" show={showInternalCursors} delay={340} initialOffset={{ x: 45, y: -28 }} />
                <motion.div
                  key={`hearts-${dragKey}`}
                  initial={triggerDrag ? { x: 40, y: -28, opacity: 0 } : { x: 0, y: 0, opacity: 1 }}
                  animate={{ x: 0, y: 0, opacity: 1 }}
                  transition={{ duration: 1.05, delay: 0.34, ease: [0.16, 1, 0.3, 1] }}
                  className="flex gap-1"
                >
                  <PixelHeart
                    fill="#3B82F6"
                    shadow="#1D4ED8"
                    highlight="#93C5FD"
                    className={`transition-transform duration-300 ${isDocked && !paused ? "anim-glow-blue" : ""}`}
                  />
                  <PixelHeart
                    fill="#EC4899"
                    shadow="#BE185D"
                    highlight="#F9A8D4"
                    className={`transition-transform duration-300 ${isDocked && !paused ? "anim-glow-pink" : ""}`}
                    style={{ animationDelay: "200ms" }}
                  />
                  <PixelHeart
                    fill="#EAB308"
                    shadow="#B45309"
                    highlight="#FEF08A"
                    className={`transition-transform duration-300 ${isDocked && !paused ? "anim-glow-yellow" : ""}`}
                    style={{ animationDelay: "400ms" }}
                  />
                  <PixelHeart
                    fill="#22C55E"
                    shadow="#15803D"
                    highlight="#86EFAC"
                    className={`transition-transform duration-300 ${isDocked && !paused ? "anim-glow-green" : ""}`}
                    style={{ animationDelay: "600ms" }}
                  />
                  <PixelHeart
                    fill="#A855F7"
                    shadow="#7E22CE"
                    highlight="#D8B4FE"
                    className={`transition-transform duration-300 ${isDocked && !paused ? "anim-glow-purple" : ""}`}
                    style={{ animationDelay: "800ms" }}
                  />
                </motion.div>
              </div>
            </div>
          </div>

          {/* Progress & Controls Container */}
          <div ref={controlsRef} className="relative flex flex-col w-full pt-1">
            {/* 4. Controls & Progress Bar Section with Haerin Cursor & Drag Animation */}
            <div className="relative flex flex-col w-full">
              <MusicPlayerSelectionBox memberColor="#00E676" show={showInternalCursors} delay={480} className="-inset-3" label="Controls · Haerin" />
              <MusicPlayerCursorBadge memberName="Haerin" memberColor="#00E676" show={showInternalCursors} delay={480} initialOffset={{ x: 0, y: 45 }} />

              <motion.div
                key={`controls-${dragKey}`}
                initial={triggerDrag ? { x: 0, y: 40, opacity: 0 } : { x: 0, y: 0, opacity: 1 }}
                animate={{ x: 0, y: 0, opacity: 1 }}
                transition={{ duration: 1.1, delay: 0.48, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col w-full"
              >
                {/* Pixel Progress Bar */}
                <PlayerProgressBar isPlaying={isPlaying && !paused} isDarkMode={isDarkMode} isBloodMoonActive={isBloodMoonActive} />

                {/* Pixel Controls */}
                <div className="flex items-center justify-center gap-5">
                  <button
                    aria-label="Previous track"
                    className={`p-1.5 border border-transparent transition-colors ${
                      isBloodMoonActive
                        ? "text-red-200/80 hover:text-white hover:bg-red-950/70"
                        : isDarkMode
                          ? "text-zinc-300 hover:text-white hover:bg-zinc-800/80"
                          : "text-zinc-700 hover:text-black hover:bg-zinc-200/80"
                    }`}
                  >
                    <PixelSkipBackIcon />
                  </button>
                  <button
                    aria-label={isPlaying ? "Pause" : "Play"}
                    onClick={() => {
                      if (isVinylAttached) {
                        setIsPlaying(!isPlaying);
                      }
                    }}
                    className={`w-10 h-9 flex items-center justify-center rounded-none border-2 transition-transform duration-150 ${
                      isBloodMoonActive
                        ? "bg-red-600 border-red-950 text-white shadow-[2px_2px_0_0_#450a0a]"
                        : isDarkMode
                          ? "bg-zinc-100 border-zinc-950 text-zinc-950 shadow-[2px_2px_0_0_#09090b]"
                          : "bg-zinc-900 border-zinc-950 text-white shadow-[2px_2px_0_0_#71717a]"
                    } ${
                      !isVinylAttached
                        ? "opacity-35 cursor-not-allowed"
                        : "hover:-translate-y-[1px] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
                    }`}
                    title={!isVinylAttached ? (translations?.attachVinyl || "Attach vinyl disc to play") : ""}
                  >
                    {isPlaying ? <PixelPauseIcon /> : <PixelPlayIcon />}
                  </button>
                  <button
                    aria-label="Next track"
                    className={`p-1.5 border border-transparent transition-colors ${
                      isBloodMoonActive
                        ? "text-red-200/80 hover:text-white hover:bg-red-950/70"
                        : isDarkMode
                          ? "text-zinc-300 hover:text-white hover:bg-zinc-800/80"
                          : "text-zinc-700 hover:text-black hover:bg-zinc-200/80"
                    }`}
                  >
                    <PixelSkipForwardIcon />
                  </button>
                </div>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }),
);

export default MusicPlayerProfile;
