import React, { useState, useLayoutEffect, useEffect, useRef } from 'react';
import { motion, useInView, AnimatePresence, useMotionValue, useAnimationFrame } from 'motion/react';
import { Play, Pause, Sliders, RefreshCw, Zap, Gauge, Sparkles, ChevronDown, ChevronUp } from 'lucide-react';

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
        hidden: { scale: 0, opacity: 0, y: 35, filter: 'blur(4px)' },
        visible: {
          scale: 1,
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          transition: {
            type: "spring",
            stiffness: 150,
            damping: 12,
            delay: i * 0.04,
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
              {/* Charging / Buffering glow indicator */}
              <motion.div 
                className={`absolute rounded-full -inset-4 ${isDarkMode ? 'bg-white/10' : 'bg-black/5'}`}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{
                  opacity: isCharging ? [0.4, 0.8, 0.4] : 0,
                  scale: isCharging ? 1 : 0.8,
                  boxShadow: isCharging 
                    ? `0 0 30px 10px ${isDarkMode ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)'}`
                    : '0 0 0px 0px rgba(0,0,0,0)'
                }}
                transition={{
                  opacity: { repeat: Infinity, duration: 0.6, ease: "easeInOut" },
                  scale: { duration: 0.2 }
                }}
                style={{ zIndex: 0 }}
              />
              <motion.img 
                src={tool.logo} 
                alt={tool.name} 
                className="w-10 h-10 sm:w-16 sm:h-16 object-contain relative z-10" 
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
  globalSpeedMultiplier: number;
  globalIsPaused: boolean;
  globalIsReversed: boolean;
  isDarkMode: boolean;
  onHover: (tool: typeof TOOLS[0] | null, element: HTMLDivElement | null) => void;
  tools: typeof TOOLS;
  onSpeedUpdate: (speed: number) => void;
}

const MarqueeRow = ({
  isReverseRow,
  baseSpeedPxPerSec = 70,
  globalSpeedMultiplier,
  globalIsPaused,
  globalIsReversed,
  isDarkMode,
  onHover,
  tools,
  onSpeedUpdate
}: MarqueeRowProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const isInView = useInView(containerRef, { once: true, amount: 0.15 });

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
    
    // Smoothly apply physical momentum boost
    kineticBoost.current = Math.max(-2200, Math.min(2200, kineticBoost.current + velocityPxPerSec));
  };

  // Kinetic boost when sweeping cursor fast across rows
  const handleMouseMoveBoost = (e: React.MouseEvent) => {
    if (isDragging.current) return;
    const now = performance.now();
    const dt = now - lastMouseTime.current;
    const dx = e.clientX - lastMouseX.current;

    if (dt > 0 && dt < 100) {
      const mouseVel = dx / dt; // px/ms
      if (Math.abs(mouseVel) > 0.45) {
        // Boost velocity based on cursor speed
        kineticBoost.current = Math.max(-2500, Math.min(2500, kineticBoost.current + mouseVel * 16));
      }
    }

    lastMouseX.current = e.clientX;
    lastMouseTime.current = now;
  };

  // Icon Click shockwave boost
  const handleToolClick = () => {
    // Boost in the active direction of the row
    const rowBaseDir = isReverseRow ? -1 : 1;
    const playDirection = globalIsReversed ? -1 : 1;
    const netDirection = rowBaseDir * playDirection;
    
    kineticBoost.current += netDirection * 450;
  };

  // High performance game-loop rendering
  useAnimationFrame((time, delta) => {
    if (!trackRef.current) return;

    const totalWidth = trackRef.current.scrollWidth;
    const halfWidth = totalWidth / 2;

    if (halfWidth <= 0) return;

    const seconds = delta / 1000;

    // Apply natural physical decay/friction to momentum boost
    if (Math.abs(kineticBoost.current) > 0.1) {
      kineticBoost.current *= Math.pow(0.96, delta / 16.6); // framerate independent friction
    } else {
      kineticBoost.current = 0;
    }

    if (isDragging.current) {
      // Direct drag manipulation
      onSpeedUpdate(dragVelocity.current * 1000);
      return;
    }

    // Determine target travel speed & direction
    const rowBaseDir = isReverseRow ? -1 : 1;
    const playDirection = globalIsReversed ? -1 : 1;
    const netDirection = rowBaseDir * playDirection;

    const baseSpeed = globalIsPaused ? 0 : baseSpeedPxPerSec * globalSpeedMultiplier * netDirection;
    
    // Absolute velocity is base + current kinetic momentum boost
    const finalVelocity = baseSpeed + kineticBoost.current;
    onSpeedUpdate(finalVelocity);

    const step = finalVelocity * seconds;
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
        style={{ x, y: 0 }}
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
  const [globalSpeedMultiplier, setGlobalSpeedMultiplier] = useState(1);
  const [globalIsPaused, setGlobalIsPaused] = useState(false);
  const [globalIsReversed, setGlobalIsReversed] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(true);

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

  const telemetryRef = useRef<HTMLSpanElement>(null);
  const speedBarRef = useRef<HTMLDivElement>(null);

  // Telemetry telemetry loop updates DOM directly with 0 React overhead
  useAnimationFrame(() => {
    if (telemetryRef.current) {
      const r1 = Math.round(row1Speed.current);
      const r2 = Math.round(row2Speed.current);
      const absR1 = Math.abs(r1);
      const absR2 = Math.abs(r2);
      const avgSpeed = Math.round((absR1 + absR2) / 2);

      let statusText = "STABLE";
      if (globalIsPaused || avgSpeed === 0) {
        statusText = "PAUSED";
      } else if (avgSpeed > 320) {
        statusText = "HYPER-DRIVE ⚡";
      } else if (avgSpeed > 140) {
        statusText = "KINETIC BOOST";
      } else if (avgSpeed < 45) {
        statusText = "DRIFTING";
      }

      telemetryRef.current.innerText = `SYS_STATUS: ${statusText} | R1_VELOCITY: ${r1 > 0 ? '+' : ''}${r1}px/s | R2_VELOCITY: ${r2 > 0 ? '+' : ''}${r2}px/s | NET_ENERGY: ${avgSpeed}px/s`;
    }

    if (speedBarRef.current) {
      const avgSpeed = (Math.abs(row1Speed.current) + Math.abs(row2Speed.current)) / 2;
      const percentage = Math.min(100, (avgSpeed / 620) * 100);
      speedBarRef.current.style.width = `${percentage}%`;
    }
  });

  const handlePresetSelect = (mult: number) => {
    setGlobalSpeedMultiplier(mult);
    if (mult === 0) {
      setGlobalIsPaused(true);
    } else {
      setGlobalIsPaused(false);
    }
  };

  const togglePause = () => {
    setGlobalIsPaused(prev => !prev);
  };

  const toggleReverse = () => {
    setGlobalIsReversed(prev => !prev);
  };

  const resetInertia = () => {
    setGlobalSpeedMultiplier(1);
    setGlobalIsPaused(false);
    setGlobalIsReversed(false);
  };

  const handleHover = (tool: typeof TOOLS[0] | null, element: HTMLDivElement | null) => {
    if (tool && element && containerRef.current) {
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
    } else {
      setActiveTooltip(null);
    }
  };

  const presets = [
    { label: '0x', value: 0, desc: 'Stop' },
    { label: '0.5x', value: 0.5, desc: 'Slow' },
    { label: '1.0x', value: 1.0, desc: 'Norm' },
    { label: '2.0x', value: 2.0, desc: 'Fast' },
    { label: '4.0x ⚡', value: 4.0, desc: 'Turbo' },
  ];

  return (
    <div ref={containerRef} className="w-full flex flex-col gap-4 relative">
      
      {/* Collapsible toggle header panel */}
      <div className="flex justify-end items-center">
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg border text-[10px] font-mono tracking-wider transition-all duration-350 uppercase select-none outline-none ${
            isDarkMode 
              ? 'bg-zinc-950/60 hover:bg-zinc-900 border-zinc-900 hover:border-zinc-800 text-zinc-400 hover:text-zinc-200' 
              : 'bg-zinc-50/60 hover:bg-zinc-100 border-zinc-200 hover:border-zinc-300 text-zinc-500 hover:text-zinc-800'
          }`}
        >
          <Sliders size={11} className={`transition-transform duration-300 ${!isCollapsed ? 'text-emerald-500 rotate-90' : ''}`} />
          <span>{isCollapsed ? 'Show Marquee Controls' : 'Hide Marquee Controls'}</span>
          <motion.div
            animate={{ rotate: isCollapsed ? 0 : 180 }}
            transition={{ duration: 0.2 }}
            className="flex items-center justify-center"
          >
            <ChevronDown size={12} />
          </motion.div>
        </button>
      </div>

      <AnimatePresence initial={false}>
        {!isCollapsed && (
          <motion.div
            initial={{ height: 0, opacity: 0, overflow: "hidden" }}
            animate={{ 
              height: 'auto', 
              opacity: 1,
              transition: {
                height: { type: 'spring', stiffness: 200, damping: 22 },
                opacity: { duration: 0.25, delay: 0.05 }
              }
            }}
            exit={{ 
              height: 0, 
              opacity: 0,
              transition: {
                height: { type: 'spring', stiffness: 240, damping: 26 },
                opacity: { duration: 0.15 }
              }
            }}
            className="overflow-hidden"
          >
            {/* Sleek Analog Control Dashboard Panel */}
            <div className={`p-5 rounded-xl border flex flex-col gap-5 transition-all duration-300 ${
              isDarkMode 
                ? 'bg-zinc-950/40 border-zinc-900 shadow-xl shadow-black/10' 
                : 'bg-zinc-50/50 border-zinc-200 shadow-sm'
            }`}>
              
              {/* Row 1: Speed presets & slider + Direction Controls */}
              <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-6">
                
                {/* Preset Buttons */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <span className={`text-[10px] font-mono uppercase tracking-widest flex items-center gap-1.5 ${
                    isDarkMode ? 'text-zinc-500' : 'text-zinc-400'
                  }`}>
                    <Gauge size={12} /> Presets:
                  </span>
                  <div className={`flex rounded-lg border p-1 self-start ${
                    isDarkMode ? 'bg-zinc-950 border-zinc-900' : 'bg-white border-zinc-200'
                  }`}>
                    {presets.map((preset) => {
                      const isActive = globalIsPaused ? preset.value === 0 : (globalSpeedMultiplier === preset.value && !globalIsPaused);
                      return (
                        <button
                          key={preset.value}
                          onClick={() => handlePresetSelect(preset.value)}
                          className={`px-3 py-1 text-xs font-mono rounded-md transition-all duration-200 ${
                            isActive
                              ? isDarkMode
                                ? 'bg-zinc-800 text-zinc-100 shadow-inner border border-zinc-750 font-semibold'
                                : 'bg-zinc-100 text-zinc-900 shadow border border-zinc-200 font-semibold'
                              : isDarkMode
                                ? 'text-zinc-500 hover:text-zinc-300'
                                : 'text-zinc-400 hover:text-zinc-700'
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Precision Analog Slider */}
                <div className="flex items-center gap-4 flex-1 max-w-md">
                  <Sliders size={13} className={isDarkMode ? 'text-zinc-500' : 'text-zinc-400'} />
                  <input
                    type="range"
                    min="0.1"
                    max="4"
                    step="0.05"
                    value={globalSpeedMultiplier}
                    onChange={(e) => {
                      setGlobalSpeedMultiplier(parseFloat(e.target.value));
                      setGlobalIsPaused(false);
                    }}
                    className={`w-full h-1 rounded-lg appearance-none cursor-pointer accent-emerald-500 ${
                      isDarkMode ? 'bg-zinc-800' : 'bg-zinc-200'
                    }`}
                  />
                  <span className={`text-xs font-mono w-10 text-right ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                    {globalIsPaused ? '0.00x' : `${globalSpeedMultiplier.toFixed(2)}x`}
                  </span>
                </div>

                {/* Interactive Direction Toggle & Play/Pause & Reset */}
                <div className="flex items-center gap-2 self-start lg:self-auto">
                  
                  {/* Play / Pause Toggle Button */}
                  <button
                    onClick={togglePause}
                    className={`flex items-center justify-center p-2 rounded-lg border transition-all duration-200 ${
                      globalIsPaused
                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20'
                        : isDarkMode
                          ? 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
                          : 'bg-white border-zinc-200 text-zinc-500 hover:text-zinc-700 hover:border-zinc-300'
                    }`}
                    title={globalIsPaused ? "Play" : "Pause"}
                  >
                    {globalIsPaused ? <Play size={14} className="fill-emerald-400" /> : <Pause size={14} />}
                  </button>

                  {/* Direction Toggle */}
                  <button
                    onClick={toggleReverse}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-mono transition-all duration-300 ${
                      globalIsReversed
                        ? isDarkMode
                          ? 'bg-emerald-950/20 border-emerald-500/50 text-emerald-400 shadow-[0_0_12px_-3px_rgba(16,185,129,0.2)]'
                          : 'bg-emerald-50 border-emerald-200 text-emerald-600 font-semibold'
                        : isDarkMode
                          ? 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                          : 'bg-white border-zinc-200 text-zinc-500 hover:text-zinc-700'
                    }`}
                  >
                    <RefreshCw size={12} className={`transition-transform duration-500 ${globalIsReversed ? 'rotate-180 text-emerald-500' : ''}`} />
                    <span>{globalIsReversed ? 'FLIPPED_DIR' : 'DEFAULT_DIR'}</span>
                  </button>

                  {/* Reset */}
                  <button
                    onClick={resetInertia}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-mono transition-all duration-200 ${
                      isDarkMode
                        ? 'bg-zinc-950 border-zinc-800 text-zinc-500 hover:text-zinc-300 hover:border-zinc-750'
                        : 'bg-white border-zinc-200 text-zinc-400 hover:text-zinc-600 hover:border-zinc-300'
                    }`}
                  >
                    RESET
                  </button>
                </div>

              </div>

              {/* Row 2: Live telemetry speedometer & system indicators */}
              <div className={`p-4 rounded-lg border font-mono text-[10px] leading-relaxed relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors duration-500 ${
                isDarkMode 
                  ? 'bg-zinc-950/60 border-zinc-900 text-emerald-500/90' 
                  : 'bg-zinc-100/50 border-zinc-200 text-emerald-700'
              }`}>
                {/* Subtle tech grid scanning background */}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(16,185,129,0.01)_1px,transparent_1px),linear-gradient(to_bottom,rgba(16,185,129,0.01)_1px,transparent_1px)] bg-[size:14px_24px] pointer-events-none" />
                
                <div className="flex items-center gap-3 relative z-10">
                  <div className="relative flex h-2 w-2">
                    <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${globalIsPaused ? 'bg-amber-500' : 'bg-emerald-400'}`}></span>
                    <span className={`relative inline-flex rounded-full h-2 w-2 ${globalIsPaused ? 'bg-amber-500' : 'bg-emerald-500'}`}></span>
                  </div>
                  <span ref={telemetryRef} className="font-semibold tracking-wider uppercase text-[10px]">
                    SYS_STATUS: INITIATING | R1_VELOCITY: +0px/s | R2_VELOCITY: -0px/s | NET_ENERGY: 0px/s
                  </span>
                </div>
                
                {/* Animated Speedometer bar */}
                <div className="w-full md:w-48 h-1.5 rounded-full bg-zinc-850/20 overflow-hidden relative z-10 border border-zinc-700/10">
                  <div 
                    ref={speedBarRef} 
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-75 ease-out"
                    style={{ width: '0%' }}
                  />
                </div>
              </div>

              {/* Row 3: Live Kinetic Physics Instruction Legend */}
              <div className="flex flex-wrap gap-x-4 gap-y-2">
                <span className={`text-[10px] font-mono tracking-wide flex items-center gap-1.5 ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
                  <span className="text-emerald-500"><Zap size={11} className="inline" /></span> TAP ICONS FOR SPEED SHOCKWAVE
                </span>
                <span className={`text-[10px] font-mono tracking-wide flex items-center gap-1.5 ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
                  <span className="text-emerald-500">↔</span> DRAG ROWS TO FLICK (PHYSICS INERTIA)
                </span>
                <span className={`text-[10px] font-mono tracking-wide flex items-center gap-1.5 ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
                  <span className="text-emerald-500"><Sparkles size={11} className="inline" /></span> MOVE CURSOR FAST ACROSS ROWS TO WIND-UP
                </span>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Marquee Row 1 */}
      <MarqueeRow 
        isReverseRow={false}
        tools={TOOLS}
        globalSpeedMultiplier={globalSpeedMultiplier}
        globalIsPaused={globalIsPaused}
        globalIsReversed={globalIsReversed}
        isDarkMode={isDarkMode}
        onHover={handleHover}
        onSpeedUpdate={(v) => { row1Speed.current = v; }}
      />

      {/* Marquee Row 2 (reverses direction relative to Row 1) */}
      <MarqueeRow 
        isReverseRow={true}
        tools={TOOLS}
        globalSpeedMultiplier={globalSpeedMultiplier}
        globalIsPaused={globalIsPaused}
        globalIsReversed={globalIsReversed}
        isDarkMode={isDarkMode}
        onHover={handleHover}
        onSpeedUpdate={(v) => { row2Speed.current = v; }}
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
