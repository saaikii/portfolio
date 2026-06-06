import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Minus } from 'lucide-react';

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
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.8, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
      onMouseMove={handleMouseMove}
      className={`group flex flex-col py-4 sm:py-5 md:py-8 border-b transition-all duration-700 cursor-pointer overflow-hidden relative ${isDarkMode ? 'border-zinc-800' : 'border-zinc-200'} ${isOpen && !isDarkMode ? 'bg-zinc-200/50' : ''} ${isOpen && isDarkMode ? 'bg-white/5' : ''}`}
      onClick={handleToggle}
    >
      {/* Active state left accent indicator */}
      <div className={`absolute left-0 top-0 bottom-0 w-[4px] transition-transform duration-500 origin-left ${isOpen ? 'scale-x-100' : 'scale-x-0'} ${isDarkMode ? 'bg-white' : 'bg-zinc-900'}`} />

      {/* Subtle Mouse Follower Highlight - Optimized via CSS Variables to avoid react renders */}
      <div 
        className="absolute inset-0 pointer-events-none z-0 transition-opacity duration-300 opacity-0 group-hover:opacity-100"
        style={{ 
          background: `radial-gradient(400px circle at var(--mouse-x, 0px) var(--mouse-y, 0px), ${isDarkMode ? 'rgba(250, 250, 252, 0.07)' : 'rgba(12, 12, 14, 0.12)'}, transparent 80%)`
        }}
      />

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center w-full relative z-10 px-4 md:px-6">
        <div className="flex flex-col md:flex-row md:items-center gap-3 md:gap-16 w-full">
          <span className={`w-32 font-mono text-[10px] uppercase tracking-[0.3em] shrink-0 transition-colors duration-500 ${isDarkMode ? 'text-zinc-650 group-hover:text-zinc-400' : 'text-zinc-400 group-hover:text-zinc-600'}`}>
            {exp.year}
          </span>
          <h3 className={`text-2xl md:text-4xl lg:text-5xl font-light tracking-tighter transition-all duration-700 ease-[0.16,1,0.3,1] ${isOpen ? '' : 'group-hover:translate-x-2'} ${isDarkMode ? 'text-zinc-200 group-hover:text-white' : 'text-zinc-800 group-hover:text-black'} ${isOpen ? (isDarkMode ? 'text-white' : 'text-black') : ''}`}>
            {exp.role}
          </h3>
        </div>
        <div className="mt-4 md:mt-0 flex items-center justify-between md:justify-end w-full md:w-auto gap-8">
          <span className={`font-display italic text-xl md:text-3xl transition-all duration-700 ease-[0.16,1,0.3,1] ${isOpen ? '' : 'group-hover:-translate-x-2'} ${isDarkMode ? 'text-zinc-600 group-hover:text-zinc-400' : 'text-zinc-400 group-hover:text-zinc-600'} ${isOpen ? (isDarkMode ? 'text-zinc-100' : 'text-zinc-900') : ''}`}>
            {exp.company}
          </span>
          <div className={`w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center transition-all duration-700 ease-[0.16,1,0.3,1] shrink-0 ${
            isOpen 
              ? (isDarkMode ? 'bg-white text-black rotate-[225deg]' : 'bg-black text-white rotate-[225deg]') 
              : `opacity-100 translate-x-0 md:opacity-0 md:-translate-x-4 md:group-hover:opacity-100 md:group-hover:translate-x-0 group-hover:scale-110 ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-zinc-100 text-black'}`
          }`}>
            <Plus size={20} />
          </div>
        </div>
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
            <div className="pt-2 md:pt-4 pb-2 md:pb-4 px-4 md:px-6 flex flex-col md:flex-row gap-4 md:gap-16">
              <div className="w-32 shrink-0 hidden md:block" />
              <div className="flex-1 max-w-3xl flex flex-col gap-4 md:gap-8">
                <p className={`text-lg font-light leading-relaxed ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                  {exp.description}
                </p>
                {exp.skills && exp.skills.length > 0 && (
                  <div className="flex flex-wrap gap-3">
                    {exp.skills.map((skill, idx) => (
                      <span 
                        key={idx}
                        className={`px-3 py-1.5 rounded-full text-xs font-mono uppercase tracking-widest ${isDarkMode ? 'bg-zinc-800/50 text-zinc-300 border border-zinc-700/50' : 'bg-zinc-100 text-zinc-600 border border-zinc-200'}`}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
