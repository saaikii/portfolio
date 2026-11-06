import React, {
  useState,
  useEffect,
  forwardRef,
  useImperativeHandle,
} from "react";
import { Play, Pause, SkipBack, SkipForward, Heart } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

const MusicPlayerCursorBadge: React.FC<{
  memberName: string;
  memberColor: string;
  show: boolean;
  delay?: number;
  initialOffset?: { x: number; y: number };
}> = ({ memberName, memberColor, show, delay = 0, initialOffset = { x: 35, y: -25 } }) => {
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
          exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.4 } }}
          transition={{
            duration: 1.6,
            delay: delay / 1000,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="absolute -top-3 -right-2.5 flex items-center pointer-events-none select-none z-40 drop-shadow-md"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="shrink-0 transform -rotate-12">
            <path
              d="M5.5 3.2L18.8 11.2C19.7 11.7 19.4 13.1 18.3 13.3L12.5 14.1L8.9 19.6C8.2 20.6 6.8 20.1 6.7 18.9L5.5 3.2Z"
              fill={memberColor}
              stroke="white"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
          <span
            className="ml-0.5 px-1.5 py-0.2 rounded-full text-[9px] font-bold text-white whitespace-nowrap shadow-md tracking-wider"
            style={{ backgroundColor: memberColor }}
          >
            {memberName}
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const MusicPlayerSelectionBox: React.FC<{
  memberColor: string;
  show: boolean;
  className?: string;
  delay?: number;
}> = ({ memberColor, show, className = "-inset-1.5 rounded-xl", delay = 0 }) => {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, scale: 1.12 }}
          animate={{ opacity: 0.95, scale: 1.0 }}
          exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.4 } }}
          transition={{
            duration: 0.5,
            delay: delay / 1000,
            ease: [0.16, 1, 0.3, 1],
          }}
          style={{ outline: `1.5px solid ${memberColor}` }}
          className={`absolute ${className} pointer-events-none select-none z-30`}
        >
          <span className="absolute -top-1 -left-1 w-2 h-2 bg-white border shadow-xs z-10" style={{ borderColor: memberColor }} />
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-white border shadow-xs z-10" style={{ borderColor: memberColor }} />
          <span className="absolute -bottom-1 -left-1 w-2 h-2 bg-white border shadow-xs z-10" style={{ borderColor: memberColor }} />
          <span className="absolute -bottom-1 -right-1 w-2 h-2 bg-white border shadow-xs z-10" style={{ borderColor: memberColor }} />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export const MusicPlayerProfile = forwardRef(
  (
    {
      image,
      isDarkMode,
      isVinylAttached,
      translations,
      isHeroAnimating = true,
    }: {
      image: string;
      isDarkMode: boolean;
      isVinylAttached: boolean;
      currentLang?: string;
      translations?: any;
      isHeroAnimating?: boolean;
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
        const vinyl = isVinylAttachedLocal !== null ? isVinylAttachedLocal === "true" : true;
        return docked && vinyl;
      } catch (e) {
        return true;
      }
    };

    const [isDocked, setIsDocked] = useState(getInitialDocked);
    const [isPlaying, setIsPlaying] = useState(getInitialPlaying);
    const [progress, setProgress] = useState(45);
    const [showInternalCursors, setShowInternalCursors] = useState(false);

    useEffect(() => {
      if (!isHeroAnimating) {
        const timer = setTimeout(() => {
          setShowInternalCursors(true);
          const hideTimer = setTimeout(() => {
            setShowInternalCursors(false);
          }, 2800);
          return () => clearTimeout(hideTimer);
        }, 300);
        return () => clearTimeout(timer);
      } else {
        setShowInternalCursors(false);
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

    useEffect(() => {
      let interval: NodeJS.Timeout;
      if (isPlaying) {
        interval = setInterval(() => {
          setProgress((p) => (p >= 100 ? 0 : p + 0.5));
        }, 100);
      }
      return () => clearInterval(interval);
    }, [isPlaying]);

    return (
      <div
        className={`p-4 rounded-[28px] shadow-xl border flex flex-col justify-between ${isDarkMode ? "bg-zinc-900 border-zinc-800 text-white" : "bg-white border-zinc-200 text-zinc-900"} w-full h-full relative`}
      >
        {/* Top Section: Artwork, Info, Heart */}
        <div className="flex items-center gap-4">
          {/* 1. Artwork Section with Minji Cursor & Drag Animation */}
          <div className="relative shrink-0">
            <MusicPlayerSelectionBox memberColor="#0084FF" show={showInternalCursors} delay={0} />
            <MusicPlayerCursorBadge memberName="Minji" memberColor="#0084FF" show={showInternalCursors} delay={0} />
            <motion.div
              initial={{ x: -28, y: -18, opacity: 0 }}
              animate={{ x: 0, y: 0, opacity: 1 }}
              transition={{ duration: 1.0, delay: 0.0, ease: [0.16, 1, 0.3, 1] }}
            >
              <img
                src={image}
                alt="Profile"
                loading="lazy"
                className={`w-14 h-14 md:w-16 md:h-16 rounded-xl object-cover shadow-lg shrink-0 ${isDocked ? "anim-photo-bounce" : ""}`}
              />
            </motion.div>
          </div>

          <div className="flex-1 min-w-0 flex justify-between items-start gap-2">
            {/* 2. Text Content Section with Hanni Cursor & Drag Animation */}
            <div className="relative min-w-0 flex-1 py-0.5">
              <MusicPlayerSelectionBox memberColor="#FF4088" show={showInternalCursors} delay={150} className="-inset-1.5 rounded-lg" />
              <MusicPlayerCursorBadge memberName="Hanni" memberColor="#FF4088" show={showInternalCursors} delay={150} />
              <motion.div
                initial={{ x: -35, y: 0, opacity: 0 }}
                animate={{ x: 0, y: 0, opacity: 1 }}
                transition={{ duration: 1.1, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
              >
                <h3 className="font-bold text-base md:text-lg truncate leading-tight">
                  hello.
                </h3>
                <p
                  className={`text-xs md:text-sm truncate ${isDarkMode ? "text-zinc-400" : "text-zinc-500"}`}
                >
                  {translations?.newJeansSong || "NewJeans is 5"}
                </p>
              </motion.div>
            </div>

            {/* 3. Five Hearts Section with Danielle Cursor & Drag Animation */}
            <div className="relative shrink-0 p-1">
              <MusicPlayerSelectionBox memberColor="#FFD600" show={showInternalCursors} delay={300} className="-inset-1.5 rounded-md" />
              <MusicPlayerCursorBadge memberName="Danielle" memberColor="#FFD600" show={showInternalCursors} delay={300} />
              <motion.div
                initial={{ x: 30, y: -22, opacity: 0 }}
                animate={{ x: 0, y: 0, opacity: 1 }}
                transition={{ duration: 1.1, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="flex gap-1"
              >
                <Heart size={14} className={`text-blue-500 fill-blue-500 transition-all duration-300 ${isDocked ? 'anim-glow-blue' : ''}`} />
                <Heart size={14} className={`text-pink-500 fill-pink-500 transition-all duration-300 ${isDocked ? 'anim-glow-pink' : ''}`} style={{ animationDelay: '200ms' }} />
                <Heart size={14} className={`text-yellow-500 fill-yellow-500 transition-all duration-300 ${isDocked ? 'anim-glow-yellow' : ''}`} style={{ animationDelay: '400ms' }} />
                <Heart size={14} className={`text-green-500 fill-green-500 transition-all duration-300 ${isDocked ? 'anim-glow-green' : ''}`} style={{ animationDelay: '600ms' }} />
                <Heart size={14} className={`text-purple-500 fill-purple-500 transition-all duration-300 ${isDocked ? 'anim-glow-purple' : ''}`} style={{ animationDelay: '800ms' }} />
              </motion.div>
            </div>
          </div>
        </div>

        {/* Progress & Controls Container */}
        <div ref={controlsRef} className="relative flex flex-col w-full pt-1">
          {/* 4. Controls & Progress Bar Section with Haerin Cursor & Drag Animation */}
          <div className="relative flex flex-col w-full">
            <MusicPlayerSelectionBox memberColor="#00E676" show={showInternalCursors} delay={450} className="-inset-2 rounded-xl" />
            <MusicPlayerCursorBadge memberName="Haerin" memberColor="#00E676" show={showInternalCursors} delay={450} />

            <motion.div
              initial={{ x: 0, y: 32, opacity: 0 }}
              animate={{ x: 0, y: 0, opacity: 1 }}
              transition={{ duration: 1.2, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col w-full"
            >
              {/* Progress Bar */}
              <div className="relative h-1 w-full bg-zinc-700/20 rounded-full mt-2 mb-2">
                <div
                  className={`h-full rounded-full ${isDarkMode ? "bg-zinc-400" : "bg-zinc-600"}`}
                  style={{ width: `${progress}%` }}
                ></div>
                {/* The circular thumb */}
                <div
                  className={`absolute top-0 -mt-[3px] w-[10px] h-[10px] rounded-full shadow ${isDarkMode ? "bg-white" : "bg-black"}`}
                  style={{ left: `calc(${progress}% - 5px)` }}
                ></div>
              </div>

              {/* Controls */}
              <div className="flex items-center justify-center gap-6">
                <button aria-label="Previous track" className="opacity-70 hover:opacity-100 transition">
                  <SkipBack size={20} />
                </button>
                <button
                  aria-label={isPlaying ? "Pause" : "Play"}
                  onClick={() => {
                    if (isVinylAttached) {
                      setIsPlaying(!isPlaying);
                    }
                  }}
                  className={`p-2.5 rounded-full transition-all duration-300 ${isDarkMode ? "bg-white text-black" : "bg-black text-white"} ${
                    !isVinylAttached
                      ? "opacity-30 cursor-not-allowed"
                      : "hover:scale-105 active:scale-95"
                  }`}
                  title={!isVinylAttached ? (translations?.attachVinyl || "Attach vinyl disc to play") : ""}
                >
                  {isPlaying ? (
                    <Pause size={20} fill="currentColor" />
                  ) : (
                    <Play size={20} fill="currentColor" />
                  )}
                </button>
                <button aria-label="Next track" className="opacity-70 hover:opacity-100 transition">
                  <SkipForward size={20} />
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    );
  },
);

export default MusicPlayerProfile;
