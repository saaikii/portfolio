import { useState, useLayoutEffect, useEffect, useRef } from 'react';
import { motion, useInView } from 'motion/react';

// NOTE: Please upload these files to src/assets/ to enable the images:
// figma.png, react.png, typescript.png, framer.png, adobe.png, spline.png, gemini.png
import figmaLogo from '../assets/figma.png';
import reactLogo from '../assets/react.png';
import tsLogo from '../assets/typescript.png';
import framerLogo from '../assets/framer.png';
import adobeLogo from '../assets/adobe.png';
import splineLogo from '../assets/spline.png';
import geminiLogo from '../assets/gemini.png';
import gsapLogo from '../assets/gsap.png';

const TOOLS = [
  { name: 'Figma', logo: figmaLogo },
  { name: 'React', logo: reactLogo },
  { name: 'TypeScript', logo: tsLogo },
  { name: 'Framer', logo: framerLogo },
  { name: 'Adobe CC', logo: adobeLogo },
  { name: 'Spline', logo: splineLogo },
  { name: 'Gemini', logo: geminiLogo },
  { name: 'GSAP', logo: gsapLogo },
];

const ToolItem = ({ tool, isDarkMode, i, hasEntered }: { tool: typeof TOOLS[0], isDarkMode: boolean, i: number, hasEntered: boolean, key?: any }) => {
  const [scale, setScale] = useState(1);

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
      <motion.div 
        animate={{ scale: scale }}
        whileHover={{ scale: scale * 1.1 }}
        whileTap={{ scale: scale * 0.9, rotate: [0, -10, 10, -10, 0] }}
        onClick={handleClick}
        className="flex flex-col items-center gap-4 min-w-[5rem] sm:min-w-[8rem] mr-12 sm:mr-24 cursor-pointer relative"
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
          />
        </div>
        <span className={`text-xs sm:text-sm font-mono ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>{tool.name}</span>
      </motion.div>
    </motion.div>
  );
};

export const Marquee = ({ isDarkMode }: { isDarkMode: boolean }) => {
  const [isMobile, setIsMobile] = useState(typeof window !== 'undefined' ? window.innerWidth < 640 : false);
  const [isPaused, setIsPaused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, amount: 0.15 });

  useLayoutEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div ref={containerRef} className="w-full flex flex-col gap-4">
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
            <ToolItem key={i} tool={tool} isDarkMode={isDarkMode} i={i} hasEntered={isInView} />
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
            <ToolItem key={`rev-${i}`} tool={tool} isDarkMode={isDarkMode} i={i} hasEntered={isInView} />
          ))}
        </div>
      </div>
    </div>
  );
};
