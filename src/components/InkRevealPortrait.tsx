import React, { useEffect, useRef, useState, useId } from "react";
import { motion, MotionValue, useMotionValue, useSpring, useTransform } from "motion/react";

interface InkRevealPortraitProps {
  imgDark: string;
  imgInk: string;
  isPortraitHovered: boolean;
  setIsPortraitHovered: (val: boolean) => void;
  profileImageScale: MotionValue<number> | number;
  profileImageTranslateX: MotionValue<number> | number;
  isMobileDevice: boolean;
  onMouseMove: (event: React.MouseEvent<HTMLDivElement>) => void;
  onMouseLeave: () => void;
}

export const InkRevealPortrait: React.FC<InkRevealPortraitProps> = ({
  imgDark,
  imgInk,
  isPortraitHovered,
  setIsPortraitHovered,
  profileImageScale,
  profileImageTranslateX,
  isMobileDevice,
  onMouseMove,
  onMouseLeave
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const maskId = useId().replace(/:/g, "-"); // Secure ID for SVG markup elements

  // Local physical screen size detection for mobile boundary double-safety
  const [isActuallyMobile, setIsActuallyMobile] = useState(isMobileDevice);

  // Monitor physical screen width dynamically to guarantee no hover computations run on mobile
  useEffect(() => {
    const handleResize = () => {
      const isMobileSize = window.innerWidth < 1024; // Standard tablet/mobile threshold
      setIsActuallyMobile(isMobileDevice || isMobileSize);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [isMobileDevice]);

  // High performance screen coordinate trackers for cursor position
  const mouseX = useMotionValue(200);
  const mouseY = useMotionValue(300);

  // Dynamic lagging spring chain creating the cohesive gooey trailer spotlight
  // First layer: follows the mouse directly with high precision
  const spring1X = useSpring(mouseX, { stiffness: 120, damping: 24 });
  const spring1Y = useSpring(mouseY, { stiffness: 120, damping: 24 });

  // Second layer: follows spring 1, introducing viscous momentum
  const spring2X = useSpring(spring1X, { stiffness: 80, damping: 18 });
  const spring2Y = useSpring(spring1Y, { stiffness: 80, damping: 18 });

  // Third layer: follows spring 2 for extended gooey trailing
  const spring3X = useSpring(spring2X, { stiffness: 60, damping: 15 });
  const spring3Y = useSpring(spring2Y, { stiffness: 60, damping: 15 });

  // Fourth layer: follows spring 3 for the ultimate slow-viscosity fluid lag
  const spring4X = useSpring(spring3X, { stiffness: 45, damping: 12 });
  const spring4Y = useSpring(spring3Y, { stiffness: 45, damping: 12 });

  // Introduce asymmetric offset satellites to skew perfect circles for fluid organic shape aesthetics
  const satellite1X = useTransform(spring1X, (x) => x + 25);
  const satellite1Y = useTransform(spring1Y, (y) => y - 15);

  const satellite2X = useTransform(spring2X, (x) => x - 30);
  const satellite2Y = useTransform(spring2Y, (y) => y + 20);

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    onMouseMove(event);

    if (isActuallyMobile) return;

    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    mouseX.set(x);
    mouseY.set(y);
  };

  const handleMouseEnter = () => {
    if (isActuallyMobile) return;
    setIsPortraitHovered(true);
  };

  const handleMouseLeave = () => {
    onMouseLeave();
    if (isActuallyMobile) return;
    setIsPortraitHovered(false);
  };

  // Parallax physical scale effects for desktop
  const motionStyle = isActuallyMobile ? {} : {
    scale: profileImageScale,
    x: profileImageTranslateX,
  };

  return (
    <motion.div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="w-full h-full relative overflow-hidden cursor-pointer"
      style={motionStyle}
    >
      {isActuallyMobile ? (
        // Standard high-performance static fallback visual for mobile devices matching designer specs (No CPU mask loops)
        <img
          src={imgDark}
          alt="Rafael Portrait Mobile"
          className="w-full h-full object-cover select-none pointer-events-none"
        />
      ) : (
        <svg
          width="100%"
          height="100%"
          className="w-full h-full block select-none pointer-events-none scale-[1.05]"
          style={{
            filter: isPortraitHovered ? "blur(0px)" : "blur(0.3px)",
            transition: "filter 0.7s cubic-bezier(0.16, 1, 0.3, 1)"
          }}
        >
          <defs>
            {/* 
              Artistic Fluid Gooey Mask Filter:
              1. feGaussianBlur & feColorMatrix creates molten/merging liquid cohesion.
              2. feTurbulence & feDisplacementMap warps perfect circular lines into real-time organic ink waves.
              3. Nested SVG SMIL elements continuously animate filter parameters for high-perf CPU/GPU liquid flow.
            */}
            <filter id={`gooEY-${maskId}`}>
              {/* Blur independent mask coordinates ready to snap together */}
              <feGaussianBlur in="SourceGraphic" stdDeviation="16" result="blur" />
              
              {/* Sharp alpha threshold merges overlaps with professional high-density vector borders */}
              <feColorMatrix
                in="blur"
                mode="matrix"
                values="1 0 0 0 0  
                        0 1 0 0 0  
                        0 0 1 0 0  
                        0 0 0 28 -10"
                result="gooey"
              />

              {/* Generate live organic fractal noise mapping */}
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.015 0.02"
                numOctaves="3"
                result="noise"
                seed="12"
              >
                {/* Dynamically shift edge noise coordinates smoothly to mimic alive flowing liquid streams */}
                <animate
                  attributeName="baseFrequency"
                  dur="14s"
                  values="0.012 0.016;0.018 0.024;0.014 0.018;0.012 0.016"
                  repeatCount="indefinite"
                />
              </feTurbulence>

              {/* Distort cohesive mask boundaries via simulated turbulent wind noise channels */}
              <feDisplacementMap
                in="gooey"
                in2="noise"
                scale="70"
                xChannelSelector="R"
                yChannelSelector="G"
                result="displaced"
              >
                {/* Dynamically expand distortion boundaries over time so the liquid edges breathe */}
                <animate
                  attributeName="scale"
                  dur="10s"
                  values="60;85;65;60"
                  repeatCount="indefinite"
                />
              </feDisplacementMap>

              {/* Composition blending output overlay on standard source vectors */}
              <feComposite in="SourceGraphic" in2="displaced" operator="atop" />
            </filter>

            <mask id={`ink-reveal-mask-${maskId}`} maskUnits="userSpaceOnUse">
              {/* Cover card backdrop - hides the colored reveal by default */}
              <rect width="100%" height="100%" fill="black" />
              
              {/* Interactive masking blobs combined with dynamic gooey filters and opacity fadeout */}
              <motion.g
                filter={`url(#gooEY-${maskId})`}
                fill="white"
                animate={{
                  opacity: isPortraitHovered ? 1 : 0
                }}
                transition={{
                  duration: 0.7,
                  ease: "easeOut"
                }}
              >
                {/* 1. Primary central core circle */}
                <motion.circle
                  cx={spring1X}
                  cy={spring1Y}
                  animate={{
                    r: isPortraitHovered ? 140 : 0
                  }}
                  transition={
                    isPortraitHovered
                      ? { type: "spring", stiffness: 120, damping: 22 }
                      : { duration: 0.65, ease: "easeOut" }
                  }
                />

                {/* Satellite 1 - offsets core clockwise to disrupt symmetric shape contours */}
                <motion.circle
                  cx={satellite1X}
                  cy={satellite1Y}
                  animate={{
                    r: isPortraitHovered ? 75 : 0
                  }}
                  transition={
                    isPortraitHovered
                      ? { type: "spring", stiffness: 100, damping: 20 }
                      : { duration: 0.65, ease: "easeOut" }
                  }
                />

                {/* 2. Secondary lagging fluid droplet */}
                <motion.circle
                  cx={spring2X}
                  cy={spring2Y}
                  animate={{
                    r: isPortraitHovered ? 105 : 0
                  }}
                  transition={
                    isPortraitHovered
                      ? { type: "spring", stiffness: 95, damping: 18 }
                      : { duration: 0.65, ease: "easeOut" }
                  }
                />

                {/* Satellite 2 - offsets trailing droplet counter-clockwise */}
                <motion.circle
                  cx={satellite2X}
                  cy={satellite2Y}
                  animate={{
                    r: isPortraitHovered ? 60 : 0
                  }}
                  transition={
                    isPortraitHovered
                      ? { type: "spring", stiffness: 85, damping: 17 }
                      : { duration: 0.65, ease: "easeOut" }
                  }
                />

                {/* 3. Tertiary fluid droplet */}
                <motion.circle
                  cx={spring3X}
                  cy={spring3Y}
                  animate={{
                    r: isPortraitHovered ? 80 : 0
                  }}
                  transition={
                    isPortraitHovered
                      ? { type: "spring", stiffness: 75, damping: 15 }
                      : { duration: 0.65, ease: "easeOut" }
                  }
                />

                {/* 4. Quaternary fluid droplet (adds long elegant trailing droplets) */}
                <motion.circle
                  cx={spring4X}
                  cy={spring4Y}
                  animate={{
                    r: isPortraitHovered ? 55 : 0
                  }}
                  transition={
                    isPortraitHovered
                      ? { type: "spring", stiffness: 55, damping: 13 }
                      : { duration: 0.65, ease: "easeOut" }
                  }
                />
              </motion.g>
            </mask>
          </defs>

          {/* Underlay Base Dark Portrait */}
          <image
            href={imgDark}
            width="100%"
            height="100%"
            preserveAspectRatio="xMidYMid slice"
          />

          {/* Overlay Revealed Ink Portrait using the fluid displacement mask */}
          <image
            href={imgInk}
            width="100%"
            height="100%"
            preserveAspectRatio="xMidYMid slice"
            mask={`url(#ink-reveal-mask-${maskId})`}
          />
        </svg>
      )}
    </motion.div>
  );
};
