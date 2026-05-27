import React, { useEffect, useState } from 'react';
import { motion, useMotionValue } from 'motion/react';

export default function MouseTrail({ activeSection }: { activeSection?: string }) {
  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);
  const [isHovering, setIsHovering] = useState(false);

  useEffect(() => {
    const updateMousePosition = (e: MouseEvent) => {
      cursorX.set(e.clientX - 20);
      cursorY.set(e.clientY - 20);
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const isClickable = 
        target.tagName.toLowerCase() === 'a' || 
        target.tagName.toLowerCase() === 'button' || 
        target.closest('a') || 
        target.closest('button') || 
        target.closest('.cursor-pointer') ||
        target.closest('.cursor-grab');
        
      setIsHovering(!!isClickable);
    };

    window.addEventListener('mousemove', updateMousePosition);
    window.addEventListener('mouseover', handleMouseOver);

    return () => {
      window.removeEventListener('mousemove', updateMousePosition);
      window.removeEventListener('mouseover', handleMouseOver);
    };
  }, [cursorX, cursorY]);

  const isHeroSection = activeSection === 'home';

  return (
    <motion.div
      className="fixed top-0 left-0 w-10 h-10 pointer-events-none z-[9999] hidden md:flex items-center justify-center"
      style={{ 
        mixBlendMode: 'difference',
        x: cursorX,
        y: cursorY
      }}
      animate={{
        scale: isHeroSection ? (isHovering ? 1.1 : 1) : (isHovering ? 1.8 : 1),
      }}
      transition={{ type: 'spring', stiffness: 450, damping: 26, mass: 0.4 }}
    >
      {isHeroSection ? (
        /* --- BEAUTIFUL HERO SECTION CUSTOM DOT CURSOR --- */
        <div className="relative flex items-center justify-center w-full h-full">
          {/* Outer interactive ring that pops & scales up on hover */}
          <motion.div 
            className="absolute rounded-full border border-white"
            initial={{ width: 0, height: 0, opacity: 0 }}
            animate={{ 
              width: isHovering ? 32 : 0, 
              height: isHovering ? 32 : 0, 
              opacity: isHovering ? 1 : 0 
            }}
            transition={{ type: 'spring', stiffness: 500, damping: 24 }}
          />
          {/* Center core dot */}
          <motion.div 
            className="rounded-full bg-white"
            initial={{ width: 6, height: 6 }}
            animate={{ 
              width: isHovering ? 4 : 8, 
              height: isHovering ? 4 : 8 
            }}
            transition={{ type: 'spring', stiffness: 400, damping: 20 }}
          />
        </div>
      ) : (
        /* --- STANDARD SITE CURSOR --- */
        <motion.div
          className="w-full h-full border-2 border-white rounded-full"
          animate={{
            backgroundColor: isHovering ? 'rgba(255, 255, 255, 1)' : 'rgba(255, 255, 255, 0)',
            boxShadow: isHovering 
              ? '0 0 20px 8px rgba(255, 255, 255, 0.6)' 
              : '0 0 0px 0px rgba(255, 255, 255, 0)',
          }}
          transition={{ duration: 0.2 }}
        />
      )}
    </motion.div>
  );
}
