function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  s /= 100;
  l /= 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) =>
    l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [
    Math.round(255 * f(0)),
    Math.round(255 * f(8)),
    Math.round(255 * f(4))
  ];
}

function rgbToHex(r: number, g: number, b: number): string {
  return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

// Precalculate 360 steps of the rainbow cycle (hue 0 to 359, saturation 85%, lightness 55%)
export const RAINBOW_RGB_STEPS: [number, number, number][] = Array.from({ length: 360 }, (_, hue) => 
  hslToRgb(hue, 85, 55)
);

export const RAINBOW_HEX_STEPS: string[] = RAINBOW_RGB_STEPS.map(([r, g, b]) => 
  rgbToHex(r, g, b)
);

/**
 * Gets the pre-calculated colors for a given fractional hue using linear interpolation.
 * Completely eliminates stepped jumps for perfectly smooth 120Hz/240Hz animation frames.
 */
export function getPrecalculatedColors(hue: number): { rgb: [number, number, number]; hex: string } {
  // Normalize hue to [0, 360) range
  let h = hue % 360;
  if (h < 0) h += 360;
  
  const idx1 = Math.floor(h);
  const idx2 = (idx1 + 1) % 360;
  const f = h - idx1; // Fractional part between 0.0 and 1.0
  
  const rgb1 = RAINBOW_RGB_STEPS[idx1];
  const rgb2 = RAINBOW_RGB_STEPS[idx2];
  
  // Linear interpolation of R, G, B channels
  const r = Math.round(rgb1[0] + (rgb2[0] - rgb1[0]) * f);
  const g = Math.round(rgb1[1] + (rgb2[1] - rgb1[1]) * f);
  const b = Math.round(rgb1[2] + (rgb2[2] - rgb1[2]) * f);
  
  return {
    rgb: [r, g, b],
    hex: rgbToHex(r, g, b)
  };
}
