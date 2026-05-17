import React from 'react';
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
  return (
    <div className={`w-full overflow-hidden py-12 border-y ${isDarkMode ? 'border-zinc-800 bg-zinc-950' : 'border-zinc-200 bg-white'}`}>
      <motion.div
        className="flex gap-12 sm:gap-24"
        animate={{ x: ["0%", "-50%"] }}
        transition={{ repeat: Infinity, duration: 30, ease: "linear" }}
      >
        {[...TOOLS, ...TOOLS].map((tool, i) => (
          <div key={i} className="flex flex-col items-center gap-3 min-w-[4rem] sm:min-w-[6rem]">
            <img src={tool.logo} alt={tool.name} className="w-8 h-8 sm:w-10 sm:h-10 object-contain" />
            <span className={`text-[10px] sm:text-xs font-mono ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>{tool.name}</span>
          </div>
        ))}
      </motion.div>
    </div>
  );
};
