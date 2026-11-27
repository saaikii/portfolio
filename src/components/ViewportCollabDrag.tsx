import React, { useEffect, useRef, useState, type CSSProperties } from "react";
import { motion } from "motion/react";
import { CollabCursorPortal } from "./CollabCursorPortal";

export const COLLAB_CURSOR_MEMBERS = [
  { name: "Minji", color: "#0084FF" },
  { name: "Hanni", color: "#FF4088" },
  { name: "Danielle", color: "#FFB800" },
  { name: "Haerin", color: "#00D084" },
  { name: "Hyein", color: "#9B51E0" },
] as const;

// Module-level session set so each viewport animation triggers once per page reload
const playedViewportCollabIds = new Set<string>();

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

interface ViewportCollabDragProps {
  revealId: string;
  memberIndex?: number;
  memberName?: string;
  memberColor?: string;
  fromOffset?: { x: number; y: number };
  cursorFlyFrom?: { x: number; y: number };
  delay?: number;
  duration?: number;
  rootMargin?: string;
  threshold?: number;
  badgePosition?: "top-right" | "top-left";
  outlineInsetClass?: string;
  zIndexClass?: string;
  className?: string;
  style?: CSSProperties;
  children: React.ReactNode;
}

export const ViewportCollabDrag: React.FC<ViewportCollabDragProps> = ({
  revealId,
  memberIndex = 0,
  memberName,
  memberColor,
  fromOffset = { x: -38, y: 14 },
  cursorFlyFrom = { x: 20, y: -14 },
  delay = 0,
  duration = 1.05,
  rootMargin = "0px 0px -8% 0px",
  threshold = 0.12,
  badgePosition = "top-right",
  outlineInsetClass = "-inset-1",
  zIndexClass = "z-[89]",
  className = "",
  style,
  children,
}) => {
  const member =
    COLLAB_CURSOR_MEMBERS[
      ((memberIndex % COLLAB_CURSOR_MEMBERS.length) +
        COLLAB_CURSOR_MEMBERS.length) %
        COLLAB_CURSOR_MEMBERS.length
    ];
  const resolvedName = memberName ?? member.name;
  const resolvedColor = memberColor ?? member.color;

  const [isDesktop, setIsDesktop] = useState<boolean>(() => isDesktopViewport());
  const containerRef = useRef<HTMLDivElement>(null);
  const triggeredRef = useRef(playedViewportCollabIds.has(revealId));
  const [phase, setPhase] = useState<"idle" | "animating" | "done">(() =>
    playedViewportCollabIds.has(revealId) ? "done" : "idle"
  );

  useEffect(() => {
    const handleResize = () => {
      const next = isDesktopViewport();
      setIsDesktop((prev) => (prev !== next ? next : prev));
    };
    window.addEventListener("resize", handleResize, { passive: true });
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (!isDesktop) return;

    if (triggeredRef.current || playedViewportCollabIds.has(revealId)) {
      triggeredRef.current = true;
      setPhase((prev) => (prev === "idle" ? "done" : prev));
      return;
    }

    const el = containerRef.current;
    if (!el) return;

    let isIntersectingNow = false;
    let pollTimer: number | null = null;

    const tryTrigger = () => {
      if (triggeredRef.current || !isIntersectingNow) return false;
      const computed = window.getComputedStyle(el);
      if (computed.visibility === "hidden" || computed.display === "none") {
        return false;
      }
      triggeredRef.current = true;
      playedViewportCollabIds.add(revealId);
      setPhase("animating");
      return true;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isIntersectingNow = entry.isIntersecting;
        if (!entry.isIntersecting) {
          if (pollTimer !== null) {
            window.clearInterval(pollTimer);
            pollTimer = null;
          }
          return;
        }
        if (tryTrigger()) {
          observer.disconnect();
        } else if (pollTimer === null) {
          pollTimer = window.setInterval(() => {
            if (tryTrigger()) {
              if (pollTimer !== null) {
                window.clearInterval(pollTimer);
                pollTimer = null;
              }
              observer.disconnect();
            }
          }, 120);
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      if (pollTimer !== null) {
        window.clearInterval(pollTimer);
      }
    };
  }, [isDesktop, revealId, rootMargin, threshold]);

  if (!isDesktop || phase === "done") {
    return (
      <div ref={containerRef} className={className} style={style}>
        {children}
      </div>
    );
  }

  if (phase === "idle") {
    return (
      <div
        ref={containerRef}
        className={className}
        style={{
          ...style,
          opacity: 0,
          transform: `translate3d(${fromOffset.x}px, ${fromOffset.y}px, 0) scale(0.96)`,
        }}
      >
        {children}
      </div>
    );
  }

  const badgePosClass =
    badgePosition === "top-left"
      ? "-top-3.5 left-1 sm:-left-1"
      : "-top-3.5 right-1 sm:-right-1";

  return (
    <>
      <motion.div
        ref={containerRef}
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
          duration,
          delay,
          times: [0, 0.2, 0.72, 1],
          ease: [0.22, 1, 0.36, 1],
        }}
        onAnimationComplete={() => {
          setPhase("done");
        }}
        className={`relative will-change-transform ${className}`}
        style={style}
      >
        {children}
      </motion.div>

      <CollabCursorPortal
        active={true}
        targetRef={containerRef}
        zIndexClass={zIndexClass}
      >
        {/* Collaborator selection outline & corner pixel handles */}
        <motion.div
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{
            opacity: [0, 1, 1, 0],
            scale: [1.04, 1, 1, 0.99],
          }}
          transition={{
            duration,
            delay,
            times: [0, 0.18, 0.78, 1],
            ease: "easeOut",
          }}
          style={{ outline: `1.5px solid ${resolvedColor}` }}
          className={`absolute ${outlineInsetClass} rounded-none pointer-events-none select-none`}
        >
          <div
            className="absolute -top-1 -left-1 w-2 h-2 bg-white border z-10"
            style={{ borderColor: resolvedColor }}
          />
          <div
            className="absolute -top-1 -right-1 w-2 h-2 bg-white border z-10"
            style={{ borderColor: resolvedColor }}
          />
          <div
            className="absolute -bottom-1 -left-1 w-2 h-2 bg-white border z-10"
            style={{ borderColor: resolvedColor }}
          />
          <div
            className="absolute -bottom-1 -right-1 w-2 h-2 bg-white border z-10"
            style={{ borderColor: resolvedColor }}
          />

          {/* Collaborator Pixel Cursor + Member Tag */}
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
              duration,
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
                fill={resolvedColor}
              />
            </svg>
            <span
              className="ml-0.5 px-1.5 py-0.2 rounded-none border border-white/90 text-[9px] font-mono font-bold text-white whitespace-nowrap shadow-[2px_2px_0_0_rgba(0,0,0,0.45)] tracking-wider"
              style={{ backgroundColor: resolvedColor }}
            >
              {resolvedName}
            </span>
          </motion.div>
        </motion.div>
      </CollabCursorPortal>
    </>
  );
};
