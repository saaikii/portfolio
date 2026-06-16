import React, { useEffect, useRef } from 'react';

export const StarfieldWarp: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let animationFrameId: number;
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    const STAR_COUNT = 220;
    const TWINKLING_STAR_COUNT = 20;

    interface Star {
      angle: number;
      distance: number;
      speed: number;
      baseSize: number;
      offset: number;
      px: number;
      py: number;
      color: number[];
    }

    interface TwinklingStar {
      x: number;
      y: number;
      size: number;
      offset: number;
      speed: number;
    }

    const stars: Star[] = [];
    const twinklingStars: TwinklingStar[] = [];

    const initStar = (star?: Partial<Star>, isInitial = false): Star => {
      const cx = width / 2;
      const cy = height / 2;
      const maxDist = Math.sqrt(cx * cx + cy * cy);
      
      const s = (star || {}) as Star;
      s.angle = Math.random() * Math.PI * 2;
      // If initial, scatter across the screen. If recycling, start near center.
      s.distance = isInitial ? Math.random() * maxDist : Math.random() * 10 + 1;
      s.speed = 0.003 + Math.random() * 0.006; // Adjusted speed scale for delta time below
      s.baseSize = 0.5 + Math.random() * 1.5;
      s.offset = Math.random() * Math.PI * 2;
      
      const x = cx + Math.cos(s.angle) * s.distance;
      const y = cy + Math.sin(s.angle) * s.distance;
      s.px = x;
      s.py = y;
      
      const isColored = Math.random() > 0.7;
      if (isColored) {
          const colors = [
              [255, 150, 150], // Soft Red
              [150, 200, 255], // Soft Blue
              [255, 255, 150], // Soft Yellow
              [150, 255, 150], // Soft Green
              [255, 150, 255], // Soft Purple
          ];
          s.color = colors[Math.floor(Math.random() * colors.length)];
      } else {
          s.color = [255, 255, 255];
      }
      
      return s;
    };

    for (let i = 0; i < STAR_COUNT; i++) {
      stars.push(initStar({}, true));
    }

    const initTwinklingStar = (): TwinklingStar => {
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        size: 1 + Math.random() * 2,
        offset: Math.random() * Math.PI * 2,
        speed: 0.001 + Math.random() * 0.002,
      };
    };

    for (let i = 0; i < TWINKLING_STAR_COUNT; i++) {
      twinklingStars.push(initTwinklingStar());
    }

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    let lastTime = 0;

    const render = (time: number) => {
      if (document.body.classList.contains("pause-bg-animations")) {
        lastTime = 0; // reset to avoid time gap/jump scaling issues on resume
        animationFrameId = requestAnimationFrame(render);
        return;
      }

      if (lastTime === 0) lastTime = time;
      const dt = time - lastTime;
      lastTime = time;

      // Fill black background
      ctx.fillStyle = '#0c0c0e';
      ctx.fillRect(0, 0, width, height);

      // Draw random twinkling stars in background
      twinklingStars.forEach((tStar) => {
        const twinkle = Math.max(0, Math.sin(time * tStar.speed + tStar.offset));
        ctx.beginPath();
        const grad = ctx.createRadialGradient(tStar.x, tStar.y, 0, tStar.x, tStar.y, tStar.size);
        grad.addColorStop(0, `rgba(255, 255, 255, ${twinkle})`);
        grad.addColorStop(1, `rgba(255, 255, 255, 0)`);
        ctx.fillStyle = grad;
        ctx.arc(tStar.x, tStar.y, tStar.size, 0, Math.PI * 2);
        ctx.fill();
        
        // Occasionally twinkle like a cross
        if (twinkle > 0.8) {
          const crossOpacity = (twinkle - 0.8) * 5;
          ctx.beginPath();
          ctx.fillStyle = `rgba(255, 255, 255, ${crossOpacity * 0.5})`;
          ctx.moveTo(tStar.x, tStar.y - tStar.size * 2);
          ctx.lineTo(tStar.x + tStar.size * 0.2, tStar.y - tStar.size * 0.5);
          ctx.lineTo(tStar.x + tStar.size * 2, tStar.y);
          ctx.lineTo(tStar.x + tStar.size * 0.2, tStar.y + tStar.size * 0.5);
          ctx.lineTo(tStar.x, tStar.y + tStar.size * 2);
          ctx.lineTo(tStar.x - tStar.size * 0.2, tStar.y + tStar.size * 0.5);
          ctx.lineTo(tStar.x - tStar.size * 2, tStar.y);
          ctx.lineTo(tStar.x - tStar.size * 0.2, tStar.y - tStar.size * 0.5);
          ctx.fill();
        }
      });

      const cx = width / 2;
      const cy = height / 2;

      stars.forEach((star) => {
        // Save previous position for the trail
        const px = cx + Math.cos(star.angle) * star.distance;
        const py = cy + Math.sin(star.angle) * star.distance;

        // Apply requested speed range (0.0003 - 0.0006) per frame? 
        // If they requested 0.0003, let's use it as a multiplier: 
        // multiplier = 1 + (0.0003 + Math.random() * 0.0003) * dt
        // Let's store speed directly from 0.0003 to 0.0006
        const speed = star.speed * 0.1; // roughly match the requested range
        
        star.distance += star.distance * speed * dt;

        const x = cx + Math.cos(star.angle) * star.distance;
        const y = cy + Math.sin(star.angle) * star.distance;

        // Twinkle opacity
        const twinkle = 0.5 + 0.5 * Math.sin(time * 0.003 + star.offset);
        
        // Draw trail
        // Maximum trail length 8px
        const distMoved = Math.sqrt((x - px) ** 2 + (y - py) ** 2);
        let startX = px;
        let startY = py;
        if (distMoved > 8) {
          const ratio = 8 / distMoved;
          startX = x - (x - px) * ratio;
          startY = y - (y - py) * ratio;
        }

        const gradient = ctx.createLinearGradient(startX, startY, x, y);
        const [r, g, b] = star.color;
        gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0)`);
        gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, ${twinkle})`);

        ctx.beginPath();
        ctx.strokeStyle = gradient;
        ctx.lineWidth = star.baseSize;
        ctx.lineCap = 'round';
        ctx.moveTo(startX, startY);
        ctx.lineTo(x, y);
        ctx.stroke();

        // Check out of bounds
        if (x < 0 || x > width || y < 0 || y > height) {
          initStar(star, false);
        }
      });

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />;
};
