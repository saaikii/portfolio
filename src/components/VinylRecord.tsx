import React, { useState } from "react";
import { motion } from "motion/react";

interface VinylRecordProps {
  isDarkMode: boolean;
  isAttached?: boolean;
}

export const VinylRecord: React.FC<VinylRecordProps> = ({ isDarkMode, isAttached = false }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [imgError, setImgError] = useState(false);

  const shouldSpin = isAttached;

  return (
    <motion.div
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className="w-full h-full flex items-center justify-center group"
      id="vinyl-record-block"
      style={{ touchAction: "none" }}
    >
      <div className="relative w-32 h-32 md:w-40 md:h-40 flex items-center justify-center">
        
        {/* THE PURE BLACK VINYL DISC */}
        <motion.div
          animate={{
            rotate: shouldSpin ? [0, 360] : isHovered ? 15 : 0,
            scale: isHovered ? 1.02 : 1.0,
          }}
          transition={{
            rotate: shouldSpin 
              ? { repeat: Infinity, duration: 4, ease: "linear" } 
              : { type: "spring", stiffness: 100, damping: 15 },
            scale: { duration: 0.2 }
          }}
          className="relative w-32 h-32 md:w-40 md:h-40 rounded-full shadow-[0_0_35px_rgba(0,0,0,0.85)] border border-neutral-900/40 bg-radial from-zinc-900 via-zinc-950 to-black flex items-center justify-center overflow-hidden cursor-grab"
        >
          {/* Detailed vinyl record grooves & sheen simulation */}
          <div className="absolute inset-1 rounded-full border border-zinc-800/20 opacity-85 pointer-events-none" />
          <div className="absolute inset-2 rounded-full border border-zinc-800/10 opacity-70 pointer-events-none" />
          <div className="absolute inset-4 rounded-full border border-black/50 pointer-events-none" />
          <div className="absolute inset-6 rounded-full border border-zinc-800/15 opacity-70 pointer-events-none" />
          <div className="absolute inset-8 rounded-full border border-zinc-800/10 opacity-60 pointer-events-none" />
          <div className="absolute inset-10 rounded-full border border-black/40 pointer-events-none" />
          <div className="absolute inset-13 rounded-full border border-zinc-800/20 opacity-60 pointer-events-none" />
          <div className="absolute inset-16 rounded-full border border-zinc-800/10 opacity-50 pointer-events-none" />
          <div className="absolute inset-20 rounded-full border border-black/30 pointer-events-none" />
          <div className="absolute inset-24 rounded-full border border-zinc-800/15 opacity-55 pointer-events-none" />

          {/* Holographic light sheen slices (classic vinyl reflection) */}
          <div className="absolute inset-0 bg-[conic-gradient(from_0deg,transparent_0deg,rgba(255,255,255,0.04)_45deg,transparent_90deg,transparent_180deg,rgba(255,255,255,0.04)_225deg,transparent_270deg)] pointer-events-none rounded-full" />
          <div className="absolute inset-0 bg-[conic-gradient(from_120deg,transparent_0deg,rgba(255,255,255,0.03)_30deg,transparent_60deg,transparent_180deg,rgba(255,255,255,0.03)_210deg,transparent_240deg)] pointer-events-none mix-blend-overlay rounded-full" />

          {/* NewJeans Supernatural center label with custom graphic style */}
          <div className="w-14 h-14 md:w-16 md:h-16 rounded-full bg-black flex items-center justify-center shadow-lg relative overflow-hidden border border-black z-10 pointer-events-none">
            {/* Glossy sticker layer to make the image blend professionally */}
            <div className="absolute inset-0 bg-black/10 z-10 rounded-full" />
            
            {!imgError ? (
              <img
                src="/supernatural_logo.png"
                alt="Supernatural Logo"
                className="absolute inset-0 w-full h-full object-contain z-0 rounded-full"
                onError={() => setImgError(true)}
                referrerPolicy="no-referrer"
              />
            ) : (
              <>
                {/* Colorful custom floral/disco background matching NewJeans Murakami theme */}
                <div className="absolute inset-0 bg-gradient-to-tr from-pink-400 via-yellow-200 to-cyan-400 opacity-95" />
                
                {/* Playful concentric flower rings */}
                <div className="absolute inset-1 rounded-full border border-dashed border-white/30 animate-spin duration-10000 opacity-60" />
                
                {/* Smiling design face & typography */}
                <div className="relative z-10 flex flex-col items-center justify-center text-zinc-900 leading-none">
                  <span className="text-[5px] md:text-[6.5px] font-extrabold tracking-widest text-[#1e1b4b] uppercase leading-none">NJ</span>
                  
                  {/* Smiling emoji element as the flower face */}
                  <div className="w-3.5 h-3.5 md:w-4.5 md:h-4.5 rounded-full bg-yellow-300 border border-zinc-900/10 flex items-center justify-center my-0.5 shadow-[0_1px_2px_rgba(0,0,0,0.15)]">
                    <span className="text-[7px] md:text-[8px] leading-none select-none">😊</span>
                  </div>
                  
                  <span className="text-[4px] md:text-[5px] font-mono font-extrabold text-[#030712] uppercase tracking-[0.03em] leading-none">SUPERNATURAL</span>
                </div>
              </>
            )}
            
            {/* Vinyl Center Spindle Hole */}
            <div className="absolute w-1 h-1 md:w-1.5 md:h-1.5 bg-[#050506] rounded-full z-20 shadow-[inset_0_1px_2px_rgba(0,0,0,1)] flex items-center justify-center" />
          </div>
        </motion.div>

        {/* Floating notes if playing */}
        {shouldSpin && (
          <>
            <motion.div
              initial={{ y: -5, x: 10, opacity: 0, scale: 0.5 }}
              animate={{ y: -65, x: 25, opacity: 0.8, scale: 1.2 }}
              transition={{ repeat: Infinity, duration: 2.2, ease: "easeOut" }}
              className="absolute text-cyan-400 text-sm z-30 pointer-events-none"
            >
              🎵
            </motion.div>
            <motion.div
              initial={{ y: 5, x: -10, opacity: 0, scale: 0.5 }}
              animate={{ y: -75, x: -25, opacity: 0.8, scale: 1.1 }}
              transition={{ repeat: Infinity, duration: 2.5, delay: 0.6, ease: "easeOut" }}
              className="absolute text-pink-400 text-xs z-30 pointer-events-none"
            >
              🎶
            </motion.div>
          </>
        )}
      </div>
    </motion.div>
  );
};

