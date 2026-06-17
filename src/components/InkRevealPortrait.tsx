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
  const maskId = useId().replace(/:/g, "-"); // secure ID for SVG elements
  
  // Local screen width double-safety check for mobile boundaries
  const [isActuallyMobile, setIsActuallyMobile] = useState(isMobileDevice);

  // Monitor screen width dynamically to fully disable/enable ink animation on desktop vs mobile
  useEffect(() => {
    const handleResize = () => {
      const isMobileSize = window.innerWidth < 768;
      setIsActuallyMobile(isMobileDevice || isMobileSize);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [isMobileDevice]);

  // High performance responsive position markers
  const mouseX = useMotionValue(200);
  const mouseY = useMotionValue(300);

  // Extra springs with diverse characteristics for trailing liquid lag
  const spring1X = useSpring(mouseX, { stiffness: 160, damping: 24 });
  const spring1Y = useSpring(mouseY, { stiffness: 160, damping: 24 });

  const spring2X = useSpring(mouseX, { stiffness: 100, damping: 18 });
  const spring2Y = useSpring(mouseY, { stiffness: 100, damping: 18 });

  const spring3X = useSpring(mouseX, { stiffness: 65, damping: 14 });
  const spring3Y = useSpring(mouseY, { stiffness: 65, damping: 14 });

  const spring4X = useSpring(mouseX, { stiffness: 40, damping: 11 });
  const spring4Y = useSpring(mouseY, { stiffness: 40, damping: 11 });

  // Introduce asymmetric offset satellite positions to distort the circles for a fluid feel
  const satellite1X = useTransform(spring1X, x => x + 15);
  const satellite1Y = useTransform(spring1Y, y => y - 10);

  const satellite2X = useTransform(spring2X, x => x - 20);
  const satellite2Y = useTransform(spring2Y, y => y + 15);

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

  // Profile parallax dynamic styles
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
        // Mobile fallback - fully static, high-perf standard image render (No complex SVG masks or loops)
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
              Artistic Fluid Mask Filter:
              1. feGaussianBlur & feColorMatrix creates a liquid/gooey morphing cohesion.
              2. feTurbulence & feDisplacementMap distorts the perfect circle contours with natural organic fractal noise.
            */}
            <filter id={`gooEY-${maskId}`}>
              {/* Blur original circles to merge them cohesively */}
              <feGaussianBlur in="SourceGraphic" stdDeviation="18" result="blur" />
              
              {/* Sharpen alpha threshold to create solid boundary walls and dynamic liquid bridges */}
              <feColorMatrix
                in="blur"
                mode="matrix"
                values="1 0 0 0 0  
                        0 1 0 0 0  
                        0 0 1 0 0  
                        0 0 0 30 -10"
                result="gooey"
              />

              {/* Inject organic fractal noise to warp and morph the edges like ink dispersals */}
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.015"
                numOctaves="3"
                result="noise"
                seed="8"
              />

              {/* Offset pixels based on fractal noise coordinates for beautiful fluid streams */}
              <feDisplacementMap
                in="gooey"
                in2="noise"
                scale="65"
                xChannelSelector="R"
                yChannelSelector="G"
                result="displaced"
              />

              {/* Combine original sharp boundaries with displaced graphic output */}
              <feComposite in="SourceGraphic" in2="displaced" operator="atop" />
            </filter>

            <mask id={`ink-reveal-mask-${maskId}`} maskUnits="userSpaceOnUse">
              {/* Set cover canvas default to hide the overlay images completely */}
              <rect width="100%" height="100%" fill="black" />
              
              {/* Dynamic white masks grouped under our bespoke designer gooey/turbulence filter */}
              <g filter={`url(#gooEY-${maskId})`} fill="white">
                {/* 1. Core Primary Spotlight circle (follows cursor most tight) */}
                <motion.circle
                  cx={spring1X}
                  cy={spring1Y}
                  animate={{ r: isPortraitHovered ? 140 : 0 }}
                  transition={{ type: "spring", stiffness: 120, damping: 22 }}
                />

                {/* Satellite 1 off shooting the core for asymmetric fluid ripples */}
                <motion.circle
                  cx={satellite1X}
                  cy={satellite1Y}
                  animate={{ r: isPortraitHovered ? 75 : 0 }}
                  transition={{ type: "spring", stiffness: 100, damping: 20 }}
                />

                {/* 2. Secondary lagging droplet */}
                <motion.circle
                  cx={spring2X}
                  cy={spring2Y}
                  animate={{ r: isPortraitHovered ? 105 : 0 }}
                  transition={{ type: "spring", stiffness: 95, damping: 18 }}
                />

                {/* Satellite 2 stretching off the trailing droplet */}
                <motion.circle
                  cx={satellite2X}
                  cy={satellite2Y}
                  animate={{ r: isPortraitHovered ? 60 : 0 }}
                  transition={{ type: "spring", stiffness: 85, damping: 17 }}
                />

                {/* 3. Tertiary lagging droplet */}
                <motion.circle
                  cx={spring3X}
                  cy={spring3Y}
                  animate={{ r: isPortraitHovered ? 80 : 0 }}
                  transition={{ type: "spring", stiffness: 75, damping: 15 }}
                />

                {/* 4. Quaternary lagging droplet */}
                <motion.circle
                  cx={spring4X}
                  cy={spring4Y}
                  animate={{ r: isPortraitHovered ? 55 : 0 }}
                  transition={{ type: "spring", stiffness: 55, damping: 13 }}
                />
              </g>
            </mask>
          </defs>

          {/* Underlay Base Dark Portrait (Visible to guide the viewer) */}
          <image
            href={imgDark}
            width="100%"
            height="100%"
            preserveAspectRatio="xMidYMid slice"
          />

          {/* Overlay Revealed Ink Portrait via the fluid displacement mask */}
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
