import React, { useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";

interface CollabCursorPortalProps {
  active: boolean;
  targetRef?: React.RefObject<HTMLElement | null>;
  getTarget?: () => HTMLElement | null;
  zIndexClass?: string;
  wrapperClassName?: string;
  children: React.ReactNode;
}

/**
 * Renders collaborative cursor overlays (selection frame, corner handles, pixel cursor badge)
 * into a root document.body portal layered cleanly above all page section content
 * (z-[89]) and naturally below top chrome (z-[90]) and modals (z-[100]+).
 * Tracks the target element's live viewport rect at 60fps so scroll & transforms stay locked.
 */
export const CollabCursorPortal: React.FC<CollabCursorPortalProps> = ({
  active,
  targetRef,
  getTarget,
  zIndexClass = "z-[89]",
  wrapperClassName = "",
  children,
}) => {
  const trackerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!active || typeof window === "undefined") return;

    let rafId = 0;

    const sync = () => {
      if (document.hidden) {
        rafId = 0;
        return;
      }
      const target = getTarget ? getTarget() : targetRef?.current ?? null;
      const tracker = trackerRef.current;

      if (target && tracker) {
        const rect = target.getBoundingClientRect();
        const isZeroSize = rect.width <= 0 || rect.height <= 0;
        const isWayOffscreen =
          rect.bottom < -160 ||
          rect.top > window.innerHeight + 160 ||
          rect.right < -160 ||
          rect.left > window.innerWidth + 160;

        let isHiddenByCss = false;
        if (!isZeroSize && !isWayOffscreen) {
          const computed = window.getComputedStyle(target);
          isHiddenByCss =
            computed.visibility === "hidden" || computed.display === "none";
        }

        if (isZeroSize || isWayOffscreen || isHiddenByCss) {
          tracker.style.visibility = "hidden";
        } else {
          tracker.style.visibility = "visible";
          tracker.style.transform = `translate3d(${rect.left}px, ${rect.top}px, 0)`;
          tracker.style.width = `${rect.width}px`;
          tracker.style.height = `${rect.height}px`;
        }
      }

      rafId = window.requestAnimationFrame(sync);
    };

    const onVisibility = () => {
      if (!document.hidden && !rafId) {
        rafId = window.requestAnimationFrame(sync);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    sync();

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [active, targetRef, getTarget]);

  if (!active || typeof document === "undefined") return null;

  return createPortal(
    <div
      ref={trackerRef}
      aria-hidden="true"
      className={`fixed top-0 left-0 pointer-events-none select-none ${zIndexClass} ${wrapperClassName}`}
      style={{
        visibility: "hidden",
        willChange: "transform, width, height",
      }}
    >
      {children}
    </div>,
    document.body
  );
};
