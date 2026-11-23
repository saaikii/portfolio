import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus } from 'lucide-react';
import { PixelCornerBrackets } from './PixelCornerBrackets';

export interface Experience {
  id: number;
  year: string;
  role: string;
  company: string;
  description: string;
  skills: string[];
}

interface ExperienceAccordionItemProps {
  exp: Experience; 
  i: number; 
  isLast?: boolean;
  isDarkMode: boolean;
  isOpen?: boolean;
  onToggle?: () => void;
}

export const ExperienceAccordionItem: React.FC<ExperienceAccordionItemProps> = ({ 
  exp, 
  i, 
  isDarkMode, 
  isOpen: externalIsOpen,
  onToggle 
}) => {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const isOpen = externalIsOpen !== undefined ? externalIsOpen : internalIsOpen;

  const handleToggle = () => {
    if (onToggle) {
      onToggle();
    } else {
      setInternalIsOpen(!internalIsOpen);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty("--mouse-x", `${x}px`);
    el.style.setProperty("--mouse-y", `${y}px`);
  };

  return (
    <motion.div 
      ref={containerRef}
      initial={{ opacity: 0, y: 28, scale: 0.99 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "0px 0px -40px 0px", amount: 0.15 }}
      transition={{ 
        duration: 0.7, 
        delay: Math.min(i * 0.08, 0.3), 
        ease: [0.16, 1, 0.3, 1] 
      }}
      style={{ willChange: "transform, opacity" }}
      onMouseMove={handleMouseMove}
      className={`group flex flex-col py-4 sm:py-6 md:py-10 transition-all duration-700 cursor-pointer overflow-hidden relative ${
        isOpen && !isDarkMode ? 'bg-zinc-200/50' : ''
      } ${isOpen && isDarkMode ? 'bg-white/5' : ''}`}
      onClick={handleToggle}
    >
      <PixelCornerBrackets
        isDarkMode={isDarkMode}
        size="md"
        interactive={true}
        active={isOpen}
        insetClass="inset-2 sm:inset-2.5"
        zIndexClass="z-20"
      />
      {/* Active state left accent indicator */}
      <div className={`absolute left-0 top-0 bottom-0 w-[4px] transition-transform duration-500 origin-left ${isOpen ? 'scale-x-100' : 'scale-x-0'} ${isDarkMode ? 'bg-white' : 'bg-zinc-900'}`} />

      {/* Subtle Mouse Follower Highlight - Optimized via CSS Variables to avoid react renders */}
      <div 
        className="absolute inset-0 pointer-events-none z-0 transition-opacity duration-300 opacity-0 group-hover:opacity-100"
        style={{ 
          background: `radial-gradient(400px circle at var(--mouse-x, 0px) var(--mouse-y, 0px), ${isDarkMode ? 'rgba(250, 250, 252, 0.07)' : 'rgba(12, 12, 14, 0.12)'}, transparent 80%)`
        }}
      />

      <div className="flex flex-row justify-between items-center w-full relative z-10 px-3 sm:px-4 md:px-6 gap-2 sm:gap-4 md:gap-8">
        <div className={`w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 rounded-none border-2 flex items-center justify-center transition-all duration-500 ease-[0.16,1,0.3,1] shrink-0 ${
          isOpen 
            ? (isDarkMode ? 'bg-white border-zinc-950 text-black rotate-[225deg] shadow-[2px_2px_0_0_#27272a]' : 'bg-black border-zinc-950 text-white rotate-[225deg] shadow-[2px_2px_0_0_#71717a]') 
            : `opacity-100 translate-x-0 md:opacity-0 md:-translate-x-4 md:group-hover:opacity-100 md:group-hover:translate-x-0 group-hover:scale-110 ${
                isDarkMode ? 'bg-[#141418] border-zinc-700 text-white shadow-[2px_2px_0_0_#09090b]' : 'bg-[#f6f6f8] border-zinc-800 text-black shadow-[2px_2px_0_0_#18181b]'
              }`
        }`}>
          <Plus size={18} className="sm:w-5 sm:h-5" />
        </div>

        <h3 className={`text-3xl sm:text-5xl md:text-7xl lg:text-8xl font-light tracking-tight text-right leading-[1.05] break-words flex-1 min-w-0 transition-all duration-700 ease-[0.16,1,0.3,1] ${
          isOpen ? '' : 'group-hover:-translate-x-2'
        } ${
          isDarkMode ? 'text-zinc-200 group-hover:text-white' : 'text-zinc-800 group-hover:text-black'
        } ${isOpen ? (isDarkMode ? 'text-white' : 'text-black') : ''}`}>
          {exp.role}
        </h3>
      </div>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="pt-3 md:pt-6 pb-2 md:pb-4 px-4 md:px-6 flex flex-col md:flex-row gap-4 md:gap-16">
              <div className="flex-1 max-w-3xl flex flex-col gap-2 md:gap-4 ml-auto text-right">
                <div className={`text-xs md:text-sm font-mono uppercase tracking-widest text-right ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                  {exp.year}
                </div>
                <p className={`font-display italic text-lg md:text-2xl text-right ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>
                  {exp.company}
                </p>
                <p className={`text-base md:text-lg font-light leading-relaxed text-right ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                  {exp.description}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
