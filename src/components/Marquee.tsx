import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ViewportCollabDrag } from './ViewportCollabDrag';

// Asset imports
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
  { name: 'Gemini', logo: geminiLogo, desc: "Google's next-generation multimodal artificial intelligence suite." },
  { name: 'GSAP', logo: gsapLogo, desc: 'Supercharged timeline-based JavaScript animation controller.' },
  { name: 'Vercel', logo: vercelLogo, desc: 'Cloud platform for frontend developers, optimizing speed and scale.' },
];

const TOOL_COLORS: Record<string, { bg: string; back: string }> = {
  Figma: { bg: '#18181B', back: '#F24E1E' },
  React: { bg: '#0F1115', back: '#00D8FF' },
  TypeScript: { bg: '#1E293B', back: '#3178C6' },
  Framer: { bg: '#111111', back: '#0055FF' },
  JavaScript: { bg: '#F7DF1E', back: '#1E1E1E' },
  PHP: { bg: '#232531', back: '#8993C1' },
  Laravel: { bg: '#181616', back: '#FF2D20' },
  GitHub: { bg: '#475569', back: '#1F2328' },
  Git: { bg: '#1E1B1B', back: '#F05032' },
  Gemini: { bg: '#0F0C1B', back: '#7A1FA2' },
  GSAP: { bg: '#0A0E0B', back: '#0AE448' },
  Vercel: { bg: '#4A5568', back: '#111111' },
};

const ROTATIONS = [245, 220, 255, 230, 250, 215, 240, 260, 225, 250, 235, 245];

const PixelTechLogo: React.FC<{ src: string; alt: string }> = React.memo(({ src, alt }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [rendered, setRendered] = useState(false);

  useEffect(() => {
    let active = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!active) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const size = 20;
      canvas.width = size;
      canvas.height = size;
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, size, size);

      const scale = Math.min(size / img.width, size / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.drawImage(img, (size - dw) / 2, (size - dh) / 2, dw, dh);
      setRendered(true);
    };
    img.src = src;
    return () => {
      active = false;
    };
  }, [src]);

  return (
    <div className="relative w-[48%] h-[48%] flex items-center justify-center pointer-events-none">
      <canvas
        ref={canvasRef}
        className={`w-full h-full block ${rendered ? 'opacity-100' : 'opacity-0'}`}
        style={{ imageRendering: 'pixelated' }}
      />
      {!rendered && (
        <img
          src={src}
          alt={alt}
          className="absolute inset-0 w-full h-full object-contain pointer-events-none"
          style={{ imageRendering: 'pixelated' }}
          loading="lazy"
        />
      )}
    </div>
  );
});

interface SkillCardProps {
  tool: typeof TOOLS[0];
  isDarkMode: boolean;
  rotation: number;
  size: number;
  colorCfg: { bg: string; back: string };
  index: number;
}

const SkillCard = React.memo(({
  tool,
  isDarkMode,
  rotation,
  size,
  colorCfg,
  index,
}: SkillCardProps) => {
  const [isHovered, setIsHovered] = useState(false);
  const [align, setAlign] = useState<'center' | 'left' | 'right'>('center');
  const itemRef = useRef<HTMLDivElement>(null);

  const handlePointerEnter = () => {
    if (itemRef.current) {
      const rect = itemRef.current.getBoundingClientRect();
      const vw = window.innerWidth;
      const halfTooltipWidth = vw < 640 ? 90 : 112;

      if (rect.left + rect.width / 2 < halfTooltipWidth + 12) {
        setAlign('left');
      } else if (rect.left + rect.width / 2 > vw - (halfTooltipWidth + 12)) {
        setAlign('right');
      } else {
        setAlign('center');
      }
    }
    setIsHovered(true);
  };

  let alignClasses = 'left-1/2 -translate-x-1/2 text-center';
  if (align === 'left') {
    alignClasses = 'left-0 translate-x-0 text-left';
  } else if (align === 'right') {
    alignClasses = 'right-0 left-auto translate-x-0 text-right';
  }

  const colPos = index % 6;

  return (
    <ViewportCollabDrag
      revealId={`skill-card-${tool.name}`}
      memberIndex={index}
      fromOffset={{ x: index % 2 === 0 ? -24 : 24, y: 22 }}
      cursorFlyFrom={{ x: colPos >= 4 ? -18 : 18, y: -18 }}
      delay={colPos * 0.045}
      duration={0.72}
      rootMargin="0px 0px -10% 0px"
      badgePosition={colPos >= 4 ? 'top-left' : 'top-right'}
      outlineInsetClass="inset-0"
      className="relative flex items-center justify-center p-2"
    >
      <div
        ref={itemRef}
        className="relative flex items-center justify-center"
        onMouseEnter={handlePointerEnter}
        onMouseLeave={() => setIsHovered(false)}
        onTouchStart={handlePointerEnter}
      >
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.95 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className={`absolute bottom-full mb-3 w-48 sm:w-60 max-w-[calc(100vw-2rem)] pointer-events-none z-50 ${alignClasses}`}
          >
            <div
              className={`p-2.5 sm:p-3 rounded-none border-2 text-left font-mono ${
                isDarkMode
                  ? 'bg-[#141418] border-zinc-700 text-zinc-100 shadow-[4px_4px_0_0_#09090b]'
                  : 'bg-[#f6f6f8] border-zinc-800 text-zinc-900 shadow-[4px_4px_0_0_#18181b]'
              }`}
            >
              <div className="flex items-center gap-1.5 mb-1">
                <span
                  className="w-2 h-2 rounded-none border border-black/30 shrink-0"
                  style={{ backgroundColor: colorCfg.back }}
                />
                <div
                  className={`text-xs font-bold tracking-tight uppercase ${
                    isDarkMode ? 'text-zinc-100' : 'text-zinc-900'
                  }`}
                >
                  {tool.name}
                </div>
              </div>
              <div
                className={`text-[11px] leading-snug font-normal ${
                  isDarkMode ? 'text-zinc-300' : 'text-zinc-700'
                }`}
              >
                {tool.desc}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div
        style={{
          width: size,
          height: size,
          backgroundColor: colorCfg.bg,
          transform: `rotate(${rotation - 240}deg)`,
          boxShadow: isDarkMode
            ? 'inset 2px 2px 0 0 rgba(255,255,255,0.14), inset -2px -2px 0 0 rgba(0,0,0,0.45), 4px 4px 0 0 #09090b'
            : 'inset 2px 2px 0 0 rgba(255,255,255,0.22), inset -2px -2px 0 0 rgba(0,0,0,0.35), 4px 4px 0 0 #18181b',
        }}
        className="flex items-center justify-center border-2 border-zinc-950 transition-transform duration-200 hover:scale-105 active:scale-95 cursor-pointer relative rounded-none select-none"
      >
        <PixelTechLogo src={tool.logo} alt={tool.name} />
      </div>
      </div>
    </ViewportCollabDrag>
  );
});

const getCardSize = (w: number) =>
  w < 380
    ? 76
    : w < 480
      ? 86
      : w < 640
        ? 100
        : w < 768
          ? 108
          : w < 1024
            ? 110
            : w < 1280
              ? 135
              : 155;

export const Marquee = React.memo(({ isDarkMode }: { isDarkMode: boolean }) => {
  const [size, setSize] = useState(() =>
    getCardSize(typeof window !== 'undefined' ? window.innerWidth : 1200)
  );

  useEffect(() => {
    const handleResize = () => {
      const next = getCardSize(window.innerWidth);
      setSize((prev) => (prev !== next ? next : prev));
    };
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const row1 = TOOLS.slice(0, 6);
  const row2 = TOOLS.slice(6, 12);

  return (
    <div className="w-full py-6 sm:py-10 md:py-14 flex flex-col items-center justify-center relative overflow-visible select-none">
      {/* Centered Section Title */}
      <div className="flex flex-col items-center justify-center text-center relative -translate-y-14 sm:-translate-y-16 md:-translate-y-18 lg:-translate-y-20 mb-0 px-4 z-20 pointer-events-none">
        <ViewportCollabDrag
          revealId="skills-section-title"
          memberIndex={4}
          fromOffset={{ x: -32, y: -14 }}
          cursorFlyFrom={{ x: 20, y: -18 }}
          duration={0.76}
          rootMargin="0px 0px -14% 0px"
          outlineInsetClass="-inset-x-3 -inset-y-1.5"
        >
          <h2
            className={`text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-normal tracking-tight ${
              isDarkMode ? 'text-white' : 'text-zinc-900'
            }`}
          >
            Skills &amp;{' '}
            <em className="font-display italic">
              Technologies
            </em>
          </h2>
        </ViewportCollabDrag>
      </div>

      {/* Lightweight Pixel Tech Stack Deck */}
      <div className="flex flex-col gap-3 sm:gap-5 md:gap-12 lg:gap-16 items-center justify-center w-full max-w-7xl mx-auto px-1 sm:px-2 md:px-3 overflow-visible">
        <div className="flex flex-wrap justify-center gap-2.5 sm:gap-4 md:gap-4 lg:gap-8 xl:gap-10 w-full overflow-visible">
          {row1.map((tool, index) => (
            <SkillCard
              key={tool.name}
              tool={tool}
              isDarkMode={isDarkMode}
              rotation={ROTATIONS[index]}
              size={size}
              colorCfg={TOOL_COLORS[tool.name]}
              index={index}
            />
          ))}
        </div>

        <div className="flex flex-wrap justify-center gap-2.5 sm:gap-4 md:gap-4 lg:gap-8 xl:gap-10 w-full overflow-visible">
          {row2.map((tool, index) => (
            <SkillCard
              key={tool.name}
              tool={tool}
              isDarkMode={isDarkMode}
              rotation={ROTATIONS[index + 6]}
              size={size}
              colorCfg={TOOL_COLORS[tool.name]}
              index={index + 6}
            />
          ))}
        </div>
      </div>
    </div>
  );
});
