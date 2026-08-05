"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { gsap } from "gsap";

type FontStyle = React.CSSProperties;

type TransitionValue = {
  type?: string;
  duration?: number;
  delay?: number;
  ease?: string | number[];
  staggerChildren?: number;
};

type StaggerFrom = "start" | "center" | "end" | "random";
type TextTag = "p" | "span" | "div" | "section" | "h3" | "h4";

type Props = {
  text?: string;
  font?: FontStyle;
  color?: string;
  className?: string;

  staggerFrom?: StaggerFrom;
  tag?: TextTag;

  transition?: TransitionValue;
  triggerOnView?: boolean;
  replayOnHover?: boolean;
  triggerKey?: string | number;
  onMouseEnter?: (e: React.MouseEvent<HTMLElement>) => void;
};

const mapEase = (ease: TransitionValue["ease"]): string => {
  if (typeof ease !== "string") return "power2.out";

  const easeMap: Record<string, string> = {
    linear: "none",
    easeIn: "power2.in",
    easeOut: "power2.out",
    easeInOut: "power2.inOut",
    circIn: "circ.in",
    circOut: "circ.out",
    circInOut: "circ.inOut",
    backIn: "back.in",
    backOut: "back.out(1.7)",
    backInOut: "back.inOut",
    anticipate: "back.out(1.7)",
  };

  return easeMap[ease] ?? ease;
};

export default function TextEmerge({
  text = "We believe exceptional experiences begin with clarity, evolve through creativity, and are perfected through relentless attention to detail.",
  font,
  color,
  className = "",
  staggerFrom = "center",
  tag = "div",
  transition = {
    type: "tween",
    duration: 0.5,
    delay: 0,
    ease: "easeOut",
    staggerChildren: 0.03,
  },
  triggerOnView = true,
  replayOnHover = true,
  triggerKey,
  onMouseEnter,
}: Props) {
  const containerRef = useRef<HTMLElement>(null);
  const [hasTriggered, setHasTriggered] = useState(!triggerOnView);
  const words = text.trim().split(/\s+/).filter(Boolean);
  const textAlign = font?.textAlign as React.CSSProperties["textAlign"] | undefined;

  const duration = transition.duration ?? 0.5;
  const delay = transition.delay ?? 0;
  const ease = transition.ease;
  const staggerChildren = transition.staggerChildren ?? 0.03;

  const runAnimation = useCallback(() => {
    if (!containerRef.current) return;

    const wordEls = containerRef.current.querySelectorAll(".word");
    if (!wordEls.length) return;

    gsap.killTweensOf(wordEls);

    gsap.set(wordEls, {
      clearProps: "transform,opacity,filter",
    });

    gsap.from(wordEls, {
      opacity: 0,
      scale: 0,
      filter: "blur(4px)",
      duration: duration,
      delay: delay,
      stagger: {
        each: staggerChildren,
        from: staggerFrom,
      },
      ease: mapEase(ease),
    });
  }, [staggerFrom, duration, delay, ease, staggerChildren]);

  useEffect(() => {
    if (!triggerOnView || !containerRef.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasTriggered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [triggerOnView]);

  useEffect(() => {
    if (hasTriggered) {
      runAnimation();
    }
    // Only run when hasTriggered turns true, or when text/triggerKey changes
    // eslint-disable-next-deps
  }, [hasTriggered, text, triggerKey]);

  const handleMouseEnter = (e: React.MouseEvent<HTMLElement>) => {
    if (replayOnHover) {
      runAnimation();
    }
    if (onMouseEnter) {
      onMouseEnter(e);
    }
  };

  return React.createElement(
    tag,
    {
      ref: containerRef,
      className,
      onMouseEnter: handleMouseEnter,
      style: {
        margin: 0,
        display: "block",
        width: "100%",
        whiteSpace: "pre-wrap",
        color,
        ...font,
        ...(textAlign ? { textAlign } : {}),
      },
    },
    words.map((word, index) => (
      <React.Fragment key={`${word}-${index}`}>
        <span
          className="word"
          style={{
            display: "inline-block",
          }}
        >
          {word}
        </span>
        {index < words.length - 1 ? " " : null}
      </React.Fragment>
    ))
  );
}
