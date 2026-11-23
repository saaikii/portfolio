import React, { useEffect, useState } from "react";
import { motion } from "motion/react";

interface Particle {
  id: number;
  x: number;
  y: number;
  rotation: number;
  scale: number;
  color: string;
  shape: "circle" | "square" | "triangle";
  delay: number;
}

export const Confetti: React.FC = () => {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    const colors = [
      "#10b981", // emerald
      "#3b82f6", // blue
      "#8b5cf6", // purple
      "#f59e0b", // amber/gold
      "#ec4899", // pink/rose
      "#14b8a6", // teal
      "#a855f7", // violet
    ];

    const shapes: ("circle" | "square" | "triangle")[] = ["circle", "square", "triangle"];

    const generatedParticles: Particle[] = Array.from({ length: 70 }).map((_, i) => {
      // Random angle in radians (0 to 2*PI)
      const angle = Math.random() * Math.PI * 2;
      // Random force / distance
      const distance = 60 + Math.random() * 200;
      
      return {
        id: i,
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance - 30, // offset slightly upward
        rotation: Math.random() * 720 - 360,
        scale: 0.35 + Math.random() * 0.75,
        color: colors[Math.floor(Math.random() * colors.length)],
        shape: shapes[Math.floor(Math.random() * shapes.length)],
        delay: Math.random() * 0.12,
      };
    });

    setParticles(generatedParticles);
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-50 flex items-center justify-center">
      {particles.map((p) => {
        const renderShape = () => {
          if (p.shape === "circle") {
            return (
              <div
                className="w-2.5 h-2.5 rounded-none"
                style={{ backgroundColor: p.color }}
              />
            );
          } else if (p.shape === "square") {
            return (
              <div
                className="w-3 h-1.5"
                style={{ backgroundColor: p.color }}
              />
            );
          } else {
            // Triangle
            return (
              <svg viewBox="0 0 10 10" className="w-3 h-3">
                <polygon points="5,0 10,10 0,10" fill={p.color} />
              </svg>
            );
          }
        };

        return (
          <motion.div
            key={p.id}
            initial={{ x: 0, y: 0, scale: 0, opacity: 1, rotate: 0 }}
            animate={{
              x: p.x,
              y: p.y + 140, // gravity fall down
              scale: p.scale,
              opacity: [1, 1, 0.8, 0],
              rotate: p.rotation,
            }}
            transition={{
              duration: 2.0 + Math.random() * 1.5,
              ease: [0.1, 0.8, 0.25, 1], // decelerating outward burst & falling
              delay: p.delay,
            }}
            className="absolute"
          >
            {renderShape()}
          </motion.div>
        );
      })}
    </div>
  );
};
