import { useState, useLayoutEffect } from 'react';
import { motion } from 'motion/react';

// NOTE: Please upload these files to src/assets/ to enable the images:
// figma.png, react.png, typescript.png, framer.png, adobe.png, spline.png, gemini.png
import figmaLogo from '../assets/figma.png';
import reactLogo from '../assets/react.png';
import tsLogo from '../assets/typescript.png';
import framerLogo from '../assets/framer.png';
import adobeLogo from '../assets/adobe.png';
import splineLogo from '../assets/spline.png';
import geminiLogo from '../assets/gemini.png';

const TOOLS = [
  { name: 'Figma', logo: figmaLogo },
  { name: 'React', logo: reactLogo },
  { name: 'TypeScript', logo: tsLogo },
  { name: 'Framer', logo: framerLogo },
  { name: 'Adobe CC', logo: adobeLogo },
  { name: 'Spline', logo: splineLogo },
  { name: 'Gemini', logo: geminiLogo },
];

export const Marquee = ({ isDarkMode }: { isDarkMode: boolean }) => {
  const [isMobile, setIsMobile] = useState(typeof window !== 'undefined' ? window.innerWidth < 640 : false);

  useLayoutEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className={`w-full overflow-hidden py-12 border-y ${isDarkMode ? 'border-zinc-800 bg-zinc-950' : 'border-zinc-200 bg-white'}`}>
      <motion.div
        className="flex w-max"
        initial={{ x: 0 }}
        animate={{ x: "-50%" }}
        transition={{ 
          repeat: Infinity, 
          duration: isMobile ? 30 : 60, 
          ease: "linear",
          repeatDelay: 0
        }}
      >
        {[...TOOLS, ...TOOLS].map((tool, i) => (
          <div key={i} className="flex flex-col items-center gap-4 min-w-[5rem] sm:min-w-[8rem] mr-12 sm:mr-24">
            <img src={tool.logo} alt={tool.name} className="w-10 h-10 sm:w-16 sm:h-16 object-contain" />
            <span className={`text-xs sm:text-sm font-mono ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>{tool.name}</span>
          </div>
        ))}
      </motion.div>
    </div>
  );
};
