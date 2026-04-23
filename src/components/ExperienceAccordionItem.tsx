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
  const isOpen = externalIsOpen !== undefined ? externalIsOpen : internalIsOpen;

  const handleToggle = () => {
    if (onToggle) {
      onToggle();
    } else {
      setInternalIsOpen(!internalIsOpen);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.8, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
      className={`group flex flex-col py-8 md:py-10 border-b transition-colors duration-500 cursor-pointer overflow-hidden ${isDarkMode ? 'border-zinc-800' : 'border-zinc-200'} ${isOpen && !isDarkMode ? 'bg-zinc-50/50' : ''} ${isOpen && isDarkMode ? 'bg-zinc-900/30' : ''} ${!isOpen && isDarkMode ? 'hover:bg-zinc-900/20' : ''} ${!isOpen && !isDarkMode ? 'hover:bg-zinc-50/40' : ''}`}
      onClick={handleToggle}
    >
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center w-full relative z-10 px-4 md:px-6">
        <div className="flex flex-col md:flex-row md:items-center gap-6 md:gap-16 w-full">
          <span className={`w-32 font-mono text-xs uppercase tracking-widest shrink-0 transition-colors ${isDarkMode ? 'text-zinc-500 group-hover:text-zinc-400' : 'text-zinc-400 group-hover:text-zinc-500'}`}>
            {exp.year}
          </span>
          <h3 className={`text-2xl md:text-3xl lg:text-4xl font-light tracking-tighter transition-all duration-700 ease-[0.16,1,0.3,1] ${isOpen ? '' : 'md:group-hover:translate-x-4'} ${isDarkMode ? 'text-zinc-100' : 'text-zinc-900'} ${isOpen ? (isDarkMode ? 'text-zinc-300' : 'text-zinc-600') : ''}`}>
            {exp.role}
          </h3>
        </div>
        <div className="mt-8 md:mt-0 flex items-center justify-between md:justify-end w-full md:w-auto gap-8">
          <span className={`font-display italic text-xl md:text-3xl transition-colors duration-500 ${isDarkMode ? 'text-zinc-500 group-hover:text-zinc-300' : 'text-zinc-400 group-hover:text-zinc-600'} ${isOpen ? (isDarkMode ? 'text-zinc-300' : 'text-zinc-600') : ''}`}>
            {exp.company}
          </span>
          <div className={`w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center transition-all duration-500 ease-[0.16,1,0.3,1] shrink-0 ${
            isOpen 
              ? (isDarkMode ? 'bg-zinc-800 text-white rotate-180' : 'bg-zinc-200 text-black rotate-180') 
              : `opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 ${isDarkMode ? 'bg-white text-black' : 'bg-black text-white'}`
          }`}>
            {isOpen ? <Minus size={20} /> : <Plus size={20} />}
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
            <div className="pt-8 pb-4 px-4 md:px-6 flex flex-col md:flex-row gap-8 md:gap-16">
              <div className="w-32 shrink-0 hidden md:block" />
              <div className="flex-1 max-w-3xl flex flex-col gap-8">
                <p className={`text-lg font-light leading-relaxed ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                  {exp.description}
                </p>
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
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
