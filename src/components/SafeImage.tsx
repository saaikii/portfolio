import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence, type MotionProps, useInView } from 'motion/react';
import { ImageOff, Loader2 } from 'lucide-react';

interface SafeImageProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'onAnimationStart' | 'onDrag' | 'onDragEnd' | 'onDragStart' | 'style'> {
  fallbackSrc?: string;
  className?: string;
  containerClassName?: string;
  aspectRatio?: string;
  shimmer?: boolean;
  style?: any;
  threshold?: number;
  forceLoad?: boolean;
}

export const SafeImage: React.FC<SafeImageProps & MotionProps> = ({ 
  src, 
  alt, 
  fallbackSrc = "https://images.unsplash.com/photo-1544005313-94ddf028fbdb?auto=format&fit=crop&w=800&q=80",
  className = "",
  containerClassName = "",
  aspectRatio = "16/9",
  shimmer = true,
  style,
  threshold = 0.1,
  forceLoad = false,
  ...props 
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, margin: "200px" });
  
  const [imageSrc, setImageSrc] = useState<string | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setImageSrc(undefined);
    setIsLoading(true);
    setHasError(false);
  }, [src]);

  useEffect(() => {
    if ((isInView || forceLoad) && src && !imageSrc) {
      setImageSrc(src);
    }
  }, [isInView, forceLoad, src, imageSrc]);

  const handleError = () => {
    if (!hasError) {
      setHasError(true);
      if (fallbackSrc) {
        setImageSrc(fallbackSrc);
      }
    }
    setIsLoading(false);
  };

  const handleLoad = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    setIsLoading(false);
    if (props.onLoad) (props as any).onLoad(e);
  };

  return (
    <div 
      ref={containerRef}
      className={`relative overflow-hidden bg-zinc-100 dark:bg-zinc-900 ${containerClassName}`}
      style={aspectRatio && aspectRatio !== 'none' ? { aspectRatio } : undefined}
    >
      <AnimatePresence>
        {(isLoading || !imageSrc) && (
          <motion.div 
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: [0.25, 1, 0.5, 1] }}
            className="absolute inset-0 z-10 flex items-center justify-center bg-zinc-100 dark:bg-zinc-900 pointer-events-none"
          >
            {shimmer ? (
              <div className="w-full h-full animate-pulse bg-zinc-200/80 dark:bg-zinc-800/80" />
            ) : (
              <Loader2 className="w-6 h-6 animate-spin text-zinc-400" />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {imageSrc && (
        <motion.img
          {...(props as any)}
          src={imageSrc}
          alt={alt}
          loading="lazy"
          className={className}
          style={style}
          onLoad={handleLoad}
          onError={handleError}
          initial={{ opacity: 0, filter: 'blur(16px)', scale: 1.04 }}
          animate={{ 
            opacity: isLoading ? 0 : 1, 
            filter: isLoading ? 'blur(16px)' : 'blur(0px)',
            scale: isLoading ? 1.04 : 1
          }}
          transition={{ 
            opacity: { duration: 0.8, ease: [0.22, 1, 0.36, 1] },
            filter: { duration: 0.8, ease: [0.22, 1, 0.36, 1] },
            scale: { duration: 1.0, ease: [0.25, 1, 0.5, 1] }
          }}
        />
      )}

      {hasError && !fallbackSrc && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-zinc-400 bg-zinc-100 dark:bg-zinc-900">
          <ImageOff className="w-8 h-8 mb-2 opacity-50" />
          <span className="text-[10px] uppercase tracking-widest opacity-50">Upload failed</span>
        </div>
      )}
    </div>
  );
};
