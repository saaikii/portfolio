import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useTransform } from "motion/react";
import { Briefcase, ChevronLeft } from "lucide-react";
import TextEmerge from "./TextEmerge";
import { InkRevealPortrait } from "./InkRevealPortrait";
import { PixelCornerBrackets } from "./PixelCornerBrackets";
import { type Experience } from "./ExperienceAccordionItem";
import { type Certification } from "./CertificationAccordionItem";
import { CollabCursorPortal } from "./CollabCursorPortal";

// Session-in-memory flags so tab cursor entrance plays once per page load (resets only on reload)
let hasPlayedAcademicCursorEntrance = false;
let hasPlayedCertificationsCursorEntrance = false;

const isDesktopViewport = (): boolean => {
  if (typeof window === "undefined") return true;
  if (window.innerWidth < 768) return false;
  if (
    typeof window.matchMedia === "function" &&
    window.matchMedia("(pointer: coarse) and (hover: none)").matches
  ) {
    return false;
  }
  return true;
};

const TAB_COLLAB_MEMBERS = [
  { name: "Minji", color: "#0084FF" },
  { name: "Hanni", color: "#FF4088" },
  { name: "Danielle", color: "#FFB800" },
  { name: "Haerin", color: "#00D084" },
  { name: "Hyein", color: "#9B51E0" },
] as const;

const CollaborativeDragEntrance: React.FC<{
  enabled: boolean;
  memberName: string;
  memberColor: string;
  fromOffset: { x: number; y: number };
  cursorFlyFrom?: { x: number; y: number };
  delay?: number;
  badgePosition?: "top-left" | "top-right";
  className?: string;
  children: React.ReactNode;
}> = ({
  enabled,
  memberName,
  memberColor,
  fromOffset,
  cursorFlyFrom = { x: 24, y: -16 },
  delay = 0,
  badgePosition = "top-right",
  className = "",
  children,
}) => {
  const [settled, setSettled] = useState(!enabled || !isDesktopViewport());
  const targetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSettled(!enabled || !isDesktopViewport());
  }, [enabled]);

  if (!enabled || settled || !isDesktopViewport()) {
    return <div className={className}>{children}</div>;
  }

  const totalDuration = 1.05;
  const badgePosClass =
    badgePosition === "top-left"
      ? "-top-3.5 left-0 sm:-left-1"
      : "-top-3.5 right-0 sm:-right-1";

  return (
    <>
      <motion.div
        ref={targetRef}
        initial={{
          opacity: 0,
          x: fromOffset.x,
          y: fromOffset.y,
          scale: 0.96,
        }}
        animate={{
          opacity: [0, 1, 1, 1],
          x: [fromOffset.x, fromOffset.x, 0, 0],
          y: [fromOffset.y, fromOffset.y, 0, 0],
          scale: [0.96, 1.02, 1, 1],
        }}
        transition={{
          duration: totalDuration,
          delay,
          times: [0, 0.2, 0.72, 1],
          ease: [0.22, 1, 0.36, 1],
        }}
        onAnimationComplete={() => setSettled(true)}
        className={`relative will-change-transform ${className}`}
      >
        {children}
      </motion.div>

      <CollabCursorPortal active={true} targetRef={targetRef} zIndexClass="z-[89]">
        {/* Collaborator selection box with corner pixel handles */}
        <motion.div
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{
            opacity: [0, 1, 1, 0],
            scale: [1.04, 1, 1, 0.99],
          }}
          transition={{
            duration: totalDuration,
            delay,
            times: [0, 0.18, 0.78, 1],
            ease: "easeOut",
          }}
          style={{ outline: `1.5px solid ${memberColor}` }}
          className="absolute -inset-1 rounded-none pointer-events-none select-none"
        >
          <div
            className="absolute -top-1 -left-1 w-2 h-2 bg-white border z-10"
            style={{ borderColor: memberColor }}
          />
          <div
            className="absolute -top-1 -right-1 w-2 h-2 bg-white border z-10"
            style={{ borderColor: memberColor }}
          />
          <div
            className="absolute -bottom-1 -left-1 w-2 h-2 bg-white border z-10"
            style={{ borderColor: memberColor }}
          />
          <div
            className="absolute -bottom-1 -right-1 w-2 h-2 bg-white border z-10"
            style={{ borderColor: memberColor }}
          />

          {/* Member Pixel Cursor Badge flying in, grabbing, dragging, and releasing */}
          <motion.div
            initial={{
              opacity: 0,
              x: cursorFlyFrom.x,
              y: cursorFlyFrom.y,
              scale: 1,
            }}
            animate={{
              opacity: [0, 1, 1, 1, 0],
              x: [cursorFlyFrom.x, 0, 0, 10, 22],
              y: [cursorFlyFrom.y, 0, 0, -8, -18],
              scale: [1, 1, 0.88, 1, 1],
            }}
            transition={{
              duration: totalDuration,
              delay,
              times: [0, 0.18, 0.26, 0.78, 1],
              ease: [0.22, 1, 0.36, 1],
            }}
            className={`absolute ${badgePosClass} flex items-center pointer-events-none z-20`}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 11 12"
              fill="none"
              shapeRendering="crispEdges"
              className="shrink-0"
              style={{ filter: "drop-shadow(1px 1px 0 rgba(0,0,0,0.4))" }}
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
        </motion.div>
      </CollabCursorPortal>
    </>
  );
};

const ContainerDragCursor: React.FC<{
  progress: any;
  range: [number, number];
  memberName: string;
  memberColor: string;
  className?: string;
}> = ({ progress, range, memberName, memberColor, className = "-inset-2" }) => {
  const anchorRef = useRef<HTMLSpanElement>(null);
  const [isDesktop, setIsDesktop] = useState<boolean>(() => isDesktopViewport());
  const [isActive, setIsActive] = useState<boolean>(() => {
    const latest = typeof progress?.get === "function" ? progress.get() : 0;
    return latest > range[0] && latest < range[1];
  });

  useEffect(() => {
    const handleResize = () => {
      const next = isDesktopViewport();
      setIsDesktop((prev) => (prev !== next ? next : prev));
    };
    window.addEventListener("resize", handleResize, { passive: true });
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (!progress || typeof progress.on !== "function") return;
    const syncActive = (latest: number) => {
      const next = latest > range[0] && latest < range[1];
      setIsActive((prev) => (prev !== next ? next : prev));
    };
    if (typeof progress.get === "function") {
      syncActive(progress.get());
    }
    return progress.on("change", syncActive);
  }, [progress, range[0], range[1]]);

  const cursorOpacity = useTransform(progress, (latest: number) => {
    if (latest <= range[0] || latest >= range[1]) return 0;
    return 1;
  });

  const cursorFlyX = useTransform(progress, (latest: number) => {
    if (latest <= range[0]) return 22;
    if (latest >= range[1]) return 10;
    const pct = (latest - range[0]) / (range[1] - range[0]);
    if (pct < 0.25) return 22 * (1 - pct / 0.25);
    if (pct > 0.82) return 10 * ((pct - 0.82) / 0.18);
    return 0;
  });

  const cursorFlyY = useTransform(progress, (latest: number) => {
    if (latest <= range[0]) return -24;
    if (latest >= range[1]) return -10;
    const pct = (latest - range[0]) / (range[1] - range[0]);
    if (pct < 0.25) return -24 * (1 - pct / 0.25);
    if (pct > 0.82) return -10 * ((pct - 0.82) / 0.18);
    return 0;
  });

  const boxScale = useTransform(progress, (latest: number) => {
    if (latest <= range[0]) return 1.12;
    if (latest >= range[1]) return 0.95;
    const pct = (latest - range[0]) / (range[1] - range[0]);
    if (pct < 0.22) return 1.12 - 0.12 * (pct / 0.22);
    if (pct > 0.82) return 1.0 - 0.05 * ((pct - 0.82) / 0.18);
    return 1.0;
  });

  return (
    <>
      <span ref={anchorRef} className="hidden" aria-hidden="true" />
      <CollabCursorPortal
        active={isDesktop && isActive}
        getTarget={() => anchorRef.current?.parentElement ?? null}
        zIndexClass="z-[89]"
        wrapperClassName="hidden md:block"
      >
        <motion.div
          style={{
            opacity: cursorOpacity,
            scale: boxScale,
            outline: `1.5px solid ${memberColor}`,
          }}
          className={`absolute ${className} rounded-none pointer-events-none select-none`}
        >
          {/* Corner Pixel Handles */}
          <div
            className="absolute -top-1 -left-1 w-2 h-2 bg-white border z-10"
            style={{ borderColor: memberColor }}
          />
          <div
            className="absolute -top-1 -right-1 w-2 h-2 bg-white border z-10"
            style={{ borderColor: memberColor }}
          />
          <div
            className="absolute -bottom-1 -left-1 w-2 h-2 bg-white border z-10"
            style={{ borderColor: memberColor }}
          />
          <div
            className="absolute -bottom-1 -right-1 w-2 h-2 bg-white border z-10"
            style={{ borderColor: memberColor }}
          />

          {/* Member Pixel Cursor Badge flying in & dragging container */}
          <motion.div
            style={{
              x: cursorFlyX,
              y: cursorFlyY,
            }}
            className="absolute -top-3 -right-2.5 flex items-center pointer-events-none z-20"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 11 12"
              fill="none"
              shapeRendering="crispEdges"
              className="shrink-0"
              style={{ filter: "drop-shadow(1px 1px 0 rgba(0,0,0,0.4))" }}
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
        </motion.div>
      </CollabCursorPortal>
    </>
  );
};

interface AboutCarouselProps {
  isDarkMode: boolean;
  activeTheme: {
    id: string;
    name: string;
    hex: string;
    rgb: [number, number, number];
  };
  currentLang: string;
  translations: Record<string, Record<string, string>>;
  aboutIntroTranslations: Record<string, Record<string, string>>;
  experiences: Experience[];
  certificationsList: Record<string, Certification[]>;
  onOpenResume: () => void;
  aboutScrollProgress: any;
  introHeadlineOpacity: any;
  introHeadlineY: any;
  introBioOpacity: any;
  introBioY: any;
  profileColumnOpacity: any;
  profileColumnY: any;
  profileImageScale: any;
  profileImageTranslateX: any;
  imgDark: any;
  isMobileDevice: boolean;
  isBloodMoonActive?: boolean;
  isVisible?: boolean;
  isMobilePortraitOpen: boolean;
  setIsMobilePortraitOpen: (open: boolean) => void;
  isPortraitHovered: boolean;
  setIsPortraitHovered: (hovered: boolean) => void;
  WordComponent: React.ComponentType<{
    progress: any;
    range: [number, number];
    isItalic?: boolean;
    isDarkMode: boolean;
    cursorIndex?: number;
    children: React.ReactNode;
  }>;
}

export const AboutCarousel: React.FC<AboutCarouselProps> = ({
  isDarkMode,
  activeTheme,
  currentLang,
  translations,
  aboutIntroTranslations,
  experiences,
  certificationsList,
  onOpenResume,
  aboutScrollProgress,
  introHeadlineOpacity,
  introHeadlineY,
  introBioOpacity,
  introBioY,
  profileColumnOpacity,
  profileColumnY,
  profileImageScale,
  profileImageTranslateX,
  imgDark,
  isMobileDevice,
  isBloodMoonActive = false,
  isVisible = true,
  isMobilePortraitOpen,
  setIsMobilePortraitOpen,
  isPortraitHovered,
  setIsPortraitHovered,
  WordComponent,
}) => {
  const [activeSlide, setActiveSlide] = useState(0);
  const [slideDirection, setSlideDirection] = useState(1);
  const [playAcademicEntrance, setPlayAcademicEntrance] = useState(false);
  const [playCertsEntrance, setPlayCertsEntrance] = useState(false);

  const activeLang = aboutIntroTranslations[currentLang] || aboutIntroTranslations.en;
  const t = translations[currentLang] || translations.en;
  const certs = certificationsList[currentLang] || certificationsList.en || [];

  const slides = [
    {
      id: "bio",
      number: "01",
      label: "BIOGRAPHY",
    },
    {
      id: "academic",
      number: "02",
      label: "ACADEMIC",
    },
    {
      id: "certifications",
      number: "03",
      label: "ACCREDITATIONS",
    },
  ];

  const activateSlide = (newIndex: number, direction: number) => {
    const desktop = isDesktopViewport();
    if (newIndex === 1) {
      if (desktop && !hasPlayedAcademicCursorEntrance) {
        hasPlayedAcademicCursorEntrance = true;
        setPlayAcademicEntrance(true);
      } else {
        setPlayAcademicEntrance(false);
      }
    } else if (newIndex === 2) {
      if (desktop && !hasPlayedCertificationsCursorEntrance) {
        hasPlayedCertificationsCursorEntrance = true;
        setPlayCertsEntrance(true);
      } else {
        setPlayCertsEntrance(false);
      }
    }
    setSlideDirection(direction);
    setActiveSlide(newIndex);
  };

  const goToSlide = (newIndex: number) => {
    if (newIndex === activeSlide) return;
    activateSlide(newIndex, newIndex > activeSlide ? 1 : -1);
  };

  const handlePrev = () => {
    const nextIdx = (activeSlide - 1 + slides.length) % slides.length;
    activateSlide(nextIdx, -1);
  };

  const handleNext = () => {
    const nextIdx = (activeSlide + 1) % slides.length;
    activateSlide(nextIdx, 1);
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement;
      if (
        activeEl &&
        (activeEl.tagName === "INPUT" ||
          activeEl.tagName === "TEXTAREA" ||
          activeEl.getAttribute("contenteditable") === "true")
      ) {
        return;
      }

      if (e.key === "ArrowLeft") {
        handlePrev();
      } else if (e.key === "ArrowRight") {
        handleNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeSlide]);

  // Touch swipe support
  const touchStartXRef = useRef<number | null>(null);
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const diff = touchStartXRef.current - e.changedTouches[0].clientX;
    touchStartXRef.current = null;
    if (Math.abs(diff) > 45) {
      if (diff > 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }
  };

  // Scroll detection to trigger bounce & shaking animation on Academic and Accreditations tabs
  const [isScrollingInAbout, setIsScrollingInAbout] = useState(false);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastScrollValRef = useRef(0);

  useEffect(() => {
    if (!aboutScrollProgress || typeof aboutScrollProgress.on !== "function") return;

    const unsubscribe = aboutScrollProgress.on("change", (latest: number) => {
      // In About section scroll range while text emerge and portrait animations unfold (~0.35 to 0.98)
      if (latest >= 0.35 && latest <= 0.98) {
        const delta = Math.abs(latest - lastScrollValRef.current);
        if (delta > 0.005) {
          setIsScrollingInAbout((prev) => (!prev ? true : prev));
          if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
          scrollTimeoutRef.current = setTimeout(() => {
            setIsScrollingInAbout(false);
          }, 600);
        }
      }
      lastScrollValRef.current = latest;
    });

    return () => {
      unsubscribe();
      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    };
  }, [aboutScrollProgress]);

  useEffect(() => {
    if (!isVisible) {
      setIsScrollingInAbout(false);
    }
  }, [isVisible]);

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="w-full h-full flex flex-col justify-between pt-16 sm:pt-20 md:pt-24 pb-4 sm:pb-6 select-none relative z-20 outline-none max-w-[1560px] mx-auto px-1 sm:px-4"
    >
      {/* --- Top Navigation Header (Swiss Minimalist Editorial Tabs) --- */}
      <div className="relative z-30 w-full flex flex-wrap md:flex-nowrap items-center justify-between gap-3 sm:gap-4 pb-3 sm:pb-5 transition-colors duration-300 shrink-0">
        {/* Editorial Tab Items */}
        <div className="relative flex items-center gap-3 sm:gap-8 font-mono text-[11px] sm:text-xs tracking-widest uppercase overflow-x-auto md:overflow-visible no-scrollbar px-2.5 py-2.5 -mx-2.5 -my-1.5 md:px-2 md:py-1.5 md:-mx-2 md:-my-0.5">
          <ContainerDragCursor
            progress={aboutScrollProgress}
            range={[0.46, 0.54]}
            memberName="Hyein"
            memberColor="#9C27B0"
            className="-inset-1"
          />
          {slides.map((s, idx) => {
            const isActive = activeSlide === idx;
            const isSecondaryTab = s.id === "academic" || s.id === "certifications";
            const shouldShake = isVisible && isSecondaryTab && isScrollingInAbout && activeSlide === 0;

            return (
              <motion.button
                key={s.id}
                onClick={() => goToSlide(idx)}
                animate={
                  shouldShake
                    ? s.id === "academic"
                      ? {
                          y: [0, -8, 2, -6, 1, -3, 0],
                          rotate: [0, -4, 4, -3, 3, -1.5, 0],
                          scale: [1, 1.07, 0.97, 1.05, 1],
                        }
                      : {
                          y: [0, -8, 2, -6, 1, -3, 0],
                          rotate: [0, 4, -4, 3, -3, 1.5, 0],
                          scale: [1, 1.07, 0.97, 1.05, 1],
                        }
                    : {
                        y: 0,
                        rotate: 0,
                        scale: 1,
                      }
                }
                transition={
                  shouldShake
                    ? {
                        duration: 0.65,
                        delay: s.id === "certifications" ? 0.12 : 0,
                        repeat: Infinity,
                        repeatDelay: 0.15,
                        ease: "easeInOut",
                      }
                    : {
                        type: "spring",
                        stiffness: 400,
                        damping: 25,
                      }
                }
                whileHover={{ scale: 1.08, y: -2 }}
                className={`relative py-2 transition-colors duration-300 flex items-center gap-2 group cursor-pointer hover:z-20 shrink-0 ${
                  isActive
                    ? isDarkMode
                      ? "text-white"
                      : "text-black font-bold"
                    : isDarkMode
                    ? "text-zinc-400 hover:text-zinc-200"
                    : "text-zinc-650 hover:text-black font-semibold"
                }`}
              >
                <span
                  className={`text-[11px] transition-colors ${shouldShake || isActive ? "font-bold opacity-100" : "opacity-60"}`}
                >
                  {s.number}
                </span>
                <span>{s.label}</span>
                {isActive && (
                  <motion.div
                    layoutId="activeTabUnderline"
                    className="absolute -bottom-[1px] left-0 right-0 h-[1.5px]"
                    style={{ backgroundColor: "var(--theme-color-hex)" }}
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </motion.button>
            );
          })}
        </div>

        {/* Resume Action Button (Desktop Only) */}
        <div
          className="hidden md:flex relative group rounded-none transition-transform duration-150 hover:-translate-y-[1px] active:translate-x-[1px] active:translate-y-[1px] shrink-0 border-2"
          style={{
            borderColor: 'var(--theme-color-hex)',
            boxShadow: isBloodMoonActive
              ? '3px 3px 0 0 #7f1d1d'
              : isDarkMode
                ? '3px 3px 0 0 #09090b'
                : '3px 3px 0 0 #18181b',
          }}
        >
          <ContainerDragCursor
            progress={aboutScrollProgress}
            range={[0.47, 0.55]}
            memberName="Minji"
            memberColor="#0084FF"
            className="-inset-1.5 rounded-none"
          />
          <button
            onClick={onOpenResume}
            type="button"
            className={`relative z-10 flex items-center gap-2 px-4 sm:px-5 py-2 text-xs sm:text-sm rounded-none font-mono font-bold transition-colors duration-200 cursor-pointer ${
              isBloodMoonActive
                ? "bg-[#1b0509] text-red-100 group-hover:bg-red-950/80 group-hover:text-white"
                : isDarkMode
                  ? "bg-[#141418] text-zinc-200 group-hover:text-white"
                  : "bg-[#f6f6f8] text-zinc-800 group-hover:text-black"
            }`}
          >
            <Briefcase size={14} className={`transition-transform group-hover:scale-110 ${isBloodMoonActive ? "text-red-400" : ""}`} />
            <span>{t.viewFullCV || "View Resume"}</span>
          </button>
        </div>
      </div>

      {/* --- Slide Viewport --- */}
      <div className="relative z-40 flex-1 w-full mt-2 sm:mt-6 min-h-0 overflow-visible">
        <AnimatePresence initial={false} custom={slideDirection} mode="wait">
          {/* ============================================================
              SLIDE 01: BIOGRAPHY & PHILOSOPHY
              ============================================================ */}
          {activeSlide === 0 && (
            <motion.div
              key="slide-bio"
              custom={slideDirection}
              initial={{ opacity: 0, x: slideDirection > 0 ? 15 : -15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15, ease: "easeOut" }}
              className="w-full h-full flex flex-col md:flex-row items-center justify-start md:justify-between gap-4 sm:gap-6 md:gap-10 overflow-y-auto md:overflow-visible no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden max-h-[calc(100vh-210px)] md:max-h-none pt-1 md:pt-0 pb-24 md:pb-0 px-2 sm:px-3 md:px-0"
            >
              <div
                id="mobile-drawer-backdrop"
                className={`md:hidden fixed -top-[100vh] -bottom-[100vh] -left-[100vw] -right-[100vw] bg-black/75 z-[55] cursor-pointer transition-opacity duration-300 ease-out ${
                  isMobilePortraitOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
                }`}
                onClick={() => setIsMobilePortraitOpen(false)}
              />

              {/* Left Column: Bio and Title */}
              <div className="flex flex-col items-center md:items-start text-center md:text-left gap-3 sm:gap-4 md:gap-8 w-full md:w-[52%] lg:w-[56%] relative z-50 pt-0 md:pt-0">
                {(() => {
                  const isCjk = currentLang === "ja" || currentLang === "zh";
                  const segment1 = activeLang.aboutHeadline1 || "";
                  const segment2 = activeLang.aboutHeadlineItalic1 || "";
                  const segment3 = activeLang.aboutHeadline2 || "";
                  const segment4 = activeLang.aboutHeadlineItalic2 || "";
                  const segment5 = activeLang.aboutHeadline3 || "";

                  const words1 = isCjk ? segment1.split("") : segment1.split(" ").filter((w: string) => w !== "");
                  const words2 = isCjk ? segment2.split("") : segment2.split(" ").filter((w: string) => w !== "");
                  const words3 = isCjk ? segment3.split("") : segment3.split(" ").filter((w: string) => w !== "");
                  const words4 = isCjk ? segment4.split("") : segment4.split(" ").filter((w: string) => w !== "");
                  const words5 = isCjk ? segment5.split("") : segment5.split(" ").filter((w: string) => w !== "");

                  const bioTotalWords =
                    words1.length + words2.length + words3.length + words4.length + words5.length;
                  let bioGlobalIndex = 0;

                  const renderBioWord = (
                    word: string,
                    isItalic: boolean,
                    sectionKey: string,
                    localIndex: number
                  ) => {
                    const idx = bioGlobalIndex;
                    bioGlobalIndex++;
                    const startOffset = 0.48;
                    const endOffset = 0.82;
                    const totalDuration = endOffset - startOffset;
                    const segmentSize = totalDuration / Math.max(1, bioTotalWords);
                    const wordDuration = segmentSize * 1.4;
                    const wordStart = startOffset + idx * segmentSize;
                    const wordEnd = wordStart + wordDuration;

                    return (
                      <WordComponent
                        key={`${sectionKey}-${localIndex}`}
                        progress={aboutScrollProgress}
                        range={[wordStart, wordEnd]}
                        isItalic={isItalic}
                        isDarkMode={isDarkMode}
                        cursorIndex={idx + 3}
                      >
                        {word}
                      </WordComponent>
                    );
                  };

                  return (
                    <>
                      {/* Mobile Portrait (Above the Quote on Mobile - Clickable to Open Resume) */}
                      <motion.div
                        style={{
                          opacity: profileColumnOpacity,
                          y: profileColumnY,
                          willChange: "transform, opacity",
                        }}
                        className="md:hidden relative flex flex-col items-center justify-center mt-0 mb-1 sm:mb-2 shrink-0 cursor-pointer group"
                        onClick={onOpenResume}
                        title={t.viewFullCV || "View Resume"}
                      >
                        {/* Soft Ambient Under-Glow Light Pool (Radial Gradient + Native Blur) */}
                        <div 
                          className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-32 h-14 rounded-full pointer-events-none -z-10"
                          style={{
                            background: `radial-gradient(ellipse at center, rgba(var(--theme-color-rgb, ${activeTheme.rgb.join(",")}), 0.85) 0%, rgba(var(--theme-color-rgb, ${activeTheme.rgb.join(",")}), 0.4) 45%, transparent 75%)`,
                            filter: "blur(14px)",
                            WebkitFilter: "blur(14px)",
                          }}
                        />

                        {/* Portrait Card with Pixel Frame */}
                        <div 
                          className={`relative w-24 h-32 sm:w-28 sm:h-36 rounded-none overflow-hidden bg-zinc-100 dark:bg-zinc-900/60 border-2 transition-transform duration-300 group-hover:scale-105 ${
                            isBloodMoonActive ? "border-red-600/90" : "border-zinc-800 dark:border-zinc-700"
                          }`}
                          style={{
                            boxShadow: `4px 4px 0 0 rgba(var(--theme-color-rgb, ${activeTheme.rgb.join(",")}), 0.85)`
                          }}
                        >
                          <PixelCornerBrackets
                            isDarkMode={isDarkMode}
                            accentHex={activeTheme.hex}
                            size="sm"
                            interactive={true}
                            insetClass="inset-1.5"
                            zIndexClass="z-20"
                          />
                          <img
                            src={imgDark}
                            alt="Rafael Abad"
                            loading="eager"
                            className="w-full h-full object-cover object-top select-none pointer-events-none"
                            style={{ imageRendering: "pixelated" }}
                          />
                          {isBloodMoonActive && (
                            <div
                              aria-hidden="true"
                              className="absolute inset-0 bg-red-600/35 mix-blend-color pointer-events-none z-10"
                            />
                          )}
                        </div>
                      </motion.div>

                      <motion.h3
                        style={{
                          opacity: introHeadlineOpacity,
                          y: introHeadlineY,
                          willChange: "transform, opacity",
                        }}
                        className={`text-2xl sm:text-3xl md:text-4xl lg:text-[3.25rem] xl:text-[3.65rem] font-extralight leading-[1.08] tracking-tight w-full select-none transition-colors duration-300 ${
                          isDarkMode ? "text-white" : "text-zinc-900"
                        }`}
                      >
                        {words1.map((word: string, i: number) => (
                          <React.Fragment key={`b1-${i}`}>
                            {renderBioWord(word, false, "b1", i)}
                            {!isCjk && " "}
                          </React.Fragment>
                        ))}
                        {words2.map((word: string, i: number) => (
                          <React.Fragment key={`b2-${i}`}>
                            {renderBioWord(word, true, "b2", i)}
                            {!isCjk && " "}
                          </React.Fragment>
                        ))}
                        {words3.map((word: string, i: number) => (
                          <React.Fragment key={`b3-${i}`}>
                            {renderBioWord(word, false, "b3", i)}
                            {!isCjk && " "}
                          </React.Fragment>
                        ))}
                        {words4.map((word: string, i: number) => (
                          <React.Fragment key={`b4-${i}`}>
                            {renderBioWord(word, true, "b4", i)}
                            {!isCjk && " "}
                          </React.Fragment>
                        ))}
                        {words5.map((word: string, i: number) => (
                          <React.Fragment key={`b5-${i}`}>
                            {renderBioWord(word, false, "b5", i)}
                            {!isCjk && i < words5.length - 1 && " "}
                          </React.Fragment>
                        ))}
                      </motion.h3>

                      <div className="flex flex-col items-center md:items-start justify-center w-full max-w-2xl text-center md:text-left relative">
                        <motion.div
                          style={{
                            y: introBioY,
                            willChange: "transform",
                          }}
                          className="relative p-1 -m-1 rounded-none cursor-pointer transition-colors duration-200"
                        >
                          <ContainerDragCursor
                            progress={aboutScrollProgress}
                            range={[0.51, 0.59]}
                            memberName="Danielle"
                            memberColor="#FFD600"
                          />
                          <motion.div
                            style={{
                              opacity: introBioOpacity,
                              willChange: "opacity",
                            }}
                          >
                            <TextEmerge
                              text={activeLang.aboutBio}
                              tag="p"
                              className={`text-sm sm:text-base md:text-lg lg:text-[1.15rem] leading-relaxed tracking-tight transition-colors duration-300 text-center md:text-left ${
                                isDarkMode ? "text-zinc-400 font-light" : "text-zinc-700 font-normal"
                              }`}
                              staggerFrom="center"
                              replayOnHover={true}
                              transition={{
                                duration: 0.55,
                                staggerChildren: 0.02,
                                ease: "easeOut",
                              }}
                            />
                          </motion.div>
                        </motion.div>
                      </div>
                    </>
                  );
                })()}
              </div>

              {/* Right Column: Dynamic Portrait Frame (Hidden on Mobile) */}
              <motion.div
                style={{
                  y: profileColumnY,
                  willChange: "transform",
                }}
                className="hidden md:flex absolute right-0 top-0 w-[44%] lg:w-[40%] h-full z-40 items-center justify-center"
              >
                <div className="relative w-full h-[88%] pointer-events-auto">
                  <ContainerDragCursor
                    progress={aboutScrollProgress}
                    range={[0.48, 0.58]}
                    memberName="Haerin"
                    memberColor="#00E676"
                    className="-inset-2"
                  />
                  <motion.div
                    className="flex md:hidden absolute top-1/2 -translate-y-1/2 items-center justify-center cursor-pointer pointer-events-auto transition-all duration-700 ease-[0.16,1,0.3,1] z-50 group hover:scale-105 opacity-90 hover:opacity-100 touch-manipulation select-none"
                    style={{
                      left: "-32px",
                      width: "32px",
                      height: "56px",
                      borderRadius: "0px",
                      backgroundColor: isDarkMode ? "rgb(20, 20, 24)" : "rgb(246, 246, 248)",
                      borderWidth: "2px 0px 2px 2px",
                      borderStyle: "solid",
                    }}
                    animate={{
                      borderColor: !isMobilePortraitOpen && isVisible
                        ? [
                            `rgba(var(--theme-color-rgb, ${activeTheme.rgb.join(",")}), 0.25)`,
                            `rgba(var(--theme-color-rgb, ${activeTheme.rgb.join(",")}), 0.75)`,
                            `rgba(var(--theme-color-rgb, ${activeTheme.rgb.join(",")}), 0.25)`,
                          ]
                        : `rgba(var(--theme-color-rgb, ${activeTheme.rgb.join(",")}), 0.2)`,
                    }}
                    transition={
                      !isMobilePortraitOpen && isVisible
                        ? {
                            borderColor: {
                              duration: 2.2,
                              repeat: Infinity,
                              ease: "easeInOut",
                            },
                          }
                        : { duration: 0.2 }
                    }
                    onClick={() => setIsMobilePortraitOpen(!isMobilePortraitOpen)}
                  >
                    <ChevronLeft
                      strokeWidth={2.2}
                      className={`w-4 h-4 transition-transform duration-700 ease-[0.16,1,0.3,1] ${
                        isMobilePortraitOpen ? "rotate-180" : ""
                      }`}
                      style={{ color: isDarkMode ? "#ffffff" : "#09090b" }}
                    />
                  </motion.div>

                  <motion.div
                    style={{
                      opacity: profileColumnOpacity,
                      scale: isMobileDevice ? 1 : profileImageScale,
                      x: isMobileDevice ? 0 : profileImageTranslateX,
                    }}
                    onMouseEnter={() => setIsPortraitHovered(true)}
                    onMouseLeave={() => setIsPortraitHovered(false)}
                    className={
                      isMobileDevice
                        ? "relative w-full h-full rounded-none overflow-hidden z-10 will-change-transform shadow-[4px_4px_0_0_#09090b] border-2 border-r-0 border-zinc-800/40 dark:border-zinc-700 cursor-pointer pointer-events-auto touch-manipulation"
                        : "relative w-full h-full overflow-hidden rounded-none z-10 will-change-transform cursor-pointer pointer-events-auto"
                    }
                  >
                    <React.Suspense fallback={null}>
                      <InkRevealPortrait
                        imgDark={imgDark}
                        isPortraitHovered={isPortraitHovered}
                        setIsPortraitHovered={setIsPortraitHovered}
                        profileImageScale={profileImageScale}
                        profileImageTranslateX={profileImageTranslateX}
                        isMobileDevice={isMobileDevice}
                        isDarkMode={isDarkMode}
                        themeColorRgb={activeTheme.rgb}
                      />
                    </React.Suspense>
                    <PixelCornerBrackets
                      isDarkMode={isDarkMode}
                      accentHex={activeTheme.hex}
                      size="lg"
                      interactive={true}
                      active={isPortraitHovered}
                      insetClass="inset-2.5"
                      zIndexClass="z-30"
                    />
                  </motion.div>
                </div>
              </motion.div>
            </motion.div>
          )}

          {/* ============================================================
              SLIDE 02: ACADEMIC JOURNEY (EDITORIAL TIMELINE)
              ============================================================ */}
          {activeSlide === 1 && (
            <motion.div
              key="slide-academic"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="w-full h-full flex flex-col justify-start overflow-y-auto overflow-x-hidden no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden max-h-[calc(100vh-200px)] pt-8 pb-10 px-4 sm:px-6"
            >
              {/* Minimalist Editorial Timeline List (No Dividing Lines) */}
              <div className="w-full flex flex-col gap-2 sm:gap-3 pb-8">
                {/* Entry 01: BS in Information Technology */}
                <div className={`group relative py-5 sm:py-6 px-4 sm:px-6 -mx-1 sm:-mx-2 rounded-none border border-transparent transition-all duration-200 cursor-default ${
                  isDarkMode ? "hover:bg-zinc-900/50 hover:border-zinc-800" : "hover:bg-zinc-100/80 hover:border-zinc-300"
                }`}>
                  <PixelCornerBrackets
                    isDarkMode={isDarkMode}
                    accentHex={activeTheme.hex}
                    size="md"
                    interactive={true}
                    insetClass="inset-2"
                    zIndexClass="z-10"
                  />
                  <div className="flex flex-col md:flex-row md:items-baseline justify-between gap-3 md:gap-12">
                    {/* Left Meta Column: Collaborative cursor drag entrance (once per page load) */}
                    <CollaborativeDragEntrance
                      enabled={playAcademicEntrance}
                      memberName="Minji"
                      memberColor="#0084FF"
                      fromOffset={{ x: -42, y: -12 }}
                      cursorFlyFrom={{ x: -20, y: -16 }}
                      delay={0.04}
                      badgePosition="top-left"
                      className="w-full md:w-[26%] shrink-0 flex items-baseline justify-between md:justify-start"
                    >
                      <span className={`font-mono text-sm sm:text-base font-bold tracking-wider transition-colors duration-300 ${
                        isDarkMode ? "text-zinc-200" : "text-black"
                      }`}>
                        2022 — 2026
                      </span>
                    </CollaborativeDragEntrance>

                    {/* Right Content Column: Collaborative cursor drag entrance (once per page load) */}
                    <CollaborativeDragEntrance
                      enabled={playAcademicEntrance}
                      memberName="Hanni"
                      memberColor="#FF4088"
                      fromOffset={{ x: 46, y: -10 }}
                      cursorFlyFrom={{ x: 20, y: -16 }}
                      delay={0.14}
                      badgePosition="top-right"
                      className="flex-1 flex flex-col"
                    >
                      <div className="flex items-center justify-between gap-4">
                        <h4 className={`text-xl sm:text-2xl md:text-[1.7rem] font-semibold tracking-tight transition-transform duration-300 group-hover:translate-x-1.5 ${
                          isDarkMode ? "text-white" : "text-black"
                        }`}>
                          B.S. in Information Technology
                        </h4>
                      </div>

                      <p className={`font-display italic text-base sm:text-lg md:text-xl font-medium mt-1.5 ${
                        isDarkMode ? "text-zinc-300" : "text-zinc-900"
                      }`}>
                        Holy Trinity College of General Santos City
                      </p>

                      <p className={`text-sm sm:text-base md:text-[1rem] leading-relaxed mt-3 max-w-3xl ${
                        isDarkMode ? "text-zinc-300 font-light" : "text-zinc-850 font-normal"
                      }`} style={{ color: isDarkMode ? undefined : "#18181b" }}>
                        Graduated with specialization in enterprise software systems, data network design, advanced computer programming, and full-stack system architecture. Acquired core competencies in designing, developing, deploying, and maintaining secure database models and robust interactive terminal applications.
                      </p>
                    </CollaborativeDragEntrance>
                  </div>
                </div>

                {/* Entry 02: Municipal Development Internship */}
                <div className={`group relative py-5 sm:py-6 px-4 sm:px-6 -mx-1 sm:-mx-2 rounded-none border border-transparent transition-all duration-200 cursor-default ${
                  isDarkMode ? "hover:bg-zinc-900/50 hover:border-zinc-800" : "hover:bg-zinc-100/80 hover:border-zinc-300"
                }`}>
                  <PixelCornerBrackets
                    isDarkMode={isDarkMode}
                    accentHex={activeTheme.hex}
                    size="md"
                    interactive={true}
                    insetClass="inset-2"
                    zIndexClass="z-10"
                  />
                  <div className="flex flex-col md:flex-row md:items-baseline justify-between gap-3 md:gap-12">
                    {/* Left Meta Column: Collaborative cursor drag entrance (once per page load) */}
                    <CollaborativeDragEntrance
                      enabled={playAcademicEntrance}
                      memberName="Danielle"
                      memberColor="#FFB800"
                      fromOffset={{ x: -42, y: 12 }}
                      cursorFlyFrom={{ x: -20, y: -14 }}
                      delay={0.22}
                      badgePosition="top-left"
                      className="w-full md:w-[26%] shrink-0 flex items-baseline justify-between md:justify-start"
                    >
                      <span className={`font-mono text-sm sm:text-base font-bold tracking-wider transition-colors duration-300 ${
                        isDarkMode ? "text-zinc-200" : "text-black"
                      }`}>
                        486 HOURS
                      </span>
                    </CollaborativeDragEntrance>

                    {/* Right Content Column: Collaborative cursor drag entrance (once per page load) */}
                    <CollaborativeDragEntrance
                      enabled={playAcademicEntrance}
                      memberName="Haerin"
                      memberColor="#00D084"
                      fromOffset={{ x: 46, y: 12 }}
                      cursorFlyFrom={{ x: 20, y: -14 }}
                      delay={0.3}
                      badgePosition="top-right"
                      className="flex-1 flex flex-col"
                    >
                      <div className="flex items-center justify-between gap-4">
                        <h4 className={`text-xl sm:text-2xl md:text-[1.7rem] font-semibold tracking-tight transition-transform duration-300 group-hover:translate-x-1.5 ${
                          isDarkMode ? "text-white" : "text-black"
                        }`}>
                          IT / Systems Development Intern
                        </h4>
                      </div>

                      <p className={`font-display italic text-base sm:text-lg md:text-xl font-medium mt-1.5 ${
                        isDarkMode ? "text-zinc-300" : "text-zinc-900"
                      }`}>
                        LGU-Gensan · City Mayor's Office (ICTD)
                      </p>

                      <p className={`text-sm sm:text-base md:text-[1rem] leading-relaxed mt-3 max-w-3xl ${
                        isDarkMode ? "text-zinc-300 font-light" : "text-zinc-850 font-normal"
                      }`} style={{ color: isDarkMode ? undefined : "#18181b" }}>
                        Completed a comprehensive 486-hour internship within the Information and Communications Technology Division. Contributed to localized systems development, network troubleshooting, and municipal database maintenance to streamline public service applications and municipal IT operations.
                      </p>
                    </CollaborativeDragEntrance>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* ============================================================
              SLIDE 03: PROFESSIONAL IT CERTIFICATIONS (EDITORIAL ACCREDITATIONS)
              ============================================================ */}
          {activeSlide === 2 && (
            <motion.div
              key="slide-certifications"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="w-full h-full flex flex-col justify-start overflow-y-auto overflow-x-hidden no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden max-h-[calc(100vh-200px)] pt-8 pb-10 px-4 sm:px-6"
            >
              {/* Minimalist Editorial Accreditations List (No Dividing Lines) */}
              <div className="w-full flex flex-col gap-2 sm:gap-3 pb-8">
                {certs.map((cert, index) => {
                  const member = TAB_COLLAB_MEMBERS[(index + 4) % TAB_COLLAB_MEMBERS.length];
                  const isEven = index % 2 === 0;
                  return (
                    <CollaborativeDragEntrance
                      key={cert.code}
                      enabled={playCertsEntrance}
                      memberName={member.name}
                      memberColor={member.color}
                      fromOffset={isEven ? { x: -44, y: -12 } : { x: 44, y: 12 }}
                      cursorFlyFrom={isEven ? { x: -20, y: -16 } : { x: 20, y: -16 }}
                      delay={0.05 + index * 0.13}
                      badgePosition={isEven ? "top-left" : "top-right"}
                    >
                      <div
                        className={`group relative py-5 sm:py-6 px-4 sm:px-6 -mx-1 sm:-mx-2 rounded-none border border-transparent transition-all duration-200 cursor-default ${
                          isDarkMode ? "hover:bg-zinc-900/50 hover:border-zinc-800" : "hover:bg-zinc-100/80 hover:border-zinc-300"
                        }`}
                      >
                        <PixelCornerBrackets
                          isDarkMode={isDarkMode}
                          accentHex={activeTheme.hex}
                          size="md"
                          interactive={true}
                          insetClass="inset-2"
                          zIndexClass="z-10"
                        />
                        <div className="flex flex-col md:flex-row md:items-baseline justify-between gap-3 md:gap-12">
                          {/* Left Metadata: Code + Issuer */}
                          <div className="w-full md:w-[26%] shrink-0 flex flex-row md:flex-col justify-between md:justify-start items-baseline gap-1">
                            <span className={`font-mono text-sm sm:text-base font-bold tracking-wider transition-colors duration-300 ${
                              isDarkMode ? "text-zinc-200" : "text-black"
                            }`}>
                              {cert.code}
                            </span>
                            <span className={`font-mono text-xs sm:text-[0.8rem] uppercase tracking-wider font-semibold ${
                              isDarkMode ? "text-zinc-400" : "text-zinc-700"
                            }`}>
                              {cert.issuer}
                            </span>
                          </div>

                          {/* Right Content Column */}
                          <div className="flex-1 flex flex-col">
                            <div className="flex items-center justify-between gap-4">
                              <h4 className={`text-lg sm:text-xl md:text-2xl font-semibold tracking-tight transition-transform duration-300 group-hover:translate-x-1.5 ${
                                isDarkMode ? "text-white" : "text-black"
                              }`}>
                                {cert.title}
                              </h4>
                            </div>

                            <p className={`text-sm sm:text-base md:text-[1rem] leading-relaxed mt-2.5 max-w-3xl ${
                              isDarkMode ? "text-zinc-300 font-light" : "text-zinc-850 font-normal"
                            }`} style={{ color: isDarkMode ? undefined : "#18181b" }}>
                              {cert.desc}
                            </p>
                          </div>
                        </div>
                      </div>
                    </CollaborativeDragEntrance>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AboutCarousel;
