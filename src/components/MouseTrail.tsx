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

  if (activeSection === 'home') {
    return null;
  }

  return (
    <motion.div
      className="fixed top-0 left-0 w-10 h-10 border-2 rounded-full pointer-events-none z-[9999] hidden md:block"
      style={{ 
        mixBlendMode: 'difference',
        x: cursorX,
        y: cursorY
      }}
      animate={{
        scale: isHovering ? 1.8 : 1,
        backgroundColor: isHovering ? 'rgba(255, 255, 255, 1)' : 'rgba(255, 255, 255, 0)',
        borderColor: 'rgba(255, 255, 255, 1)',
        boxShadow: isHovering 
          ? '0 0 20px 8px rgba(255, 255, 255, 0.6)' 
          : '0 0 0px 0px rgba(255, 255, 255, 0)',
      }}
      transition={{ type: 'spring', stiffness: 300, damping: 20, mass: 0.5 }}
    />
  );
}
