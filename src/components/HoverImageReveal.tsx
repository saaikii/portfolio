"use client";

import React, { useRef, useState, type CSSProperties } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  type Transition as MotionTransition,
} from "motion/react";
import { Github } from "lucide-react";
import { PixelCornerBrackets } from "./PixelCornerBrackets";
import { ViewportCollabDrag } from "./ViewportCollabDrag";

interface Item {
  text?: string;
  image?: { src?: string; srcSet?: string; alt?: string };
  link?: string;
}

interface ItemsValue {
  itemCount?: number;
  [key: string]: unknown;
}

const MAX_ITEMS = 100;

interface FontValue {
  fontSize?: number | string;
  letterSpacing?: number | string;
  lineHeight?: number | string;
  [key: string]: unknown;
}

interface HoverImageRevealProps {
  items?: ItemsValue;
  font?: FontValue;
  textColor?: string;
  dimColor?: string;
  activeThemeHex?: string;
  isBloodMoonActive?: boolean;
  align?: "left" | "center" | "right";
  rowGap?: number;
  imageWidth?: number;
  imageHeight?: number;
  rounded?: number;
  offsetX?: number;
  offsetY?: number;
  followStrength?: number;
  transition?: MotionTransition;
  backgroundColor?: string;
  style?: CSSProperties;
  onItemClick?: (index: number) => void;
}

const DEFAULT_ITEMS_DATA: { text: string; src: string }[] = [
  {
    text: "NEW SEASON DROP",
    src: "https://imagedelivery.net/IEUjvl3YUlxY-MrTpOAWDQ/8e0d22a8-ac82-4893-90d8-3403f80ec600/w=800",
  },
  {
    text: "ESSENTIAL COLLECTION",
    src: "https://imagedelivery.net/IEUjvl3YUlxY-MrTpOAWDQ/d6af07a0-4dc5-4de4-07b1-9d2ad6100000/w=800",
  },
  {
    text: "SUMMER EDITION",
    src: "https://imagedelivery.net/IEUjvl3YUlxY-MrTpOAWDQ/c083d83a-f5a4-4434-989f-4eaa9bbe7500/w=800",
  },
  {
    text: "STREET ICONS",
    src: "https://imagedelivery.net/IEUjvl3YUlxY-MrTpOAWDQ/93bad0e0-e2ab-4e21-de9c-4cb54b028f00/w=800",
  },
  {
    text: "PREMIUM DENIM",
    src: "https://imagedelivery.net/IEUjvl3YUlxY-MrTpOAWDQ/09a59a65-3c07-4500-f72c-68c824168c00/w=800",
  },
  {
    text: "ARCHIVE PIECES",
    src: "https://imagedelivery.net/IEUjvl3YUlxY-MrTpOAWDQ/8e0d22a8-ac82-4893-90d8-3403f80ec600/w=800",
  },
];

const DEFAULT_ITEMS: ItemsValue = {
  itemCount: 5,
  item1: {
    text: DEFAULT_ITEMS_DATA[0].text,
    image: { src: DEFAULT_ITEMS_DATA[0].src },
  },
  item2: {
    text: DEFAULT_ITEMS_DATA[1].text,
    image: { src: DEFAULT_ITEMS_DATA[1].src },
  },
  item3: {
    text: DEFAULT_ITEMS_DATA[2].text,
    image: { src: DEFAULT_ITEMS_DATA[2].src },
  },
  item4: {
    text: DEFAULT_ITEMS_DATA[3].text,
    image: { src: DEFAULT_ITEMS_DATA[3].src },
  },
  item5: {
    text: DEFAULT_ITEMS_DATA[4].text,
    image: { src: DEFAULT_ITEMS_DATA[4].src },
  },
  item6: {
    text: DEFAULT_ITEMS_DATA[5].text,
    image: { src: DEFAULT_ITEMS_DATA[5].src },
  },
};

const DEFAULT_FONT: FontValue = {
  fontFamily: '"Pixelify Sans", "Silkscreen", sans-serif',
  fontWeight: 400,
  fontSize: 61,
  lineHeight: "0.95em",
  letterSpacing: "-0.02em",
  textAlign: "left",
};

const DEFAULT_TRANSITION: MotionTransition = {
  type: "spring",
  stiffness: 400,
  damping: 40,
  mass: 1,
};

const alignToFlex: Record<string, CSSProperties["alignItems"]> = {
  left: "flex-start",
  center: "center",
  right: "flex-end",
};
const alignToText: Record<string, CSSProperties["textAlign"]> = {
  left: "left",
  center: "center",
  right: "right",
};

export default function HoverImageReveal({
  items = DEFAULT_ITEMS,
  font = DEFAULT_FONT,
  textColor = "#FFFFFF",
  dimColor = "#51565A",
  activeThemeHex,
  isBloodMoonActive = false,
  align = "center",
  rowGap = 30,
  imageWidth = 300,
  imageHeight = 400,
  rounded = 16,
  offsetX = 200,
  offsetY = 0,
  followStrength = 0,
  transition = DEFAULT_TRANSITION,
  backgroundColor = "#000000",
  style,
  onItemClick,
}: HoverImageRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const isInitializedRef = useRef(false);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const stiffness = 60 + followStrength * 5;
  const springCfg = { stiffness, damping: 28, mass: 0.5 };
  const x = useSpring(rawX, springCfg);
  const y = useSpring(rawY, springCfg);

  const data = items || DEFAULT_ITEMS;
  const isDefaultData = data === DEFAULT_ITEMS;
  const count = Math.max(
    1,
    Math.min(MAX_ITEMS, (data.itemCount as number) || 5)
  );
  const list: Item[] = [];
  for (let i = 1; i <= count; i++) {
    const it = data[`item${i}`] as Item | undefined;
    const fallback = isDefaultData && i <= DEFAULT_ITEMS_DATA.length ? DEFAULT_ITEMS_DATA[i - 1] : undefined;
    list.push({
      text: it?.text ?? fallback?.text ?? `Item ${i}`,
      image: it?.image ?? (fallback ? { src: fallback.src } : undefined),
      link: it?.link,
    });
  }
  const anyActive = hovered != null;

  const onMove = (e: React.MouseEvent) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const curX = e.clientX - rect.left;
    const curY = e.clientY - rect.top;
    const targetX = curX + offsetX - imageWidth / 2;
    const targetY = curY + offsetY - imageHeight / 2;

    if (!isInitializedRef.current) {
      rawX.set(targetX);
      rawY.set(targetY);
      x.set(targetX);
      y.set(targetY);
      isInitializedRef.current = true;
    } else {
      rawX.set(targetX);
      rawY.set(targetY);
    }
  };

  const handleMouseLeave = () => {
    setHovered(null);
    isInitializedRef.current = false;
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={onMove}
      onMouseLeave={handleMouseLeave}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "visible",
        backgroundColor,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: alignToFlex[align],
        gap: `${rowGap}px`,
        paddingTop: 24,
        paddingBottom: 24,
        paddingLeft: 0,
        paddingRight: 0,
        boxSizing: "border-box",
        cursor: "default",
        isolation: "isolate",
        WebkitBackfaceVisibility: "hidden",
        backfaceVisibility: "hidden",
        ...(font as CSSProperties),
        ...style,
      }}
    >
      <motion.div
        className={isBloodMoonActive ? "blood-moon-pulse-card border-2 border-red-600" : ""}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          x,
          y,
          width: imageWidth,
          height: imageHeight,
          borderRadius: 0,
          ...(isBloodMoonActive
            ? {}
            : {
                border: "2px solid rgba(255, 255, 255, 0.25)",
                boxShadow: "6px 6px 0 0 rgba(0, 0, 0, 0.65)",
              }),
          overflow: "hidden",
          pointerEvents: "none",
          zIndex: 95,
          willChange: "transform, opacity",
          isolation: "isolate",
          transformStyle: "preserve-3d",
          WebkitBackfaceVisibility: "hidden",
          backfaceVisibility: "hidden",
        }}
        animate={{ opacity: anyActive ? 1 : 0 }}
        transition={transition}
      >
        <PixelCornerBrackets
          isDarkMode={true}
          accentHex={activeThemeHex}
          size="md"
          interactive={false}
          active={anyActive}
          insetClass="inset-2"
          zIndexClass="z-30"
        />
        {list.map((item, i) => {
          const src = item.image?.src;
          const yPos =
            hovered == null
              ? "100%"
              : i < hovered
                ? "-100%"
                : i > hovered
                  ? "100%"
                  : "0%";
          return (
            <motion.div
              key={i}
              initial={false}
              animate={{ y: yPos }}
              transition={transition}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                overflow: "hidden",
                willChange: "transform",
                transformStyle: "preserve-3d",
                WebkitBackfaceVisibility: "hidden",
                backfaceVisibility: "hidden",
              }}
            >
              {src ? (
                <img
                  src={src}
                  alt={item.image?.alt || item.text || ""}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    display: "block",
                    WebkitBackfaceVisibility: "hidden",
                    backfaceVisibility: "hidden",
                  }}
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div
                  style={{
                    width: "100%",
                    height: "100%",
                    background: "linear-gradient(135deg, #18181b, #09090b)",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "12px",
                    border: "1px solid rgba(255, 255, 255, 0.08)",
                    borderRadius: 0,
                    WebkitBackfaceVisibility: "hidden",
                    backfaceVisibility: "hidden",
                  }}
                >
                  <div
                    style={{
                      padding: "16px",
                      borderRadius: 0,
                      background: "rgba(255, 255, 255, 0.03)",
                      border: "2px solid rgba(255, 255, 255, 0.16)",
                      boxShadow: "3px 3px 0 0 #09090b",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "rgba(255, 255, 255, 0.7)",
                    }}
                  >
                    <Github size={40} strokeWidth={1.5} />
                  </div>
                  <span
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "10px",
                      textTransform: "uppercase",
                      letterSpacing: "0.15em",
                      color: "rgba(255, 255, 255, 0.4)",
                    }}
                  >
                    GitHub Repository
                  </span>
                </div>
              )}
            </motion.div>
          );
        })}
      </motion.div>

      <div
        onMouseLeave={() => setHovered(null)}
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: alignToFlex[align],
          gap: `${rowGap}px`,
          width: "100%",
        }}
      >
        {list.map((item, i) => {
          const isHovered = hovered === i;
          const color = anyActive ? (isHovered ? textColor : dimColor) : textColor;
          const copyStyle: CSSProperties = {
            display: "block",
            color,
            transition: "color 0.2s ease",
            whiteSpace: "normal",
            wordBreak: "break-word",
            overflowWrap: "break-word",
            textAlign: alignToText[align],
          };

          const inner = (
            <motion.div
              style={{ position: "relative", width: "100%" }}
              animate={{ y: isHovered ? "-100%" : "0%" }}
              transition={transition}
            >
              <div style={{ display: "flex", justifyContent: alignToFlex[align], alignItems: "center", width: "100%" }}>
                <span style={copyStyle}>{item.text}</span>
              </div>
              <div
                aria-hidden
                style={{
                  display: "flex",
                  justifyContent: alignToFlex[align],
                  alignItems: "center",
                  width: "100%",
                  position: "absolute",
                  top: "100%",
                  left: 0,
                }}
              >
                <span style={copyStyle}>{item.text}</span>
              </div>
            </motion.div>
          );
          return (
            <ViewportCollabDrag
              key={`${i}-${item.text ?? i}`}
              revealId={`works-row-${i}-${item.text ?? i}`}
              memberIndex={i}
              fromOffset={{ x: i % 2 === 0 ? -42 : 42, y: 14 }}
              cursorFlyFrom={{ x: i % 2 === 0 ? -18 : 18, y: -18 }}
              delay={0.03}
              duration={0.76}
              rootMargin="0px 0px -8% 0px"
              badgePosition="top-left"
              outlineInsetClass="inset-y-0 -inset-x-2"
              className="w-full"
            >
              <div
                onMouseEnter={() => setHovered(i)}
                onClick={() => onItemClick?.(i)}
                className={isBloodMoonActive ? "blood-moon-pulse-row pb-3 transition-colors duration-300" : ""}
                style={{
                  overflow: "hidden",
                  cursor: (item.link || onItemClick) ? "pointer" : "default",
                  width: "100%",
                }}
              >
                {item.link ? (
                  <a
                    href={item.link}
                    style={{
                      textDecoration: "none",
                      color: "inherit",
                    }}
                    onClick={(e) => {
                      // If both link and onItemClick exist, or if we want to run onItemClick
                      if (onItemClick) {
                        e.preventDefault();
                      }
                    }}
                  >
                    {inner}
                  </a>
                ) : (
                  inner
                )}
              </div>
            </ViewportCollabDrag>
          );
        })}
      </div>
    </div>
  );
}
