import React, {
  useState,
  useEffect,
  forwardRef,
  useImperativeHandle,
} from "react";
import { Play, Pause, SkipBack, SkipForward, Heart } from "lucide-react";
import defaultNjIcon from "../assets/nj-icon.jpg";

export const MusicPlayerProfile = forwardRef(
  (
    {
      image,
      isDarkMode,
      isVinylAttached,
      translations,
    }: {
      image: string;
      isDarkMode: boolean;
      isVinylAttached: boolean;
      currentLang?: string;
      translations?: any;
    },
    ref,
  ) => {
    const [imgSrc, setImgSrc] = useState(image || defaultNjIcon);

    useEffect(() => {
      setImgSrc(image || defaultNjIcon);
    }, [image]);
    const getInitialDocked = () => {
      try {
        const consent = localStorage.getItem("cookieConsent");
        if (consent === "true") {
          return localStorage.getItem("musicPlayerDocked") === "true";
        }
        return sessionStorage.getItem("musicPlayerDocked") === "true";
      } catch (e) {
        return false;
      }
    };

    const getInitialPlaying = () => {
      try {
        const consent = localStorage.getItem("cookieConsent");
        const isDockedLocal = consent === "true"
          ? localStorage.getItem("musicPlayerDocked") === "true"
          : sessionStorage.getItem("musicPlayerDocked") === "true";
        const isVinylAttachedLocal = consent === "true"
          ? localStorage.getItem("vinylAttached") === "true"
          : sessionStorage.getItem("vinylAttached") === "true";
        return isDockedLocal && isVinylAttachedLocal;
      } catch (e) {
        return false;
      }
    };

    const [isDocked, setIsDocked] = useState(getInitialDocked);
    const [isPlaying, setIsPlaying] = useState(getInitialPlaying);
    const [progress, setProgress] = useState(45);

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
        className={`p-4 rounded-[28px] shadow-xl border flex flex-col justify-between ${isDarkMode ? "bg-zinc-900 border-zinc-800 text-white" : "bg-white border-zinc-200 text-zinc-900"} w-full h-full`}
      >
        {/* Top Section: Artwork, Info, Heart */}
        <div className="flex items-center gap-4">
          <img
            src={imgSrc}
            alt="Profile"
            loading="lazy"
            onError={() => {
              if (imgSrc !== defaultNjIcon) {
                setImgSrc(defaultNjIcon);
              }
            }}
            className={`w-14 h-14 md:w-16 md:h-16 rounded-xl object-cover shadow-lg shrink-0 ${isDocked ? "anim-photo-bounce" : ""}`}
          />

          <div className="flex-1 min-w-0">
            <div className="flex justify-between items-start gap-2">
              <h3 className="font-bold text-base md:text-lg truncate leading-tight">
                hello.
              </h3>
              <div className="flex gap-1 shrink-0">
                <Heart size={14} className={`text-blue-500 fill-blue-500 transition-all duration-300 ${isDocked ? 'anim-glow-blue' : ''}`} />
                <Heart size={14} className={`text-pink-500 fill-pink-500 transition-all duration-300 ${isDocked ? 'anim-glow-pink' : ''}`} style={{ animationDelay: '200ms' }} />
                <Heart size={14} className={`text-yellow-500 fill-yellow-500 transition-all duration-300 ${isDocked ? 'anim-glow-yellow' : ''}`} style={{ animationDelay: '400ms' }} />
                <Heart size={14} className={`text-green-500 fill-green-500 transition-all duration-300 ${isDocked ? 'anim-glow-green' : ''}`} style={{ animationDelay: '600ms' }} />
                <Heart size={14} className={`text-purple-500 fill-purple-500 transition-all duration-300 ${isDocked ? 'anim-glow-purple' : ''}`} style={{ animationDelay: '800ms' }} />
              </div>
            </div>
            <p
              className={`text-xs md:text-sm ${isDarkMode ? "text-zinc-400" : "text-zinc-500"}`}
            >
              {translations?.newJeansSong || "NewJeans is 5"}
            </p>
          </div>
        </div>

        {/* Progress & Controls Container */}
        <div ref={controlsRef} className="flex flex-col w-full">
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
        </div>
      </div>
    );
  },
);
