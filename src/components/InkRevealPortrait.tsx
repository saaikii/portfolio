import React, { useEffect, useRef, useState, useId } from "react";
import { motion, MotionValue, useMotionValue, useSpring, useTransform, animate } from "motion/react";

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

  // Velocity tracker refs & motion values
  const lastTimeRef = useRef(performance.now());
  const lastPosRef = useRef({ x: 200, y: 300 });
  const mouseSpeed = useMotionValue(0);

  // Smoothed speed used for visual scaling transitions
  const smoothSpeed = useSpring(mouseSpeed, { stiffness: 45, damping: 15 });

  // 1. Dynamic scale pooling factor based on cursor speed.
  // When stationary (speed is 0), poolScale is 1.35x (expanding circles so they merge/pool into a large globule).
  // When moving fast (speed up to 1.5 px/ms), poolScale contracts down to 0.85x to form a sleek trailing stream.
  const poolFactor = useTransform(smoothSpeed, [0, 0.25, 1.2], [1.35, 1.12, 0.85]);

  // 2. Offsets factor for satellites based on dragging speed.
  // At zero speed, satellites pull closer to the center (offsetScale = 0.35x) to pool harmoniously.
  // At high speed, offsets expand (offsetScale = 1.35x) to stretch the fluid contour lobes.
  const offsetScale = useTransform(smoothSpeed, [0, 0.25, 1.2], [0.35, 1.0, 1.35]);

  // Dynamic lagging spring chain creating the cohesive viscous trailer spotlight
  const spring1X = useSpring(mouseX, { stiffness: 120, damping: 24 });
  const spring1Y = useSpring(mouseY, { stiffness: 120, damping: 24 });

  const spring2X = useSpring(spring1X, { stiffness: 75, damping: 18 });
  const spring2Y = useSpring(spring1Y, { stiffness: 75, damping: 18 });

  const spring3X = useSpring(spring2X, { stiffness: 55, damping: 15 });
  const spring3Y = useSpring(spring2Y, { stiffness: 55, damping: 15 });

  const spring4X = useSpring(spring3X, { stiffness: 40, damping: 12 });
  const spring4Y = useSpring(spring3Y, { stiffness: 40, damping: 12 });

  // Map offset satellites coordinates dynamically using offsetScale to trigger viscous distortion
  const satellite1X = useTransform([spring1X, offsetScale] as const, ([x, s]) => (x as number) + 25 * (s as number));
  const satellite1Y = useTransform([spring1Y, offsetScale] as const, ([y, s]) => (y as number) - 15 * (s as number));

  const satellite2X = useTransform([spring2X, offsetScale] as const, ([x, s]) => (x as number) - 30 * (s as number));
  const satellite2Y = useTransform([spring2Y, offsetScale] as const, ([y, s]) => (y as number) + 20 * (s as number));

  // Initialize base radius values for clean entrance-exit transitions
  const baseRadius1 = useMotionValue(0);
  const baseRadiusSat1 = useMotionValue(0);
  const baseRadius2 = useMotionValue(0);
  const baseRadiusSat2 = useMotionValue(0);
  const baseRadius3 = useMotionValue(0);
  const baseRadius4 = useMotionValue(0);

  // Surface break entrance ripples
  const rippleX = useMotionValue(200);
  const rippleY = useMotionValue(300);
  const rippleRadius1 = useMotionValue(0);
  const rippleStrokeWidth1 = useMotionValue(0);
  const rippleRadius2 = useMotionValue(0);
  const rippleStrokeWidth2 = useMotionValue(0);

  // Trigger high precision base radius springs on hover state change
  useEffect(() => {
    if (isActuallyMobile) return;
    const dur = 0.65;
    const opts = isPortraitHovered
      ? { type: "spring" as const, stiffness: 120, damping: 22 }
      : { duration: dur, ease: "easeOut" as const };

    animate(baseRadius1, isPortraitHovered ? 140 : 0, opts);
    animate(baseRadiusSat1, isPortraitHovered ? 75 : 0, isPortraitHovered ? { type: "spring", stiffness: 100, damping: 20 } : { duration: dur, ease: "easeOut" });
    animate(baseRadius2, isPortraitHovered ? 105 : 0, isPortraitHovered ? { type: "spring", stiffness: 95, damping: 18 } : { duration: dur, ease: "easeOut" });
    animate(baseRadiusSat2, isPortraitHovered ? 60 : 0, isPortraitHovered ? { type: "spring", stiffness: 85, damping: 17 } : { duration: dur, ease: "easeOut" });
    animate(baseRadius3, isPortraitHovered ? 80 : 0, isPortraitHovered ? { type: "spring", stiffness: 75, damping: 15 } : { duration: dur, ease: "easeOut" });
    animate(baseRadius4, isPortraitHovered ? 55 : 0, isPortraitHovered ? { type: "spring", stiffness: 55, damping: 13 } : { duration: dur, ease: "easeOut" });
  }, [isPortraitHovered, isActuallyMobile, baseRadius1, baseRadiusSat1, baseRadius2, baseRadiusSat2, baseRadius3, baseRadius4]);

  // Track dynamic product of base radius * pooling factor for a highly reactive viscous experience
  const dynamicRadius1 = useTransform([baseRadius1, poolFactor] as const, ([base, pool]) => (base as number) * (pool as number));
  const dynamicRadiusSat1 = useTransform([baseRadiusSat1, poolFactor] as const, ([base, pool]) => (base as number) * (pool as number));
  const dynamicRadius2 = useTransform([baseRadius2, poolFactor] as const, ([base, pool]) => (base as number) * (pool as number));
  const dynamicRadiusSat2 = useTransform([baseRadiusSat2, poolFactor] as const, ([base, pool]) => (base as number) * (pool as number));
  const dynamicRadius3 = useTransform([baseRadius3, poolFactor] as const, ([base, pool]) => (base as number) * (pool as number));
  const dynamicRadius4 = useTransform([baseRadius4, poolFactor] as const, ([base, pool]) => (base as number) * (pool as number));

  // Monitor cursor speed and apply smooth decay when stationary
  useEffect(() => {
    if (isActuallyMobile) return;
    let active = true;
    let lastTime = performance.now();

    const checkDecay = () => {
      if (!active) return;
      const now = performance.now();
      const dt = now - lastTime;
      lastTime = now;

      const currentSpeed = mouseSpeed.get();
      if (currentSpeed > 0.005) {
        // High quality viscous decay simulation
        mouseSpeed.set(currentSpeed * Math.exp(-0.0085 * dt));
      } else {
        mouseSpeed.set(0);
      }
      requestAnimationFrame(checkDecay);
    };

    requestAnimationFrame(checkDecay);
    return () => {
      active = false;
    };
  }, [isActuallyMobile, mouseSpeed]);

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    onMouseMove(event);

    if (isActuallyMobile) return;

    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    mouseX.set(x);
    mouseY.set(y);

    // Compute velocity of mouse movement
    const now = performance.now();
    const dt = now - lastTimeRef.current;
    if (dt > 8) {
      const dx = x - lastPosRef.current.x;
      const dy = y - lastPosRef.current.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const speed = distance / dt; // value in pixels per millisecond
      mouseSpeed.set(Math.min(speed, 3.5)); // clamp extreme spikes

      lastTimeRef.current = now;
      lastPosRef.current = { x, y };
    }
  };

  const handleMouseEnter = (event: React.MouseEvent<HTMLDivElement>) => {
    if (isActuallyMobile) return;
    setIsPortraitHovered(true);

    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      lastTimeRef.current = performance.now();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      // Position the cursor instantly
      mouseX.set(x);
      mouseY.set(y);

      // Snap trailing springs instantly to prevent long transition streaks from the previous hover's exit point
      spring1X.set(x);
      spring1Y.set(y);
      spring2X.set(x);
      spring2Y.set(y);
      spring3X.set(x);
      spring3Y.set(y);
      spring4X.set(x);
      spring4Y.set(y);

      // Trigger surface-break gooey ripple origin
      rippleX.set(x);
      rippleY.set(y);

      // Ripple 1
      rippleRadius1.set(0);
      rippleStrokeWidth1.set(40);
      animate(rippleRadius1, 195, { duration: 0.95, ease: [0.16, 1, 0.3, 1] });
      animate(rippleStrokeWidth1, 0, { duration: 0.95, ease: "easeOut" });

      // Ripple 2 (with a slight delay for cohesive visual momentum)
      rippleRadius2.set(0);
      rippleStrokeWidth2.set(25);
      animate(rippleRadius2, 130, { duration: 0.85, delay: 0.08, ease: [0.16, 1, 0.3, 1] });
      animate(rippleStrokeWidth2, 0, { duration: 0.85, delay: 0.08, ease: "easeOut" });
    }
    mouseSpeed.set(0);
  };

  const handleMouseLeave = () => {
    onMouseLeave();
    if (isActuallyMobile) return;
    setIsPortraitHovered(false);
    mouseSpeed.set(0); // Instantly restore resting state settings
  };

  // Parallax physical scale effects for desktop layout aesthetics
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
        // Standard static physical layout asset for general mobile environments (No heavy masking calculations)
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
              3. Animated SVG filters continuously breathe edge parameters for high-fidelity rendering.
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
                {/* Surface breaking entrance ripples */}
                <motion.circle
                  cx={spring1X}
                  cy={spring1Y}
                  r={rippleRadius1}
                  fill="none"
                  stroke="white"
                  strokeWidth={rippleStrokeWidth1}
                />
                <motion.circle
                  cx={spring1X}
                  cy={spring1Y}
                  r={rippleRadius2}
                  fill="none"
                  stroke="white"
                  strokeWidth={rippleStrokeWidth2}
                />

                {/* 1. Primary central core circle - dynamic pooling radius */}
                <motion.circle
                  cx={spring1X}
                  cy={spring1Y}
                  r={dynamicRadius1}
                />

                {/* Satellite 1 - offsets core clockwise to disrupt symmetric shape contours */}
                <motion.circle
                  cx={satellite1X}
                  cy={satellite1Y}
                  r={dynamicRadiusSat1}
                />

                {/* 2. Secondary lagging fluid droplet */}
                <motion.circle
                  cx={spring2X}
                  cy={spring2Y}
                  r={dynamicRadius2}
                />

                {/* Satellite 2 - offsets trailing droplet counter-clockwise */}
                <motion.circle
                  cx={satellite2X}
                  cy={satellite2Y}
                  r={dynamicRadiusSat2}
                />

                {/* 3. Tertiary fluid droplet */}
                <motion.circle
                  cx={spring3X}
                  cy={spring3Y}
                  r={dynamicRadius3}
                />

                {/* 4. Quaternary fluid droplet (adds long elegant trailing droplets) */}
                <motion.circle
                  cx={spring4X}
                  cy={spring4Y}
                  r={dynamicRadius4}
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
