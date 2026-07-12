import React, { useEffect, useRef, useState } from "react";
import { motion, MotionValue, useMotionValue, useSpring, useTransform, animate } from "motion/react";

function compileShader(gl: WebGLRenderingContext, source: string, type: number): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error("Shader compilation error:", gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl: WebGLRenderingContext, vsSource: string, fsSource: string): WebGLProgram | null {
  const vs = compileShader(gl, vsSource, gl.VERTEX_SHADER);
  const fs = compileShader(gl, fsSource, gl.FRAGMENT_SHADER);
  if (!vs || !fs) return null;
  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error("Program linkage error:", gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

function createTexture(gl: WebGLRenderingContext, image: HTMLImageElement): WebGLTexture | null {
  const texture = gl.createTexture();
  if (!texture) return null;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  return texture;
}

interface InkRevealPortraitProps {
  imgDark: string;
  imgInk: string;
  isPortraitHovered: boolean;
  setIsPortraitHovered: (val: boolean) => void;
  profileImageScale: MotionValue<number> | number;
  profileImageTranslateX: MotionValue<number> | number;
  isMobileDevice: boolean;
  onMouseMove: (event: React.MouseEvent<HTMLDivElement>) => void;
  onMouseLeave: () => void;
}

export const InkRevealPortrait: React.FC<InkRevealPortraitProps> = ({
  imgDark,
  imgInk,
  isPortraitHovered,
  setIsPortraitHovered,
  profileImageScale,
  profileImageTranslateX,
  isMobileDevice,
  onMouseMove,
  onMouseLeave
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Local physical screen size detection for mobile boundary double-safety
  const [isActuallyMobile, setIsActuallyMobile] = useState(isMobileDevice);

  // Monitor physical screen width dynamically to guarantee no hover computations run on mobile
  useEffect(() => {
    const handleResize = () => {
      const isMobileSize = window.innerWidth < 1024; // Standard tablet/mobile threshold
      setIsActuallyMobile(isMobileDevice || isMobileSize);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [isMobileDevice]);

  // High performance screen coordinate trackers for cursor position
  const mouseX = useMotionValue(200);
  const mouseY = useMotionValue(300);

  // Velocity tracker refs & motion values
  const lastTimeRef = useRef(performance.now());
  const lastPosRef = useRef({ x: 200, y: 300 });
  const mouseSpeed = useMotionValue(0);

  // Smoothed speed used for visual scaling transitions
  const smoothSpeed = useSpring(mouseSpeed, { stiffness: 45, damping: 15 });

  // 1. Dynamic scale pooling factor based on cursor speed.
  // When stationary (speed is 0), poolScale is 1.35x (expanding circles so they merge/pool into a large globule).
  // When moving fast (speed up to 1.5 px/ms), poolScale contracts down to 0.85x to form a sleek trailing stream.
  const poolFactor = useTransform(smoothSpeed, [0, 0.25, 1.2], [1.35, 1.12, 0.85]);

  // 2. Offsets factor for satellites based on dragging speed.
  // At zero speed, satellites pull closer to the center (offsetScale = 0.35x) to pool harmoniously.
  // At high speed, offsets expand (offsetScale = 1.35x) to stretch the fluid contour lobes.
  const offsetScale = useTransform(smoothSpeed, [0, 0.25, 1.2], [0.35, 1.0, 1.35]);

  // Dynamic lagging spring chain creating the cohesive viscous trailer spotlight
  const spring1X = useSpring(mouseX, { stiffness: 120, damping: 24 });
  const spring1Y = useSpring(mouseY, { stiffness: 120, damping: 24 });

  const spring2X = useSpring(spring1X, { stiffness: 75, damping: 18 });
  const spring2Y = useSpring(spring1Y, { stiffness: 75, damping: 18 });

  const spring3X = useSpring(spring2X, { stiffness: 55, damping: 15 });
  const spring3Y = useSpring(spring2Y, { stiffness: 55, damping: 15 });

  const spring4X = useSpring(spring3X, { stiffness: 40, damping: 12 });
  const spring4Y = useSpring(spring3Y, { stiffness: 40, damping: 12 });

  // Map offset satellites coordinates dynamically using offsetScale to trigger viscous distortion
  const satellite1X = useTransform([spring1X, offsetScale] as const, ([x, s]) => (x as number) + 25 * (s as number));
  const satellite1Y = useTransform([spring1Y, offsetScale] as const, ([y, s]) => (y as number) - 15 * (s as number));

  const satellite2X = useTransform([spring2X, offsetScale] as const, ([x, s]) => (x as number) - 30 * (s as number));
  const satellite2Y = useTransform([spring2Y, offsetScale] as const, ([y, s]) => (y as number) + 20 * (s as number));

  // Initialize base radius values for clean entrance-exit transitions
  const baseRadius1 = useMotionValue(0);
  const baseRadiusSat1 = useMotionValue(0);
  const baseRadius2 = useMotionValue(0);
  const baseRadiusSat2 = useMotionValue(0);
  const baseRadius3 = useMotionValue(0);
  const baseRadius4 = useMotionValue(0);

  // Surface break entrance ripples
  const rippleX = useMotionValue(200);
  const rippleY = useMotionValue(300);
  const rippleRadius1 = useMotionValue(0);
  const rippleStrokeWidth1 = useMotionValue(0);
  const rippleRadius2 = useMotionValue(0);
  const rippleStrokeWidth2 = useMotionValue(0);

  // Trigger high precision base radius springs on hover state change
  useEffect(() => {
    if (isActuallyMobile) return;
    const dur = 0.65;
    const opts = isPortraitHovered
      ? { type: "spring" as const, stiffness: 120, damping: 22 }
      : { duration: dur, ease: "easeOut" as const };

    animate(baseRadius1, isPortraitHovered ? 82 : 0, opts);
    animate(baseRadiusSat1, isPortraitHovered ? 44 : 0, isPortraitHovered ? { type: "spring", stiffness: 100, damping: 20 } : { duration: dur, ease: "easeOut" });
    animate(baseRadius2, isPortraitHovered ? 60 : 0, isPortraitHovered ? { type: "spring", stiffness: 95, damping: 18 } : { duration: dur, ease: "easeOut" });
    animate(baseRadiusSat2, isPortraitHovered ? 34 : 0, isPortraitHovered ? { type: "spring", stiffness: 85, damping: 17 } : { duration: dur, ease: "easeOut" });
    animate(baseRadius3, isPortraitHovered ? 48 : 0, isPortraitHovered ? { type: "spring", stiffness: 75, damping: 15 } : { duration: dur, ease: "easeOut" });
    animate(baseRadius4, isPortraitHovered ? 32 : 0, isPortraitHovered ? { type: "spring", stiffness: 55, damping: 13 } : { duration: dur, ease: "easeOut" });
  }, [isPortraitHovered, isActuallyMobile, baseRadius1, baseRadiusSat1, baseRadius2, baseRadiusSat2, baseRadius3, baseRadius4]);

  // Track dynamic product of base radius * pooling factor for a highly reactive viscous experience
  const dynamicRadius1 = useTransform([baseRadius1, poolFactor] as const, ([base, pool]) => (base as number) * (pool as number));
  const dynamicRadiusSat1 = useTransform([baseRadiusSat1, poolFactor] as const, ([base, pool]) => (base as number) * (pool as number));
  const dynamicRadius2 = useTransform([baseRadius2, poolFactor] as const, ([base, pool]) => (base as number) * (pool as number));
  const dynamicRadiusSat2 = useTransform([baseRadiusSat2, poolFactor] as const, ([base, pool]) => (base as number) * (pool as number));
  const dynamicRadius3 = useTransform([baseRadius3, poolFactor] as const, ([base, pool]) => (base as number) * (pool as number));
  const dynamicRadius4 = useTransform([baseRadius4, poolFactor] as const, ([base, pool]) => (base as number) * (pool as number));

  // Solid Inner Cores (scaled down slightly to leave ample room for the beautiful concentric topographic lines around them)
  const solidRadius1 = useTransform(dynamicRadius1, (r) => r * 0.82);
  const solidRadiusSat1 = useTransform(dynamicRadiusSat1, (r) => r * 0.82);
  const solidRadius2 = useTransform(dynamicRadius2, (r) => r * 0.82);
  const solidRadiusSat2 = useTransform(dynamicRadiusSat2, (r) => r * 0.82);
  const solidRadius3 = useTransform(dynamicRadius3, (r) => r * 0.82);
  const solidRadius4 = useTransform(dynamicRadius4, (r) => r * 0.82);

  // Monitor cursor speed and apply smooth decay when stationary
  useEffect(() => {
    if (isActuallyMobile) return;
    let active = true;
    let lastTime = performance.now();

    const checkDecay = () => {
      if (!active) return;
      const now = performance.now();
      const dt = now - lastTime;
      lastTime = now;

      const currentSpeed = mouseSpeed.get();
      if (currentSpeed > 0.005) {
        // High quality viscous decay simulation
        mouseSpeed.set(currentSpeed * Math.exp(-0.0085 * dt));
      } else {
        mouseSpeed.set(0);
      }
      requestAnimationFrame(checkDecay);
    };

    requestAnimationFrame(checkDecay);
    return () => {
      active = false;
    };
  }, [isActuallyMobile, mouseSpeed]);

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    onMouseMove(event);

    if (isActuallyMobile) return;

    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    mouseX.set(x);
    mouseY.set(y);

    // Compute velocity of mouse movement
    const now = performance.now();
    const dt = now - lastTimeRef.current;
    if (dt > 8) {
      const dx = x - lastPosRef.current.x;
      const dy = y - lastPosRef.current.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const speed = distance / dt; // value in pixels per millisecond
      mouseSpeed.set(Math.min(speed, 3.5)); // clamp extreme spikes

      lastTimeRef.current = now;
      lastPosRef.current = { x, y };
    }
  };

  const handleMouseEnter = (event: React.MouseEvent<HTMLDivElement>) => {
    if (isActuallyMobile) return;
    setIsPortraitHovered(true);

    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      lastTimeRef.current = performance.now();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      // Position the cursor instantly
      mouseX.set(x);
      mouseY.set(y);

      // Snap trailing springs instantly to prevent long transition streaks from the previous hover's exit point
      spring1X.set(x);
      spring1Y.set(y);
      spring2X.set(x);
      spring2Y.set(y);
      spring3X.set(x);
      spring3Y.set(y);
      spring4X.set(x);
      spring4Y.set(y);

      // Trigger surface-break gooey ripple origin
      rippleX.set(x);
      rippleY.set(y);

      // Ripple 1
      rippleRadius1.set(0);
      rippleStrokeWidth1.set(30);
      animate(rippleRadius1, 146, { duration: 0.95, ease: [0.16, 1, 0.3, 1] });
      animate(rippleStrokeWidth1, 0, { duration: 0.95, ease: "easeOut" });

      // Ripple 2 (with a slight delay for cohesive visual momentum)
      rippleRadius2.set(0);
      rippleStrokeWidth2.set(18);
      animate(rippleRadius2, 97, { duration: 0.85, delay: 0.08, ease: [0.16, 1, 0.3, 1] });
      animate(rippleStrokeWidth2, 0, { duration: 0.85, delay: 0.08, ease: "easeOut" });
    }
    mouseSpeed.set(0);
  };

  const handleMouseLeave = () => {
    onMouseLeave();
    if (isActuallyMobile) return;
    setIsPortraitHovered(false);
    mouseSpeed.set(0); // Instantly restore resting state settings
  };

  const [texturesLoaded, setTexturesLoaded] = useState(false);
  const isPortraitHoveredRef = useRef(isPortraitHovered);
  useEffect(() => {
    isPortraitHoveredRef.current = isPortraitHovered;
  }, [isPortraitHovered]);

  const darkImageRef = useRef<HTMLImageElement | null>(null);
  const inkImageRef = useRef<HTMLImageElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const glRef = useRef<WebGLRenderingContext | null>(null);
  const programRef = useRef<WebGLProgram | null>(null);
  const darkTextureRef = useRef<WebGLTexture | null>(null);
  const inkTextureRef = useRef<WebGLTexture | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const hoverProgressRef = useRef(0);
  const startTimeWebGLRef = useRef(performance.now());

  // Preload images for WebGL textures
  useEffect(() => {
    if (isActuallyMobile) return;
    let active = true;
    const imgD = new Image();
    const imgI = new Image();
    
    imgD.crossOrigin = "anonymous";
    imgI.crossOrigin = "anonymous";
    
    let loadedD = false;
    let loadedI = false;
    
    imgD.onload = () => {
      if (!active) return;
      loadedD = true;
      if (loadedD && loadedI) setTexturesLoaded(true);
    };
    imgI.onload = () => {
      if (!active) return;
      loadedI = true;
      if (loadedD && loadedI) setTexturesLoaded(true);
    };
    
    imgD.src = imgDark;
    imgI.src = imgInk;
    
    if (imgD.complete) {
      loadedD = true;
    }
    if (imgI.complete) {
      loadedI = true;
    }
    if (loadedD && loadedI) {
      setTexturesLoaded(true);
    }
    
    darkImageRef.current = imgD;
    inkImageRef.current = imgI;
    
    return () => {
      active = false;
    };
  }, [imgDark, imgInk, isActuallyMobile]);

  // Handle WebGL initialization & rendering
  useEffect(() => {
    if (isActuallyMobile || !texturesLoaded) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", { alpha: false, antialias: true, depth: false, stencil: false });
    if (!gl) {
      console.error("WebGL not supported");
      return;
    }
    glRef.current = gl;

    // VS Source
    const vsSource = `
      attribute vec2 position;
      varying vec2 v_texCoord;
      void main() {
        v_texCoord = position * 0.5 + 0.5;
        gl_Position = vec4(position, 0.0, 1.0);
      }
    `;

    // FS Source
    const fsSource = `
      precision highp float;
      varying vec2 v_texCoord;
      
      uniform vec2 u_resolution;
      uniform vec2 u_ratio;
      uniform float u_dpr;
      uniform float u_hover_progress;
      uniform float u_time;
      
      uniform sampler2D u_imgDark;
      uniform sampler2D u_imgInk;
      
      uniform vec2 u_spring1;
      uniform vec2 u_spring2;
      uniform vec2 u_spring3;
      uniform vec2 u_spring4;
      uniform vec2 u_sat1;
      uniform vec2 u_sat2;
      
      uniform float u_radius1;
      uniform float u_radius2;
      uniform float u_radius3;
      uniform float u_radius4;
      uniform float u_sat_radius1;
      uniform float u_sat_radius2;

      uniform float u_ripple_radius1;
      uniform float u_ripple_width1;
      uniform float u_ripple_radius2;
      uniform float u_ripple_width2;
      
      // Simplex 2D noise
      vec3 permute(vec3 x) { return mod(((x*34.0)+1.0)*x, 289.0); }
      
      float snoise(vec2 v){
        const vec4 C = vec4(0.211324865405187, 0.366025403784439,
                 -0.577350269189626, 0.024390243902439);
        vec2 i  = floor(v + dot(v, C.yy) );
        vec2 x0 = v -   i + dot(i, C.xx) ;
        vec2 i1;
        i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
        vec4 x12 = x0.xyxy + C.xxzz;
        x12.xy -= i1;
        i = mod(i, 289.0);
        vec3 p = permute( permute( vec3(i.y) + vec3(0.0, i1.y, 1.0 ))
        + vec3(i.x) + vec3(0.0, i1.x, 1.0 ));
        vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy),
          dot(x12.zw,x12.zw)), 0.0);
        m = m*m ;
        m = m*m ;
        vec3 x = 2.0 * fract(p * C.www) - 1.0 ;
        vec3 h = abs(x) - 0.5 ;
        vec3 ox = floor(x + 0.5);
        vec3 a0 = x - ox ;
        m *= 1.79284291400159 - 0.85373472095314 * ( a0*a0 + h*h );
        vec3 g;
        g.x  = a0.x  * x0.x  + h.x  * x0.y;
        g.yz = a0.yz * x12.xz + h.yz * x12.yw;
        return 130.0 * dot(m, g);
      }
      
      float smoothMin(float d1, float d2, float k) {
        float h = clamp(0.5 + 0.5 * (d2 - d1) / k, 0.0, 1.0);
        return mix(d2, d1, h) - k * h * (1.0 - h);
      }
      
      float getDistance(vec2 p) {
        float d = length(p - u_spring1) - u_radius1;
        float d_sat1 = length(p - u_sat1) - u_sat_radius1;
        d = smoothMin(d, d_sat1, 32.0);
        
        float d2 = length(p - u_spring2) - u_radius2;
        d = smoothMin(d, d2, 32.0);
        
        float d_sat2 = length(p - u_sat2) - u_sat_radius2;
        d = smoothMin(d, d_sat2, 28.0);
        
        float d3 = length(p - u_spring3) - u_radius3;
        d = smoothMin(d, d3, 24.0);
        
        float d4 = length(p - u_spring4) - u_radius4;
        d = smoothMin(d, d4, 20.0);
        
        return d;
      }
      
      // Crisp, high-performance vector ASCII rendering functions
      float drawDot(vec2 uv) {
        return step(length(uv - 0.5), 0.12);
      }
      
      float drawColon(vec2 uv) {
        float d1 = length(uv - vec2(0.5, 0.35));
        float d2 = length(uv - vec2(0.5, 0.65));
        return step(d1, 0.08) + step(d2, 0.08);
      }
      
      float drawPlus(vec2 uv) {
        float h = step(abs(uv.x - 0.5), 0.06) * step(abs(uv.y - 0.5), 0.28);
        float v = step(abs(uv.y - 0.5), 0.06) * step(abs(uv.x - 0.5), 0.28);
        return clamp(h + v, 0.0, 1.0);
      }
      
      float drawCross(vec2 uv) {
        vec2 relative = uv - 0.5;
        float d1 = abs(relative.x - relative.y);
        float d2 = abs(relative.x + relative.y);
        return step(d1, 0.06) * step(length(relative), 0.28) +
               step(d2, 0.06) * step(length(relative), 0.28);
      }
      
      float drawHash(vec2 uv) {
        float h1 = step(abs(uv.x - 0.35), 0.05) * step(abs(uv.y - 0.5), 0.32);
        float h2 = step(abs(uv.x - 0.65), 0.05) * step(abs(uv.y - 0.5), 0.32);
        float v1 = step(abs(uv.y - 0.35), 0.05) * step(abs(uv.x - 0.5), 0.32);
        float v2 = step(abs(uv.y - 0.65), 0.05) * step(abs(uv.x - 0.5), 0.32);
        return clamp(h1 + h2 + v1 + v2, 0.0, 1.0);
      }
      
      float drawChar(float charId, vec2 uv) {
        if (charId < 0.5) return 0.0;
        if (charId < 1.5) return drawDot(uv);
        if (charId < 2.5) return drawColon(uv);
        if (charId < 3.5) return drawPlus(uv);
        if (charId < 4.5) return drawCross(uv);
        return drawHash(uv);
      }
      
      void main() {
        // Map gl_FragCoord directly to CSS coordinates where (0,0) is top-left
        vec2 p = vec2(gl_FragCoord.x, u_resolution.y - gl_FragCoord.y) / u_dpr;
        
        // Beautiful coordinate liquid warping
        vec2 warp = vec2(
          snoise(p * 0.0035 + vec2(u_time * 0.2, u_time * 0.15)),
          snoise(p * 0.0035 + vec2(u_time * -0.12, u_time * 0.25))
        );
        vec2 warped_p = p + warp * 45.0;
        
        // Calculate dynamic gooey SDF distance for image blend
        float d = getDistance(warped_p);
        
        // Anti-aliased edge mask for central ink core
        float mask = smoothstep(1.5, -1.5, d);
        
        // Monospace ASCII character cell layout calculations
        float cell_size = 12.0;
        vec2 cell_coord = floor(p / cell_size);
        vec2 cell_center = (cell_coord + 0.5) * cell_size;
        vec2 cell_uv = fract(p / cell_size);
        
        // Evaluate the liquid warped distance field at the stable cell center
        vec2 warped_center = cell_center + warp * 45.0;
        float d_cell = getDistance(warped_center);
        
        // Ripple intensity evaluated at cell center for perfect monospace block alignments
        float distRipple1 = length(warped_center - u_spring1) - u_ripple_radius1;
        float ripple1 = smoothstep(u_ripple_width1, 0.0, abs(distRipple1)) * (u_ripple_width1 / 30.0);
        
        float distRipple2 = length(warped_center - u_spring1) - u_ripple_radius2;
        float ripple2 = smoothstep(u_ripple_width2, 0.0, abs(distRipple2)) * (u_ripple_width2 / 18.0);
        
        float totalRipple = ripple1 + ripple2;
        
        // Modulate distance field using ripples to trigger outward expanding ASCII density ripples
        float d_cell_offset = d_cell - totalRipple * 48.0;
        
        // Character density indexing bands
        float charId = 0.0;
        vec4 glowColor = vec4(1.0);
        float glowIntensity = 0.0;
        
        if (d_cell_offset < 0.0) {
          // Inside core: a subtle dot-grid overlay to form a neat monospace halftone overlay
          charId = 1.0;
          glowColor = vec4(1.0, 1.0, 1.0, 1.0);
          glowIntensity = 0.08;
        } else if (d_cell_offset < 16.0) {
          charId = 5.0; // Hash '#'
          glowColor = vec4(16.0/255.0, 185.0/255.0, 129.0/255.0, 1.0); // Emerald Green
          glowIntensity = 0.65;
        } else if (d_cell_offset < 36.0) {
          charId = 4.0; // Cross 'x'
          glowColor = vec4(16.0/255.0, 185.0/255.0, 129.0/255.0, 1.0); // Emerald Green
          glowIntensity = 0.5;
        } else if (d_cell_offset < 56.0) {
          charId = 3.0; // Plus '+'
          glowColor = vec4(1.0, 1.0, 1.0, 1.0); // White
          glowIntensity = 0.4;
        } else if (d_cell_offset < 76.0) {
          charId = 2.0; // Colon ':'
          glowColor = vec4(1.0, 1.0, 1.0, 1.0); // White
          glowIntensity = 0.3;
        } else if (d_cell_offset < 96.0) {
          charId = 1.0; // Dot '.'
          glowColor = vec4(1.0, 1.0, 1.0, 1.0); // White
          glowIntensity = 0.15;
        }
        
        // Draw the selected ASCII vector character inside the monospace cell
        float charShape = drawChar(charId, cell_uv);
        float finalGlow = charShape * glowIntensity * u_hover_progress;
        
        // Dynamic "object-fit: cover" centering/cropping texture UV scale
        vec2 uvCover = (v_texCoord - 0.5) * u_ratio + 0.5;
        
        // Sample dark vs revealed color textures
        vec4 colDark = texture2D(u_imgDark, uvCover);
        vec4 colInk = texture2D(u_imgInk, uvCover);
        
        // Hover state fading multiplier for image mask
        mask *= u_hover_progress;
        
        // Core reveal mix
        vec4 finalCol = mix(colDark, colInk, mask);
        
        // Overlays: blend the glowing vector ASCII character shape
        finalCol = mix(finalCol, glowColor, finalGlow);
        
        gl_FragColor = finalCol;
      }
    `;

    const program = createProgram(gl, vsSource, fsSource);
    if (!program) return;
    programRef.current = program;

    // Quad position buffer
    const positionBuffer = gl.createBuffer();
    if (!positionBuffer) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    const positions = new Float32Array([
      -1.0, -1.0,
       1.0, -1.0,
      -1.0,  1.0,
      -1.0,  1.0,
       1.0, -1.0,
       1.0,  1.0,
    ]);
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);

    // Load textures
    if (darkImageRef.current) {
      darkTextureRef.current = createTexture(gl, darkImageRef.current);
    }
    if (inkImageRef.current) {
      inkTextureRef.current = createTexture(gl, inkImageRef.current);
    }

    const resizeCanvas = (width: number, height: number) => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    // Use ResizeObserver to safely and dynamically size the canvas when the container layout settles
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0) {
          resizeCanvas(width, height);
        }
      }
    });

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    } else {
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        resizeCanvas(rect.width, rect.height);
      }
    }

    // Frame loops
    const render = () => {
      const now = performance.now();
      const elapsed = (now - startTimeWebGLRef.current) / 1000.0;

      const targetHover = isPortraitHoveredRef.current ? 1.0 : 0.0;
      hoverProgressRef.current += (targetHover - hoverProgressRef.current) * 0.12;

      gl.clearColor(0.0, 0.0, 0.0, 1.0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.useProgram(program);

      const positionLoc = gl.getAttribLocation(program, "position");
      gl.enableVertexAttribArray(positionLoc);
      gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
      gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0);

      const dpr = window.devicePixelRatio || 1;
      gl.uniform2f(gl.getUniformLocation(program, "u_resolution"), canvas.width, canvas.height);
      gl.uniform1f(gl.getUniformLocation(program, "u_dpr"), dpr);
      gl.uniform1f(gl.getUniformLocation(program, "u_hover_progress"), hoverProgressRef.current);
      gl.uniform1f(gl.getUniformLocation(program, "u_time"), elapsed);

      const imgW = darkImageRef.current?.naturalWidth || 800;
      const imgH = darkImageRef.current?.naturalHeight || 1000;
      
      const canvasAspect = canvas.width / canvas.height;
      const imgAspect = imgW / imgH;
      let ratioX = 1.0;
      let ratioY = 1.0;
      if (canvasAspect > imgAspect) {
        ratioY = imgAspect / canvasAspect;
      } else {
        ratioX = canvasAspect / imgAspect;
      }
      gl.uniform2f(gl.getUniformLocation(program, "u_ratio"), ratioX, ratioY);

      // Coordinate scale helper
      const setVec2Uniform = (name: string, mX: MotionValue<number>, mY: MotionValue<number>) => {
        gl.uniform2f(gl.getUniformLocation(program, name), mX.get(), mY.get());
      };

      setVec2Uniform("u_spring1", spring1X, spring1Y);
      setVec2Uniform("u_spring2", spring2X, spring2Y);
      setVec2Uniform("u_spring3", spring3X, spring3Y);
      setVec2Uniform("u_spring4", spring4X, spring4Y);
      setVec2Uniform("u_sat1", satellite1X, satellite1Y);
      setVec2Uniform("u_sat2", satellite2X, satellite2Y);

      gl.uniform1f(gl.getUniformLocation(program, "u_radius1"), solidRadius1.get());
      gl.uniform1f(gl.getUniformLocation(program, "u_radius2"), solidRadius2.get());
      gl.uniform1f(gl.getUniformLocation(program, "u_radius3"), solidRadius3.get());
      gl.uniform1f(gl.getUniformLocation(program, "u_radius4"), solidRadius4.get());
      gl.uniform1f(gl.getUniformLocation(program, "u_sat_radius1"), solidRadiusSat1.get());
      gl.uniform1f(gl.getUniformLocation(program, "u_sat_radius2"), solidRadiusSat2.get());

      gl.uniform1f(gl.getUniformLocation(program, "u_ripple_radius1"), rippleRadius1.get());
      gl.uniform1f(gl.getUniformLocation(program, "u_ripple_width1"), rippleStrokeWidth1.get());
      gl.uniform1f(gl.getUniformLocation(program, "u_ripple_radius2"), rippleRadius2.get());
      gl.uniform1f(gl.getUniformLocation(program, "u_ripple_width2"), rippleStrokeWidth2.get());

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, darkTextureRef.current);
      gl.uniform1i(gl.getUniformLocation(program, "u_imgDark"), 0);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, inkTextureRef.current);
      gl.uniform1i(gl.getUniformLocation(program, "u_imgInk"), 1);

      gl.drawArrays(gl.TRIANGLES, 0, 6);

      animationFrameRef.current = requestAnimationFrame(render);
    };

    animationFrameRef.current = requestAnimationFrame(render);

    return () => {
      resizeObserver.disconnect();
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      gl.deleteBuffer(positionBuffer);
      if (darkTextureRef.current) gl.deleteTexture(darkTextureRef.current);
      if (inkTextureRef.current) gl.deleteTexture(inkTextureRef.current);
      if (program) gl.deleteProgram(program);
    };
  }, [texturesLoaded, isActuallyMobile]);

  // Parallax physical scale effects for desktop layout aesthetics
  const motionStyle = isActuallyMobile ? {} : {
    scale: profileImageScale,
    x: profileImageTranslateX,
  };

  return (
    <motion.div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="w-full h-full relative overflow-hidden cursor-pointer"
      style={motionStyle}
    >
      {isActuallyMobile ? (
        // Standard static physical layout asset for general mobile environments (No heavy masking calculations)
        <img
          src={imgDark}
          alt="Rafael Portrait Mobile"
          className="w-full h-full object-cover select-none pointer-events-none"
        />
      ) : (
        <>
          <img
            src={imgDark}
            alt="Rafael Portrait Placeholder"
            className="w-full h-full object-cover select-none pointer-events-none scale-[1.05] absolute inset-0 transition-opacity duration-500"
            style={{
              opacity: texturesLoaded ? 0 : 1,
              filter: isPortraitHovered ? "blur(0px)" : "blur(0.3px)",
              transition: "filter 0.7s cubic-bezier(0.16, 1, 0.3, 1)"
            }}
          />
          <canvas
            ref={canvasRef}
            className="w-full h-full block absolute inset-0 select-none pointer-events-none scale-[1.05]"
            style={{
              opacity: texturesLoaded ? 1 : 0,
              transition: "opacity 0.5s ease-out"
            }}
          />
        </>
      )}
    </motion.div>
  );
};
