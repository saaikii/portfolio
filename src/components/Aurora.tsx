import React, { useEffect, useRef } from 'react';
import './Aurora.css';

const MAX_STOPS = 5;
const MAX_LAYERS = 3;

const VERTEX = `#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
precision highp int;
uniform vec2 uResolution;
uniform float uTime;
uniform vec3 uStops[${MAX_STOPS}];
uniform int uStopCount;
uniform float uAmplitude;
uniform float uBlend;
uniform float uHeight;
uniform float uScale;
uniform float uGlow;
uniform float uBrightness;
uniform int uLayers;
uniform float uFlip;
uniform float uReveal;
uniform float uOpacity;
uniform float uLightMode;
out vec4 outColor;

vec3 permute(vec3 x) {
  return mod(((x * 34.0) + 1.0) * x, 289.0);
}

float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

float smootherstep(float edge0, float edge1, float x) {
  float t = clamp((x - edge0) / (edge1 - edge0), 0.0, 1.0);
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

vec3 oklabToLinear(vec3 c) {
  float l = c.x + 0.3963377774 * c.y + 0.2158037573 * c.z;
  float m = c.x - 0.1055613458 * c.y - 0.0638541728 * c.z;
  float s = c.x - 0.0894841775 * c.y - 1.2914855480 * c.z;
  l = l * l * l;
  m = m * m * m;
  s = s * s * s;
  return vec3(
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
  );
}

vec3 toSrgb(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

vec3 getStop(int idx) {
  if (idx <= 0) return uStops[0];
  if (idx == 1) return uStops[1];
  if (idx == 2) return uStops[2];
  if (idx == 3) return uStops[3];
  return uStops[4];
}

vec3 ramp(float t) {
  float x = clamp(t, 0.0, 1.0) * float(uStopCount - 1);
  int i = int(min(floor(x), float(uStopCount - 2)));
  float f = x - float(i);
  f = f * f * (3.0 - 2.0 * f);
  vec3 lch = mix(getStop(i), getStop(i + 1), f);
  return toSrgb(oklabToLinear(vec3(lch.x, lch.y * cos(lch.z), lch.y * sin(lch.z))));
}

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  float y = 1.0 - frag.y / uResolution.y;
  y = mix(y, 1.0 - y, uFlip);
  float u = frag.x / uResolution.x;
  float X = (frag.x - uResolution.x * 0.5) / uResolution.y;
  
  // Clean, calibrated time variable: smooth, hypnotic pace
  float t = uTime;

  // Gentle horizontal swaying
  float sway = sin(t * 0.4) * 0.06;
  float shiftedX = X - sway;
  float shiftedU = u - sway * 0.12;

  // Calming breathing pulsation
  float breath = sin(t * 0.5) * 0.04 + cos(t * 0.3) * 0.03;

  vec3 glow = vec3(0.0);
  float cover = 0.0;
  for (int k = 0; k < ${MAX_LAYERS}; k++) {
    if (k >= uLayers) break;
    float layer = float(k);
    float seed = layer * 14.3;
    float pace = t * (0.35 + layer * 0.12);
    
    // Broad, elegant wave coordinates spanning full width
    vec2 warpCoord1 = vec2(shiftedX * 0.45 * uScale + pace * 0.18 + seed, pace * 0.15 + seed);
    float warp1 = snoise(warpCoord1);
    
    vec2 warpCoord2 = vec2(shiftedX * 0.85 * uScale - pace * 0.15 + seed + warp1 * 0.35, y * 0.7 + pace * 0.18);
    float warp2 = snoise(warpCoord2);

    float wave = snoise(vec2(shiftedX * 0.5 * uScale + (warp1 + warp2) * 0.3 - pace * 0.2 + seed, pace * 0.22 - seed)) * 0.65
      + snoise(vec2(shiftedX * 1.0 * uScale + warp2 * 0.35 + pace * 0.25 - seed, pace * 0.3 + seed * 0.5)) * 0.35;
    
    // Aurora curtain height spanning all the way across the full width
    float hem = uHeight + layer * 0.08 + breath + wave * 0.16 * uAmplitude;
    hem = mix(-0.25, hem, uReveal);

    // Refined falloff: slightly crisper edge definition and reduced softness
    float soft = (0.025 + uBlend * 0.06) * (1.0 + layer * 0.45);
    float rise = hem - y;
    float low = -soft - uGlow * 0.03;
    float high = 0.065 + soft * 0.25; // Crisp, defined luminous curtain edge
    float body = pow(smootherstep(low, high, rise), 1.1 + uGlow * 0.12);
    
    // Silk drape folds with slightly crisper dimensional sheen
    float fold1 = snoise(vec2(shiftedX * 0.9 * uScale - pace * 0.15 + seed * 2.0, y * 0.48 + pace * 0.18 + warp1 * 0.35));
    float fold2 = snoise(vec2(shiftedX * 1.6 * uScale + pace * 0.12 - seed, y * 0.6 - pace * 0.14));
    float silkSheen = 0.68 + 0.32 * fold1 + 0.20 * (1.0 - abs(fold2));
    float lobes = clamp(silkSheen, 0.0, 1.0);
    
    float layerDiv = max(layer, 0.001);
    float alpha = body * lobes * (layer < 0.5 ? 1.0 : 0.38 / layerDiv);
    alpha = clamp(alpha, 0.0, 1.0);

    vec3 tint = ramp(shiftedU + 0.06 * sin(pace * 0.22 + layer * 2.3 + warp2 * 0.3) + layer * 0.08 + max(rise, 0.0) * 0.04);
    glow = 1.0 - (1.0 - glow) * (1.0 - tint * alpha);
    cover = 1.0 - (1.0 - cover) * (1.0 - alpha);
  }

  float fade = smootherstep(0.0, 0.7, uReveal) * uOpacity;
  float strength = clamp(uBrightness, 0.0, 2.0);
  glow *= fade * min(strength, 1.0);
  cover *= fade * min(strength, 1.0);
  glow = 1.0 - pow(1.0 - glow, vec3(max(strength, 1.0)));
  float dither = (hash(frag) - 0.5) / 255.0;

  if (uLightMode > 0.5) {
    // Clean, luminous light mode: zero muddy halos, blends seamlessly into light background
    vec3 tint = cover > 0.001 ? glow / cover : ramp(shiftedU);
    float alpha = clamp(cover * fade * 0.85, 0.0, 1.0);
    outColor = vec4(tint + dither, alpha);
    return;
  }
  float finalAlpha = clamp(max(cover, max(glow.r, max(glow.g, glow.b))) * 0.95 + dither, 0.0, 1.0);
  outColor = vec4(glow + dither, finalAlpha);
}`;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const toOklch = (rgb: number[]): [number, number, number] => {
  const [r, g, b] = rgb.map(c => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const lab = [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  ];
  return [lab[0], Math.hypot(lab[1], lab[2]), Math.atan2(lab[2], lab[1])];
};

const unwrapHues = (stops: [number, number, number][]): [number, number, number][] => {
  const known = stops.findIndex(stop => stop[1] > 0.02);
  const anchor = known === -1 ? 0 : stops[known][2];
  let previous = anchor;
  return stops.map(stop => {
    let hue = stop[1] > 0.02 ? stop[2] : previous;
    while (hue - previous > Math.PI) hue -= Math.PI * 2;
    while (hue - previous < -Math.PI) hue += Math.PI * 2;
    previous = hue;
    return [stop[0], stop[1], hue];
  });
};

const parseColor = (value: string): number[] => {
  if (value.startsWith('#')) {
    let hex = value.slice(1);
    if (hex.length === 3) {
      hex = hex.split('').map(c => c + c).join('');
    }
    if (hex.length === 6) {
      const num = parseInt(hex, 16);
      return [(num >> 16) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
    }
  }
  return [0.32, 0.15, 1.0];
};

const compile = (gl: WebGL2RenderingContext, type: number, source: string) => {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  console.error("Aurora shader compile error:", gl.getShaderInfoLog(shader));
  gl.deleteShader(shader);
  return null;
};

const link = (gl: WebGL2RenderingContext) => {
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  const program = gl.createProgram();
  if (!vertex || !fragment || !program) return null;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.bindAttribLocation(program, 0, 'aPosition');
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error("Aurora program link error:", gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }
  
  const getLoc = (name: string) => gl.getUniformLocation(program, name);
  const uniforms: Record<string, WebGLUniformLocation | null> = {
    uResolution: getLoc('uResolution'),
    uTime: getLoc('uTime'),
    uStops: getLoc('uStops[0]') || getLoc('uStops'),
    uStopCount: getLoc('uStopCount'),
    uAmplitude: getLoc('uAmplitude'),
    uBlend: getLoc('uBlend'),
    uHeight: getLoc('uHeight'),
    uScale: getLoc('uScale'),
    uGlow: getLoc('uGlow'),
    uBrightness: getLoc('uBrightness'),
    uLayers: getLoc('uLayers'),
    uFlip: getLoc('uFlip'),
    uReveal: getLoc('uReveal'),
    uOpacity: getLoc('uOpacity'),
    uLightMode: getLoc('uLightMode'),
  };
  return { program, uniforms };
};

export interface AuroraProps {
  colorStops?: string[];
  amplitude?: number;
  blend?: number;
  speed?: number;
  time?: number;
  height?: number;
  scale?: number;
  glow?: number;
  brightness?: number;
  layers?: number;
  direction?: 'top' | 'bottom';
  mouseInteraction?: boolean;
  intro?: boolean;
  opacity?: number;
  lightMode?: boolean;
  paused?: boolean;
  dpr?: number;
  className?: string;
  style?: React.CSSProperties;
}

const Aurora: React.FC<AuroraProps> = ({
  colorStops = ['#5227FF', '#7cff67', '#5227FF'],
  amplitude = 1,
  blend = 0.5,
  speed = 1,
  time,
  height = 0.45,
  scale = 1,
  glow = 0.6,
  brightness = 1,
  layers = 2,
  direction = 'top',
  mouseInteraction = true,
  intro = false,
  opacity = 1,
  lightMode = false,
  paused = false,
  dpr,
  className = '',
  style
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wakeRef = useRef<(() => void) | null>(null);
  const stops = (Array.isArray(colorStops) ? colorStops : []).filter(Boolean).map(String).slice(0, MAX_STOPS);
  const settings = {
    stops: stops.length >= 2 ? stops : stops.length === 1 ? [stops[0], stops[0]] : ['#5227FF', '#7cff67'],
    amplitude: Math.max(0, amplitude),
    blend: clamp(blend, 0, 1),
    speed,
    time,
    height: clamp(height, 0, 1),
    scale: Math.max(0.1, scale),
    glow: Math.max(0, glow),
    brightness: Math.max(0, brightness),
    layers: clamp(Math.round(layers), 1, MAX_LAYERS),
    flip: direction === 'bottom' ? 1 : 0,
    mouseInteraction,
    intro,
    opacity: clamp(opacity, 0, 1),
    lightMode,
    paused,
    dpr
  };
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return undefined;

    const gl = canvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: false,
      antialias: true,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance'
    }) as WebGL2RenderingContext | null;
    
    if (!gl) {
      console.warn("WebGL2 not available for Aurora");
      return undefined;
    }

    const program = link(gl);
    if (!program) return undefined;
    const u = program.uniforms;

    const buffer = gl.createBuffer();
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const palette = new Float32Array(MAX_STOPS * 3);

    let cachedKey = '';
    const updatePalette = (curStops: string[]) => {
      const key = curStops.join('-');
      if (key === cachedKey) return;
      cachedKey = key;
      unwrapHues(curStops.map(value => toOklch(parseColor(value)))).forEach((stop, index) => palette.set(stop, index * 3));
    };

    const pointer = {
      lastX: 0,
      lastY: 0,
      lastTime: 0,
      surge: 0
    };

    const state = {
      clock: 0
    };
    
    let raf = 0;
    let last = 0;

    const render = () => {
      const s = settingsRef.current;
      updatePalette(s.stops);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(program.program);
      gl.bindVertexArray(vao);
      if (u.uResolution) gl.uniform2f(u.uResolution, canvas.width, canvas.height);
      
      const currentTime = s.time !== undefined ? s.time * s.speed : state.clock;
      if (u.uTime) gl.uniform1f(u.uTime, currentTime);

      if (u.uStops) gl.uniform3fv(u.uStops, palette);
      if (u.uStopCount) gl.uniform1i(u.uStopCount, s.stops.length);
      if (u.uAmplitude) gl.uniform1f(u.uAmplitude, s.amplitude);
      if (u.uBlend) gl.uniform1f(u.uBlend, s.blend);
      if (u.uHeight) gl.uniform1f(u.uHeight, s.height);
      if (u.uScale) gl.uniform1f(u.uScale, s.scale);
      if (u.uGlow) gl.uniform1f(u.uGlow, s.glow);
      if (u.uBrightness) gl.uniform1f(u.uBrightness, s.brightness);
      if (u.uLayers) gl.uniform1i(u.uLayers, s.layers);
      if (u.uFlip) gl.uniform1f(u.uFlip, s.flip);
      if (u.uReveal) gl.uniform1f(u.uReveal, 1.0);
      if (u.uOpacity) gl.uniform1f(u.uOpacity, s.opacity);
      if (u.uLightMode) gl.uniform1f(u.uLightMode, s.lightMode ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const frame = (now: number) => {
      raf = 0;
      if (document.hidden) return;
      const s = settingsRef.current;
      
      const dt = last ? clamp((now - last) / 1000, 0.0005, 0.05) : 1 / 60;
      last = now;

      if (s.paused) {
        last = 0;
        return;
      }

      pointer.surge = Math.max(0, pointer.surge - dt * 2.0);
      const speedMultiplier = 1.0 + pointer.surge * 0.25;
      
      state.clock += dt * s.speed * speedMultiplier;

      render();
      raf = requestAnimationFrame(frame);
    };

    const wake = () => {
      if (!raf && !document.hidden) {
        raf = requestAnimationFrame(frame);
      }
    };

    const resize = () => {
      const s = settingsRef.current;
      const width = Math.max(1, container.clientWidth);
      const height = Math.max(1, container.clientHeight);
      // High-definition render resolution (up to 2.0x DPR)
      const ratio = Math.min(s.dpr || window.devicePixelRatio || 1, 2.0);
      canvas.width = Math.max(1, Math.round(width * ratio));
      canvas.height = Math.max(1, Math.round(height * ratio));
      render();
      wake();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && settingsRef.current.mouseInteraction) {
        const currentX = event.clientX;
        const currentY = event.clientY;

        const now = performance.now();
        if (pointer.lastTime > 0) {
          const dtMove = Math.max(0.005, (now - pointer.lastTime) / 1000);
          const dist = Math.hypot(currentX - pointer.lastX, currentY - pointer.lastY);
          const speedPx = dist / dtMove;
          const instantSurge = Math.min(speedPx / 600, 1.0);
          pointer.surge = Math.max(pointer.surge, instantSurge);
        }
        pointer.lastX = currentX;
        pointer.lastY = currentY;
        pointer.lastTime = now;
      }

      const s = settingsRef.current;
      if (!s.paused) wake();
    };

    const onVisibility = () => {
      last = 0;
      if (!document.hidden && !settingsRef.current.paused) wake();
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerMove, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    
    resize();
    wake();

    let lastDpr = settingsRef.current.dpr;
    wakeRef.current = () => {
      const s = settingsRef.current;
      if (s.dpr !== lastDpr) {
        lastDpr = s.dpr;
        resize();
        return;
      }
      wake();
    };

    return () => {
      cancelAnimationFrame(raf);
      wakeRef.current = null;
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerMove);
      document.removeEventListener('visibilitychange', onVisibility);
      gl.deleteProgram(program.program);
      gl.deleteBuffer(buffer);
      gl.deleteVertexArray(vao);
    };
  }, []);

  useEffect(() => {
    wakeRef.current?.();
  }, [paused]);

  return (
    <div ref={containerRef} className={`aurora-container${className ? ` ${className}` : ''}`} style={style}>
      <canvas ref={canvasRef} className="aurora-canvas" aria-hidden="true" />
    </div>
  );
};

export default Aurora;
