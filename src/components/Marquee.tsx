import React, { useState, useLayoutEffect, useEffect, useRef } from 'react';
import { motion, useInView, AnimatePresence, useMotionValue, useAnimationFrame } from 'motion/react';

// NOTE: Please upload these files to src/assets/ to enable the images:
// figma.png, react.png, typescript.png, framer.png, javascript.png, php.png, gemini.png, gsap.png, vercel.png
import figmaLogo from '../assets/figma.png';
import reactLogo from '../assets/react.png';
import tsLogo from '../assets/typescript.png';
import framerLogo from '../assets/framer.png';
import jsLogo from '../assets/javascript.png';
import phpLogo from '../assets/php.png';
import gitLogo from '../assets/git.png';
import githubLogo from '../assets/github.png';
import geminiLogo from '../assets/gemini.png';
import gsapLogo from '../assets/gsap.png';
import vercelLogo from '../assets/vercel.png';
import laravelLogo from '../assets/laravel.png';

const TOOLS = [
  { name: 'Figma', logo: figmaLogo, desc: 'Collaborative interface design & high-fidelity prototyping.' },
  { name: 'React', logo: reactLogo, desc: 'Component-based framework for high-performance user interfaces.' },
  { name: 'TypeScript', logo: tsLogo, desc: 'Strongly typed superset of JavaScript for robust engineering.' },
  { name: 'Framer', logo: framerLogo, desc: 'Production-grade animation and interactive layout engine.' },
  { name: 'JavaScript', logo: jsLogo, desc: 'The core language of modern, interactive web applications.' },
  { name: 'PHP', logo: phpLogo, desc: 'Robust server-side backend logic and application workflows.' },
  { name: 'Laravel', logo: laravelLogo, desc: 'Elegant PHP web application framework with expressive, beautiful syntax.' },
  { name: 'GitHub', logo: githubLogo, desc: 'Cloud software collaboration and complete history tracking.' },
  { name: 'Git', logo: gitLogo, desc: 'Distributed source control system to coordinate development.' },
  { name: 'Gemini', logo: geminiLogo, desc: 'Google\'s next-generation multimodal artificial intelligence suite.' },
  { name: 'GSAP', logo: gsapLogo, desc: 'Supercharged timeline-based JavaScript animation controller.' },
  { name: 'Vercel', logo: vercelLogo, desc: 'Cloud platform for frontend developers, optimizing speed and scale.' },
];

const ToolItem = ({ 
  tool, 
  isDarkMode, 
  i, 
  hasEntered, 
  onHover,
  onClickBoost
}: { 
  tool: typeof TOOLS[0], 
  isDarkMode: boolean, 
  i: number, 
  hasEntered: boolean, 
  onHover: (tool: typeof TOOLS[0] | null, element: HTMLDivElement | null) => void,
  onClickBoost?: () => void,
  key?: any
}) => {
  const [scale, setScale] = useState(1);
  const itemRef = useRef<HTMLDivElement>(null);

  // Shrink over time if scaled up
  useEffect(() => {
    if (scale > 1) {
      const timer = setTimeout(() => {
        setScale(prev => Math.max(1, prev - 0.05));
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [scale]);

  const handleClick = () => {
    setScale(prev => Math.min(prev + 0.3, 2.5));
    if (onClickBoost) onClickBoost();
  };

  const handleMouseEnter = () => {
    if (itemRef.current) {
      onHover(tool, itemRef.current);
    }
  };

  const handleMouseLeave = () => {
    onHover(null, null);
  };

  const isCharging = scale > 1.2;

  return (
    <motion.div
      variants={{
        hidden: { scale: 0.9, opacity: 0, y: 15 },
        visible: {
          scale: 1,
          opacity: 1,
          y: 0,
          transition: {
            type: "spring",
            stiffness: 120,
            damping: 14,
            delay: i * 0.03,
          }
        }
      }}
      initial="hidden"
      animate={hasEntered ? "visible" : "hidden"}
      className="flex flex-col items-center"
    >
      <div 
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className="relative mr-12 sm:mr-24 select-none"
      >
        <div ref={itemRef}>
          <motion.div 
            animate={{ scale: scale }}
            whileHover={{ scale: scale * 1.1 }}
            whileTap={{ scale: scale * 0.9, rotate: [0, -10, 10, -10, 0] }}
            onClick={handleClick}
            className="flex flex-col items-center gap-4 min-w-[5rem] sm:min-w-[8rem] cursor-pointer relative"
          >
            <div className="relative flex items-center justify-center">
              {/* Charging / Buffering glow indicator - only active on click to save constant rendering */}
              {isCharging && (
                <motion.div 
                  className={`absolute rounded-full -inset-4 ${isDarkMode ? 'bg-white/10' : 'bg-black/5'}`}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{
                    opacity: [0.4, 0.8, 0.4],
                    scale: 1,
                    boxShadow: isDarkMode 
                      ? '0 0 30px 10px rgba(255,255,255,0.2)' 
                      : '0 0 30px 10px rgba(0,0,0,0.1)'
                  }}
                  transition={{
                    opacity: { repeat: Infinity, duration: 0.6, ease: "easeInOut" },
                    scale: { duration: 0.2 }
                  }}
                  style={{ zIndex: 0 }}
                />
              )}
              <motion.img 
                src={tool.logo} 
                alt={tool.name} 
                className="w-10 h-10 sm:w-16 sm:h-16 object-contain relative z-10" 
                loading="lazy"
                decoding="async"
                style={tool.name === 'Vercel' && isDarkMode ? {
                  filter: 'drop-shadow(1px 0px 0px rgba(255, 255, 255, 0.5)) drop-shadow(-1px 0px 0px rgba(255, 255, 255, 0.5)) drop-shadow(0px 1px 0px rgba(255, 255, 255, 0.5)) drop-shadow(0px -1px 0px rgba(255, 255, 255, 0.5)) drop-shadow(0 0 4px rgba(255, 255, 255, 0.2))'
                } : undefined}
              />
            </div>
            <span className={`text-xs sm:text-sm font-mono ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>{tool.name}</span>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

interface MarqueeRowProps {
  isReverseRow: boolean;
  baseSpeedPxPerSec?: number;
  isDarkMode: boolean;
  onHover: (tool: typeof TOOLS[0] | null, element: HTMLDivElement | null) => void;
  tools: typeof TOOLS;
  onSpeedUpdate: (speed: number) => void;
  isPaused?: boolean;
}

const MarqueeRow = ({
  isReverseRow,
  baseSpeedPxPerSec = 70,
  isDarkMode,
  onHover,
  tools,
  onSpeedUpdate,
  isPaused = false
}: MarqueeRowProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const isInView = useInView(containerRef, { once: true, amount: 0.15 });
  const isCurrentlyInView = useInView(containerRef, { once: false, amount: 0.02 });

  // Physics, inertia, and dragging state variables (stored in refs for raw performance)
  const isDragging = useRef(false);
  const startX = useRef(0);
  const lastX = useRef(0);
  const lastTime = useRef(0);
  const dragVelocity = useRef(0);

  // Mouse wind-up kinetic boosting
  const lastMouseX = useRef(0);
  const lastMouseTime = useRef(0);
  const kineticBoost = useRef(0);
  const currentSpeed = useRef(0);

  // Touch and drag handlers
  const handleDragStart = (e: React.MouseEvent | React.TouchEvent) => {
    isDragging.current = true;
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    startX.current = clientX;
    lastX.current = clientX;
    lastTime.current = performance.now();
    dragVelocity.current = 0;
  };

  const handleDragMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging.current) return;
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const now = performance.now();
    const dt = now - lastTime.current;
    const dx = clientX - lastX.current;

    let currentX = x.get() + dx;

    if (trackRef.current) {
      const halfWidth = trackRef.current.scrollWidth / 2;
      if (currentX < -halfWidth) currentX += halfWidth;
      if (currentX > 0) currentX -= halfWidth;
    }

    x.set(currentX);

    if (dt > 0) {
      // Calculate instantaneous drag velocity (px/ms)
      dragVelocity.current = dx / dt;
    }

    lastX.current = clientX;
    lastTime.current = now;
  };

  const handleDragEnd = () => {
    if (!isDragging.current) return;
    isDragging.current = false;

    // Convert pixels/ms to pixels/sec
    const velocityPxPerSec = dragVelocity.current * 1000;
    
    // Smoothly apply physical momentum boost, capped gently to avoid visual lag
    kineticBoost.current = Math.max(-800, Math.min(800, kineticBoost.current + velocityPxPerSec));
  };

  // Kinetic boost when sweeping cursor fast across rows
  const handleMouseMoveBoost = (e: React.MouseEvent) => {
    if (isDragging.current) return;
    const now = performance.now();
    const dt = now - lastMouseTime.current;
    const dx = e.clientX - lastMouseX.current;

    if (dt > 0 && dt < 100) {
      const mouseVel = dx / dt; // px/ms
      if (Math.abs(mouseVel) > 0.3) {
        // Boost velocity based on cursor speed, capped gently for elegant flow
        kineticBoost.current = Math.max(-800, Math.min(800, kineticBoost.current + mouseVel * 8));
      }
    }

    lastMouseX.current = e.clientX;
    lastMouseTime.current = now;
  };

  // Icon Click shockwave boost
  const handleToolClick = () => {
    // Boost in the active direction of the row
    const rowBaseDir = isReverseRow ? -1 : 1;
    const netDirection = rowBaseDir;
    
    kineticBoost.current += netDirection * 250;
  };

  // High performance game-loop rendering with smooth physical deceleration/acceleration
  useAnimationFrame((time, delta) => {
    if (!isCurrentlyInView) return; // Completely freeze loop calculations when off-screen to save 100% of CPU cycles!
    if (!trackRef.current) return;

    const totalWidth = trackRef.current.scrollWidth;
    const halfWidth = totalWidth / 2;

    if (halfWidth <= 0) return;

    const seconds = delta / 1000;

    // Apply natural physical decay/friction to momentum boost
    if (Math.abs(kineticBoost.current) > 0.1) {
      kineticBoost.current *= Math.pow(0.92, delta / 16.6); // framerate independent friction
    } else {
      kineticBoost.current = 0;
    }

    if (isDragging.current) {
      // Direct drag manipulation
      const dragSpeed = dragVelocity.current * 1000;
      currentSpeed.current = dragSpeed;
      onSpeedUpdate(dragSpeed);
      return;
    }

    // Determine target travel speed & direction
    const rowBaseDir = isReverseRow ? -1 : 1;
    const netDirection = rowBaseDir;

    const baseSpeed = baseSpeedPxPerSec * netDirection;
    
    // Smooth pause: target velocity is 0 when paused (hovered), else base + kinetic momentum boost
    const targetVelocity = isPaused ? 0 : (baseSpeed + kineticBoost.current);
    
    // Smoothly interpolate speed to prevent jerky start-stops
    const lerpFactor = 1 - Math.exp(-12 * seconds);
    currentSpeed.current += (targetVelocity - currentSpeed.current) * lerpFactor;
    
    onSpeedUpdate(currentSpeed.current);

    const step = currentSpeed.current * seconds;
    let newX = x.get() - step; // Translate leftwards for positive velocities

    // Infinite repeat looping checks
    if (newX < -halfWidth) {
      newX += halfWidth;
    } else if (newX > 0) {
      newX -= halfWidth;
    }

    x.set(newX);
  });

  return (
    <div 
      ref={containerRef}
      className={`w-full overflow-hidden py-10 border-y select-none cursor-grab active:cursor-grabbing relative transition-colors duration-500 ${
        isDarkMode ? 'border-zinc-850 bg-zinc-950/20' : 'border-zinc-200 bg-zinc-50/20'
      }`}
      onMouseDown={handleDragStart}
      onMouseMove={(e) => {
        handleDragMove(e);
        handleMouseMoveBoost(e);
      }}
      onMouseUp={handleDragEnd}
      onMouseLeave={() => {
        handleDragEnd();
        onHover(null, null);
      }}
      onTouchStart={handleDragStart}
      onTouchMove={handleDragMove}
      onTouchEnd={handleDragEnd}
    >
      <motion.div
        ref={trackRef}
        style={{ x, y: 0, willChange: "transform" }}
        className="flex w-max"
      >
        {[...tools, ...tools].map((tool, i) => (
          <ToolItem 
            key={i} 
            tool={tool} 
            isDarkMode={isDarkMode} 
            i={i % tools.length} 
            hasEntered={isInView} 
            onHover={onHover}
            onClickBoost={handleToolClick}
          />
        ))}
      </motion.div>
    </div>
  );
};

export const Marquee = ({ isDarkMode }: { isDarkMode: boolean }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const [activeTooltip, setActiveTooltip] = useState<{
    name: string;
    desc: string;
    x: number;
    y: number;
  } | null>(null);

  // Shared velocity references
  const row1Speed = useRef(0);
  const row2Speed = useRef(0);

  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    };
  }, []);

  const handleHover = (tool: typeof TOOLS[0] | null, element: HTMLDivElement | null) => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }

    if (tool && element && containerRef.current) {
      // Delay active state activation by 80ms to filter out rapid mouse glides (preventing React re-render spikes)
      hoverTimeoutRef.current = setTimeout(() => {
        if (!containerRef.current || !element) return;
        const toolRect = element.getBoundingClientRect();
        const marqueeRect = containerRef.current.getBoundingClientRect();
        
        const screenX = toolRect.left + toolRect.width / 2;
        const tooltipWidth = 208;
        const horizontalPadding = 16;
        
        const minScreenX = tooltipWidth / 2 + horizontalPadding;
        const maxScreenX = window.innerWidth - (tooltipWidth / 2) - horizontalPadding;
        const clampedScreenX = Math.max(minScreenX, Math.min(maxScreenX, screenX));
        
        const targetX = clampedScreenX - marqueeRect.left;
        
        setActiveTooltip({
          name: tool.name,
          desc: tool.desc,
          x: targetX,
          y: toolRect.top - marqueeRect.top,
        });
      }, 80);
    } else {
      setActiveTooltip(null);
    }
  };

  return (
    <div ref={containerRef} className="w-full flex flex-col gap-4 relative">
      {/* Marquee Row 1 */}
      <MarqueeRow 
        isReverseRow={false}
        tools={TOOLS}
        isDarkMode={isDarkMode}
        onHover={handleHover}
        onSpeedUpdate={(v) => { row1Speed.current = v; }}
        isPaused={activeTooltip !== null}
      />

      {/* Marquee Row 2 (reverses direction relative to Row 1) */}
      <MarqueeRow 
        isReverseRow={true}
        tools={TOOLS}
        isDarkMode={isDarkMode}
        onHover={handleHover}
        onSpeedUpdate={(v) => { row2Speed.current = v; }}
        isPaused={activeTooltip !== null}
      />

      <AnimatePresence>
        {activeTooltip && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.95 }}
            transition={{ duration: 0.12, ease: "easeOut" }}
            style={{
              position: 'absolute',
              left: `${activeTooltip.x}px`,
              top: `${activeTooltip.y - 12}px`,
              transform: 'translate(-50%, -100%)',
              pointerEvents: 'none',
              zIndex: 50,
            }}
            className={`w-52 text-center py-1.5 px-2.5 rounded-lg text-[10px] leading-snug font-mono border backdrop-blur-md shadow-lg ${
              isDarkMode 
                ? 'bg-zinc-950/95 border-zinc-850 text-zinc-400 font-light' 
                : 'bg-white/98 border-zinc-200 text-zinc-500 font-light'
            }`}
          >
            <div className={`font-semibold mb-0.5 ${isDarkMode ? 'text-zinc-200' : 'text-zinc-800'}`}>{activeTooltip.name}</div>
            {activeTooltip.desc}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
