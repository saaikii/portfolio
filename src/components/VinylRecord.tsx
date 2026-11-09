import React, { useState } from "react";
import { motion } from "motion/react";

interface VinylRecordProps {
  isDarkMode?: boolean;
  isAttached?: boolean;
}

export const VinylRecord: React.FC<VinylRecordProps> = React.memo(({ isAttached = false }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [imgError, setImgError] = useState(false);

  const shouldSpin = isAttached;

  // Unified high-fidelity grooves and highlights for both modes: extremely subtle to prevent harsh white lines near the edge
  const whiteGrooveClass = "border-white/4";
  const whiteGrooveStrongClass = "border-white/6";
  const whiteGrooveSoftClass = "border-white/2";
  const outerRimClass = "border-white/8";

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
          className="relative w-32 h-32 md:w-40 md:h-40 rounded-full shadow-[0_0_35px_rgba(0,0,0,0.85)] border border-neutral-900/40 bg-radial from-zinc-900 via-zinc-950 to-black flex items-center justify-center overflow-hidden cursor-grab transform-gpu will-change-transform"
        >
          {/* Detailed vinyl record grooves & sheen simulation */}
          {/* Deep center depression shadow to give realistic 3D depth */}
          <div className="absolute inset-[24%] rounded-full bg-black/40 shadow-[inset_0_4px_12px_rgba(0,0,0,0.8)] pointer-events-none z-10" />

          {/* Physical light-reflecting concentric groove tracks */}
          <div className="absolute inset-1 rounded-full border border-zinc-900/40 opacity-90 pointer-events-none" />
          <div className={`absolute inset-2 rounded-full border ${whiteGrooveClass} opacity-40 pointer-events-none`} />
          <div className="absolute inset-[13px] rounded-full border border-black/80 pointer-events-none" />
          <div className="absolute inset-4 rounded-full border border-zinc-800/40 pointer-events-none" />
          <div className={`absolute inset-6 rounded-full border ${whiteGrooveSoftClass} opacity-50 pointer-events-none`} />
          <div className="absolute inset-[30px] rounded-full border border-zinc-900 pointer-events-none" />
          <div className={`absolute inset-8 rounded-full border ${whiteGrooveStrongClass} pointer-events-none`} />
          <div className="absolute inset-10 rounded-full border border-zinc-800/30 pointer-events-none" />
          <div className={`absolute inset-12 rounded-full border ${whiteGrooveClass} pointer-events-none`} />
          <div className="absolute inset-[54px] rounded-full border border-black/90 pointer-events-none" />
          <div className={`absolute inset-14 rounded-full border ${whiteGrooveSoftClass} opacity-30 pointer-events-none`} />
          <div className="absolute inset-[62px] rounded-full border border-zinc-800/35 pointer-events-none" />
          <div className={`absolute inset-16 rounded-full border ${whiteGrooveClass} pointer-events-none`} />
          <div className="absolute inset-18 rounded-full border border-zinc-900 pointer-events-none" />
          <div className={`absolute inset-20 rounded-full border ${whiteGrooveSoftClass} pointer-events-none`} />
          <div className="absolute inset-22 rounded-full border border-zinc-800 pointer-events-none" />
          <div className={`absolute inset-24 rounded-full border ${whiteGrooveStrongClass} pointer-events-none`} />
          <div className="absolute inset-26 rounded-full border border-black/70 pointer-events-none" />
          <div className={`absolute inset-28 rounded-full border ${whiteGrooveSoftClass} opacity-40 pointer-events-none`} />

          {/* High-contrast glossy outer edge rim */}
          <div className={`absolute inset-0 rounded-full border ${outerRimClass} pointer-events-none z-10`} />

          {/* Bold holographic shiny light sheen slices (classic high-specular vinyl reflections) */}
          <div className="absolute inset-0 bg-[conic-gradient(from_0deg,transparent_0deg,rgba(255,255,255,0.18)_35deg,transparent_75deg,transparent_180deg,rgba(255,255,255,0.18)_215deg,transparent_255deg)] pointer-events-none rounded-full mix-blend-screen opacity-95 z-10" />
          <div className="absolute inset-0 bg-[conic-gradient(from_120deg,transparent_0deg,rgba(255,255,255,0.12)_25deg,transparent_55deg,transparent_180deg,rgba(255,255,255,0.12)_205deg,transparent_235deg)] pointer-events-none mix-blend-overlay rounded-full opacity-100 z-10" />
          <div className="absolute inset-0 bg-[conic-gradient(from_270deg,transparent_0deg,rgba(255,255,255,0.08)_40deg,transparent_80deg)] pointer-events-none mix-blend-screen opacity-85 z-10" />

          {/* NewJeans Supernatural center label with custom graphic style */}
          <div className="w-14 h-14 md:w-16 md:h-16 rounded-full bg-black flex items-center justify-center shadow-lg relative overflow-hidden border border-black z-10 pointer-events-none">
            {/* Glossy sticker layer to make the image blend professionally */}
            <div className="absolute inset-0 bg-black/10 z-10 rounded-full" />
            
            {!imgError ? (
              <img
                src="/supernatural_logo.png"
                alt="Supernatural Logo"
                loading="lazy"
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
            <div className="absolute w-1 h-1 md:w-1.5 md:h-1.5 bg-white rounded-full z-20 shadow-[inset_0_0.5px_1px_rgba(0,0,0,0.5)] flex items-center justify-center" />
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
});

