import { useState, useLayoutEffect, useEffect, useRef } from 'react';
import { motion, useInView, AnimatePresence } from 'motion/react';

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
  onHover 
}: { 
  tool: typeof TOOLS[0], 
  isDarkMode: boolean, 
  i: number, 
  hasEntered: boolean, 
  onHover: (tool: typeof TOOLS[0] | null, element: HTMLDivElement | null) => void,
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
        className="relative mr-12 sm:mr-24"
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

export const Marquee = ({ isDarkMode }: { isDarkMode: boolean }) => {
  const [isMobile, setIsMobile] = useState(typeof window !== 'undefined' ? window.innerWidth < 640 : false);
  const [isPaused, setIsPaused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, amount: 0.15 });

  const [activeTooltip, setActiveTooltip] = useState<{
    name: string;
    desc: string;
    x: number;
    y: number;
  } | null>(null);

  useLayoutEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleHover = (tool: typeof TOOLS[0] | null, element: HTMLDivElement | null) => {
    if (tool && element && containerRef.current) {
      const toolRect = element.getBoundingClientRect();
      const marqueeRect = containerRef.current.getBoundingClientRect();
      
      // Calculate center coordinate of the tool relative to viewport
      const screenX = toolRect.left + toolRect.width / 2;
      
      // Width of the tooltip (w-52 = 208px) + some buffer padding
      const tooltipWidth = 208;
      const horizontalPadding = 16;
      
      // Calculate min and max limits for the center position relative to the screen (viewport)
      const minScreenX = tooltipWidth / 2 + horizontalPadding;
      const maxScreenX = window.innerWidth - (tooltipWidth / 2) - horizontalPadding;
      
      // Clamp within viewport width bounds
      const clampedScreenX = Math.max(minScreenX, Math.min(maxScreenX, screenX));
      
      // Convert back to container-relative coordinate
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

  return (
    <div ref={containerRef} className="w-full flex flex-col gap-4 relative">
      <div className={`w-full overflow-hidden py-12 border-y ${isDarkMode ? 'border-zinc-800 bg-zinc-950' : 'border-zinc-200 bg-white'}`}>
        <div
          className="flex w-max animate-marquee"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          style={{ 
            animationPlayState: isPaused ? 'paused' : 'running',
            animationDuration: isMobile ? '10s' : '20s' 
          }}
        >
          {[...TOOLS, ...TOOLS].map((tool, i) => (
            <ToolItem 
              key={i} 
              tool={tool} 
              isDarkMode={isDarkMode} 
              i={i} 
              hasEntered={isInView} 
              onHover={handleHover}
            />
          ))}
        </div>
      </div>

      <div className={`w-full overflow-hidden py-12 border-y ${isDarkMode ? 'border-zinc-800 bg-zinc-950' : 'border-zinc-200 bg-white'}`}>
        <div
          className="flex w-max animate-marquee-reverse"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          style={{ 
            animationPlayState: isPaused ? 'paused' : 'running',
            animationDuration: isMobile ? '10s' : '20s' 
          }}
        >
          {[...TOOLS, ...TOOLS].map((tool, i) => (
            <ToolItem 
              key={`rev-${i}`} 
              tool={tool} 
              isDarkMode={isDarkMode} 
              i={i} 
              hasEntered={isInView} 
              onHover={handleHover}
            />
          ))}
        </div>
      </div>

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
                ? 'bg-zinc-950/95 border-zinc-800 text-zinc-400 font-light' 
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
