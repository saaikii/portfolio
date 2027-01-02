import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";

interface HeroNewJeansSpritesProps {
  visible: boolean;
  isDarkMode: boolean;
  isDancing?: boolean;
  paused?: boolean;
}

type TurnLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
type TurnFrameName =
  | `turnL${TurnLevel}`
  | `turnL${TurnLevel}Blink`
  | `turnR${TurnLevel}`
  | `turnR${TurnLevel}Blink`
  | "turnL2Happy"
  | "turnL4Happy"
  | "turnL6Happy"
  | "turnL8Happy"
  | "turnR2Happy"
  | "turnR4Happy"
  | "turnR6Happy"
  | "turnR8Happy";

type MainFrameName =
  | "idle1"
  | "idle1Blink"
  | "idleFolded1"
  | "idleFolded1Blink"
  | "happy"
  | TurnFrameName
  | "flyL1"
  | "flyL2"
  | "flyL3"
  | "flyL4"
  | "flyR1"
  | "flyR2"
  | "flyR3"
  | "flyR4"
  | "dance1"
  | "dance2"
  | "dance3"
  | "dance4";

interface MemberSpec {
  id: "haerin" | "danielle" | "minji" | "hyein" | "hanni";
  name: string;
  accentHex: string;
  pastelHex: string;
  skinHex: string;
  skinShadowHex: string;
  hairHex: string;
  hairSheenHex: string;
  hairShadeHex: string;
  irisHex: string;
  irisLightHex: string;
  dressHex: string;
  dressShadeHex: string;
  baseFacing: 1 | -1;
  entrySide: "left" | "right";
  entryDelayMs: number;
  desktopSlotRatio: number;
  mobileSlotRatio: number;
  quotes: string[];
}

const GRID_WIDTH = 72;
const GRID_HEIGHT = 64;

// 72x64 High-Detail Pixelated NJ x PPG Palette Legend:
// O = crisp cartoon ink outline, E = jet-black pupils/brows/lashes/dress-belt/shoes,
// e = crisp white eye sparkle, W = bright white sclera / tights / shoe strap shine,
// K = warm PPG skin, d = subtle skin shadow, m = coral-pink open tongue,
// H = hair base color, h = hair highlight sheen, s = hair depth shadow,
// I = PPG colored eye iris, l = luminous iris highlight rim,
// A = PPG dress color, a = dress hem shade,
// Y = sunny yellow clip, T = warm tangerine clip, R = bright magenta-pink clip, B = sky-blue clip, P = lavender butterfly clip
const MEMBERS: MemberSpec[] = [
  {
    id: "haerin",
    name: "Haerin",
    accentHex: "#42BD30",
    pastelHex: "#86efac",
    skinHex: "#ffe1c6",
    skinShadowHex: "#eab996",
    hairHex: "#f28a14",
    hairSheenHex: "#ffb648",
    hairShadeHex: "#c45d05",
    irisHex: "#42ba2c",
    irisLightHex: "#82e86e",
    dressHex: "#42ba2c",
    dressShadeHex: "#268a18",
    baseFacing: 1,
    entrySide: "left",
    entryDelayMs: 80,
    desktopSlotRatio: 0.09,
    mobileSlotRatio: 0.12,
    quotes: ["Mew~", "Cool~"],
  },
  {
    id: "hanni",
    name: "Hanni",
    accentHex: "#F25BA6",
    pastelHex: "#f9a8d4",
    skinHex: "#ffe1c6",
    skinShadowHex: "#eab996",
    hairHex: "#8c107b",
    hairSheenHex: "#c83db5",
    hairShadeHex: "#5d0652",
    irisHex: "#f25ba6",
    irisLightHex: "#ff99cc",
    dressHex: "#f25ba6",
    dressShadeHex: "#c62b77",
    baseFacing: -1,
    entrySide: "right",
    entryDelayMs: 320,
    desktopSlotRatio: 0.2,
    mobileSlotRatio: 0.31,
    quotes: ["OMG!", "Bunnies!"],
  },
  {
    id: "minji",
    name: "Minji",
    accentHex: "#2B6CE6",
    pastelHex: "#93c5fd",
    skinHex: "#ffe1c6",
    skinShadowHex: "#eab996",
    hairHex: "#1a1718",
    hairSheenHex: "#3e3a3e",
    hairShadeHex: "#0b0a0c",
    irisHex: "#2b6ce6",
    irisLightHex: "#7bb2ff",
    dressHex: "#2b6ce6",
    dressShadeHex: "#1b4ab5",
    baseFacing: 1,
    entrySide: "left",
    entryDelayMs: 360,
    desktopSlotRatio: 0.31,
    mobileSlotRatio: 0.5,
    quotes: ["Attention!", "Blue~"],
  },
  {
    id: "danielle",
    name: "Danielle",
    accentHex: "#F0CC1A",
    pastelHex: "#fef08a",
    skinHex: "#ffe1c6",
    skinShadowHex: "#eab996",
    hairHex: "#18181e",
    hairSheenHex: "#434452",
    hairShadeHex: "#0b0b0e",
    irisHex: "#f0cc1a",
    irisLightHex: "#fef08a",
    dressHex: "#f0cc1a",
    dressShadeHex: "#c49608",
    baseFacing: 1,
    entrySide: "left",
    entryDelayMs: 220,
    desktopSlotRatio: 0.42,
    mobileSlotRatio: 0.69,
    quotes: ["Super Shy~", "Sunshine!"],
  },
  {
    id: "hyein",
    name: "Hyein",
    accentHex: "#A16EE0",
    pastelHex: "#d8b4fe",
    skinHex: "#ffe1c6",
    skinShadowHex: "#eab996",
    hairHex: "#e84817",
    hairSheenHex: "#ff7b4a",
    hairShadeHex: "#b52a08",
    irisHex: "#a16ee0",
    irisLightHex: "#d1b3ff",
    dressHex: "#a16ee0",
    dressShadeHex: "#7742bd",
    baseFacing: -1,
    entrySide: "right",
    entryDelayMs: 180,
    desktopSlotRatio: 0.53,
    mobileSlotRatio: 0.88,
    quotes: ["Ditto!", "Hype Boy!"],
  },
];

// Friendly member-to-member encounter lines
const DUO_EXCHANGES: Record<string, [string, string][]> = {
  "haerin-minji": [
    ["Minji~", "Haerin!"],
    ["Mew~", "Cute!"],
  ],
  "danielle-hanni": [
    ["Sunshine!", "OMG!"],
    ["Hi Hanni~", "Dani!"],
  ],
  "haerin-hyein": [
    ["Maknae~", "Unnie!"],
    ["Mew~", "Cute~"],
  ],
  "danielle-haerin": [
    ["Kitty!", "Mew~"],
    ["Hi Haerin!", "Cool~"],
  ],
  "hanni-minji": [
    ["Breadz!", "Hehe~"],
    ["Hey Hanni!", "Minji!"],
  ],
  "hyein-minji": [
    ["Ditto~", "Hype!"],
    ["Hey Hyein!", "Minji~"],
  ],
};

const GENERIC_ENCOUNTER_LINES: [string, string][] = [
  ["Hey~", "Hi!"],
  ["Bunnies!", "OMG!"],
  ["Cute~", "Hehe~"],
  ["Vibe~", "Yeah!"],
  ["Power!", "Yay!"],
];

function getMemberEncounterPair(idA: MemberSpec["id"], idB: MemberSpec["id"]): [string, string] {
  const key = [idA, idB].sort().join("-");
  const list = DUO_EXCHANGES[key] ?? GENERIC_ENCOUNTER_LINES;
  return list[Math.floor(Math.random() * list.length)];
}

const FLY_R_CYCLE: MainFrameName[] = ["flyR1", "flyR2", "flyR3", "flyR4"];
const FLY_L_CYCLE: MainFrameName[] = ["flyL1", "flyL2", "flyL3", "flyL4"];
const DANCE_CYCLE: MainFrameName[] = ["dance1", "dance2", "dance3", "dance4"];

const IDLE_POSES_BY_MEMBER: Record<MemberSpec["id"], MainFrameName[]> = {
  haerin: ["idle1"],
  hanni: ["idle1"],
  minji: ["idle1"],
  danielle: ["idle1"],
  hyein: ["idle1"],
};

const BUNNY_ICON_GRID = [
  ".O.O.",
  ".O.O.",
  "OOOOO",
  "OWOWO",
  "OOOOO",
  ".OOO.",
];

const HEART_GRID = [
  ".OO.OO.",
  "OAAOAAO",
  "OAAAAAO",
  ".OAAAO.",
  "..OAO..",
  "...O...",
];

const NOTE_SINGLE_GRID = [
  "..AAA",
  "..A.A",
  "..A..",
  "AAA..",
  "AAA..",
  ".A...",
];

const NOTE_DOUBLE_GRID = [
  "..AAAAA",
  "..A...A",
  "..A...A",
  "AAA.AAA",
  "AAA.AAA",
  ".A...A.",
];

class PixelGrid {
  readonly w: number;
  readonly h: number;
  readonly data: string[];

  constructor(w = GRID_WIDTH, h = GRID_HEIGHT) {
    this.w = w;
    this.h = h;
    this.data = new Array(w * h).fill(".");
  }

  get(x: number, y: number): string {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || ix >= this.w || iy < 0 || iy >= this.h) return ".";
    return this.data[iy * this.w + ix];
  }

  set(x: number, y: number, ch: string): void {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || ix >= this.w || iy < 0 || iy >= this.h) return;
    this.data[iy * this.w + ix] = ch;
  }

  fillEllipse(cx: number, cy: number, rx: number, ry: number, ch: string): void {
    const minX = Math.max(0, Math.floor(cx - rx - 1));
    const maxX = Math.min(this.w - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1));
    const maxY = Math.min(this.h - 1, Math.ceil(cy + ry + 1));
    const invRx2 = 1 / (rx * rx);
    const invRy2 = 1 / (ry * ry);
    for (let y = minY; y <= maxY; y++) {
      const dy = y - cy;
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx;
        if (dx * dx * invRx2 + dy * dy * invRy2 <= 1.0) {
          this.data[y * this.w + x] = ch;
        }
      }
    }
  }

  fillEllipseClipped(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    ch: string,
    allowed: Set<string>
  ): void {
    const minX = Math.max(0, Math.floor(cx - rx - 1));
    const maxX = Math.min(this.w - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1));
    const maxY = Math.min(this.h - 1, Math.ceil(cy + ry + 1));
    const invRx2 = 1 / (rx * rx);
    const invRy2 = 1 / (ry * ry);
    for (let y = minY; y <= maxY; y++) {
      const dy = y - cy;
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx;
        if (dx * dx * invRx2 + dy * dy * invRy2 <= 1.0) {
          const idx = y * this.w + x;
          if (allowed.has(this.data[idx])) {
            this.data[idx] = ch;
          }
        }
      }
    }
  }

  fillCircle(cx: number, cy: number, r: number, ch: string): void {
    this.fillEllipse(cx, cy, r, r, ch);
  }

  drawStroke(
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    r: number,
    ch: string
  ): void {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(2, Math.ceil(dist * 2.5));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      if (r <= 0.55) {
        this.set(x, y, ch);
      } else {
        this.fillCircle(x, y, r, ch);
      }
    }
  }

  drawPolyline(pts: Array<[number, number, number]>, ch: string): void {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0, r0] = pts[i];
      const [x1, y1, r1] = pts[i + 1];
      const dist = Math.hypot(x1 - x0, y1 - y0);
      const steps = Math.max(2, Math.ceil(dist * 2.5));
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const x = x0 + (x1 - x0) * t;
        const y = y0 + (y1 - y0) * t;
        const r = r0 + (r1 - r0) * t;
        if (r <= 0.55) {
          this.set(x, y, ch);
        } else {
          this.fillCircle(x, y, r, ch);
        }
      }
    }
  }

  fillTriangle(
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    ch: string
  ): void {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1, x2)));
    const maxX = Math.min(this.w - 1, Math.ceil(Math.max(x0, x1, x2)));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1, y2)));
    const maxY = Math.min(this.h - 1, Math.ceil(Math.max(y0, y1, y2)));
    const area = (x1 - x0) * (y2 - y0) - (y1 - y0) * (x2 - x0);
    if (Math.abs(area) < 0.01) return;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const w0 = ((x1 - x0) * (y - y0) - (y1 - y0) * (x - x0)) * Math.sign(area);
        const w1 = ((x2 - x1) * (y - y1) - (y2 - y1) * (x - x1)) * Math.sign(area);
        const w2 = ((x0 - x2) * (y - y2) - (y0 - y2) * (x - x2)) * Math.sign(area);
        if (w0 >= -0.25 && w1 >= -0.25 && w2 >= -0.25) {
          this.data[y * this.w + x] = ch;
        }
      }
    }
  }

  outlineOpaque(outlineCh = "O"): void {
    const copy = [...this.data];
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        const idx = y * this.w + x;
        if (copy[idx] !== ".") continue;
        const hasN = y > 0 && copy[(y - 1) * this.w + x] !== ".";
        const hasS = y < this.h - 1 && copy[(y + 1) * this.w + x] !== ".";
        const hasW = x > 0 && copy[y * this.w + (x - 1)] !== ".";
        const hasE = x < this.w - 1 && copy[y * this.w + (x + 1)] !== ".";
        if (hasN || hasS || hasW || hasE) {
          this.data[idx] = outlineCh;
        }
      }
    }
  }

  compositeFrom(src: PixelGrid): void {
    for (let i = 0; i < this.data.length; i++) {
      if (src.data[i] !== ".") {
        this.data[i] = src.data[i];
      }
    }
  }

  toRows(): string[] {
    const rows: string[] = [];
    for (let y = 0; y < this.h; y++) {
      rows.push(this.data.slice(y * this.w, (y + 1) * this.w).join(""));
    }
    return rows;
  }
}

interface FramePose {
  headDx: number;
  headDy: number;
  bodyDx: number;
  bodyDy: number;
  eyeMode: "open" | "blink" | "happy";
  glance?: -1 | 0 | 1;
  armMode:
    | "down"
    | "wide"
    | "poise"
    | "folded"
    | "up"
    | "leftUp"
    | "rightUp"
    | "asymLeft"
    | "asymRight"
    | "fly";
  legMode:
    | "stand"
    | "tuck"
    | "kick"
    | "kickLeft"
    | "stepLeft"
    | "stepRight"
    | "fly1"
    | "fly2"
    | "fly3";
  isFlyPose?: boolean;
  yawAmount?: number;
}

function drawPixelButterfly(
  grid: PixelGrid,
  cx: number,
  cy: number,
  colorCh: string
): void {
  // Recognizable miniature pixel butterfly: wide scalloped upper wings + tapered lower wings + dark body core
  grid.set(cx - 2, cy - 1, colorCh);
  grid.set(cx - 1, cy - 1, colorCh);
  grid.set(cx - 2, cy, colorCh);
  grid.set(cx - 1, cy, colorCh);
  grid.set(cx - 1, cy + 1, colorCh);

  grid.set(cx + 1, cy - 1, colorCh);
  grid.set(cx + 2, cy - 1, colorCh);
  grid.set(cx + 1, cy, colorCh);
  grid.set(cx + 2, cy, colorCh);
  grid.set(cx + 1, cy + 1, colorCh);

  grid.set(cx, cy - 1, "O");
  grid.set(cx, cy, "O");
  grid.set(cx, cy + 1, "O");
}

interface FluidHairCrownSpec {
  cy: number;
  rx: number;
  ry: number;
}

const FLUID_HAIR_CROWNS: Record<MemberSpec["id"], FluidHairCrownSpec> = {
  haerin: { cy: 21.0, rx: 19.0, ry: 11.0 },
  hanni: { cy: 20.2, rx: 17.6, ry: 9.6 },
  minji: { cy: 20.6, rx: 19.2, ry: 11.0 },
  danielle: { cy: 20.2, rx: 18.5, ry: 10.2 },
  hyein: { cy: 20.4, rx: 18.6, ry: 10.2 },
};

const HANNI_TAIL_SPINE: readonly [number, number, number][] = [
  [14.5, -11.5, 3.8],
  [22.0, -12.2, 5.2],
  [27.0, -0.5, 5.3],
  [27.8, 11.5, 4.2],
  [25.5, 18.2, 2.5],
  [31.2, 21.8, 0.55],
];

const HYEIN_PONY_SPINE: readonly [number, number, number][] = [
  [-3.2, -13.8, 4.6],
  [-13.0, -16.8, 5.5],
  [-22.2, -9.8, 5.2],
  [-25.4, 2.2, 4.2],
  [-28.8, 8.6, 2.4],
  [-32.8, 7.2, 0.65],
];

function evalCatmullRom3(
  pts: readonly [number, number, number][],
  u: number
): [number, number, number] {
  const n = pts.length;
  const scaled = Math.max(0, Math.min(1, u)) * (n - 1);
  const i = Math.min(n - 2, Math.floor(scaled));
  const t = scaled - i;
  const t2 = t * t;
  const t3 = t2 * t;
  const p0 = pts[Math.max(0, i - 1)];
  const p1 = pts[i];
  const p2 = pts[i + 1];
  const p3 = pts[Math.min(n - 1, i + 2)];

  const interp = (a: number, b: number, c: number, d: number) =>
    0.5 *
    (2 * b +
      (-a + c) * t +
      (2 * a - 5 * b + 4 * c - d) * t2 +
      (-a + 3 * b - 3 * c + d) * t3);

  return [
    interp(p0[0], p1[0], p2[0], p3[0]),
    interp(p0[1], p1[1], p2[1], p3[1]),
    Math.max(0.4, interp(p0[2], p1[2], p2[2], p3[2])),
  ];
}

function buildSplineRibbonPath(
  samples: ReadonlyArray<{ x: number; y: number; r: number }>
): { poly: string; sheen: string } {
  const m = samples.length;
  const leftPts: string[] = [];
  const rightPts: string[] = [];
  const sheenPts: string[] = [];

  for (let i = 0; i < m; i++) {
    const prev = samples[Math.max(0, i - 1)];
    const cur = samples[i];
    const next = samples[Math.min(m - 1, i + 1)];
    const tx = next.x - prev.x;
    const ty = next.y - prev.y;
    const len = Math.max(0.001, Math.hypot(tx, ty));
    const nx = -ty / len;
    const ny = tx / len;

    leftPts.push(`${(cur.x + nx * cur.r).toFixed(2)} ${(cur.y + ny * cur.r).toFixed(2)}`);
    rightPts.push(`${(cur.x - nx * cur.r).toFixed(2)} ${(cur.y - ny * cur.r).toFixed(2)}`);
    if (i >= 1 && i <= Math.floor(m * 0.72)) {
      sheenPts.push(
        `${(cur.x + nx * cur.r * 0.25).toFixed(2)} ${(cur.y + ny * cur.r * 0.25).toFixed(2)}`
      );
    }
  }

  const poly = `M${leftPts[0]} L${leftPts.slice(1).join(" L")} L${rightPts.reverse().join(" L")} Z`;
  const sheen = sheenPts.length > 1 ? `M${sheenPts[0]} L${sheenPts.slice(1).join(" L")}` : "";
  return { poly, sheen };
}

interface FluidHairPathsResult {
  crownCx: number;
  crownCy: number;
  crownRx: number;
  crownRy: number;
  fillD: string;
  sheenD: string;
  clipLTransform?: string;
  clipRTransform?: string;
}

function computeFluidHairPaths(
  memberId: MemberSpec["id"],
  clock: number,
  idx: number,
  lagX: number,
  lagY = 0,
  signedYaw = 0,
  windAmt = 0,
  headOffsetX = 0,
  headOffsetY = 0,
  signedWindX = 0
): FluidHairPathsResult {
  const crown = FLUID_HAIR_CROWNS[memberId];
  const yawClamped = Math.max(-1, Math.min(1, signedYaw));
  const absY = Math.abs(yawClamped);
  const sYaw = absY * absY * (3 - 2 * absY);
  const turnDir = absY < 0.01 ? 1 : yawClamped >= 0 ? 1 : -1;
  const yawTurnPull = -Math.sin(yawClamped * Math.PI * 0.5);
  const wind = Math.max(0, Math.min(1.1, windAmt));
  const windPull = -Math.max(-1.1, Math.min(1.1, signedWindX));

  const hx = 35.5 + headOffsetX;
  const hy = 25.0 + headOffsetY;
  // Slightly narrow and align crown skull smoothly as head turns toward sideways profile
  const crownCx = hx - Math.sin(yawClamped * Math.PI * 0.5) * 0.7;
  const crownCy = 25.0 - (25.0 - crown.cy) + headOffsetY;
  const crownRx = crown.rx * (1 - sYaw * 0.21);
  const crownRy = crown.ry;

  const p = idx * 1.45;
  const lagPushX = lagX * 1.2;
  const lagPushY = lagY * 0.95;

  // Monotonic `clock` (rt.hairPhase) already carries smooth speed integration so deceleration never scrubs wave phase backward
  const clothWave = (u: number, phaseOff = 0, freqMul = 1, ampMul = 1): number => {
    const env = u * u * 0.84 + u * 0.16;
    const ampScale = 1 + wind * 0.35;
    const primary = Math.sin(clock * 2.45 * freqMul - u * 2.75 + p + phaseOff) * 2.05;
    const secondary = Math.sin(clock * 1.18 * freqMul - u * 1.7 + p * 1.6 + phaseOff * 0.7) * 0.95;
    const shimmer = Math.sin(clock * 3.8 * freqMul - u * 4.2 + p * 0.8 + phaseOff) * 0.32;
    return (primary + secondary + shimmer) * env * ampMul * ampScale + lagPushX * env;
  };

  const windFlutterY = (u: number, phaseOff = 0): number => {
    const env = u * u * 0.85 + u * 0.15;
    return (
      Math.sin(clock * 3.2 - u * 2.8 + p + phaseOff) *
      (0.45 + wind * 1.35) *
      env
    );
  };

  if (memberId === "haerin") {
    const steps = 12;
    const leftPts: string[] = [];
    const rightPts: string[] = [];
    const sheenL: string[] = [];
    const sheenR: string[] = [];

    const turnShiftFactor = sYaw * 0.85;
    const flowBlend = Math.max(sYaw * 0.72, Math.min(1, wind) * 0.82);
    const getSpine = (u: number) => {
      const env = Math.pow(u, 0.94);
      const centerShift = yawTurnPull * turnShiftFactor * (1.8 + u * 5.8) + windPull * env * 10.5;
      const waveX = clothWave(u) * (1 - wind * 0.35);
      const dropY = 22.5 + headOffsetY + u * (31.0 - wind * 6.5) + windFlutterY(u) + lagPushY * env;
      const flare = Math.sin(clock * 2.1 - u * 2.3 + p) * 0.42 * (u * u * 0.8 + u * 0.2);
      const standHw = u === 0 ? Math.min(18.6, crownRx - 0.3) : 18.6 + u * 5.4 + flare;
      const flowHw = u === 0 ? crownRx - 0.4 : (crownRx - 0.4) * (1 - u * 0.24) + u * 15.2 * (1 - wind * 0.14);
      const hw = standHw + (flowHw - standHw) * flowBlend;
      return { cx: hx + centerShift + waveX, y: dropY, hw };
    };

    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const { cx, y, hw } = getSpine(u);
      leftPts.push(`${(cx - hw).toFixed(2)} ${y.toFixed(2)}`);
      rightPts.push(`${(cx + hw).toFixed(2)} ${y.toFixed(2)}`);
      if (i >= 2 && i <= 10) {
        sheenL.push(`${(cx - hw + 1.8).toFixed(2)} ${y.toFixed(2)}`);
        sheenR.push(`${(cx + hw - 1.8).toFixed(2)} ${y.toFixed(2)}`);
      }
    }

    const s1 = getSpine(1.0);
    const hemW = s1.hw * 0.92;
    const notchDepth = 2.4 - wind * 0.6;
    const tipPull = windPull * 2.2;
    const rip = (k: number) => Math.sin(clock * 2.85 - 2.6 + p + k * 0.6) * 0.38;

    const hemPts = [
      `${(s1.cx - hemW + tipPull).toFixed(2)} ${(s1.y + notchDepth * 0.5 + rip(-2)).toFixed(2)}`,
      `${(s1.cx - hemW * 0.72 + tipPull * 0.6).toFixed(2)} ${(s1.y - notchDepth * 0.55).toFixed(2)}`,
      `${(s1.cx - hemW * 0.44 + tipPull).toFixed(2)} ${(s1.y + notchDepth * 0.8 + rip(-1)).toFixed(2)}`,
      `${(s1.cx - hemW * 0.18 + tipPull * 0.6).toFixed(2)} ${(s1.y - notchDepth * 0.45).toFixed(2)}`,
      `${(s1.cx + tipPull * 0.75).toFixed(2)} ${(s1.y + notchDepth * 0.35 + rip(0)).toFixed(2)}`,
      `${(s1.cx + hemW * 0.18 + tipPull * 0.6).toFixed(2)} ${(s1.y - notchDepth * 0.45).toFixed(2)}`,
      `${(s1.cx + hemW * 0.44 + tipPull).toFixed(2)} ${(s1.y + notchDepth * 0.8 + rip(1)).toFixed(2)}`,
      `${(s1.cx + hemW * 0.72 + tipPull * 0.6).toFixed(2)} ${(s1.y - notchDepth * 0.55).toFixed(2)}`,
      `${(s1.cx + hemW + tipPull).toFixed(2)} ${(s1.y + notchDepth * 0.5 + rip(2)).toFixed(2)}`,
    ];

    const fillD = `M${leftPts[0]} L${leftPts.slice(1).join(" L")} L${hemPts.join(" L")} L${rightPts.reverse().join(" L")} Z`;
    const sheenD = `M${sheenL[0]} L${sheenL.slice(1).join(" L")} M${sheenR[0]} L${sheenR.slice(1).join(" L")}`;
    return { crownCx, crownCy, crownRx, crownRy, fillD, sheenD };
  }

  if (memberId === "minji") {
    const steps = 11;
    const leftPts: string[] = [];
    const rightPts: string[] = [];
    const sheenL: string[] = [];
    const sheenR: string[] = [];

    const turnShiftFactor = sYaw * 0.85;
    const flowBlend = Math.max(sYaw * 0.72, Math.min(1, wind) * 0.85);
    const getSpine = (u: number) => {
      const env = Math.pow(u, 0.94);
      const centerShift = yawTurnPull * turnShiftFactor * (1.8 + u * 5.6) + windPull * env * 9.8;
      const waveX = clothWave(u) * (1 - wind * 0.36);
      const dropY = 22.0 + headOffsetY + u * (25.5 - wind * 4.2) + windFlutterY(u) + lagPushY * env;
      const flare = Math.sin(clock * 2.0 - u * 2.2 + p) * 0.38 * (u * u * 0.8 + u * 0.2);
      const standHw = u === 0 ? Math.min(18.8, crownRx - 0.3) : 18.8 + u * 5.0 + flare;
      // Stay one broad, unbroken curtain when flying/turning instead of pinching thin or splitting
      const flowHw = u === 0 ? crownRx - 0.4 : (crownRx - 0.4) * (1 - u * 0.2) + u * 15.6 * (1 - wind * 0.14);
      const hw = standHw + (flowHw - standHw) * flowBlend;
      return { cx: hx + centerShift + waveX, y: dropY, hw };
    };

    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const { cx, y, hw } = getSpine(u);
      leftPts.push(`${(cx - hw).toFixed(2)} ${y.toFixed(2)}`);
      rightPts.push(`${(cx + hw).toFixed(2)} ${y.toFixed(2)}`);
      if (i >= 2 && i <= 9) {
        sheenL.push(`${(cx - hw + 1.6).toFixed(2)} ${y.toFixed(2)}`);
        sheenR.push(`${(cx + hw - 1.6).toFixed(2)} ${y.toFixed(2)}`);
      }
    }

    const s1 = getSpine(1.0);
    const hemW = s1.hw * 0.96;
    const tipReach = 3.2 - wind * 0.5;
    const valleyLift = 1.6 - wind * 0.4;
    const tipBack = windPull * 2.4;
    const tw = (k: number) => Math.sin(clock * 2.95 - 2.9 + p + k * 0.55) * (0.65 + wind * 0.4);
    const ty = (k: number) => Math.cos(clock * 2.4 - 2.4 + p + k * 0.55) * (0.3 + wind * 0.35);

    const hemPts = [
      `${(s1.cx - hemW * 0.98 + tipBack + tw(-2)).toFixed(2)} ${(s1.y + tipReach * 0.8 + ty(-2)).toFixed(2)}`,
      `${(s1.cx - hemW * 0.78 + tipBack * 0.4).toFixed(2)} ${(s1.y - valleyLift).toFixed(2)}`,
      `${(s1.cx - hemW * 0.58 + tipBack + tw(-1)).toFixed(2)} ${(s1.y + tipReach + 0.6 + ty(-1)).toFixed(2)}`,
      `${(s1.cx - hemW * 0.34 + tipBack * 0.4).toFixed(2)} ${(s1.y - valleyLift * 0.85).toFixed(2)}`,
      `${(s1.cx - hemW * 0.16 + tipBack + tw(0)).toFixed(2)} ${(s1.y + tipReach * 0.7 + ty(0)).toFixed(2)}`,
      `${(s1.cx + tipBack * 0.4).toFixed(2)} ${(s1.y - valleyLift * 0.7).toFixed(2)}`,
      `${(s1.cx + hemW * 0.16 + tipBack + tw(1)).toFixed(2)} ${(s1.y + tipReach * 0.7 + ty(1)).toFixed(2)}`,
      `${(s1.cx + hemW * 0.34 + tipBack * 0.4).toFixed(2)} ${(s1.y - valleyLift * 0.85).toFixed(2)}`,
      `${(s1.cx + hemW * 0.58 + tipBack + tw(2)).toFixed(2)} ${(s1.y + tipReach + 0.6 + ty(2)).toFixed(2)}`,
      `${(s1.cx + hemW * 0.78 + tipBack * 0.4).toFixed(2)} ${(s1.y - valleyLift).toFixed(2)}`,
      `${(s1.cx + hemW * 0.98 + tipBack + tw(3)).toFixed(2)} ${(s1.y + tipReach * 0.8 + ty(3)).toFixed(2)}`,
    ];

    const fillD = `M${leftPts[0]} L${leftPts.slice(1).join(" L")} L${hemPts.join(" L")} L${rightPts.reverse().join(" L")} Z`;
    const topSheenY = 14.4 + headOffsetY + Math.sin(clock * 1.9 + p) * 0.2;
    const sheenShift = -Math.sin(yawClamped * Math.PI * 0.5) * 0.7;
    const sheenD = `M${sheenL[0]} L${sheenL.slice(1).join(" L")} M${sheenR[0]} L${sheenR.slice(1).join(" L")} M${(hx + sheenShift - 13.0).toFixed(2)} ${topSheenY.toFixed(2)} Q${(hx + sheenShift - 9.5).toFixed(2)} ${(topSheenY - 2.2).toFixed(2)} ${(hx + sheenShift - 6.0).toFixed(2)} ${(topSheenY - 1.5).toFixed(2)} M${(hx + sheenShift + 6.0).toFixed(2)} ${(topSheenY - 1.5).toFixed(2)} Q${(hx + sheenShift + 9.5).toFixed(2)} ${(topSheenY - 2.2).toFixed(2)} ${(hx + sheenShift + 13.0).toFixed(2)} ${topSheenY.toFixed(2)}`;
    return { crownCx, crownCy, crownRx, crownRy, fillD, sheenD };
  }

  if (memberId === "hanni") {
    const polys: string[] = [];
    const sheens: string[] = [];
    let clipLTransform = "translate(18.7 12.4) translate(-36 -32)";
    let clipRTransform = "translate(52.3 12.4) translate(-36 -32)";
    const numSamples = 15;

    for (const side of [-1, 1] as const) {
      const samples: Array<{ x: number; y: number; r: number }> = [];
      const sidePhase = side * 0.55;
      const isNearTail = side * turnDir < 0;
      const rootTurnX = isNearTail ? -yawClamped * 4.2 : -yawClamped * 13.5;
      const farRaiseY = isNearTail ? 0 : -sYaw * 2.4;

      for (let i = 0; i < numSamples; i++) {
        const u = i / (numSamples - 1);
        const [lx, ly, lr] = evalCatmullRom3(HANNI_TAIL_SPINE, u);
        const env = u * u * 0.85 + u * 0.15;
        const dxWave = clothWave(u, sidePhase, 1.0, 1.08) * (1 - wind * 0.32);
        const dyWave =
          Math.cos(clock * 2.15 - u * 2.5 + p + sidePhase) *
          (0.72 + wind * 1.05) *
          env;

        const baseX = side * lx * (1 - sYaw * (isNearTail ? 0.18 : 0.42)) + rootTurnX * (1 - u * 0.25);
        const windXShift = yawTurnPull * sYaw * (2.0 + u * 6.5) + windPull * Math.pow(u, 0.88) * 26.0;
        const baseY = ly + farRaiseY * (1 - u * 0.4);
        const windYShift = -wind * (isNearTail ? 11.0 : 14.2) * Math.pow(u, 0.92);

        samples.push({
          x: hx + baseX * (1 - wind * 0.6) + windXShift + dxWave,
          y: hy + baseY + windYShift + dyWave + lagPushY * env,
          r: lr * (isNearTail ? 1 : 1 - sYaw * 0.12),
        });
      }
      const { poly, sheen } = buildSplineRibbonPath(samples);
      polys.push(poly);
      if (sheen) sheens.push(sheen);

      const anchor = samples[2];
      const clipDeg = (samples[3].x - samples[1].x) * 0.9;
      const clipScale = isNearTail ? 1.0 : 1 - sYaw * 0.18;
      const tr = `translate(${anchor.x.toFixed(2)} ${(anchor.y - 0.6).toFixed(2)}) rotate(${clipDeg.toFixed(2)}) scale(${clipScale.toFixed(3)}) translate(-36 -32)`;
      if (side === -1) clipLTransform = tr;
      else clipRTransform = tr;
    }

    return {
      crownCx,
      crownCy,
      crownRx,
      crownRy,
      fillD: polys.join(" "),
      sheenD: sheens.join(" "),
      clipLTransform,
      clipRTransform,
    };
  }

  if (memberId === "hyein") {
    const numSamples = 16;
    const samples: Array<{ x: number; y: number; r: number }> = [];
    // Smooth 3D rotation around back of skull when turning left (0 -> PI sweeps front-left -> behind -> trailing-right)
    const phi = yawClamped < 0 ? smootherstep01(-yawClamped) * Math.PI : 0;
    const sideCos = Math.cos(phi);
    const rotBlend = Math.sin(phi);

    for (let i = 0; i < numSamples; i++) {
      const u = i / (numSamples - 1);
      const [lx, ly, lr] = evalCatmullRom3(HYEIN_PONY_SPINE, u);
      const [nxPrevX, nxPrevY] = evalCatmullRom3(HYEIN_PONY_SPINE, Math.max(0, u - 0.04));
      const [nxNextX, nxNextY] = evalCatmullRom3(HYEIN_PONY_SPINE, Math.min(1, u + 0.04));
      const tx = nxNextX - nxPrevX;
      const ty = nxNextY - nxPrevY;
      const len = Math.max(0.001, Math.hypot(tx, ty));
      const nrmX = -ty / len;
      const nrmY = tx / len;

      const env = u * u * 0.86 + u * 0.14;
      const wNorm =
        (Math.sin(clock * 2.6 - u * 3.1 + p) * 2.25 +
          Math.sin(clock * 1.28 - u * 1.95 + p * 1.5) * 1.0 +
          Math.sin(clock * 3.95 - u * 4.3 + p * 0.8) * 0.35) *
        env *
        (1 + wind * 0.34);
      const dy = Math.cos(clock * 2.2 - u * 2.4 + p) * (0.55 + wind * 0.85) * env;

      const rootShift = -yawClamped * 3.6;
      const baseX = lx * sideCos + rotBlend * 3.2 * (1 - u);
      const windXShift = yawTurnPull * sYaw * (3.2 + u * 8.0) + windPull * Math.pow(u, 0.88) * 24.0;
      const windYShift = -wind * 11.0 * Math.pow(u, 1.02) - rotBlend * 1.8 * (1 - u);

      samples.push({
        x: hx + rootShift + baseX * (1 - wind * 0.62) + windXShift + nrmX * wNorm + lagPushX * env,
        y: hy + ly + windYShift + nrmY * wNorm + dy + lagPushY * env,
        r: lr,
      });
    }

    const { poly, sheen } = buildSplineRibbonPath(samples);
    const clipAnchor = samples[1];
    const clipDeg = -(samples[2].y - samples[0].y) * 1.05;
    const clipLTransform = `translate(${(clipAnchor.x + 1.0).toFixed(2)} ${(clipAnchor.y - 0.8).toFixed(2)}) rotate(${clipDeg.toFixed(2)}) translate(-36 -32)`;
    return {
      crownCx,
      crownCy,
      crownRx,
      crownRy,
      fillD: poly,
      sheenD: sheen,
      clipLTransform,
    };
  }

  // Danielle: soft 3D-projected spring-buoyant puffy twin space buns
  const theta = yawClamped * 1.12;
  const cosT = Math.cos(theta);
  const sinT = Math.sin(theta);
  const bunWaveL = Math.sin(clock * 2.45 - 0.55 + p) * 2.9 + lagPushX * 1.6;
  const bunWaveR = Math.sin(clock * 2.45 - 0.95 + p) * 2.9 + lagPushX * 1.6;
  const bunYWaveL = Math.cos(clock * 2.45 - 0.55 + p) * 0.45 + lagPushY * 0.5;
  const bunYWaveR = Math.cos(clock * 2.45 - 0.95 + p) * 0.45 + lagPushY * 0.5;

  // 3D coordinates relative to skull center (x = ±15.8, z = -2.2 behind mid-crown)
  const bunAnchor = hx - Math.sin(yawClamped * Math.PI * 0.5) * 0.7;
  const projLX = bunAnchor + (-15.4 * cosT - 2.2 * sinT);
  const projRX = bunAnchor + (15.4 * cosT - 2.2 * sinT);
  const scaleL = turnDir > 0 ? 1.0 : 1 - sYaw * 0.24;
  const scaleR = turnDir < 0 ? 1.0 : 1 - sYaw * 0.24;
  const bunBaseY = 14.5 + headOffsetY;

  return {
    crownCx,
    crownCy,
    crownRx,
    crownRy,
    fillD: "",
    sheenD: "",
    clipLTransform: `translate(${(projLX - 19.7 + 21.5 + lagPushX * 0.35).toFixed(2)} ${(bunBaseY + bunYWaveL).toFixed(2)}) rotate(${bunWaveL.toFixed(2)}) scale(${scaleL.toFixed(3)}) translate(-21.5 -14.5)`,
    clipRTransform: `translate(${(projRX - 51.3 + 49.5 + lagPushX * 0.35).toFixed(2)} ${(bunBaseY + bunYWaveR).toFixed(2)}) rotate(${bunWaveR.toFixed(2)}) scale(${scaleR.toFixed(3)}) translate(-49.5 -14.5)`,
  };
}

function buildFluidHairAccessories(
  memberId: MemberSpec["id"]
): { leftGrid: string[] | null; rightGrid: string[] | null } {
  if (memberId === "hanni") {
    const left = new PixelGrid();
    drawPixelButterfly(left, 36, 32, "Y");
    drawPixelButterfly(left, 36 - 3.8, 32 + 2.8, "R");
    drawPixelButterfly(left, 36 + 2.2, 32 + 3.4, "T");
    left.outlineOpaque("O");

    const right = new PixelGrid();
    drawPixelButterfly(right, 36, 32, "R");
    drawPixelButterfly(right, 36 + 3.8, 32 + 2.8, "Y");
    drawPixelButterfly(right, 36 - 2.2, 32 + 3.4, "T");
    right.outlineOpaque("O");
    return { leftGrid: left.toRows(), rightGrid: right.toRows() };
  }

  if (memberId === "hyein") {
    const left = new PixelGrid();
    drawPixelButterfly(left, 36, 32, "B");
    left.outlineOpaque("O");
    return { leftGrid: left.toRows(), rightGrid: null };
  }

  if (memberId === "danielle") {
    const hx = 35.5;
    const hy = 25.0;
    const left = new PixelGrid();
    const lx = hx - 15.8;
    const by = hy - 12.2;
    left.fillCircle(lx, by, 5.6, "H");
    left.fillCircle(lx - 1.8, by - 3.6, 3.8, "H");
    left.fillCircle(lx - 4.8, by + 0.4, 3.6, "H");
    left.drawStroke(lx - 1.4, by - 4.0, lx + 2.0, by - 3.8, 0.85, "h");
    left.drawStroke(lx - 3.8, by - 1.2, lx - 5.2, by + 1.2, 0.65, "h");
    left.outlineOpaque("O");

    const right = new PixelGrid();
    const rx = hx + 15.8;
    right.fillCircle(rx, by, 5.6, "H");
    right.fillCircle(rx + 1.8, by - 3.6, 3.8, "H");
    right.fillCircle(rx + 4.8, by + 0.4, 3.6, "H");
    right.drawStroke(rx - 1.6, by - 3.8, rx + 1.8, by - 4.0, 0.85, "h");
    right.drawStroke(rx + 3.8, by - 1.2, rx + 5.2, by + 1.2, 0.65, "h");
    right.outlineOpaque("O");

    return { leftGrid: left.toRows(), rightGrid: right.toRows() };
  }

  return { leftGrid: null, rightGrid: null };
}

function drawBodyLayer(
  memberId: MemberSpec["id"],
  bx: number,
  by: number,
  pose: FramePose
): PixelGrid {
  const g = new PixelGrid();
  const isFly = pose.armMode === "fly";
  const signedYaw = pose.yawAmount ?? 0;
  const yYaw = Math.abs(signedYaw);
  const dir: 1 | -1 = signedYaw >= 0 ? 1 : -1;

  if (isFly) {
    // Streamlined Powerpuff superhero flight pose with clean ~24deg rigid forward body angle (signed dir-facing)
    const dx = bx;
    const dy = by;
    const flutter = pose.legMode === "fly2" ? 0.9 : pose.legMode === "fly3" ? -0.9 : 0;

    // 1. Trailing far leg extended back along flight vector
    g.drawPolyline(
      [
        [dx - dir * 5.8, dy + 22.0, 1.9],
        [dx - dir * 13.6, dy + 25.0 + flutter, 1.95],
        [dx - dir * 20.6, dy + 27.6 + flutter, 1.85],
      ],
      "W"
    );
    g.fillEllipse(dx - dir * 22.6, dy + 28.4 + flutter, 2.9, 2.1, "E");
    g.set(dx - dir * 21.4, dy + 27.0 + flutter, "W");
    g.set(dx - dir * 20.4, dy + 27.0 + flutter, "W");

    // 2. Far back arm swept neatly behind waist
    g.drawPolyline(
      [
        [dx - dir * 3.6, dy + 14.8, 2.05],
        [dx - dir * 11.4, dy + 18.4 - flutter * 0.4, 2.25],
      ],
      "K"
    );

    // 3. Front tucked near leg bent gracefully under dress
    const kneeLift = pose.legMode === "fly3" ? -1.1 : 0;
    g.drawPolyline(
      [
        [dx - dir * 1.2, dy + 22.0, 1.95],
        [dx + dir * 3.4, dy + 24.4 + kneeLift, 2.05],
        [dx - dir * 0.6, dy + 28.6 + kneeLift, 1.9],
      ],
      "W"
    );
    // Forward-pointed Mary-Jane shoe silhouette
    g.fillEllipse(dx + dir * 0.4, dy + 29.5 + kneeLift, 3.1, 2.1, "E");
    g.set(dx + dir * 0.8, dy + 28.0 + kneeLift, "W");
    g.set(dx + dir * 1.8, dy + 28.0 + kneeLift, "W");

    // 4. Crisp rigid-rotated A-line dress torso (~24deg aerodynamic forward lean)
    const cosF = 0.914;
    const sinF = 0.407 * dir;
    const waistCx = dx - dir * 1.8;
    const waistCy = dy + 17.6;
    for (let u = -5.0; u <= 5.5; u += 0.5) {
      const rowProg = (u + 5.0) / 10.5;
      const hw = 4.6 + rowProg * 2.8;
      const ch = u >= -1.2 && u <= 0.4 ? "E" : u >= 4.4 ? "a" : "A";
      for (let v = -hw; v <= hw; v += 0.5) {
        const px = waistCx + v * cosF - u * sinF;
        const py = waistCy + v * sinF + u * cosF;
        g.set(px, py, ch);
      }
    }

    g.outlineOpaque("O");

    // 5. Heroic near arm punching cleanly forward-upward (composited with crisp outline over shoulder)
    const nearArm = new PixelGrid();
    nearArm.drawPolyline(
      [
        [dx + dir * 1.8, dy + 14.6, 2.25],
        [dx + dir * 10.6, dy + 12.2, 2.4],
        [dx + dir * 14.2, dy + 11.2, 2.5],
      ],
      "K"
    );
    nearArm.outlineOpaque("O");
    g.compositeFrom(nearArm);
    return g;
  }

  // Smooth continuous 3D turned body (0.04 .. 0.94 in either direction) with banked lean, tucked/trailing legs, and swept arms cleanly behind dress shoulders
  if (yYaw > 0.04) {
    const sYaw = yYaw * yYaw * (3 - 2 * yYaw);
    const legBend = smootherstep01((yYaw - 0.12) / 0.62);
    const armBlend = smootherstep01((yYaw - 0.08) / 0.64);
    const torsoWScale = 1 - sYaw * 0.38;
    const chestCx = bx - signedYaw * 0.8;
    const isFolded = pose.armMode === "folded";

    // Gradual forward lean angle (0deg front -> ~18deg at yYaw=0.92) for seamless transition into 24deg flight
    const bankRad = 0.32 * sYaw * dir;
    const cosB = Math.cos(bankRad);
    const sinB = Math.sin(bankRad);

    // Layer 1: Far leg (+dir -> sweeps back-downward) & Near leg (-dir -> bends forward-upward under skirt)
    const farLeg = new PixelGrid();
    const farHipX = chestCx + dir * (3.8 * (1 - sYaw * 0.85)) - dir * 2.2 * legBend;
    const farHipY = by + 23.6 - 0.9 * legBend;
    const farKneeX = chestCx + dir * (3.8 * (1 - sYaw * 0.92)) - dir * 6.8 * legBend;
    const farKneeY = by + 27.6 - 1.4 * legBend;
    const farAnkleX = chestCx + dir * (3.8 * (1 - sYaw * 0.95)) - dir * 11.2 * legBend;
    const farAnkleY = by + 31.8 - 2.4 * legBend;
    farLeg.drawPolyline(
      [
        [farHipX, farHipY, 1.85],
        [farKneeX, farKneeY, 1.85],
        [farAnkleX, farAnkleY, 1.75],
      ],
      "W"
    );
    const farToeShift = dir * (1.2 * sYaw * (1 - legBend * 0.7) - 1.6 * legBend);
    farLeg.fillEllipse(farAnkleX + farToeShift, farAnkleY + 1.0, 2.9, 2.0, "E");
    farLeg.set(farAnkleX + farToeShift * 0.4 - dir * 0.4, farAnkleY - 0.4, "W");
    farLeg.set(farAnkleX + farToeShift * 0.4 + dir * 0.4, farAnkleY - 0.4, "W");
    farLeg.outlineOpaque("O");
    g.compositeFrom(farLeg);

    const nearLeg = new PixelGrid();
    const nearHipX = chestCx - dir * (3.8 * (1 - sYaw * 0.75)) - dir * 0.4 * legBend;
    const nearHipY = by + 23.6 - 0.8 * legBend;
    const nearKneeX = chestCx - dir * (3.8 * (1 - legBend * 1.15));
    const nearKneeY = by + 27.5 - 2.5 * legBend;
    const nearAnkleX = chestCx - dir * (3.8 * (1 - sYaw * 0.55) + 0.6 * legBend);
    const nearAnkleY = by + 31.8 - 3.2 * legBend;
    nearLeg.drawPolyline(
      [
        [nearHipX, nearHipY, 1.9],
        [nearKneeX, nearKneeY, 1.95],
        [nearAnkleX, nearAnkleY, 1.8],
      ],
      "W"
    );
    const nearToeShift = dir * (1.35 * sYaw);
    nearLeg.fillEllipse(nearAnkleX + nearToeShift, nearAnkleY + 1.0, 3.0, 2.0, "E");
    nearLeg.set(nearAnkleX + nearToeShift * 0.5 - 0.4, nearAnkleY - 0.4, "W");
    nearLeg.set(nearAnkleX + nearToeShift * 0.5 + 0.4, nearAnkleY - 0.4, "W");
    nearLeg.outlineOpaque("O");
    g.compositeFrom(nearLeg);

    // Layer 2: Far arm (+dir) & Near arm (-dir) emerging cleanly from behind dress shoulders (zero dislocated chest overlap)
    const idleHandY = 19.0;
    const idleElbowY = 17.2;
    const idleHandX = 13.4;

    if (!isFolded) {
      const farArm = new PixelGrid();
      const sX = chestCx + dir * (4.8 * (1 - sYaw * 0.56));
      const sY = by + 15.2 - 0.4 * armBlend;
      const eX = chestCx + dir * ((11.4 + (7.8 - 11.4) * armBlend) * (1 - sYaw * 0.16));
      const eY = by + idleElbowY + (13.6 - idleElbowY) * armBlend;
      const hX = chestCx + dir * (idleHandX + (10.6 - idleHandX) * armBlend * (0.75 + 0.25 * sYaw));
      const hY = by + idleHandY + (12.8 - idleHandY) * armBlend;
      farArm.drawPolyline(
        [
          [sX, sY, 2.25],
          [eX, eY, 2.4],
          [hX, hY, 2.55],
        ],
        "K"
      );
      farArm.outlineOpaque("O");
      g.compositeFrom(farArm);

      const nearArm = new PixelGrid();
      const nsX = chestCx - dir * (4.8 * (1 - sYaw * 0.48));
      const nsY = by + 15.2 - 0.3 * sYaw;
      const neX = chestCx - dir * (11.4 * (1 - sYaw * 0.48) + 2.2 * armBlend);
      const neY = by + idleElbowY + (16.8 - idleElbowY) * armBlend;
      const nhX = chestCx - dir * (idleHandX * (1 - sYaw * 0.5) + 4.4 * armBlend);
      const nhY = by + idleHandY + (18.4 - idleHandY) * armBlend;
      nearArm.drawPolyline(
        [
          [nsX, nsY, 2.25],
          [neX, neY, 2.4],
          [nhX, nhY, 2.55],
        ],
        "K"
      );
      nearArm.outlineOpaque("O");
      g.compositeFrom(nearArm);
    }

    // Layer 3: Tilted A-line dress composited over arm shoulders & leg tops with its own crisp ink outline
    const dressGrid = new PixelGrid();
    const waistCx = chestCx - dir * 0.8 * sYaw;
    const waistCy = by + 18.0 - 0.3 * sYaw;
    for (let u = -5.0; u <= 5.2; u += 0.5) {
      const rowProg = (u + 5.0) / 10.2;
      const hw = (6.0 + rowProg * 3.6) * torsoWScale;
      const ch = u >= -1.0 && u <= 0.6 ? "E" : u >= 4.2 ? "a" : "A";
      for (let v = -hw; v <= hw; v += 0.5) {
        const px = waistCx + v * cosB - u * sinB;
        const py = waistCy + v * sinB + u * cosB;
        dressGrid.set(px, py, ch);
      }
    }
    dressGrid.outlineOpaque("O");

    if (memberId === "minji" || memberId === "haerin") {
      const uTop = -5.0;
      const cOff = 2.8 * torsoWScale;
      dressGrid.set(waistCx + cOff * cosB - uTop * sinB, waistCy + cOff * sinB + uTop * cosB, "A");
      if (sYaw < 0.6) {
        dressGrid.set(waistCx - cOff * cosB - uTop * sinB, waistCy - cOff * sinB + uTop * cosB, "A");
      }
    }
    g.compositeFrom(dressGrid);

    if (isFolded) {
      const nearArm = new PixelGrid();
      nearArm.drawPolyline(
        [
          [chestCx - dir * (1.5 * (1 - sYaw)), by + 15.6, 2.15],
          [chestCx + dir * (3.4 * sYaw + 1.6), by + 16.4, 2.3],
        ],
        "K"
      );
      nearArm.outlineOpaque("O");
      const foldLineX = Math.round(chestCx + dir * 2.8 * sYaw);
      nearArm.set(foldLineX, by + 15.8, "O");
      nearArm.set(foldLineX, by + 16.8, "O");
      g.compositeFrom(nearArm);
    }
    return g;
  }

  // Front Standing / Hovering / Dancing poses
  const stepL = pose.legMode === "stepLeft" ? -1.6 : 0;
  const stepR = pose.legMode === "stepRight" ? 1.6 : 0;

  if (pose.legMode === "kick") {
    for (let row = 0; row <= 7; row++) {
      const y = by + 24.5 + row;
      for (let lx = -1.8; lx <= 1.8; lx += 1) {
        g.set(bx - 3.6 + lx, y, "W");
      }
    }
    g.fillEllipse(bx - 3.6, by + 32.8, 3.0, 2.2, "E");
    g.set(bx - 4.4, by + 31.2, "W");
    g.set(bx - 3.6, by + 31.2, "W");
    g.set(bx - 2.8, by + 31.2, "W");

    g.drawPolyline(
      [
        [bx + 3.4, by + 24.2, 1.9],
        [bx + 5.6, by + 27.0, 1.95],
        [bx + 3.2, by + 29.6, 1.85],
      ],
      "W"
    );
    g.fillEllipse(bx + 3.6, by + 30.6, 2.9, 2.1, "E");
    g.set(bx + 2.8, by + 29.1, "W");
    g.set(bx + 3.8, by + 29.1, "W");
  } else if (pose.legMode === "kickLeft") {
    for (let row = 0; row <= 7; row++) {
      const y = by + 24.5 + row;
      for (let lx = -1.8; lx <= 1.8; lx += 1) {
        g.set(bx + 3.6 + lx, y, "W");
      }
    }
    g.fillEllipse(bx + 3.6, by + 32.8, 3.0, 2.2, "E");
    g.set(bx + 2.8, by + 31.2, "W");
    g.set(bx + 3.6, by + 31.2, "W");
    g.set(bx + 4.4, by + 31.2, "W");

    g.drawPolyline(
      [
        [bx - 3.4, by + 24.2, 1.9],
        [bx - 5.6, by + 27.0, 1.95],
        [bx - 3.2, by + 29.6, 1.85],
      ],
      "W"
    );
    g.fillEllipse(bx - 3.6, by + 30.6, 2.9, 2.1, "E");
    g.set(bx - 3.8, by + 29.1, "W");
    g.set(bx - 2.8, by + 29.1, "W");
  } else if (pose.legMode === "tuck") {
    for (const side of [-1, 1] as const) {
      g.drawPolyline(
        [
          [bx + side * 3.5, by + 24.2, 1.9],
          [bx + side * 4.4, by + 27.2, 1.9],
          [bx + side * 3.4, by + 29.8, 1.85],
        ],
        "W"
      );
      g.fillEllipse(bx + side * 3.5, by + 31.0, 2.9, 2.1, "E");
      g.set(bx + side * 3.5 - 0.8, by + 29.5, "W");
      g.set(bx + side * 3.5, by + 29.6, "W");
      g.set(bx + side * 3.5 + 0.8, by + 29.5, "W");
    }
  } else {
    for (let row = 0; row <= 7; row++) {
      const y = by + 24.5 + row;
      for (let lx = -1.8; lx <= 1.8; lx += 1) {
        g.set(bx - 3.8 + stepL + lx, y, "W");
        g.set(bx + 3.8 + stepR + lx, y, "W");
      }
    }
    for (const side of [-1, 1] as const) {
      const sx = bx + side * 3.8 + (side < 0 ? stepL : stepR);
      g.fillEllipse(sx, by + 32.8, 3.0, 2.2, "E");
      g.set(sx - 0.8, by + 31.2, "W");
      g.set(sx, by + 31.3, "W");
      g.set(sx + 0.8, by + 31.2, "W");
    }
  }

  const drawSideArm = (side: -1 | 1, gesture: "up" | "poise" | "wide" | "down") => {
    if (gesture === "up") {
      g.drawPolyline(
        [
          [bx + side * 6.0, by + 15.0, 2.35],
          [bx + side * 12.6, by + 11.4, 2.5],
          [bx + side * 15.8, by + 8.6, 2.65],
        ],
        "K"
      );
    } else if (gesture === "poise") {
      g.drawPolyline(
        [
          [bx + side * 6.0, by + 15.0, 2.35],
          [bx + side * 12.2, by + 14.6, 2.5],
          [bx + side * 15.0, by + 14.2, 2.65],
        ],
        "K"
      );
    } else if (gesture === "wide") {
      g.drawPolyline(
        [
          [bx + side * 6.0, by + 15.2, 2.35],
          [bx + side * 11.4, by + 17.2, 2.5],
          [bx + side * 13.4, by + 19.0, 2.6],
        ],
        "K"
      );
    } else {
      g.drawPolyline(
        [
          [bx + side * 6.0, by + 15.2, 2.35],
          [bx + side * 11.2, by + 18.6, 2.45],
          [bx + side * 12.4, by + 21.6, 2.6],
        ],
        "K"
      );
    }
  };

  if (pose.armMode !== "folded") {
    const resolveSideGesture = (
      mode: FramePose["armMode"],
      side: -1 | 1
    ): "up" | "poise" | "wide" | "down" => {
      if (mode === "up") return "up";
      if (mode === "leftUp" || mode === "asymLeft") return side === -1 ? "up" : "wide";
      if (mode === "rightUp" || mode === "asymRight") return side === 1 ? "up" : "wide";
      if (mode === "poise" || mode === "wide" || mode === "down") return mode;
      return "wide";
    };
    drawSideArm(-1, resolveSideGesture(pose.armMode, -1));
    drawSideArm(1, resolveSideGesture(pose.armMode, 1));
  }

  for (let row = 0; row <= 10; row++) {
    const y = by + 13.0 + row;
    const hw = 6.0 + row * 0.36;
    const ch = row === 4 || row === 5 ? "E" : row === 10 ? "a" : "A";
    for (let x = Math.round(bx - hw); x <= Math.round(bx + hw); x++) {
      g.set(x, y, ch);
    }
  }

  g.outlineOpaque("O");

  if (pose.armMode === "folded") {
    const folded = new PixelGrid();
    folded.drawPolyline(
      [
        [bx - 7.4, by + 15.6, 2.25],
        [bx - 1.8, by + 16.4, 2.35],
      ],
      "K"
    );
    folded.drawPolyline(
      [
        [bx + 7.4, by + 15.6, 2.25],
        [bx + 1.8, by + 16.4, 2.35],
      ],
      "K"
    );
    folded.outlineOpaque("O");
    folded.set(bx, by + 15.6, "O");
    folded.set(bx, by + 16.6, "O");
    folded.set(bx, by + 17.5, "O");
    g.compositeFrom(folded);
  }

  if (pose.legMode === "stand" || pose.legMode === "stepLeft" || pose.legMode === "stepRight") {
    for (let y = by + 25; y <= by + 34; y++) {
      g.set(bx, y, "O");
    }
  }
  if (memberId === "minji" || memberId === "haerin") {
    g.set(bx - 4, by + 13, "A");
    g.set(bx + 4, by + 13, "A");
  }
  return g;
}

function drawHeadAndFace(
  memberId: MemberSpec["id"],
  hx: number,
  hy: number,
  pose: FramePose
): PixelGrid {
  const g = new PixelGrid();
  const isFly = Boolean(pose.isFlyPose);
  const signedYaw = pose.yawAmount ?? (isFly ? 0.94 : 0);
  const yYaw = Math.abs(signedYaw);
  const dir: 1 | -1 = signedYaw >= 0 ? 1 : -1;

  if (yYaw > 0.04) {
    // True continuous 3D spherical projection (zero binary snaps across all angles -0.95 .. +0.95!)
    const sYaw = yYaw * yYaw * (3 - 2 * yYaw);
    const phi = signedYaw * 0.98;
    const skX = hx - Math.sin(signedYaw * Math.PI * 0.48) * 0.7;
    const headRx = 18.0 - sYaw * 2.5;

    // 1. Cranium + cute button cheek/nose-bridge profile contour
    const headMask = new PixelGrid();
    headMask.fillEllipse(skX, hy, headRx, 12.9, "K");
    if (yYaw >= 0.3) {
      const cheekEnv = Math.min(1, (yYaw - 0.3) / 0.58);
      headMask.fillEllipse(skX + dir * (headRx - 1.5), hy + 2.6, 2.2 * cheekEnv, 3.4, "K");
    }
    headMask.outlineOpaque("O");
    for (let x = Math.round(skX - 6); x <= Math.round(skX + 6); x++) {
      if (headMask.get(x, hy + 12) === "K") headMask.set(x, hy + 12, "d");
    }
    if (yYaw > 0.25) {
      const jMin = dir > 0 ? skX - 4 : skX - headRx + 2;
      const jMax = dir > 0 ? skX + headRx - 2 : skX + 4;
      for (let x = Math.round(jMin); x <= Math.round(jMax); x++) {
        if (headMask.get(x, hy + 12) === "K") headMask.set(x, hy + 12, "d");
        if (headMask.get(x, hy + 11) === "K" && dir * (x - skX) > 2) headMask.set(x, hy + 11, "d");
      }
    }
    g.compositeFrom(headMask);

    const drawProjectedEye = (
      side: -1 | 1,
      ex: number,
      ey: number,
      cosA: number,
      rx: number,
      ry: number,
      isNearEye: boolean,
      clipHeadOnly: boolean
    ) => {
      const allowedBase = clipHeadOnly ? new Set(["K", "d"]) : undefined;
      if (pose.eyeMode === "blink") {
        g.drawStroke(ex - rx * 0.74, ey + 0.7, ex + rx * 0.74, ey + 0.7, 0.65, "E");
        g.set(ex - dir * rx * 0.82, ey - 0.3, "E");
        if (cosA > 0.58) g.set(ex + dir * rx * 0.82, ey - 0.3, "E");
        return;
      }
      if (pose.eyeMode === "happy") {
        const w = rx * 0.76;
        g.drawPolyline(
          [
            [ex - w, ey + 1.8, 0.72],
            [ex - w * 0.48, ey - 1.6, 0.72],
            [ex + 0.2 * dir, ey - 2.4, 0.72],
            [ex + w * 0.52, ey - 1.6, 0.72],
            [ex + w, ey + 1.8, 0.72],
          ],
          "E"
        );
        return;
      }

      if (allowedBase) {
        g.fillEllipseClipped(ex, ey, rx, ry, "O", allowedBase);
        g.fillEllipseClipped(
          ex,
          ey,
          Math.max(1.4, rx - 1.2),
          Math.max(2.6, ry - 1.3),
          "W",
          new Set(["O", "K", "d"])
        );
      } else {
        g.fillEllipse(ex, ey, rx, ry, "O");
        g.fillEllipse(ex, ey, Math.max(1.8, rx - 1.3), ry - 1.3, "W");
      }

      const scleraSet = new Set(["W"]);
      const pupilSet = new Set(["E"]);
      // Gaze smoothly blends from nose-bridge inward to travel direction (+dir)
      const noseInward = -side * 1.4 * (1 - sYaw);
      const travelLook = (isNearEye ? 1.55 : -0.35) * dir * sYaw;
      const irisCx = ex + noseInward + travelLook;
      const irisRx = Math.max(1.6, rx * 0.72);
      const irisRy = Math.max(3.2, ry * 0.75);
      g.fillEllipseClipped(irisCx, ey - 0.1, irisRx, irisRy, "I", scleraSet);

      const rimOff = -side * rx * 0.44 * (1 - sYaw * 0.4) - dir * rx * 0.24 * sYaw;
      for (const ryOff of [-2.2, -1.2, 2.2]) {
        if (g.get(ex + rimOff, ey + ryOff) === "I") {
          g.set(ex + rimOff, ey + ryOff, "l");
        }
      }

      const pupilCx = ex + -side * 2.4 * (1 - sYaw) + (isNearEye ? 1.9 : -0.15) * dir * sYaw;
      const pupilRx = Math.max(1.2, rx * 0.52);
      const pupilRy = Math.max(2.6, ry * 0.59);
      g.fillEllipseClipped(pupilCx, ey + 0.05, pupilRx, pupilRy, "E", new Set(["I", "l", "W"]));
      g.fillEllipseClipped(
        pupilCx + side * 0.5 * (1 - sYaw) + (isNearEye ? 0.4 : -0.2) * dir * sYaw,
        ey - 1.5,
        Math.max(0.75, pupilRx * 0.36),
        1.25,
        "e",
        pupilSet
      );

      if (memberId === "danielle") {
        g.fillEllipseClipped(pupilCx - dir * 0.9, ey + 1.9, 0.8, 0.8, "e", pupilSet);
        g.fillEllipseClipped(pupilCx + dir * 0.7, ey + 2.2, 0.65, 0.65, "e", pupilSet);
        if (isNearEye || yYaw < 0.32) {
          const lashSide = yYaw < 0.32 ? side : -dir;
          for (let lIdx = 0; lIdx < 3; lIdx++) {
            const ly0 = ey + 0.7 + lIdx * 1.6;
            const lx0 = ex + lashSide * (rx - 1.0 - lIdx * 0.5);
            g.set(lx0 + lashSide * 1.1, ly0 + 0.3, "E");
            g.set(lx0 + lashSide * 2.1, ly0 + 0.7, "E");
            g.set(lx0 + lashSide * 2.9, ly0 + 1.1, "E");
          }
          g.set(ex - dir * 0.6, ey + ry + 0.1, "E");
          g.set(ex - dir * 1.0, ey + ry + 1.0, "E");
          g.set(ex + dir * 1.2, ey + ry + 0.2, "E");
          g.set(ex + dir * 1.0, ey + ry + 1.1, "E");
        }
      }

      if (memberId === "haerin") {
        const lidW = Math.round(rx * 0.72);
        for (let dx = -lidW; dx <= lidW; dx++) {
          const prog =
            side < 0 ? (dx + lidW) / Math.max(1, lidW * 2) : (lidW - dx) / Math.max(1, lidW * 2);
          const lidY = Math.round(ey - 5.4 + prog * 2.2);
          for (let yFill = Math.round(ey - 7); yFill <= lidY; yFill++) {
            const cur = g.get(ex + dx, yFill);
            if (!clipHeadOnly || cur !== ".") {
              g.set(ex + dx, yFill, yFill === lidY ? "O" : "K");
            }
          }
        }
        if (isNearEye || yYaw < 0.3) {
          const lashDir = yYaw < 0.3 ? side : -dir;
          g.set(ex + lashDir * (rx - 0.2), ey - 4.7, "E");
          g.set(ex + lashDir * (rx + 0.8), ey - 5.3, "E");
        }
      }

      if (memberId === "minji" && (isNearEye || yYaw < 0.38)) {
        const browDir = -side * (1 - sYaw) + dir * sYaw;
        for (let bxOff = 1.4; bxOff <= 5.0; bxOff += 1) {
          g.set(ex + browDir * bxOff * 0.72, ey - 7.4, "E");
          g.set(ex + browDir * bxOff * 0.72, ey - 8.1, "E");
        }
      }
    };

    const ey = hy + 0.48;
    // Project Left (-1) and Right (+1) eye smoothly on 3D ellipsoid
    const rawThetaL = -0.523 + phi;
    const rawThetaR = 0.523 + phi;
    const cosL = Math.cos(rawThetaL);
    const cosR = Math.cos(rawThetaR);
    const drawOrder: Array<-1 | 1> = dir > 0 ? [1, -1] : [-1, 1];
    for (const side of drawOrder) {
      const th = side === -1 ? rawThetaL : rawThetaR;
      const cosA = side === -1 ? cosL : cosR;
      if (cosA <= 0.28) continue;
      const isNear = side * dir < 0;
      const eyeOrbitR = headRx * (0.90 - 0.06 * sYaw) + (isNear ? 0 : 0.4);
      const ex = skX + Math.sin(th) * eyeOrbitR;
      const rx = isNear
        ? 7.2 - sYaw * 1.15
        : Math.max(2.2, 7.2 * Math.pow(Math.max(0.26, cosA / 0.866), 0.74));
      const ry = isNear ? 6.8 - sYaw * 0.25 : 6.8 - (1 - cosA) * 0.85;
      const needsClip = !isNear && Math.abs(ex - skX) + rx > headRx - 1.4;
      drawProjectedEye(side, ex, ey, cosA, rx, ry, isNear, needsClip);
    }

    // Continuous 3D projected signature mouth nestled along forward cheek contour
    const mx = skX + Math.sin(signedYaw * 1.15) * 11.4;
    const my = hy + 8.2 - sYaw * 0.9;
    const maxForwardX = headRx + 0.4;
    const setMouthPx = (x: number, y: number, ch: string) => {
      if (Math.abs(Math.round(x) - skX) <= maxForwardX) g.set(x, y, ch);
    };

    if (pose.eyeMode === "happy" || (memberId === "hanni" && !isFly) || (memberId === "danielle" && isFly)) {
      const mSpan = Math.round(2.5 - sYaw * 0.6);
      for (let x = Math.round(mx - mSpan); x <= Math.round(mx + mSpan); x++) {
        setMouthPx(x, my - 1.0, "O");
      }
      setMouthPx(mx - mSpan, my, "O");
      for (let x = Math.round(mx - mSpan + 1); x <= Math.round(mx + mSpan - 1); x++) {
        setMouthPx(x, my, "E");
      }
      setMouthPx(mx + mSpan, my, "O");
      setMouthPx(mx - Math.max(1, mSpan - 1), my + 1, "O");
      for (let x = Math.round(mx - mSpan + 2); x <= Math.round(mx + mSpan - 1); x++) {
        setMouthPx(x, my + 1, "m");
      }
      setMouthPx(mx + mSpan, my + 1, "O");
      for (let x = Math.round(mx - 1); x <= Math.round(mx + 1); x++) {
        setMouthPx(x, my + 2, "O");
      }
    } else if (memberId === "haerin") {
      // Crisp connected kitty ^ mouth
      const cxM = Math.round(mx);
      const cyM = Math.round(my);
      setMouthPx(cxM, cyM, "O");
      setMouthPx(cxM - 1, cyM + 1, "O");
      setMouthPx(cxM + 1, cyM + 1, "O");
      setMouthPx(cxM - 2, cyM + 1.6, "O");
      setMouthPx(cxM + 2, cyM + 1.6, "O");
    } else {
      // Crisp gap-free PPG U-smile
      const cxM = Math.round(mx);
      const cyM = Math.round(my);
      const hw = sYaw > 0.5 ? 1 : 2;
      setMouthPx(cxM - hw, cyM, "O");
      if (hw >= 2) setMouthPx(cxM - 1, cyM + 1, "O");
      setMouthPx(cxM, cyM + 1, "O");
      if (hw >= 2) setMouthPx(cxM + 1, cyM + 1, "O");
      setMouthPx(cxM + hw, cyM, "O");
    }

    return g;
  }

  // Front view (NO visible ears for anyone so all 5 members match official PPG art!)
  g.fillEllipse(hx, hy, 19.4, 14.3, "O");
  g.fillEllipse(hx, hy, 18.0, 12.9, "K");
  for (let x = Math.round(hx - 8); x <= Math.round(hx + 8); x++) {
    if (g.get(x, hy + 12) === "K") {
      g.set(x, hy + 12, "d");
    }
  }

  // Huge expressive Powerpuff eyes
  const eyeLx = hx - 9.0;
  const eyeRx = hx + 9.0;
  const ey = hy + 0.5;

  if (pose.eyeMode === "blink") {
    for (const ex of [eyeLx, eyeRx]) {
      g.drawStroke(ex - 5.2, ey + 0.7, ex + 5.2, ey + 0.7, 0.65, "E");
      g.set(ex - 5.8, ey - 0.3, "E");
      g.set(ex + 5.8, ey - 0.3, "E");
    }
  } else if (pose.eyeMode === "happy") {
    for (const ex of [eyeLx, eyeRx]) {
      g.drawPolyline(
        [
          [ex - 5.4, ey + 1.8, 0.72],
          [ex - 2.6, ey - 1.6, 0.72],
          [ex + 0.2, ey - 2.4, 0.72],
          [ex + 2.8, ey - 1.6, 0.72],
          [ex + 5.4, ey + 1.8, 0.72],
        ],
        "E"
      );
    }
  } else {
    const scleraSet = new Set(["W"]);
    const pupilSet = new Set(["E"]);
    const glanceDir = pose.glance ?? 0;
    const glanceX = glanceDir * 1.65;
    const glanceY = glanceDir !== 0 ? -0.25 : 0;
    for (const side of [-1, 1] as const) {
      const ex = side < 0 ? eyeLx : eyeRx;
      g.fillEllipse(ex, ey, 7.2, 6.8, "O");
      g.fillEllipse(ex, ey, 5.9, 5.5, "W");
      const irisCx = ex - side * 1.4 + glanceX;
      g.fillEllipseClipped(irisCx, ey + glanceY, 5.1, 5.1, "I", scleraSet);
      const rimPts: Array<[number, number]> = [
        [ex - side * 4.2 + glanceX * 0.7, ey - 2.6 + glanceY],
        [ex - side * 4.4 + glanceX * 0.7, ey - 1.6 + glanceY],
        [ex - side * 4.2 + glanceX * 0.7, ey + 2.6 + glanceY],
      ];
      for (const [rx0, ry0] of rimPts) {
        if (glanceDir === 0 || g.get(rx0, ry0) === "I") {
          g.set(rx0, ry0, "l");
        }
      }
      const pupilCx = ex - side * 2.4 + glanceX;
      g.fillEllipseClipped(pupilCx, ey + 0.1 + glanceY, 3.7, 4.0, "E", new Set(["I", "l", "W"]));
      g.fillEllipseClipped(pupilCx + side * 0.55, ey - 1.5 + glanceY, 1.3, 1.3, "e", pupilSet);

      if (memberId === "danielle") {
        g.fillEllipseClipped(pupilCx - side * 1.15, ey + 2.0 + glanceY, 0.82, 0.82, "e", pupilSet);
        g.fillEllipseClipped(pupilCx + side * 0.9, ey + 2.3 + glanceY, 0.68, 0.68, "e", pupilSet);
        if (glanceDir === 0 || g.get(ex - side * 3.8 + glanceX * 0.7, ey + 1.8 + glanceY) === "I") {
          g.set(ex - side * 3.8 + glanceX * 0.7, ey + 1.8 + glanceY, "l");
        }
        for (let lIdx = 0; lIdx < 3; lIdx++) {
          const ly0 = ey + 0.7 + lIdx * 1.65;
          const lx0 = ex + side * (6.2 - lIdx * 0.6);
          g.set(lx0 + side * 1.1, ly0 + 0.3, "E");
          g.set(lx0 + side * 2.2, ly0 + 0.7, "E");
          g.set(lx0 + side * 3.1, ly0 + 1.1, "E");
        }
        g.set(ex + side * 2.2, ey + 6.9, "E");
        g.set(ex + side * 2.8, ey + 7.8, "E");
        g.set(ex + side * 0.4, ey + 7.1, "E");
        g.set(ex + side * 0.8, ey + 8.0, "E");
      }

      if (memberId === "haerin") {
        for (let dx = -4; dx <= 5; dx++) {
          const innerProg = side < 0 ? (dx + 4) / 9 : (5 - dx) / 9;
          const lidY = Math.round(ey - 5.5 + innerProg * 2.4);
          for (let yFill = Math.round(ey - 7); yFill <= lidY; yFill++) {
            g.set(ex + dx, yFill, yFill === lidY ? "O" : "K");
          }
        }
        g.set(ex + side * 6.8, ey - 4.7, "E");
        g.set(ex + side * 7.8, ey - 5.3, "E");
      }

      if (memberId === "minji") {
        for (let bxOff = 1.6; bxOff <= 5.6; bxOff += 1) {
          g.set(ex - side * bxOff, ey - 7.5, "E");
          g.set(ex - side * bxOff, ey - 8.2, "E");
        }
      }
    }
  }

  // Clean gap-free signature mouths in front view
  const mx = Math.round(hx);
  const my = Math.round(hy + 8.2);

  if (pose.eyeMode === "happy" || memberId === "hanni") {
    for (let x = mx - 2; x <= mx + 2; x++) {
      g.set(x, my - 1, "O");
    }
    g.set(mx - 2, my, "O");
    g.set(mx - 1, my, "E");
    g.set(mx, my, "E");
    g.set(mx + 1, my, "E");
    g.set(mx + 2, my, "O");
    g.set(mx - 2, my + 1, "O");
    g.set(mx - 1, my + 1, "m");
    g.set(mx, my + 1, "m");
    g.set(mx + 1, my + 1, "m");
    g.set(mx + 2, my + 1, "O");
    g.set(mx - 1, my + 2, "O");
    g.set(mx, my + 2, "O");
    g.set(mx + 1, my + 2, "O");
  } else if (memberId === "haerin") {
    g.set(mx, my, "O");
    g.set(mx - 1, my + 1, "O");
    g.set(mx + 1, my + 1, "O");
    g.set(mx - 2, my + 2, "O");
    g.set(mx + 2, my + 2, "O");
  } else {
    g.set(mx - 2, my, "O");
    g.set(mx - 1, my + 1, "O");
    g.set(mx, my + 1, "O");
    g.set(mx + 1, my + 1, "O");
    g.set(mx + 2, my, "O");
  }

  return g;
}

function drawFrontHairAndClips(
  memberId: MemberSpec["id"],
  hx: number,
  hy: number,
  pose: FramePose
): PixelGrid {
  const g = new PixelGrid();
  const isFly = Boolean(pose.isFlyPose);
  const signedYaw = pose.yawAmount ?? (isFly ? 0.94 : 0);
  const yYaw = Math.abs(signedYaw);
  const dir: 1 | -1 = signedYaw >= 0 ? 1 : -1;

  const paintBangsWithBottomEdge = (fillFn: (target: PixelGrid) => void) => {
    const raw = new PixelGrid();
    fillFn(raw);
    for (let y = 0; y < raw.h; y++) {
      for (let x = 0; x < raw.w; x++) {
        if (raw.get(x, y) !== ".") continue;
        const aboveIsBang = y > 0 && raw.get(x, y - 1) !== ".";
        const leftIsBang = x > 0 && raw.get(x - 1, y) !== "." && y > hy - 8;
        const rightIsBang = x < raw.w - 1 && raw.get(x + 1, y) !== "." && y > hy - 8;
        if (aboveIsBang || leftIsBang || rightIsBang) {
          g.set(x, y, "O");
        }
      }
    }
    g.compositeFrom(raw);
  };

  // Shared helper for Haerin's beaded hollow cat-ear headband (individual rounded orange beads with crisp black rings between beads)
  const paintHaerinCatEars = (skX: number, yawAngle: number) => {
    const theta = yawAngle * 1.02;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);
    const earOverlay = new PixelGrid();

    const drawOneCatEar = (earSide: -1 | 1) => {
      const baseOuter: [number, number, number] = [earSide * 15.6, -11.2, 0.8];
      const baseInner: [number, number, number] = [earSide * 6.4, -14.4, 2.2];
      const apex: [number, number, number] = [earSide * 14.4, -22.6, 1.5];

      const proj = ([lx, ly, lz]: [number, number, number]): [number, number] => [
        skX + lx * cosT + lz * sinT + earSide * (1 - cosT) * 1.3,
        hy + ly,
      ];
      const p0 = proj(baseOuter);
      const p1 = proj(baseInner);
      const p2 = proj(apex);

      const beads: Array<{ x: number; y: number; rx: number; ry: number; shine: boolean }> = [];
      // Outer leg ascending from temple toward apex (~3.1px spaced beads)
      for (const [idxU, u] of [0.14, 0.42, 0.70].entries()) {
        beads.push({
          x: p0[0] + (p2[0] - p0[0]) * u,
          y: p0[1] + (p2[1] - p0[1]) * u,
          rx: 0.92,
          ry: 0.86,
          shine: idxU % 2 === 1,
        });
      }
      // Top oval apex bead
      beads.push({
        x: p2[0],
        y: p2[1],
        rx: 0.95,
        ry: 1.12,
        shine: true,
      });
      // Inner leg descending from apex toward crown (~3.25px spaced beads)
      for (const [idxV, v] of [0.28, 0.56, 0.84].entries()) {
        beads.push({
          x: p2[0] + (p1[0] - p2[0]) * v,
          y: p2[1] + (p1[1] - p2[1]) * v,
          rx: 0.9,
          ry: 0.84,
          shine: idxV % 2 === 0,
        });
      }

      const single = new PixelGrid();
      // Pass 1: Dark outline ring around each bead so beads pinch cleanly with black dividers between them
      for (const b of beads) {
        single.fillEllipse(b.x, b.y, b.rx + 0.65, b.ry + 0.65, "O");
      }
      // Pass 2: Plump orange/gold bead centers inside the black rings
      for (const b of beads) {
        single.fillEllipse(b.x, b.y, b.rx, b.ry, "H");
        if (b.shine) {
          single.set(Math.round(b.x - earSide * 0.25), Math.round(b.y - 0.3), "h");
        }
      }
      earOverlay.compositeFrom(single);
    };

    drawOneCatEar(-1);
    drawOneCatEar(1);
    g.compositeFrom(earOverlay);
  };

  if (yYaw > 0.04) {
    const sYaw = yYaw * yYaw * (3 - 2 * yYaw);
    const skX = hx - Math.sin(signedYaw * Math.PI * 0.48) * 0.7;
    const skullRx = 18.4 - sYaw * 3.2;
    const minBx = Math.round(skX - skullRx);
    const maxBx = Math.round(skX + skullRx);
    const partX = skX + Math.sin(signedYaw * 1.1) * 6.8;
    const sideCurtainDrop = smootherstep01((yYaw - 0.44) / 0.42);
    const phi = signedYaw * 0.96;

    // Near-side PPG ear emerges smoothly behind temple hair only when turning past 3/4 toward profile
    const drawTurnedNearEar = () => {
      if (yYaw < 0.5) return;
      const emerge = smootherstep01((yYaw - 0.5) / 0.36);
      const earOverlay = new PixelGrid();
      const earX = skX - dir * (11.2 - 6.8 * emerge);
      const earY = hy + 1.5 + 0.3 * emerge;
      const rOut = 2.6 + 0.45 * emerge;
      const rIn = 1.55 + 0.4 * emerge;
      earOverlay.fillCircle(earX, earY, rOut, "O");
      earOverlay.fillCircle(earX + dir * (0.2 + 0.15 * emerge), earY, rIn, "K");
      earOverlay.set(earX - dir * 0.3, earY - 0.2, "d");
      earOverlay.set(earX + dir * 0.3, earY + 0.45, "d");
      if (yYaw >= 0.74) {
        earOverlay.set(earX + dir * (rOut - 0.4), earY - 0.5, "K");
        earOverlay.set(earX + dir * (rOut - 0.4), earY + 0.5, "K");
      }
      g.compositeFrom(earOverlay);
    };

    if (memberId === "haerin") {
      paintBangsWithBottomEdge((raw) => {
        for (let x = minBx; x <= maxBx; x++) {
          const dx = x - skX;
          const arch = Math.sqrt(Math.max(0, 1 - (dx / (skullRx + 1.4)) * (dx / (skullRx + 1.4))));
          const topY = Math.round(hy - 13.8 * arch - 0.8);
          const pd = x - partX;
          // Soft 3-scallop rounded arch bangs matching official Haerin design
          let botY = Math.round(hy - 6.4 + Math.abs(Math.sin(pd * 0.25)) * 2.2);
          const backSpan = Math.max(0, -(dir * dx) - skullRx * 0.64) / (skullRx * 0.36);
          if (backSpan > 0 && sideCurtainDrop > 0) {
            botY += Math.round(4.6 * sideCurtainDrop * smootherstep01(backSpan));
          }
          for (let y = Math.max(0, topY); y <= botY; y++) {
            raw.set(x, y, y === topY + 2 || y === topY + 3 ? "h" : "H");
          }
        }
      });
      drawTurnedNearEar();
      paintHaerinCatEars(skX, signedYaw);
    } else if (memberId === "hanni") {
      paintBangsWithBottomEdge((raw) => {
        for (let x = minBx; x <= maxBx; x++) {
          const dx = x - skX;
          const arch = Math.sqrt(Math.max(0, 1 - (dx / (skullRx + 1.4)) * (dx / (skullRx + 1.4))));
          const topY = Math.round(hy - 13.8 * arch - 0.8);
          const pd = x - partX;
          let botY = Math.round(hy - 5.9);
          if (Math.abs(pd + 5.2) <= 1.0 || Math.abs(pd - 4.4) <= 1.0) botY -= 2.4;
          const backSpan = Math.max(0, -(dir * dx) - skullRx * 0.64) / (skullRx * 0.36);
          if (backSpan > 0 && sideCurtainDrop > 0) {
            botY += Math.round(4.6 * sideCurtainDrop * smootherstep01(backSpan));
          }
          for (let y = Math.max(0, topY); y <= botY; y++) {
            raw.set(x, y, y === topY + 2 || y === topY + 3 ? "h" : "H");
          }
        }
      });
      drawTurnedNearEar();

      // Right-anatomical hime lock projected smoothly across 3D sphere (never jumps left/right!)
      const himeTheta = 0.94 + phi;
      if (Math.cos(himeTheta) > 0.05) {
        const himeX = skX + Math.sin(himeTheta) * (skullRx * 0.92);
        const sideLock = new PixelGrid();
        sideLock.drawPolyline(
          [
            [himeX - 0.6 * dir, hy - 6.2, 1.7],
            [himeX + 1.2 * Math.cos(himeTheta), hy + 0.2, 1.5],
            [himeX + 0.6 * Math.cos(himeTheta), hy + 6.8, 1.15],
            [himeX - 1.2 * Math.cos(himeTheta), hy + 11.0, 0.55],
          ],
          "H"
        );
        sideLock.outlineOpaque("O");
        g.compositeFrom(sideLock);
      }
    } else if (memberId === "minji") {
      paintBangsWithBottomEdge((raw) => {
        for (let x = minBx; x <= maxBx; x++) {
          const dx = x - skX;
          const pd = x - partX;
          const absPd = Math.abs(pd);
          const arch = Math.sqrt(Math.max(0, 1 - (dx / (skullRx + 1.4)) * (dx / (skullRx + 1.4))));
          const topY = Math.round(hy - 13.8 * arch - 0.8);
          let botY =
            absPd < 1.6
              ? Math.round(hy - 12.4 + absPd * 0.9)
              : absPd < 9.4
                ? Math.round(hy - 11.2 + (absPd - 1.6) * 0.54)
                : Math.round(hy - 6.8 + (absPd - 9.4) * 0.65);
          const backSpan = Math.max(0, -(dir * dx) - skullRx * 0.64) / (skullRx * 0.36);
          if (backSpan > 0 && sideCurtainDrop > 0) {
            botY = Math.max(
              botY,
              Math.round(hy - 6.2 + 9.2 * sideCurtainDrop * smootherstep01(backSpan))
            );
          }
          for (let y = Math.max(0, topY); y <= botY; y++) {
            raw.set(x, y, y === topY + 2 ? "h" : "H");
          }
        }
      });
      drawTurnedNearEar();

      const rootX = skX + Math.sin(signedYaw * 1.1) * 3.8;
      const windLean = -signedYaw * (isFly ? 2.4 : 1.4);
      for (const sgn of [-1, 1] as const) {
        g.drawPolyline(
          [
            [rootX, hy - 14.0, 0.6],
            [rootX + sgn * 2.2 + windLean * 0.35, hy - 17.0, 0.55],
            [rootX + sgn * 5.0 + windLean * 0.85, hy - 19.4, 0.45],
          ],
          "H"
        );
      }
    } else if (memberId === "danielle") {
      paintBangsWithBottomEdge((raw) => {
        for (let x = minBx; x <= maxBx; x++) {
          const dx = x - skX;
          const absPd = Math.abs(x - partX);
          const arch = Math.sqrt(Math.max(0, 1 - (dx / (skullRx + 1.4)) * (dx / (skullRx + 1.4))));
          const topY = Math.round(hy - 13.8 * arch - 0.8);
          let botY =
            absPd < 4.8
              ? Math.round(hy - 10.2 + absPd * 0.32)
              : Math.round(hy - 8.5 + (absPd - 4.8) * 0.45);
          const backSpan = Math.max(0, -(dir * dx) - skullRx * 0.64) / (skullRx * 0.36);
          if (backSpan > 0 && sideCurtainDrop > 0) {
            botY = Math.max(
              botY,
              Math.round(hy - 6.4 + 8.0 * sideCurtainDrop * smootherstep01(backSpan))
            );
          }
          for (let y = Math.max(0, topY); y <= botY; y++) {
            raw.set(x, y, y === topY + 2 ? "h" : "H");
          }
        }
      });
      drawTurnedNearEar();

      // Continuous 3D diagonal lock along anatomical right side (+X at front)
      const lockTheta0 = 0.42 + phi;
      const lockTheta1 = 0.86 + phi;
      if (Math.cos(lockTheta1) > 0.08) {
        const lx0 = skX + Math.sin(lockTheta0) * (skullRx * 0.9);
        const lx1 = skX + Math.sin(lockTheta1) * (skullRx * 0.94);
        g.drawPolyline(
          [
            [lx0, hy - 8.2, 0.82],
            [(lx0 + lx1) * 0.52 + 1.2 * Math.cos(lockTheta1), hy - 1.5, 0.72],
            [lx1 + 1.0 * Math.cos(lockTheta1), hy + 4.8, 0.58],
            [lx1, hy + 9.2, 0.42],
          ],
          "H"
        );
      }
    } else if (memberId === "hyein") {
      paintBangsWithBottomEdge((raw) => {
        for (let x = minBx; x <= maxBx; x++) {
          const dx = x - skX;
          const absPd = Math.abs(x - partX);
          const pd = x - partX;
          const arch = Math.sqrt(Math.max(0, 1 - (dx / (skullRx + 1.4)) * (dx / (skullRx + 1.4))));
          const topY = Math.round(hy - 13.8 * arch - 0.8);
          let botY = Math.round(hy - 6.6 - Math.max(0, 2.8 - absPd) * 0.55);
          if (Math.abs(pd + 2.5) <= 1.0) botY -= 2.2;
          if (Math.abs(pd - 4.4) <= 1.0) botY -= 1.8;
          const backSpan = Math.max(0, -(dir * dx) - skullRx * 0.68) / (skullRx * 0.32);
          if (backSpan > 0 && sideCurtainDrop > 0) {
            botY += Math.round(3.4 * sideCurtainDrop * smootherstep01(backSpan));
          }
          for (let y = Math.max(0, topY); y <= botY; y++) {
            raw.set(x, y, y === topY + 2 || y === topY + 3 ? "h" : "H");
          }
        }
      });
      drawTurnedNearEar();

      // Official symmetrical V-curved top crown sprouts projecting continuously
      const rootX = skX + Math.sin(signedYaw * 1.1) * 3.8;
      const lean = -signedYaw * (isFly ? 2.2 : 1.2);
      for (const sgn of [-1, 1] as const) {
        g.drawPolyline(
          [
            [rootX, hy - 13.6, 0.55],
            [rootX + sgn * 2.4 + lean * 0.4, hy - 17.4, 0.5],
            [rootX + sgn * 5.2 + lean * 0.85, hy - 19.6, 0.42],
          ],
          "H"
        );
      }

      // Continuous 3D outer-right thin cheek strand + purple butterfly clip (never crosses eye center!)
      const strandTheta = 0.88 + phi;
      if (Math.cos(strandTheta) > 0.14) {
        const sxTop = skX + Math.sin(0.76 + phi) * (skullRx * 0.9);
        const sxBot = skX + Math.sin(strandTheta) * (skullRx * 0.96);
        const cheekLock = new PixelGrid();
        cheekLock.drawPolyline(
          [
            [sxTop, hy - 7.0, 1.1],
            [sxBot + 0.6 * Math.cos(strandTheta), hy - 0.8, 0.95],
            [sxBot + 0.6 * Math.cos(strandTheta), hy + 5.0, 0.8],
            [sxBot - 0.4 * Math.cos(strandTheta), hy + 8.8, 0.45],
          ],
          "H"
        );
        cheekLock.outlineOpaque("O");
        g.compositeFrom(cheekLock);

        const pin = new PixelGrid();
        drawPixelButterfly(pin, sxBot, hy + 5.4, "P");
        pin.outlineOpaque("O");
        g.compositeFrom(pin);
      }
    }

    return g;
  }

  // Front view front hair & accessories
  if (memberId === "haerin") {
    // Haerin: Rounded scalloped golden-orange kitty bangs matching official reference
    paintBangsWithBottomEdge((raw) => {
      for (let x = Math.round(hx - 17.6); x <= Math.round(hx + 17.6); x++) {
        const dx = x - hx;
        const arch = Math.sqrt(Math.max(0, 1 - (dx / 19.2) * (dx / 19.2)));
        const topY = Math.round(hy - 13.8 * arch - 0.8);
        const botY = Math.round(hy - 6.4 + Math.abs(Math.sin(dx * 0.25)) * 2.2);
        for (let y = Math.max(0, topY); y <= botY; y++) {
          raw.set(x, y, y === topY + 2 || y === topY + 3 ? "h" : "H");
        }
      }
    });
    paintHaerinCatEars(hx, 0);
  } else if (memberId === "hanni") {
    // Hanni: Crisp magenta blunt hime bangs + long right-cheek hime lock
    paintBangsWithBottomEdge((raw) => {
      for (let x = Math.round(hx - 17.4); x <= Math.round(hx + 17.4); x++) {
        const dx = x - hx;
        const arch = Math.sqrt(Math.max(0, 1 - (dx / 19.2) * (dx / 19.2)));
        const topY = Math.round(hy - 13.8 * arch - 0.8);
        let botY = Math.round(hy - 5.9);
        if (Math.abs(dx + 5.8) <= 1.0 || Math.abs(dx - 5.8) <= 1.0) botY -= 2.4;
        for (let y = Math.max(0, topY); y <= botY; y++) {
          raw.set(x, y, y === topY + 2 || y === topY + 3 ? "h" : "H");
        }
      }
    });

    const sideLock = new PixelGrid();
    sideLock.drawPolyline(
      [
        [hx + 14.0, hy - 6.4, 1.75],
        [hx + 17.0, hy + 0.2, 1.55],
        [hx + 16.4, hy + 7.0, 1.15],
        [hx + 13.6, hy + 11.2, 0.55],
      ],
      "H"
    );
    sideLock.outlineOpaque("O");
    g.compositeFrom(sideLock);
  } else if (memberId === "minji") {
    // Minji: Tall center forehead part curving cleanly down temples + twin curved sprouts
    paintBangsWithBottomEdge((raw) => {
      for (let x = Math.round(hx - 18.0); x <= Math.round(hx + 18.0); x++) {
        const dx = x - hx;
        const absDx = Math.abs(dx);
        const arch = Math.sqrt(Math.max(0, 1 - (dx / 19.2) * (dx / 19.2)));
        const topY = Math.round(hy - 13.8 * arch - 0.8);
        const botY =
          absDx < 1.6
            ? Math.round(hy - 12.4 + absDx * 0.9)
            : absDx < 10.0
              ? Math.round(hy - 11.2 + (absDx - 1.6) * 0.54)
              : Math.round(hy - 6.7 + (absDx - 10.0) * 0.65);
        for (let y = Math.max(0, topY); y <= botY; y++) {
          raw.set(x, y, y === topY + 2 ? "h" : "H");
        }
      }
    });

    for (const sgn of [-1, 1] as const) {
      g.drawPolyline(
        [
          [hx, hy - 14.0, 0.6],
          [hx + sgn * 2.2, hy - 17.0, 0.55],
          [hx + sgn * 5.0, hy - 19.4, 0.45],
        ],
        "H"
      );
    }
  } else if (memberId === "danielle") {
    // Danielle: Smooth parted hairline + sleek diagonal strand across outer-right eye corner
    paintBangsWithBottomEdge((raw) => {
      for (let x = Math.round(hx - 17.6); x <= Math.round(hx + 17.6); x++) {
        const dx = x - hx;
        const absDx = Math.abs(dx);
        const arch = Math.sqrt(Math.max(0, 1 - (dx / 19.2) * (dx / 19.2)));
        const topY = Math.round(hy - 13.8 * arch - 0.8);
        const botY =
          absDx < 5.4
            ? Math.round(hy - 10.2 + absDx * 0.32)
            : Math.round(hy - 8.5 + (absDx - 5.4) * 0.45);
        for (let y = Math.max(0, topY); y <= botY; y++) {
          raw.set(x, y, y === topY + 2 ? "h" : "H");
        }
      }
    });

    g.drawPolyline(
      [
        [hx + 6.4, hy - 8.2, 0.85],
        [hx + 12.0, hy - 1.5, 0.75],
        [hx + 15.2, hy + 4.8, 0.6],
        [hx + 14.8, hy + 9.2, 0.42],
      ],
      "H"
    );
  } else if (memberId === "hyein") {
    // Hyein: Clean choppy straight bangs + symmetrical crown V-sprouts + outer-right cheek strand & purple butterfly
    paintBangsWithBottomEdge((raw) => {
      for (let x = Math.round(hx - 17.6); x <= Math.round(hx + 17.6); x++) {
        const dx = x - hx;
        const absDx = Math.abs(dx);
        const arch = Math.sqrt(Math.max(0, 1 - (dx / 19.2) * (dx / 19.2)));
        const topY = Math.round(hy - 13.8 * arch - 0.8);
        let botY = Math.round(hy - 6.6 - Math.max(0, 2.8 - absDx) * 0.55);
        if (Math.abs(dx + 2.5) <= 1.1) botY -= 2.2;
        if (Math.abs(dx - 4.8) <= 1.1) botY -= 1.8;
        for (let y = Math.max(0, topY); y <= botY; y++) {
          raw.set(x, y, y === topY + 2 || y === topY + 3 ? "h" : "H");
        }
      }
    });

    for (const sgn of [-1, 1] as const) {
      g.drawPolyline(
        [
          [hx, hy - 13.6, 0.55],
          [hx + sgn * 2.4, hy - 17.4, 0.5],
          [hx + sgn * 5.2, hy - 19.6, 0.42],
        ],
        "H"
      );
    }

    const cheekLock = new PixelGrid();
    cheekLock.drawPolyline(
      [
        [hx + 13.6, hy - 7.0, 1.1],
        [hx + 15.6, hy - 0.8, 0.95],
        [hx + 15.8, hy + 5.0, 0.8],
        [hx + 14.6, hy + 8.8, 0.45],
      ],
      "H"
    );
    cheekLock.outlineOpaque("O");
    g.compositeFrom(cheekLock);

    const pin = new PixelGrid();
    drawPixelButterfly(pin, hx + 15.4, hy + 5.4, "P");
    pin.outlineOpaque("O");
    g.compositeFrom(pin);
  }

  return g;
}

function renderMainMemberFrame(memberId: MemberSpec["id"], pose: FramePose): string[] {
  const cx = 35.5;
  const cy = 25.0;
  const hx = cx + pose.headDx;
  const hy = cy + pose.headDy;
  const bx = cx + pose.bodyDx;
  const by = cy + pose.bodyDy;

  const canvas = new PixelGrid();
  canvas.compositeFrom(drawBodyLayer(memberId, bx, by, pose));
  canvas.compositeFrom(drawHeadAndFace(memberId, hx, hy, pose));
  canvas.compositeFrom(drawFrontHairAndClips(memberId, hx, hy, pose));
  return canvas.toRows();
}

interface IdleArticulatedLayers {
  leftLeg: string[];
  rightLeg: string[];
  leftArm: string[];
  rightArm: string[];
  torso: string[];
  headOpen: string[];
  headBlink: string[];
  headGlanceL: string[];
  headGlanceR: string[];
  headHappy: string[];
  isFolded: boolean;
}

function renderIdleArticulatedLayers(
  memberId: MemberSpec["id"]
): IdleArticulatedLayers {
  const cx = 35.5;
  const cy = 25.0;
  const bx = cx;
  const by = cy;
  const isFolded = false;

  // Helper builds a single crisp leg (extended 1.7px upward behind the dress hem so zero gap opens while floating)
  const buildLeg = (side: -1 | 1): string[] => {
    const g = new PixelGrid();
    for (let row = -2; row <= 7; row++) {
      const y = by + 24.5 + row;
      for (let lx = -1.8; lx <= 1.8; lx += 1) {
        g.set(bx + side * 3.8 + lx, y, "W");
      }
    }
    const sx = bx + side * 3.8;
    g.fillEllipse(sx, by + 32.8, 3.0, 2.2, "E");
    g.set(sx - 0.8, by + 31.2, "W");
    g.set(sx, by + 31.3, "W");
    g.set(sx + 0.8, by + 31.2, "W");
    g.outlineOpaque("O");
    return g.toRows();
  };

  // Unified symmetrical relaxed PPG idle stance for all five members
  const buildArm = (side: -1 | 1): string[] => {
    const g = new PixelGrid();
    g.drawPolyline(
      [
        [bx + side * 4.8, by + 15.2, 2.35],
        [bx + side * 11.4, by + 17.2, 2.5],
        [bx + side * 13.4, by + 19.0, 2.6],
      ],
      "K"
    );
    g.outlineOpaque("O");
    return g.toRows();
  };

  // Classic A-line PPG dress with thick horizontal black waist belt
  const torsoGrid = new PixelGrid();
  for (let row = 0; row <= 10; row++) {
    const y = by + 13.0 + row;
    const hw = 6.0 + row * 0.36;
    const ch = row === 4 || row === 5 ? "E" : row === 10 ? "a" : "A";
    for (let x = Math.round(bx - hw); x <= Math.round(bx + hw); x++) {
      torsoGrid.set(x, y, ch);
    }
  }
  torsoGrid.outlineOpaque("O");
  if (memberId === "minji" || memberId === "haerin") {
    torsoGrid.set(bx - 4, by + 13, "A");
    torsoGrid.set(bx + 4, by + 13, "A");
  }

  // Head + front hair/clips (open, blink, left/right glances, happy micro-smile)
  const basePose: FramePose = {
    headDx: 0,
    headDy: 0,
    bodyDx: 0,
    bodyDy: 0,
    eyeMode: "open",
    glance: 0,
    armMode: isFolded ? "folded" : "wide",
    legMode: "stand",
  };
  const renderHeadVariant = (poseOverride: Partial<FramePose>): string[] => {
    const p: FramePose = { ...basePose, ...poseOverride };
    const hg = new PixelGrid();
    hg.compositeFrom(drawHeadAndFace(memberId, cx, cy, p));
    hg.compositeFrom(drawFrontHairAndClips(memberId, cx, cy, p));
    return hg.toRows();
  };

  return {
    leftLeg: buildLeg(-1),
    rightLeg: buildLeg(1),
    leftArm: buildArm(-1),
    rightArm: buildArm(1),
    torso: torsoGrid.toRows(),
    headOpen: renderHeadVariant({ eyeMode: "open", glance: 0 }),
    headBlink: renderHeadVariant({ eyeMode: "blink", glance: 0 }),
    headGlanceL: renderHeadVariant({ eyeMode: "open", glance: -1 }),
    headGlanceR: renderHeadVariant({ eyeMode: "open", glance: 1 }),
    headHappy: renderHeadVariant({ eyeMode: "happy", glance: 0 }),
    isFolded,
  };
}

const TURN_YAWS: readonly number[] = [0.11, 0.22, 0.33, 0.44, 0.56, 0.68, 0.80, 0.92];

function buildMemberArtFrames(member: MemberSpec): {
  mainFrames: Record<MainFrameName, string[]>;
  idleLayers: IdleArticulatedLayers;
} {
  const basePose: FramePose = {
    headDx: 0,
    headDy: 0,
    bodyDx: 0,
    bodyDy: 0,
    eyeMode: "open",
    armMode: "poise",
    legMode: "stand",
  };

  const idleArm: FramePose["armMode"] = "wide";
  const turnArm: FramePose["armMode"] = "poise";

  const frames: Partial<Record<MainFrameName, string[]>> = {
    idle1: renderMainMemberFrame(member.id, { ...basePose, armMode: idleArm, legMode: "stand" }),
    idle1Blink: renderMainMemberFrame(member.id, {
      ...basePose,
      armMode: idleArm,
      legMode: "stand",
      eyeMode: "blink",
    }),
    idleFolded1: renderMainMemberFrame(member.id, { ...basePose, armMode: "folded", legMode: "stand" }),
    idleFolded1Blink: renderMainMemberFrame(member.id, {
      ...basePose,
      armMode: "folded",
      legMode: "stand",
      eyeMode: "blink",
    }),
    happy: renderMainMemberFrame(member.id, {
      ...basePose,
      eyeMode: "happy",
      armMode: "up",
      legMode: "kick",
    }),
    dance1: renderMainMemberFrame(member.id, {
      ...basePose,
      headDx: -1.2,
      bodyDx: -0.6,
      armMode: "leftUp",
      legMode: "stepRight",
    }),
    dance2: renderMainMemberFrame(member.id, {
      ...basePose,
      headDy: -1.2,
      bodyDy: -1.2,
      armMode: "poise",
      legMode: "tuck",
    }),
    dance3: renderMainMemberFrame(member.id, {
      ...basePose,
      headDx: 1.2,
      bodyDx: 0.6,
      armMode: "rightUp",
      legMode: "stepLeft",
    }),
    dance4: renderMainMemberFrame(member.id, {
      ...basePose,
      armMode: "up",
      legMode: "kick",
    }),
  };

  for (let i = 0; i < TURN_YAWS.length; i++) {
    const lvl = (i + 1) as TurnLevel;
    const yawAbs = TURN_YAWS[i];
    for (const dirSign of [-1, 1] as const) {
      const signedYaw = dirSign * yawAbs;
      const prefix = dirSign > 0 ? "turnR" : "turnL";
      const poseBase: FramePose = {
        headDx: signedYaw * 1.1,
        headDy: 0,
        bodyDx: -signedYaw * 0.65,
        bodyDy: 0,
        eyeMode: "open",
        armMode: turnArm,
        legMode: "tuck",
        yawAmount: signedYaw,
      };
      frames[`${prefix}${lvl}` as MainFrameName] = renderMainMemberFrame(member.id, poseBase);
      frames[`${prefix}${lvl}Blink` as MainFrameName] = renderMainMemberFrame(member.id, {
        ...poseBase,
        eyeMode: "blink",
      });
      if (lvl === 2 || lvl === 4 || lvl === 6 || lvl === 8) {
        frames[`${prefix}${lvl}Happy` as MainFrameName] = renderMainMemberFrame(member.id, {
          ...poseBase,
          eyeMode: "happy",
        });
      }
    }
  }

  const flyLegModes: Array<FramePose["legMode"]> = ["fly1", "fly2", "fly3", "fly2"];
  for (let i = 0; i < 4; i++) {
    const num = i + 1;
    frames[`flyR${num}` as MainFrameName] = renderMainMemberFrame(member.id, {
      headDx: 2.3,
      headDy: -0.4,
      bodyDx: -1.3,
      bodyDy: 0,
      eyeMode: "open",
      armMode: "fly",
      legMode: flyLegModes[i],
      isFlyPose: true,
      yawAmount: 0.95,
    });
    frames[`flyL${num}` as MainFrameName] = renderMainMemberFrame(member.id, {
      headDx: -2.3,
      headDy: -0.4,
      bodyDx: 1.3,
      bodyDy: 0,
      eyeMode: "open",
      armMode: "fly",
      legMode: flyLegModes[i],
      isFlyPose: true,
      yawAmount: -0.95,
    });
  }

  const mainFrames = frames as Record<MainFrameName, string[]>;
  const idleLayers = renderIdleArticulatedLayers(member.id);

  return { mainFrames, idleLayers };
}

const RENDER_LAYER_ORDER: Record<string, number> = {
  K: 1,
  d: 2,
  m: 3,
  A: 4,
  a: 5,
  H: 6,
  s: 7,
  h: 8,
  Y: 9,
  T: 10,
  R: 11,
  B: 12,
  P: 13,
  W: 14,
  I: 15,
  l: 16,
  E: 17,
  e: 18,
  O: 19,
};

function renderRects(grid: string[], palette: Record<string, string>): React.ReactNode[] {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  if (rows === 0 || cols === 0) return [];

  const getRank = (ch: string): number => {
    const known = RENDER_LAYER_ORDER[ch];
    return known !== undefined ? known : 100 + ch.charCodeAt(0);
  };

  const visited: boolean[][] = Array.from({ length: rows }, () =>
    new Array<boolean>(cols).fill(false)
  );
  const pathsByColor = new Map<string, { rank: number; parts: string[] }>();

  for (let y = 0; y < rows; y++) {
    const row = grid[y];
    for (let x = 0; x < cols; x++) {
      if (visited[y][x]) continue;
      const ch = row[x];
      if (!ch || ch === "." || !palette[ch]) continue;

      // Expand maximally right on row y, then maximally downward across matching unvisited rows
      let w = 1;
      while (x + w < cols && !visited[y][x + w] && row[x + w] === ch) {
        w++;
      }

      let h = 1;
      outer: while (y + h < rows) {
        const nextRow = grid[y + h];
        for (let xx = x; xx < x + w; xx++) {
          if (visited[y + h][xx] || nextRow[xx] !== ch) {
            break outer;
          }
        }
        h++;
      }

      for (let yy = y; yy < y + h; yy++) {
        for (let xx = x; xx < x + w; xx++) {
          visited[yy][xx] = true;
        }
      }

      const myRank = getRank(ch);

      // Compute tiny seam-sealing under-bleed ONLY into opaque neighbors drawn after (or matching) this color.
      // Edges touching transparent cells keep exact 0 pad so outer pixel silhouettes remain razor-sharp.
      const edgePad = (
        hasNeighbor: boolean,
        getCell: (i: number) => string | undefined,
        len: number
      ): number => {
        if (!hasNeighbor) return 0;
        let sameOnly = true;
        for (let i = 0; i < len; i++) {
          const nb = getCell(i);
          if (!nb || nb === "." || !palette[nb]) return 0;
          const nbRank = getRank(nb);
          if (nbRank < myRank) return 0;
          if (nb !== ch) sameOnly = false;
        }
        return sameOnly ? 0.04 : 0.08;
      };

      const padL = edgePad(x > 0, (i) => grid[y + i]?.[x - 1], h);
      const padR = edgePad(x + w < cols, (i) => grid[y + i]?.[x + w], h);
      const padT = edgePad(y > 0, (i) => grid[y - 1]?.[x + i], w);
      const padB = edgePad(y + h < rows, (i) => grid[y + h]?.[x + i], w);

      const rx = +(x - padL).toFixed(2);
      const ry = +(y - padT).toFixed(2);
      const rw = +(w + padL + padR).toFixed(2);
      const rh = +(h + padT + padB).toFixed(2);

      let entry = pathsByColor.get(ch);
      if (!entry) {
        entry = { rank: myRank, parts: [] };
        pathsByColor.set(ch, entry);
      }
      entry.parts.push(`M${rx} ${ry}h${rw}v${rh}h${-rw}z`);
    }
  }

  return Array.from(pathsByColor.entries())
    .sort((a, b) => a[1].rank - b[1].rank)
    .map(([ch, entry]) => (
      <path key={ch} d={entry.parts.join("")} fill={palette[ch]} />
    ));
}

interface FloatingNote {
  id: number;
  isDouble: boolean;
  offsetX: number;
}

interface EmoteBurst {
  id: number;
  quote: string;
}

interface TrailPoint {
  x: number;
  y: number;
  t: number;
}

function mixHexWithWhite(hex: string, amount: number): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return "#ffffff";
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const mr = Math.min(255, Math.round(r + (255 - r) * amount));
  const mg = Math.min(255, Math.round(g + (255 - g) * amount));
  const mb = Math.min(255, Math.round(b + (255 - b) * amount));
  return `#${mr.toString(16).padStart(2, "0")}${mg.toString(16).padStart(2, "0")}${mb.toString(16).padStart(2, "0")}`;
}

function smoothAndResampleTrail(
  rawPoints: TrailPoint[],
  pxScale: number,
  maxSamples = 42
): Array<{ x: number; y: number }> {
  if (rawPoints.length < 2) return [];
  let pts = rawPoints.map((p) => ({ x: p.x / pxScale, y: p.y / pxScale }));

  // 2 passes of Chaikin corner-cutting while anchoring exact tail & head endpoints
  for (let pass = 0; pass < 2; pass++) {
    if (pts.length < 3) break;
    const next: Array<{ x: number; y: number }> = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      if (i > 0) {
        next.push({ x: p0.x * 0.75 + p1.x * 0.25, y: p0.y * 0.75 + p1.y * 0.25 });
      }
      if (i < pts.length - 2) {
        next.push({ x: p0.x * 0.25 + p1.x * 0.75, y: p0.y * 0.25 + p1.y * 0.75 });
      }
    }
    next.push(pts[pts.length - 1]);
    pts = next;
  }

  const cumLen: number[] = [0];
  let totalLen = 0;
  for (let i = 1; i < pts.length; i++) {
    totalLen += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    cumLen.push(totalLen);
  }
  if (totalLen < 2.2) return [];

  const count = Math.min(maxSamples, Math.max(16, Math.ceil(totalLen * 0.95)));
  const out: Array<{ x: number; y: number }> = [];
  let seg = 0;
  for (let k = 0; k < count; k++) {
    const targetDist = (k / (count - 1)) * totalLen;
    while (seg < cumLen.length - 2 && cumLen[seg + 1] < targetDist) {
      seg++;
    }
    const segStart = cumLen[seg];
    const segEnd = cumLen[seg + 1];
    const span = Math.max(0.0001, segEnd - segStart);
    const t = Math.max(0, Math.min(1, (targetDist - segStart) / span));
    out.push({
      x: pts[seg].x + (pts[seg + 1].x - pts[seg].x) * t,
      y: pts[seg].y + (pts[seg + 1].y - pts[seg].y) * t,
    });
  }
  return out;
}

function smootherstep01(u: number): number {
  const c = Math.max(0, Math.min(1, u));
  return c * c * c * (c * (c * 6 - 15) + 10);
}

type IdleExprName = "open" | "glanceL" | "glanceR" | "happy";

const MEMBER_IDLE_MOTION = [
  // haerin: cool, silky kitty float
  { omega: 1.38, ampY: 1.85, driftX: 2.3, driftFreq: 0.62, armRot: 2.4, legRot: 2.0, headTilt: 1.45, torsoTilt: 0.85 },
  // hanni: bright, bubbly rhythmic float
  { omega: 1.62, ampY: 2.25, driftX: 2.9, driftFreq: 0.74, armRot: 3.3, legRot: 2.7, headTilt: 1.9, torsoTilt: 1.15 },
  // minji: calm, poised balanced float
  { omega: 1.32, ampY: 1.75, driftX: 2.1, driftFreq: 0.56, armRot: 2.1, legRot: 1.8, headTilt: 1.3, torsoTilt: 0.8 },
  // danielle: gentle dreamy cozy float (clasped arms)
  { omega: 1.48, ampY: 2.05, driftX: 2.5, driftFreq: 0.66, armRot: 0.85, legRot: 2.2, headTilt: 1.85, torsoTilt: 1.0 },
  // hyein: tall buoyant carefree float
  { omega: 1.52, ampY: 2.15, driftX: 2.7, driftFreq: 0.69, armRot: 2.9, legRot: 2.5, headTilt: 1.65, torsoTilt: 1.05 },
] as const;

interface MemberRuntime {
  phase: "waiting" | "entering" | "idle" | "flying" | "dancing" | "encounter";
  x: number;
  y: number;
  vx: number;
  vy: number;
  hoverVx: number;
  hoverVy: number;
  flyElapsed: number;
  flightStartX: number;
  flightStartY: number;
  flightCtrlX: number;
  flightCtrlY: number;
  flightDur: number;
  idleBlend: number;
  swoopSign: 1 | -1;
  homeX: number;
  homeY: number;
  targetX: number;
  targetY: number;
  facing: 1 | -1;
  turnDir: 1 | -1;
  yaw: number;
  yawVel: number;
  windAmt: number;
  windX: number;
  hairPhase: number;
  smoothHeadOx: number;
  smoothHeadOy: number;
  mainFrame: MainFrameName;
  pitchDeg: number;
  waitElapsedMs: number;
  flyAccum: number;
  flyIdx: number;
  roamCooldown: number;
  blinkCooldown: number;
  isBlinking: boolean;
  doubleBlinkPending: boolean;
  idleExpr: IdleExprName;
  idleExprCooldown: number;
  idleExprRemaining: number;
  hopY: number;
  hopVel: number;
  happyUntil: number;
  encounterUntil: number;
  encounterFlyAfter: boolean;
  hovered: boolean;
  focused: boolean;
  trail: TrailPoint[];
  trailPower: number;
  idleMoodTimer: number;
  idlePoseIdx: number;
  hairLagX: number;
  hairLagY: number;
  hairVelX: number;
  hairVelY: number;
  lastMoveVx: number;
  brakeUntil: number;
}

export const HeroNewJeansSprites: React.FC<HeroNewJeansSpritesProps> = ({
  visible,
  isDarkMode,
  isDancing = false,
  paused = false,
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const trailCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const bodyGroupRefs = useRef<(SVGGElement | null)[]>([]);
  const hairSvgRefs = useRef<(SVGGElement | null)[]>([]);
  const fluidHairCrownInkRefs = useRef<(SVGEllipseElement | null)[]>([]);
  const fluidHairCrownFillRefs = useRef<(SVGEllipseElement | null)[]>([]);
  const fluidHairOutlineRefs = useRef<(SVGPathElement | null)[]>([]);
  const fluidHairFillRefs = useRef<(SVGPathElement | null)[]>([]);
  const fluidHairSheenRefs = useRef<(SVGPathElement | null)[]>([]);
  const fluidHairClipLRefs = useRef<(SVGGElement | null)[]>([]);
  const fluidHairClipRRefs = useRef<(SVGGElement | null)[]>([]);
  const leftLegRefs = useRef<(SVGGElement | null)[]>([]);
  const rightLegRefs = useRef<(SVGGElement | null)[]>([]);
  const leftArmRefs = useRef<(SVGGElement | null)[]>([]);
  const rightArmRefs = useRef<(SVGGElement | null)[]>([]);
  const torsoRefs = useRef<(SVGGElement | null)[]>([]);
  const headRefs = useRef<(SVGGElement | null)[]>([]);
  const shadowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const isDancingRef = useRef(isDancing);
  const isPausedRef = useRef(paused);
  const syncPlaybackRef = useRef<(() => void) | null>(null);

  const [enteredByMember, setEnteredByMember] = useState<boolean[]>(() =>
    MEMBERS.map(() => false)
  );
  const [mainFramesByMember, setMainFramesByMember] = useState<MainFrameName[]>(() =>
    MEMBERS.map(() => "idle1")
  );
  const [facingsByMember, setFacingsByMember] = useState<(1 | -1)[]>(() =>
    MEMBERS.map((m) => (m.entrySide === "left" ? 1 : -1))
  );
  const [idleExprsByMember, setIdleExprsByMember] = useState<IdleExprName[]>(() =>
    MEMBERS.map(() => "open")
  );
  const [activeHoverId, setActiveHoverId] = useState<string | null>(null);
  const [emotesByMember, setEmotesByMember] = useState<(EmoteBurst | null)[]>(() =>
    MEMBERS.map(() => null)
  );
  const [notesByMember, setNotesByMember] = useState<FloatingNote[][]>(() =>
    MEMBERS.map(() => [])
  );

  const clickCountRef = useRef<number[]>(MEMBERS.map(() => 0));
  const nextIdRef = useRef(1);
  const activeTimersRef = useRef<number[]>([]);

  useEffect(() => {
    isDancingRef.current = isDancing;
    if (!isDancing) {
      setNotesByMember(MEMBERS.map(() => []));
    }
  }, [isDancing]);

  useEffect(() => {
    isPausedRef.current = paused;
    syncPlaybackRef.current?.();
  }, [paused]);

  const memberArt = useMemo(() => {
    return MEMBERS.map((member) => {
      const { mainFrames, idleLayers } = buildMemberArtFrames(member);
      const isBlackHair = member.id === "danielle" || member.id === "minji";
      const palette: Record<string, string> = {
        O: isDarkMode ? "#16161d" : "#0e0e12",
        E: "#09090b",
        e: "#ffffff",
        W: "#ffffff",
        K: member.skinHex,
        d: member.skinShadowHex,
        m: "#f43f5e",
        H: isDarkMode && isBlackHair ? "#24232c" : member.hairHex,
        h: isDarkMode && isBlackHair ? "#4c495a" : member.hairSheenHex,
        s: isDarkMode && isBlackHair ? "#16151c" : member.hairShadeHex,
        I: member.irisHex,
        l: member.irisLightHex,
        A: member.dressHex,
        a: member.dressShadeHex,
        Y: "#facc15",
        T: "#fb923c",
        R: "#ff5a36",
        B: "#38bdf8",
        P: "#a855f7",
      };

      const mainSvgNodes = {} as Record<MainFrameName, React.ReactNode[]>;
      for (const [frameKey, gridRows] of Object.entries(mainFrames)) {
        mainSvgNodes[frameKey as MainFrameName] = renderRects(gridRows, palette);
      }

      const bunnyIconNodes = renderRects(BUNNY_ICON_GRID, {
        O: member.accentHex,
        W: isDarkMode ? "#141418" : "#ffffff",
      });
      const heartNodes = renderRects(HEART_GRID, {
        O: "#09090b",
        A: member.accentHex,
      });
      const singleNoteNodes = renderRects(NOTE_SINGLE_GRID, {
        A: member.accentHex,
      });
      const doubleNoteNodes = renderRects(NOTE_DOUBLE_GRID, {
        A: member.accentHex,
      });

      const idleLayerNodes = {
        leftLeg: renderRects(idleLayers.leftLeg, palette),
        rightLeg: renderRects(idleLayers.rightLeg, palette),
        leftArm: renderRects(idleLayers.leftArm, palette),
        rightArm: renderRects(idleLayers.rightArm, palette),
        torso: renderRects(idleLayers.torso, palette),
        headOpen: renderRects(idleLayers.headOpen, palette),
        headBlink: renderRects(idleLayers.headBlink, palette),
        headGlanceL: renderRects(idleLayers.headGlanceL, palette),
        headGlanceR: renderRects(idleLayers.headGlanceR, palette),
        headHappy: renderRects(idleLayers.headHappy, palette),
        isFolded: idleLayers.isFolded,
      };

      const idleAccGrids = buildFluidHairAccessories(member.id);
      const fluidInitial = computeFluidHairPaths(member.id, 0, MEMBERS.indexOf(member), 0);
      const fluidHairAssets = {
        inkHex: palette.O,
        hairHex: palette.H,
        sheenHex: palette.h,
        bunsBehindCrown: member.id === "danielle",
        leftAccNodes: idleAccGrids.leftGrid ? renderRects(idleAccGrids.leftGrid, palette) : null,
        rightAccNodes: idleAccGrids.rightGrid ? renderRects(idleAccGrids.rightGrid, palette) : null,
        initialCrownCx: fluidInitial.crownCx,
        initialCrownCy: fluidInitial.crownCy,
        initialCrownRx: fluidInitial.crownRx,
        initialCrownRy: fluidInitial.crownRy,
        initialFillD: fluidInitial.fillD,
        initialSheenD: fluidInitial.sheenD,
        initialClipLTransform: fluidInitial.clipLTransform,
        initialClipRTransform: fluidInitial.clipRTransform,
      };

      return {
        member,
        mainSvgNodes,
        idleLayerNodes,
        fluidHairAssets,
        bunnyIconNodes,
        heartNodes,
        singleNoteNodes,
        doubleNoteNodes,
      };
    });
  }, [isDarkMode]);

  const runtimeRef = useRef<MemberRuntime[]>(
    MEMBERS.map((m, idx) => ({
      phase: "waiting",
      x: m.entrySide === "left" ? -90 - idx * 28 : 1600,
      y: 260 + (idx % 3) * 70,
      vx: 0,
      vy: 0,
      hoverVx: 0,
      hoverVy: 0,
      flyElapsed: 0,
      flightStartX: m.entrySide === "left" ? -90 - idx * 28 : 1600,
      flightStartY: 260 + (idx % 3) * 70,
      flightCtrlX: 160 + idx * 110,
      flightCtrlY: 260 + (idx % 3) * 70,
      flightDur: 1.4,
      idleBlend: 0,
      swoopSign: idx % 2 === 0 ? 1 : -1,
      homeX: 160 + idx * 110,
      homeY: 500,
      targetX: 160 + idx * 110,
      targetY: 320,
      facing: m.entrySide === "left" ? 1 : -1,
      turnDir: m.entrySide === "left" ? 1 : -1,
      yaw: m.entrySide === "left" ? 0.94 : -0.94,
      yawVel: 0,
      windAmt: 0,
      windX: 0,
      hairPhase: idx * 0.7,
      smoothHeadOx: 0,
      smoothHeadOy: 0,
      mainFrame: "idle1",
      pitchDeg: 0,
      waitElapsedMs: 0,
      flyAccum: 0,
      flyIdx: idx % FLY_R_CYCLE.length,
      roamCooldown: 1.3 + idx * 0.65,
      blinkCooldown: 1.5 + idx * 0.6,
      isBlinking: false,
      doubleBlinkPending: false,
      idleExpr: "open",
      idleExprCooldown: 3.2 + idx * 0.9,
      idleExprRemaining: 0,
      hopY: 0,
      hopVel: 0,
      happyUntil: 0,
      encounterUntil: 0,
      encounterFlyAfter: true,
      hovered: false,
      focused: false,
      trail: [],
      trailPower: 0,
      idleMoodTimer: 0.14 + idx * 0.06,
      idlePoseIdx: idx % IDLE_POSES_BY_MEMBER[m.id].length,
      hairLagX: 0,
      hairLagY: 0,
      hairVelX: 0,
      hairVelY: 0,
      lastMoveVx: m.entrySide === "left" ? 1 : -1,
      brakeUntil: 0,
    }))
  );

  useEffect(() => {
    if (!visible) return;

    const getRoamBounds = () => {
      const width = trackRef.current?.clientWidth || window.innerWidth || 1024;
      const height = trackRef.current?.clientHeight || window.innerHeight || 768;
      const isDesktop = width >= 768;
      const spriteWidth = isDesktop ? 108 : 90;
      const spriteHeight = isDesktop ? 96 : 80;
      const padX = Math.max(20, Math.min(54, width * 0.04));
      const minX = padX;
      const maxX = Math.max(minX + 60, width - spriteWidth - padX);
      const minY = Math.max(isDesktop ? 74 : 68, Math.round(height * 0.1));
      const maxY = Math.max(
        minY + 80,
        height - spriteHeight - (isDesktop ? 22 : 24)
      );
      return {
        width,
        height,
        isDesktop,
        spriteWidth,
        spriteHeight,
        minX,
        maxX,
        minY,
        maxY,
      };
    };

    const getStageSlots = () => {
      const { width, isDesktop, spriteWidth, minY, maxY } = getRoamBounds();
      const halfSprite = spriteWidth / 2;
      // Gently staggered V-arc formation across lower-mid hero sky for vinyl dance & entry
      const yOffsets = [0, -14, -24, -14, 0];

      return MEMBERS.map((m, idx) => {
        const ratio = isDesktop ? m.desktopSlotRatio : m.mobileSlotRatio;
        const center = width * ratio;
        const x = Math.round(
          Math.max(12, Math.min(width - spriteWidth - 12, center - halfSprite))
        );
        const y = Math.round(
          Math.max(minY, Math.min(maxY, maxY + yOffsets[idx]))
        );
        return { x, y };
      });
    };

    const pickRoamTarget = (
      selfIdx: number,
      curX: number,
      curY: number,
      bounds: ReturnType<typeof getRoamBounds>
    ) => {
      const { minX, maxX, minY, maxY } = bounds;
      const spanX = Math.max(80, maxX - minX);
      const spanY = Math.max(80, maxY - minY);
      let bestX = Math.round(minX + Math.random() * spanX);
      let bestY = Math.round(minY + Math.random() * spanY);
      let bestScore = -Infinity;

      for (let attempt = 0; attempt < 24; attempt++) {
        const candX = Math.round(minX + Math.random() * spanX);
        const candY = Math.round(minY + Math.random() * spanY);
        const travelDist = Math.hypot(candX - curX, candY - curY);
        if (travelDist < Math.min(220, Math.hypot(spanX, spanY) * 0.34)) continue;

        let nearestPeerDist = Infinity;
        runtimeRef.current.forEach((other, oIdx) => {
          if (oIdx === selfIdx) return;
          const refX = other.phase === "flying" ? other.targetX : other.x;
          const refY = other.phase === "flying" ? other.targetY : other.y;
          const d = Math.hypot(candX - refX, candY - refY);
          if (d < nearestPeerDist) nearestPeerDist = d;
        });

        const score =
          Math.min(nearestPeerDist, 240) +
          Math.min(travelDist, 420) * 0.25;
        if (score > bestScore) {
          bestScore = score;
          bestX = candX;
          bestY = candY;
        }
      }
      return { x: bestX, y: bestY };
    };

    const showMemberQuote = (memberIdx: number, quote: string, durationMs: number) => {
      const emoteId = nextIdRef.current++;
      setEmotesByMember((prev) =>
        prev.map((item, idx) => (idx === memberIdx ? { id: emoteId, quote } : item))
      );
      const clearTimer = window.setTimeout(() => {
        setEmotesByMember((prev) =>
          prev.map((item, idx) =>
            idx === memberIdx && item?.id === emoteId ? null : item
          )
        );
      }, durationMs);
      activeTimersRef.current.push(clearTimer);
    };

    const initialSlots = getStageSlots();
    const initialBounds = getRoamBounds();

    const initialMainFrames: MainFrameName[] = MEMBERS.map(() => "idle1");
    const initialFacings: (1 | -1)[] = MEMBERS.map((m) =>
      m.entrySide === "left" ? 1 : -1
    );
    const initialIdleExprs: IdleExprName[] = MEMBERS.map(() => "open");
    const initialEntered: boolean[] = MEMBERS.map(() => false);

    setMainFramesByMember(initialMainFrames);
    setFacingsByMember(initialFacings);
    setIdleExprsByMember(initialIdleExprs);
    setEnteredByMember(initialEntered);

    const trailCoreColors = MEMBERS.map((m) => mixHexWithWhite(m.pastelHex, 0.56));
    const scratchCanvas = document.createElement("canvas");
    const scratchCtx = scratchCanvas.getContext("2d");

    runtimeRef.current.forEach((rt, idx) => {
      const m = MEMBERS[idx];
      const slot = initialSlots[idx];
      const entryAltitudeRatio = 0.24 + ((idx * 17) % 52) / 100;
      const startY = Math.round(
        initialBounds.minY +
          (initialBounds.maxY - initialBounds.minY) * entryAltitudeRatio
      );
      rt.homeX = slot.x;
      rt.homeY = slot.y;
      rt.targetX = slot.x;
      rt.targetY = slot.y;
      rt.phase = "waiting";
      rt.x = m.entrySide === "left" ? -124 : initialBounds.width + 20;
      rt.y = startY;
      rt.vx = 0;
      rt.vy = 0;
      rt.hoverVx = 0;
      rt.hoverVy = 0;
      rt.flyElapsed = 0;
      rt.flightStartX = rt.x;
      rt.flightStartY = rt.y;
      rt.flightCtrlX = (rt.x + slot.x) * 0.5;
      rt.flightCtrlY = (rt.y + slot.y) * 0.5;
      rt.flightDur = 1.45;
      rt.idleBlend = 0;
      rt.swoopSign = idx % 2 === 0 ? 1 : -1;
      rt.facing = m.entrySide === "left" ? 1 : -1;
      rt.turnDir = m.entrySide === "left" ? 1 : -1;
      rt.yaw = m.entrySide === "left" ? 0.94 : -0.94;
      rt.yawVel = 0;
      rt.windAmt = 0;
      rt.windX = 0;
      rt.hairPhase = idx * 0.7;
      rt.smoothHeadOx = 0;
      rt.smoothHeadOy = 0;
      rt.mainFrame = "idle1";
      rt.pitchDeg = 0;
      rt.waitElapsedMs = 0;
      rt.flyAccum = 0;
      rt.flyIdx = idx % FLY_R_CYCLE.length;
      rt.roamCooldown = 1.4 + idx * 0.65;
      rt.blinkCooldown = 1.4 + idx * 0.5;
      rt.isBlinking = false;
      rt.doubleBlinkPending = false;
      rt.idleExpr = "open";
      rt.idleExprCooldown = 3.0 + idx * 0.95;
      rt.idleExprRemaining = 0;
      rt.hopY = 0;
      rt.hopVel = 0;
      rt.happyUntil = 0;
      rt.encounterUntil = 0;
      rt.encounterFlyAfter = true;
      rt.hovered = false;
      rt.focused = false;
      rt.trail = [];
      rt.trailPower = 0;
      rt.idleMoodTimer = 0.14 + idx * 0.06;
      rt.idlePoseIdx = idx % IDLE_POSES_BY_MEMBER[m.id].length;
      rt.hairLagX = 0;
      rt.hairLagY = 0;
      rt.hairVelX = 0;
      rt.hairVelY = 0;
      rt.lastMoveVx = m.entrySide === "left" ? 1 : -1;
      rt.brakeUntil = 0;
    });

    const PX = 2; // 2x2 CSS pixel grid so curved trails share crisp pixel art resolution

    const renderTrails = (
      clock: number,
      bounds: ReturnType<typeof getRoamBounds>
    ) => {
      const canvas = trailCanvasRef.current;
      if (!canvas) return;
      const vw = Math.max(1, Math.round(bounds.width / PX));
      const vh = Math.max(1, Math.round(bounds.height / PX));
      if (canvas.width !== vw || canvas.height !== vh) {
        canvas.width = vw;
        canvas.height = vh;
      }
      if (scratchCanvas.width !== vw || scratchCanvas.height !== vh) {
        scratchCanvas.width = vw;
        scratchCanvas.height = vh;
      }
      const ctx = canvas.getContext("2d");
      if (!ctx || !scratchCtx) return;

      ctx.imageSmoothingEnabled = false;
      scratchCtx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, vw, vh);

      const maxHalfW = bounds.isDesktop ? 14.2 : 11.0;

      runtimeRef.current.forEach((rt, idx) => {
        if (rt.phase === "waiting" || rt.trailPower <= 0.015 || rt.trail.length < 2) {
          return;
        }
        const member = MEMBERS[idx];
        const resampled = smoothAndResampleTrail(rt.trail, PX, 96);
        const count = resampled.length;
        if (count < 2) return;

        let minBx = vw;
        let minBy = vh;
        let maxBx = 0;
        let maxBy = 0;
        const pad = Math.ceil(maxHalfW + 4);
        for (let i = 0; i < count; i++) {
          const p = resampled[i];
          if (p.x - pad < minBx) minBx = Math.floor(p.x - pad);
          if (p.y - pad < minBy) minBy = Math.floor(p.y - pad);
          if (p.x + pad > maxBx) maxBx = Math.ceil(p.x + pad);
          if (p.y + pad > maxBy) maxBy = Math.ceil(p.y + pad);
        }
        minBx = Math.max(0, minBx);
        minBy = Math.max(0, minBy);
        maxBx = Math.min(vw, maxBx);
        maxBy = Math.min(vh, maxBy);
        const bw = maxBx - minBx;
        const bh = maxBy - minBy;
        if (bw <= 0 || bh <= 0) return;

        scratchCtx.globalCompositeOperation = "source-over";
        scratchCtx.globalAlpha = 1;
        scratchCtx.clearRect(minBx, minBy, bw, bh);

        const tangents: Array<{ tx: number; ty: number; nx: number; ny: number }> =
          new Array(count);
        for (let k = 0; k < count; k++) {
          const prev = resampled[Math.max(0, k - 1)];
          const next = resampled[Math.min(count - 1, k + 1)];
          const dx = next.x - prev.x;
          const dy = next.y - prev.y;
          const len = Math.hypot(dx, dy) || 1;
          const tx = dx / len;
          const ty = dy / len;
          tangents[k] = { tx, ty, nx: -ty, ny: tx };
        }

        const fillRibbonPass = (
          widthRatio: number,
          fillStyle: string,
          uStart: number,
          rippleEdge: boolean
        ) => {
          const leftEdge: Array<{ x: number; y: number }> = [];
          const rightEdge: Array<{ x: number; y: number }> = [];
          let headCenter: { x: number; y: number } | null = null;
          let headTangent: { tx: number; ty: number; nx: number; ny: number } | null = null;
          let headR = 0;

          for (let k = 0; k < count; k++) {
            const u = k / (count - 1);
            if (u < uStart) continue;

            let baseHalfW: number;
            if (u > 0.87) {
              const leadT = (1 - u) / 0.13;
              baseHalfW =
                maxHalfW * (0.62 + 0.38 * Math.sin(leadT * Math.PI * 0.5));
            } else {
              const tailT = (u - uStart) / Math.max(0.01, 0.87 - uStart);
              baseHalfW = maxHalfW * Math.pow(Math.max(0, tailT), 0.52);
            }
            baseHalfW *= 0.45 + 0.55 * rt.trailPower;

            if (rippleEdge && u < 0.48) {
              const wave =
                Math.sin(u * 14 - clock * 12 + idx * 1.9) *
                0.65 *
                (1 - u / 0.48);
              baseHalfW = Math.max(0, baseHalfW + wave);
            }

            const r = baseHalfW * widthRatio;
            const pt = resampled[k];
            const tan = tangents[k];
            leftEdge.push({ x: pt.x + tan.nx * r, y: pt.y + tan.ny * r });
            rightEdge.push({ x: pt.x - tan.nx * r, y: pt.y - tan.ny * r });
            headCenter = pt;
            headTangent = tan;
            headR = r;
          }

          if (leftEdge.length < 2 || !headCenter || !headTangent) return;

          scratchCtx.fillStyle = fillStyle;
          scratchCtx.beginPath();
          scratchCtx.moveTo(leftEdge[0].x, leftEdge[0].y);
          for (let i = 1; i < leftEdge.length; i++) {
            scratchCtx.lineTo(leftEdge[i].x, leftEdge[i].y);
          }

          // Smooth rounded nose cap behind the flying character
          if (headR > 0.35) {
            const capSteps = 5;
            for (let c = 1; c < capSteps; c++) {
              const ang = (c / capSteps) * Math.PI;
              const cosA = Math.cos(ang);
              const sinA = Math.sin(ang);
              scratchCtx.lineTo(
                headCenter.x + (headTangent.nx * cosA + headTangent.tx * sinA) * headR,
                headCenter.y + (headTangent.ny * cosA + headTangent.ty * sinA) * headR
              );
            }
          }

          for (let i = rightEdge.length - 1; i >= 0; i--) {
            scratchCtx.lineTo(rightEdge[i].x, rightEdge[i].y);
          }
          scratchCtx.closePath();
          scratchCtx.fill();
        };

        // Solid 3-tone Powerpuff pixel streamer (zero vertical banding gaps!)
        fillRibbonPass(1.0, member.accentHex, 0.02, true);
        fillRibbonPass(0.68, member.pastelHex, 0.07, false);
        fillRibbonPass(0.32, trailCoreColors[idx], 0.14, false);

        // Smooth fade along full ribbon trajectory without any seam double-darkening
        const tailPt = resampled[0];
        const headPt = resampled[count - 1];
        if (Math.hypot(headPt.x - tailPt.x, headPt.y - tailPt.y) >= 3) {
          const grad = scratchCtx.createLinearGradient(
            tailPt.x,
            tailPt.y,
            headPt.x,
            headPt.y
          );
          grad.addColorStop(0, "rgba(0,0,0,0)");
          grad.addColorStop(0.16, "rgba(0,0,0,0.34)");
          grad.addColorStop(0.5, "rgba(0,0,0,0.74)");
          grad.addColorStop(0.84, "rgba(0,0,0,0.92)");
          grad.addColorStop(1, "rgba(0,0,0,0.98)");
          scratchCtx.globalCompositeOperation = "destination-in";
          scratchCtx.fillStyle = grad;
          scratchCtx.fillRect(minBx, minBy, bw, bh);
          scratchCtx.globalCompositeOperation = "source-over";
        }

        ctx.globalAlpha = Math.min(0.92, rt.trailPower * 0.92);
        ctx.drawImage(scratchCanvas, minBx, minBy, bw, bh, minBx, minBy, bw, bh);

        // Twinkling pixel velocity sparkles trailing along the full ribbon sweep
        if (rt.trailPower > 0.16) {
          for (let s = 0; s < 7; s++) {
            const phase = (clock * 1.45 + s * 0.143 + idx * 0.37) % 1;
            const uSpark = Math.max(0.05, 0.9 - phase * 0.85);
            const k = Math.min(count - 1, Math.max(0, Math.round(uSpark * (count - 1))));
            const spPt = resampled[k];
            const { tx, ty, nx, ny } = tangents[k];
            const twinkle = Math.sin(clock * 17 + s * 2.3 + idx) > -0.25;
            if (!twinkle) continue;

            const side = s % 2 === 0 ? 1 : -1;
            const lat = side * (maxHalfW * (0.38 + 0.52 * (1 - uSpark * 0.4)) + (s % 2));
            const sx = Math.round(spPt.x + nx * lat);
            const sy = Math.round(spPt.y + ny * lat);
            ctx.globalAlpha = rt.trailPower * (1 - phase) * 0.88;
            ctx.fillStyle = s % 2 === 0 ? "#ffffff" : member.pastelHex;
            const streakW = Math.abs(tx) >= Math.abs(ty) && s < 3 ? 2 : 1;
            const streakH = Math.abs(ty) > Math.abs(tx) && s < 3 ? 2 : 1;
            ctx.fillRect(sx, sy, streakW, streakH);
          }
        }
      });

      ctx.globalAlpha = 1;
    };

    const applyDomPositions = (
      danceIdx: number,
      dancingNow: boolean,
      clock: number,
      bounds: ReturnType<typeof getRoamBounds>
    ) => {
      const { maxY, spriteWidth, spriteHeight } = bounds;

      runtimeRef.current.forEach((rt, idx) => {
        const el = itemRefs.current[idx];
        const hairEl = hairSvgRefs.current[idx];
        const shadowEl = shadowRefs.current[idx];
        const prof = MEMBER_IDLE_MOTION[idx] ?? MEMBER_IDLE_MOTION[0];

        // Individualized zero-gravity figure-8 levitation & secondary overlapping limb motion
        const phase = clock * prof.omega + idx * 1.25;
        const breathWave = Math.sin(phase) + Math.sin(phase * 0.5 + 0.7) * 0.18;
        const headFollowWave = Math.sin(phase - 0.42);
        const headSwayWave = Math.sin(clock * (prof.omega * 0.5) + idx * 2.1);
        const leftArmWave = Math.sin(phase - 0.75);
        const isFoldedArm = false;
        const rightArmWave = isFoldedArm ? leftArmWave : Math.sin(phase - 1.18);
        const backHairWave = Math.sin(phase - 0.58);
        const legDriftWave = Math.sin(clock * (prof.omega * 0.72) + idx * 1.45);
        const legAltWave = Math.sin(clock * (prof.omega * 0.72) + idx * 1.45 + 0.85);

        const dFreqA = prof.driftFreq;
        const dFreqB = prof.driftFreq * 0.47;
        const idleHoverX =
          Math.sin(clock * dFreqA + idx * 1.9) * prof.driftX +
          Math.sin(clock * dFreqB + idx * 0.8) * (prof.driftX * 0.35);
        const idleHoverVx =
          Math.cos(clock * dFreqA + idx * 1.9) * prof.driftX * dFreqA +
          Math.cos(clock * dFreqB + idx * 0.8) * (prof.driftX * 0.35) * dFreqB;

        const idleHoverY = breathWave * prof.ampY;
        const idleHoverVy =
          (Math.cos(phase) * prof.omega +
            Math.cos(phase * 0.5 + 0.7) * (prof.omega * 0.09)) *
          prof.ampY;

        const flightWaveY = Math.sin(clock * 3.0 + idx * 1.4) * 1.9;
        const flightWaveVy = Math.cos(clock * 3.0 + idx * 1.4) * 1.9 * 3.0;

        const wIdle = Math.max(0, Math.min(1, rt.idleBlend));
        const danceLift =
          dancingNow && rt.phase === "dancing"
            ? danceIdx === 1
              ? -1.6
              : danceIdx === 3
                ? -6.0
                : -3.0
            : 0;
        const flyWeight = dancingNow && rt.phase === "dancing" ? 0.25 : 1 - wIdle;

        const hoverX = idleHoverX * wIdle;
        const hoverY = idleHoverY * wIdle + flightWaveY * flyWeight + danceLift;

        rt.hoverVx = idleHoverVx * wIdle;
        rt.hoverVy = idleHoverVy * wIdle + flightWaveVy * flyWeight;

        const totalX = rt.x + hoverX;
        const totalY = rt.y + rt.hopY + hoverY;
        // Subtle weightless air-current bank happens inside the SVG body group so idle never forces DOM layer rotation blur
        const idleBankDeg = Math.max(-1.05, Math.min(1.05, idleHoverVx * 0.14)) * wIdle;
        const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
        const absYaw = Math.abs(rt.yaw);
        const isSettledIdle =
          wIdle >= 0.96 && absYaw < 0.025 && Math.abs(rt.pitchDeg) < 0.05;
        const domX = isSettledIdle ? Math.round(totalX * dpr) / dpr : totalX;
        const domY = isSettledIdle ? Math.round(totalY * dpr) / dpr : totalY;
        const pxToSvg = GRID_WIDTH / spriteWidth;

        if (el) {
          el.style.transform = isSettledIdle
            ? `translate(${domX}px, ${domY}px)`
            : `translate3d(${domX.toFixed(3)}px, ${domY.toFixed(3)}px, 0) rotate(${rt.pitchDeg.toFixed(3)}deg)`;
        }

        const bodyGroupEl = bodyGroupRefs.current[idx];
        if (bodyGroupEl) {
          // 60fps continuous sub-step bridge between the 17 discrete 3D yaw angles so turns glide without stepping
          let frameYaw = 0;
          const m = /^turn([LR])(\d)/.exec(rt.mainFrame);
          if (m) {
            const sgn = m[1] === "R" ? 1 : -1;
            frameYaw = sgn * (TURN_YAWS[Number(m[2]) - 1] ?? 0);
          } else if (rt.mainFrame.startsWith("flyR")) {
            frameYaw = 0.95;
          } else if (rt.mainFrame.startsWith("flyL")) {
            frameYaw = -0.95;
          }
          const yawDiff = rt.yaw - frameYaw;
          const turnShiftX = absYaw >= 0.055 && !rt.mainFrame.startsWith("fly") ? yawDiff * 0.85 : 0;
          const needsTransform =
            Math.abs(idleBankDeg) > 0.01 ||
            Math.abs(turnShiftX) > 0.01;
          if (needsTransform) {
            bodyGroupEl.setAttribute(
              "transform",
              `translate(${(36 + turnShiftX).toFixed(3)} 32) rotate(${idleBankDeg.toFixed(3)}) translate(-36 -32)`
            );
          } else {
            bodyGroupEl.removeAttribute("transform");
          }
        }

        // Articulated limb suspension with shoulder/hip/neck SVG <g> joint rotation & secondary follow-through
        const armAmp = (isFoldedArm ? 0.36 : 0.72) * pxToSvg;
        const torsoTiltDeg = headSwayWave * prof.torsoTilt * wIdle;
        const headTiltDeg =
          (Math.sin(clock * (prof.omega * 0.5) - 0.45 + idx * 2.1) * prof.headTilt +
            Math.max(-0.6, Math.min(0.6, idleHoverVx * 0.12))) *
          wIdle;
        const headDx = headSwayWave * 0.22 * wIdle * pxToSvg;
        const headDy = headFollowWave * 0.48 * wIdle * pxToSvg;

        if (hairEl) {
          const mFrame = rt.mainFrame;
          const isArticulatedIdleFrame =
            mFrame === "idle1" ||
            mFrame === "idle1Blink" ||
            mFrame === "idleFolded1" ||
            mFrame === "idleFolded1Blink";
          const activeHeadOx = isArticulatedIdleFrame
            ? rt.smoothHeadOx + rt.hairLagX * pxToSvg * 0.45 + headDx * 0.92
            : rt.smoothHeadOx;
          const activeHeadOy = isArticulatedIdleFrame
            ? rt.smoothHeadOy + rt.hairLagY * pxToSvg * 0.65 + headDy * 0.94
            : rt.smoothHeadOy;

          const fluid = computeFluidHairPaths(
            MEMBERS[idx].id,
            rt.hairPhase,
            idx,
            rt.hairLagX * pxToSvg,
            rt.hairLagY * pxToSvg,
            rt.yaw,
            rt.windAmt,
            activeHeadOx,
            activeHeadOy,
            rt.windX
          );

          hairEl.removeAttribute("transform");
          const crownInkEl = fluidHairCrownInkRefs.current[idx];
          const crownFillEl = fluidHairCrownFillRefs.current[idx];
          const outlinePathEl = fluidHairOutlineRefs.current[idx];
          const fillPathEl = fluidHairFillRefs.current[idx];
          const sheenPathEl = fluidHairSheenRefs.current[idx];
          const clipLEl = fluidHairClipLRefs.current[idx];
          const clipREl = fluidHairClipRRefs.current[idx];
          if (crownInkEl) {
            crownInkEl.setAttribute("cx", fluid.crownCx.toFixed(2));
            crownInkEl.setAttribute("cy", fluid.crownCy.toFixed(2));
            crownInkEl.setAttribute("rx", fluid.crownRx.toFixed(2));
            crownInkEl.setAttribute("ry", fluid.crownRy.toFixed(2));
          }
          if (crownFillEl) {
            crownFillEl.setAttribute("cx", fluid.crownCx.toFixed(2));
            crownFillEl.setAttribute("cy", fluid.crownCy.toFixed(2));
            crownFillEl.setAttribute("rx", fluid.crownRx.toFixed(2));
            crownFillEl.setAttribute("ry", fluid.crownRy.toFixed(2));
          }
          if (outlinePathEl) outlinePathEl.setAttribute("d", fluid.fillD);
          if (fillPathEl) fillPathEl.setAttribute("d", fluid.fillD);
          if (sheenPathEl) sheenPathEl.setAttribute("d", fluid.sheenD);
          if (clipLEl && fluid.clipLTransform) {
            clipLEl.setAttribute("transform", fluid.clipLTransform);
          }
          if (clipREl && fluid.clipRTransform) {
            clipREl.setAttribute("transform", fluid.clipRTransform);
          }
        }

        const leftLegEl = leftLegRefs.current[idx];
        const rightLegEl = rightLegRefs.current[idx];
        const leftArmEl = leftArmRefs.current[idx];
        const rightArmEl = rightArmRefs.current[idx];
        const torsoEl = torsoRefs.current[idx];
        const headEl = headRefs.current[idx];

        if (leftLegEl) {
          const legRot = legDriftWave * prof.legRot * wIdle;
          const legDy = legDriftWave * 0.62 * wIdle * pxToSvg;
          leftLegEl.setAttribute(
            "transform",
            `translate(31.68 ${(48 + legDy).toFixed(3)}) rotate(${legRot.toFixed(3)}) translate(-31.68 -48)`
          );
        }
        if (rightLegEl) {
          const legRot = -legAltWave * prof.legRot * 0.9 * wIdle;
          const legDy = -legAltWave * 0.54 * wIdle * pxToSvg;
          rightLegEl.setAttribute(
            "transform",
            `translate(39.31 ${(48 + legDy).toFixed(3)}) rotate(${legRot.toFixed(3)}) translate(-39.31 -48)`
          );
        }
        const armPivotLX = isFoldedArm ? 35.5 : 29.88;
        const armPivotRX = isFoldedArm ? 35.5 : 41.18;
        const armPivotY = isFoldedArm ? 41.28 : 40.19;
        if (leftArmEl) {
          const armRot = isFoldedArm ? torsoTiltDeg * 0.65 : -leftArmWave * prof.armRot * wIdle;
          const armDy = leftArmWave * armAmp * wIdle;
          leftArmEl.setAttribute(
            "transform",
            `translate(${armPivotLX} ${(armPivotY + armDy).toFixed(3)}) rotate(${armRot.toFixed(3)}) translate(${-armPivotLX} ${-armPivotY})`
          );
        }
        if (rightArmEl) {
          const armRot = isFoldedArm ? torsoTiltDeg * 0.65 : rightArmWave * prof.armRot * wIdle;
          const armDy = rightArmWave * armAmp * wIdle;
          rightArmEl.setAttribute(
            "transform",
            `translate(${armPivotRX} ${(armPivotY + armDy).toFixed(3)}) rotate(${armRot.toFixed(3)}) translate(${-armPivotRX} ${-armPivotY})`
          );
        }
        if (torsoEl) {
          const torsoDx = headSwayWave * 0.2 * wIdle * pxToSvg;
          const torsoDy = breathWave * 0.22 * wIdle * pxToSvg;
          torsoEl.setAttribute(
            "transform",
            `translate(${(35.5 + torsoDx).toFixed(3)} ${(43 + torsoDy).toFixed(3)}) rotate(${torsoTiltDeg.toFixed(3)}) translate(-35.5 -43)`
          );
        }
        if (headEl) {
          headEl.setAttribute(
            "transform",
            `translate(${(35.5 + headDx).toFixed(3)} ${(37.5 + headDy).toFixed(3)}) rotate(${headTiltDeg.toFixed(3)}) translate(-35.5 -37.5)`
          );
        }

        const visualPitch = isSettledIdle ? idleBankDeg : rt.pitchDeg + idleBankDeg;

        // Sample body-center trail anchor rotated smoothly behind the tilted torso/feet
        const pitchRad = (visualPitch * Math.PI) / 180;
        const cosP = Math.cos(pitchRad);
        const sinP = Math.sin(pitchRad);
        const localTailX = -11 * rt.facing;
        const localTailY = 5;
        const anchorX = totalX + spriteWidth * 0.5 + (localTailX * cosP - localTailY * sinP);
        const anchorY = totalY + spriteHeight * 0.5 + (localTailX * sinP + localTailY * cosP);
        if (rt.trailPower > 0.015) {
          const lastPt = rt.trail[rt.trail.length - 1];
          if (
            !lastPt ||
            Math.hypot(anchorX - lastPt.x, anchorY - lastPt.y) >= 2.0 ||
            clock - lastPt.t >= 0.022
          ) {
            rt.trail.push({ x: anchorX, y: anchorY, t: clock });
          }
          const maxAge = rt.phase === "flying" || rt.phase === "entering" ? 1.25 : 0.65;
          while (rt.trail.length > 2 && clock - rt.trail[0].t > maxAge) {
            rt.trail.shift();
          }
          if (rt.trail.length > 90) {
            rt.trail.splice(0, rt.trail.length - 90);
          }
        } else if (rt.trail.length > 0) {
          rt.trail.length = 0;
        }

        if (shadowEl) {
          const heightAboveFloor = Math.max(0, maxY - (rt.y + rt.hopY + hoverY * 0.65));
          const floorFade = Math.max(0, 1 - heightAboveFloor / 85);
          shadowEl.style.opacity = floorFade.toFixed(3);
        }
      });

      renderTrails(clock, bounds);
    };

    applyDomPositions(0, false, 0, initialBounds);

    let animId = 0;
    let lastTime = performance.now();
    let beatClock = 0;
    let noteClock = 0;
    let isInViewport = true;
    // Member-to-member social encounter cooldown (~6.5s grace on entry, then ~16-26s between duo chats)
    let nextEncounterEligibleAt = lastTime + 6500;
    let prevMainFrames: MainFrameName[] = [...initialMainFrames];
    let prevFacings: (1 | -1)[] = [...initialFacings];
    let prevIdleExprs: IdleExprName[] = [...initialIdleExprs];
    let prevEntered: boolean[] = [...initialEntered];

    const stopLoop = () => {
      if (animId) {
        cancelAnimationFrame(animId);
        animId = 0;
      }
    };

    const startLoop = () => {
      if (!animId && isInViewport && !document.hidden && !isPausedRef.current) {
        lastTime = performance.now();
        animId = requestAnimationFrame(tick);
      }
    };

    const syncPlayback = () => {
      if (isInViewport && !document.hidden && !isPausedRef.current) {
        startLoop();
      } else {
        stopLoop();
      }
    };
    syncPlaybackRef.current = syncPlayback;

    const onVisibility = () => {
      syncPlayback();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const io = new IntersectionObserver(
      (entries) => {
        isInViewport = entries[0]?.isIntersecting ?? false;
        syncPlayback();
      },
      { threshold: 0 }
    );
    if (trackRef.current) {
      io.observe(trackRef.current);
    }

    const tick = (now: number) => {
      if (document.hidden || !isInViewport || isPausedRef.current) {
        animId = 0;
        lastTime = now;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const bounds = getRoamBounds();
      const { spriteWidth, spriteHeight } = bounds;
      const dancingNow = isDancingRef.current;
      beatClock += dt;
      const danceIdx = Math.floor(beatClock / 0.21) % DANCE_CYCLE.length;

      if (dancingNow) {
        noteClock += dt;
        if (noteClock >= 0.55) {
          noteClock = 0;
          const randomMember = Math.floor(Math.random() * MEMBERS.length);
          const rtCheck = runtimeRef.current[randomMember];
          if (rtCheck && rtCheck.phase !== "waiting" && rtCheck.phase !== "entering") {
            const noteId = nextIdRef.current++;
            const isDouble = noteId % 2 === 0;
            const offsetX = (Math.random() - 0.5) * 18;
            setNotesByMember((prev) =>
              prev.map((arr, idx) =>
                idx === randomMember
                  ? [...arr.slice(-2), { id: noteId, isDouble, offsetX }]
                  : arr
              )
            );
            const cleanup = window.setTimeout(() => {
              setNotesByMember((prev) =>
                prev.map((arr, idx) =>
                  idx === randomMember ? arr.filter((n) => n.id !== noteId) : arr
                )
              );
            }, 1050);
            activeTimersRef.current.push(cleanup);
          }
        }
      } else {
        noteClock = 0;
      }

      let mainFramesChanged = false;
      let facingsChanged = false;
      let idleExprsChanged = false;
      let enteredChanged = false;
      const nextMainFrames = [...prevMainFrames];
      const nextFacings = [...prevFacings];
      const nextIdleExprs = [...prevIdleExprs];
      const nextEntered = [...prevEntered];

      const halfW = spriteWidth / 2;
      const halfH = spriteHeight / 2;

      // Check for 2D mid-air member-to-member encounter when flying past each other anywhere on screen
      if (!dancingNow && now >= nextEncounterEligibleAt) {
        outer: for (let i = 0; i < MEMBERS.length; i++) {
          const a = runtimeRef.current[i];
          if (
            (a.phase !== "idle" && a.phase !== "flying") ||
            a.hovered ||
            a.focused ||
            now <= a.happyUntil
          ) {
            continue;
          }
          const aX = a.x + halfW;
          const aY = a.y + halfH;

          for (let j = i + 1; j < MEMBERS.length; j++) {
            const b = runtimeRef.current[j];
            if (
              (b.phase !== "idle" && b.phase !== "flying") ||
              b.hovered ||
              b.focused ||
              now <= b.happyUntil
            ) {
              continue;
            }
            if (a.phase !== "flying" && b.phase !== "flying") continue;

            const bX = b.x + halfW;
            const bY = b.y + halfH;
            const dist = Math.hypot(aX - bX, aY - bY);
            const minEnc = bounds.isDesktop ? 64 : 50;
            const maxEnc = bounds.isDesktop ? 132 : 102;
            if (dist >= minEnc && dist <= maxEnc) {
              nextEncounterEligibleAt = now + 16_000 + Math.random() * 10_000;

              const initIdx = a.phase === "flying" ? i : j;
              const partnerIdx = initIdx === i ? j : i;
              const initRt = runtimeRef.current[initIdx];
              const partnerRt = runtimeRef.current[partnerIdx];
              const initCenter = initRt.x + halfW;
              const partnerCenter = partnerRt.x + halfW;

              initRt.phase = "encounter";
              partnerRt.phase = "encounter";
              initRt.targetX = Math.max(bounds.minX, Math.min(bounds.maxX, initRt.x + initRt.vx * 0.08));
              initRt.targetY = Math.max(bounds.minY, Math.min(bounds.maxY, initRt.y + initRt.vy * 0.08));
              partnerRt.targetX = Math.max(bounds.minX, Math.min(bounds.maxX, partnerRt.x + partnerRt.vx * 0.08));
              partnerRt.targetY = Math.max(bounds.minY, Math.min(bounds.maxY, partnerRt.y + partnerRt.vy * 0.08));
              initRt.facing = partnerCenter >= initCenter ? 1 : -1;
              partnerRt.facing = -initRt.facing as 1 | -1;
              initRt.encounterUntil = now + 2300;
              partnerRt.encounterUntil = now + 2300;
              initRt.encounterFlyAfter = true;
              partnerRt.encounterFlyAfter = false;

              const [greetText, replyText] = getMemberEncounterPair(
                MEMBERS[initIdx].id,
                MEMBERS[partnerIdx].id
              );

              initRt.happyUntil = now + 980;
              initRt.hopVel = -118;
              initRt.hopY = -1;
              showMemberQuote(initIdx, greetText, 1150);

              const replyTimer = window.setTimeout(() => {
                if (isDancingRef.current || partnerRt.phase !== "encounter") return;
                partnerRt.happyUntil = performance.now() + 980;
                partnerRt.hopVel = -110;
                partnerRt.hopY = -1;
                showMemberQuote(partnerIdx, replyText, 1150);
              }, 340);
              activeTimersRef.current.push(replyTimer);

              break outer;
            }
          }
        }
      }

      runtimeRef.current.forEach((rt, idx) => {
        const spec = MEMBERS[idx];

        // Vertical jump physics (on click / wave / encounter) with cushioned landing
        if (rt.hopY < 0 || rt.hopVel < 0) {
          rt.hopVel += 640 * dt;
          rt.hopY += rt.hopVel * dt;
          if (rt.hopY >= 0) {
            rt.hopY = 0;
            rt.hopVel = 0;
          }
        }

        // Independent blink timer with occasional natural double-blink
        rt.blinkCooldown -= dt;
        if (rt.blinkCooldown <= 0) {
          if (!rt.isBlinking) {
            rt.isBlinking = true;
            rt.blinkCooldown = 0.13;
          } else {
            rt.isBlinking = false;
            if (!rt.doubleBlinkPending && Math.random() < 0.22) {
              rt.doubleBlinkPending = true;
              rt.blinkCooldown = 0.12;
            } else {
              rt.doubleBlinkPending = false;
              rt.blinkCooldown = 2.4 + Math.random() * 2.8;
            }
          }
        }

        // Subtle idle eye-glance & happy smile micro-expressions
        if ((rt.phase === "idle" || rt.phase === "encounter") && !rt.hovered && !rt.focused && now >= rt.happyUntil) {
          if (rt.idleExprRemaining > 0) {
            rt.idleExprRemaining -= dt;
            if (rt.idleExprRemaining <= 0) {
              if (rt.idleExpr !== "open" && !rt.isBlinking && Math.random() < 0.45) {
                rt.isBlinking = true;
                rt.blinkCooldown = 0.11;
              }
              rt.idleExpr = "open";
              rt.idleExprRemaining = 0;
            }
          } else {
            rt.idleExprCooldown -= dt;
            if (rt.idleExprCooldown <= 0) {
              rt.idleExprCooldown = 4.2 + Math.random() * 4.8;
              if (Math.random() < 0.22) {
                rt.idleExpr = "happy";
                rt.idleExprRemaining = 0.72 + Math.random() * 0.28;
              } else {
                // Peek toward nearest visible sister when available
                let nearestDx = 0;
                let nearestDist = Infinity;
                runtimeRef.current.forEach((other, oIdx) => {
                  if (oIdx === idx || other.phase === "waiting") return;
                  const dist = Math.hypot(other.x - rt.x, other.y - rt.y);
                  if (dist < nearestDist) {
                    nearestDist = dist;
                    nearestDx = other.x - rt.x;
                  }
                });
                rt.idleExpr =
                  Math.abs(nearestDx) > 12 && Math.random() < 0.72
                    ? nearestDx < 0
                      ? "glanceL"
                      : "glanceR"
                    : Math.random() < 0.5
                      ? "glanceL"
                      : "glanceR";
                rt.idleExprRemaining = 0.95 + Math.random() * 0.65;
              }
            }
          }
        } else {
          rt.idleExpr = "open";
          rt.idleExprRemaining = 0;
        }

        const easePitch = (targetDeg: number) => {
          rt.pitchDeg += (targetDeg - rt.pitchDeg) * (1 - Math.exp(-5.8 * dt));
        };

        const beginSmoothFlight = (
          destX: number,
          destY: number,
          baseSpeed: number,
          swoopSign: 1 | -1,
          allowArc: boolean
        ) => {
          rt.targetX = destX;
          rt.targetY = destY;
          rt.flightStartX = rt.x;
          rt.flightStartY = rt.y;
          rt.swoopSign = swoopSign;
          const dx = destX - rt.x;
          const dy = destY - rt.y;
          const dist = Math.hypot(dx, dy);
          let ctrlX = (rt.x + destX) * 0.5;
          let ctrlY = (rt.y + destY) * 0.5;
          if (allowArc && dist > 36) {
            const amp = Math.min(110, dist * 0.24) * swoopSign;
            const invDist = 1 / dist;
            ctrlX += -dy * invDist * amp;
            ctrlY += dx * invDist * amp;
            ctrlY = Math.max(bounds.minY - 22, Math.min(bounds.maxY + 10, ctrlY));
          }
          rt.flightCtrlX = ctrlX;
          rt.flightCtrlY = ctrlY;
          rt.flightDur = Math.max(0.75, Math.min(2.35, dist / Math.max(115, baseSpeed)));
          rt.flyElapsed = 0;
        };

        const steerToward = (
          _tx: number,
          _ty: number,
          _baseSpeed: number,
          _allowArc: boolean
        ) => {
          rt.flyElapsed += dt;
          const u = Math.min(1, rt.flyElapsed / Math.max(0.3, rt.flightDur));
          const s = smootherstep01(u);
          const inv = 1 - s;
          const goalX =
            inv * inv * rt.flightStartX +
            2 * inv * s * rt.flightCtrlX +
            s * s * rt.targetX;
          const goalY =
            inv * inv * rt.flightStartY +
            2 * inv * s * rt.flightCtrlY +
            s * s * rt.targetY;

          // Critically damped spring so position and velocity are C1/C2 smooth with zero snaps
          const omega = 10.5;
          const stiffness = omega * omega;
          const damping = 2 * omega;
          const ax = (goalX - rt.x) * stiffness - rt.vx * damping;
          const ay = (goalY - rt.y) * stiffness - rt.vy * damping;
          rt.vx += ax * dt;
          rt.vy += ay * dt;
          rt.x += rt.vx * dt;
          rt.y += rt.vy * dt;

          const remDist = Math.hypot(rt.targetX - rt.x, rt.targetY - rt.y);
          const curSpd = Math.hypot(rt.vx, rt.vy);

          if (Math.abs(rt.vx) > 16) {
            rt.lastMoveVx = rt.vx >= 0 ? 1 : -1;
          }
          if (Math.abs(rt.vx) > 36 && u < 0.9 && remDist > 28) {
            rt.facing = rt.vx > 0 ? 1 : -1;
          }

          // Continuous aerodynamic bank weighted gently by speed & eased back smoothly before hover (gated by turned angle so front never tilts like a board!)
          const horizRef = Math.max(64, Math.abs(rt.vx));
          const slopeDeg = (Math.atan2(rt.vy, horizRef) * 180) / Math.PI;
          const localForwardTilt = Math.max(-22, Math.min(26, 4 + slopeDeg * 0.48));
          const speedWeight = Math.min(1, curSpd / 85);
          const arrivalEase = u > 0.72 ? Math.max(0, 1 - (u - 0.72) / 0.28) : 1;
          const turnPitchFactor = smootherstep01((Math.abs(rt.yaw) - 0.32) / 0.44);
          const yawSign = Math.abs(rt.yaw) >= 0.01 ? (rt.yaw >= 0 ? 1 : -1) : rt.facing;
          const targetWorldPitch =
            localForwardTilt * speedWeight * arrivalEase * turnPitchFactor * yawSign;
          easePitch(targetWorldPitch);

          rt.flyAccum += dt;
          if (rt.flyAccum >= 0.15) {
            rt.flyAccum = 0;
            rt.flyIdx = (rt.flyIdx + 1) % FLY_R_CYCLE.length;
          }

          return u >= 1 && remDist < 2.2 && curSpd < 14;
        };

        if (rt.phase === "waiting") {
          rt.waitElapsedMs += dt * 1000;
          easePitch(0);
          if (rt.waitElapsedMs >= spec.entryDelayMs) {
            rt.phase = "entering";
            rt.facing = spec.entrySide === "left" ? 1 : -1;
            rt.vx = rt.facing * 55;
            rt.vy = 0;
            rt.trail = [];
            beginSmoothFlight(rt.homeX, rt.homeY, dancingNow ? 265 : 215, idx % 2 === 0 ? 1 : -1, true);
            if (!nextEntered[idx]) {
              nextEntered[idx] = true;
              enteredChanged = true;
            }
          }
        } else if (rt.phase === "entering") {
          // Silky C2-continuous curved zoom onto the hero stage without velocity snapping
          const speed = dancingNow ? 265 : 215;
          if (steerToward(rt.homeX, rt.homeY, speed, true)) {
            rt.facing = spec.baseFacing;
            rt.brakeUntil = now + 260;
            rt.phase = dancingNow ? "dancing" : "idle";
            rt.roamCooldown = 2.2 + idx * 0.75 + Math.random() * 1.4;
          }
        } else if (dancingNow) {
          const dist = Math.hypot(rt.homeX - rt.x, rt.homeY - rt.y);
          if (dist > 4 && rt.phase !== "dancing") {
            if (rt.phase !== "flying") {
              rt.phase = "flying";
              beginSmoothFlight(rt.homeX, rt.homeY, 200, idx % 2 === 0 ? 1 : -1, true);
            }
            if (steerToward(rt.homeX, rt.homeY, 200, true)) {
              rt.facing = spec.baseFacing;
              rt.brakeUntil = now + 240;
              rt.phase = "dancing";
            }
          } else if (dist > 8) {
            rt.phase = "flying";
            if (Math.abs(rt.homeX - rt.x) > 12) {
              rt.facing = rt.homeX >= rt.x ? 1 : -1;
            }
            beginSmoothFlight(rt.homeX, rt.homeY, 200, idx % 2 === 0 ? 1 : -1, true);
          } else {
            const settleRate = 1 - Math.exp(-8.5 * dt);
            rt.x += (rt.homeX - rt.x) * settleRate;
            rt.y += (rt.homeY - rt.y) * settleRate;
            rt.vx *= Math.exp(-8.5 * dt);
            rt.vy *= Math.exp(-8.5 * dt);
            rt.facing = spec.baseFacing;
            easePitch(0);
            rt.phase = "dancing";
          }
        } else {
          if (rt.phase === "dancing") {
            rt.phase = "idle";
            rt.targetX = rt.x;
            rt.targetY = rt.y;
            rt.roamCooldown = 2.2 + Math.random() * 2.2;
          }

          if (rt.phase === "encounter") {
            const settleOmega = 6.5;
            const settleK = settleOmega * settleOmega;
            const settleD = 2 * settleOmega;
            rt.vx += ((rt.targetX - rt.x) * settleK - rt.vx * settleD) * dt;
            rt.vy += ((rt.targetY - rt.y) * settleK - rt.vy * settleD) * dt;
            rt.x += rt.vx * dt;
            rt.y += rt.vy * dt;
            easePitch(0);
            if (now >= rt.encounterUntil) {
              if (rt.encounterFlyAfter) {
                const nextT = pickRoamTarget(idx, rt.x, rt.y, bounds);
                if (Math.abs(nextT.x - rt.x) > 12) {
                  rt.facing = nextT.x >= rt.x ? 1 : -1;
                }
                rt.phase = "flying";
                rt.flyAccum = 0;
                beginSmoothFlight(nextT.x, nextT.y, 165 + (idx % 3) * 14, Math.random() < 0.5 ? 1 : -1, true);
              } else {
                rt.phase = "idle";
                rt.targetX = rt.x;
                rt.targetY = rt.y;
                rt.roamCooldown = 2.4 + Math.random() * 2.4;
              }
            }
          } else if (rt.phase === "idle") {
            // Soft spring settles residual flight momentum cleanly without freezing abruptly
            const settleOmega = 6.5;
            const settleK = settleOmega * settleOmega;
            const settleD = 2 * settleOmega;
            rt.vx += ((rt.targetX - rt.x) * settleK - rt.vx * settleD) * dt;
            rt.vy += ((rt.targetY - rt.y) * settleK - rt.vy * settleD) * dt;
            rt.x += rt.vx * dt;
            rt.y += rt.vy * dt;
            easePitch(0);

            // Calm expressive idle breathing / blinking cadence
            rt.idleMoodTimer -= dt;
            if (rt.idleMoodTimer <= 0) {
              const pool = IDLE_POSES_BY_MEMBER[spec.id];
              rt.idlePoseIdx = (rt.idlePoseIdx + 1) % pool.length;
              rt.idleMoodTimer = 0.58 + (idx % 3) * 0.05;
            }

            if (!rt.hovered && !rt.focused) {
              rt.roamCooldown -= dt;
              if (rt.roamCooldown <= 0) {
                const nextT = pickRoamTarget(idx, rt.x, rt.y, bounds);
                if (Math.abs(nextT.x - rt.x) > 12) {
                  rt.facing = nextT.x >= rt.x ? 1 : -1;
                }
                rt.phase = "flying";
                rt.flyAccum = 0;
                beginSmoothFlight(nextT.x, nextT.y, 165 + (idx % 3) * 14, Math.random() < 0.5 ? 1 : -1, true);
              }
            }
          } else if (rt.phase === "flying") {
            if (rt.hovered || rt.focused) {
              // Gentle airy coast when hovered mid-flight instead of instant stop
              rt.phase = "idle";
              rt.targetX = Math.max(bounds.minX, Math.min(bounds.maxX, rt.x + rt.vx * 0.1));
              rt.targetY = Math.max(bounds.minY, Math.min(bounds.maxY, rt.y + rt.vy * 0.1));
              rt.roamCooldown = 3.2 + Math.random() * 3.0;
              rt.brakeUntil = now + 260;
              easePitch(0);
            } else {
              const flySpeed = 165 + (idx % 3) * 14;
              if (steerToward(rt.targetX, rt.targetY, flySpeed, true)) {
                rt.facing = rt.x < (bounds.minX + bounds.maxX) / 2 ? 1 : -1;
                rt.brakeUntil = now + 260;
                rt.phase = "idle";
                rt.roamCooldown = 3.4 + Math.random() * 4.2;
              }
            }
          }
        }

        // Smooth blend factor between flying hover and serene harmonic levitation
        const targetIdleBlend = rt.phase === "idle" || rt.phase === "encounter" ? 1 : 0;
        rt.idleBlend += (targetIdleBlend - rt.idleBlend) * (1 - Math.exp(-3.6 * dt));

        // Critically damped 2D spring hair physics projected smoothly into rotated sprite space (zero overshoot when braking!)
        const totalHeadVx = rt.vx + rt.hoverVx;
        const totalHeadVy = rt.vy + rt.hoverVy + rt.hopVel;
        const pRad = (rt.pitchDeg * Math.PI) / 180;
        const pCos = Math.cos(pRad);
        const pSin = Math.sin(pRad);
        const localHeadVx = totalHeadVx * pCos + totalHeadVy * pSin;
        const localHeadVy = -totalHeadVx * pSin + totalHeadVy * pCos;
        const targetLagX = Math.max(-1.1, Math.min(1.1, -localHeadVx * 0.0055));
        const targetLagY = Math.max(-1.0, Math.min(1.0, -localHeadVy * 0.0055));
        const stiffness = 34;
        const damping = 11.66;
        const ax = (targetLagX - rt.hairLagX) * stiffness - rt.hairVelX * damping;
        const ay = (targetLagY - rt.hairLagY) * stiffness - rt.hairVelY * damping;
        rt.hairVelX += ax * dt;
        rt.hairVelY += ay * dt;
        rt.hairLagX = Math.max(-1.4, Math.min(1.4, rt.hairLagX + rt.hairVelX * dt));
        rt.hairLagY = Math.max(-1.3, Math.min(1.3, rt.hairLagY + rt.hairVelY * dt));

        // Continuous critically damped yaw solver (sideways <-> 3/4 <-> front)
        const isFlyingPhase = rt.phase === "entering" || rt.phase === "flying";
        const curSpeed = Math.hypot(rt.vx, rt.vy);
        const flyU = Math.min(1, rt.flyElapsed / Math.max(0.3, rt.flightDur));
        let targetYaw = 0;
        if (rt.phase === "waiting") {
          targetYaw = spec.entrySide === "left" ? 0.94 : -0.94;
        } else if (rt.phase === "entering") {
          const arriveTurn = flyU > 0.7 ? 1 - smootherstep01((flyU - 0.7) / 0.3) : 1;
          targetYaw = (spec.entrySide === "left" ? 1 : -1) * 0.94 * arriveTurn;
        } else if (rt.phase === "flying") {
          const arriveTurn = flyU > 0.68 ? 1 - smootherstep01((flyU - 0.68) / 0.32) : 1;
          const dirYaw =
            Math.abs(rt.vx) > 22
              ? Math.max(-1, Math.min(1, rt.vx / 85)) * 0.94
              : rt.facing * 0.56;
          targetYaw = dirYaw * arriveTurn;
        } else if (rt.phase === "encounter") {
          targetYaw = rt.facing * 0.46;
        } else {
          targetYaw = 0;
        }

        const kYaw = 24;
        const cYaw = 9.8;
        const yawSteps = dt > 0.022 ? 2 : 1;
        const ydt = dt / yawSteps;
        for (let ys = 0; ys < yawSteps; ys++) {
          const ayaw = (targetYaw - rt.yaw) * kYaw - rt.yawVel * cYaw;
          rt.yawVel += ayaw * ydt;
          rt.yaw = Math.max(-1, Math.min(1, rt.yaw + rt.yawVel * ydt));
        }
        const absYaw = Math.abs(rt.yaw);
        const visualTurnDir: 1 | -1 = absYaw >= 0.01 ? (rt.yaw >= 0 ? 1 : -1) : rt.facing;
        rt.turnDir = visualTurnDir;

        // Smooth continuous signed slipstream wind & monotonically accumulated hair wave phase
        const targetWindX =
          isFlyingPhase && curSpeed > 26
            ? Math.max(-1, Math.min(1, rt.vx / 135))
            : 0;
        const windXRate = Math.abs(targetWindX) > Math.abs(rt.windX) ? 6.0 : 5.2;
        rt.windX += (targetWindX - rt.windX) * (1 - Math.exp(-windXRate * dt));
        if (Math.abs(rt.windX) < 0.008 && targetWindX === 0) rt.windX = 0;

        const targetWind = isFlyingPhase && curSpeed > 26 ? Math.min(1, curSpeed / 135) : 0;
        const windRate = targetWind > rt.windAmt ? 6.0 : 5.0;
        rt.windAmt += (targetWind - rt.windAmt) * (1 - Math.exp(-windRate * dt));
        if (rt.windAmt < 0.008 && targetWind === 0) rt.windAmt = 0;

        rt.hairPhase += dt * (1.0 + rt.windAmt * 1.45);

        // Tie trail ribbon energy strictly to movement speed & taper smoothly into rest
        const activeGoalX = rt.phase === "entering" || dancingNow ? rt.homeX : rt.targetX;
        const activeGoalY = rt.phase === "entering" || dancingNow ? rt.homeY : rt.targetY;
        const distToGoal = Math.hypot(activeGoalX - rt.x, activeGoalY - rt.y);
        const arriveRamp = isFlyingPhase && distToGoal < 72 ? Math.max(0, (distToGoal - 12) / 60) : 1;
        const speedNorm = Math.min(1, curSpeed / 120);
        const targetTrailPower = isFlyingPhase && curSpeed > 36 ? speedNorm * arriveRamp : 0;
        const powerRate = targetTrailPower > rt.trailPower ? 7.0 : isFlyingPhase ? 6.5 : 8.5;
        rt.trailPower += (targetTrailPower - rt.trailPower) * (1 - Math.exp(-powerRate * dt));
        if (rt.trailPower < 0.015 && targetTrailPower === 0) {
          rt.trailPower = 0;
        }

        // Select angle-matched pose across 17 smooth 3D angles (left -0.92 .. front 0 .. right +0.92) + fly cycle
        const idlePool = IDLE_POSES_BY_MEMBER[spec.id];
        const curIdlePose = idlePool[rt.idlePoseIdx % idlePool.length] || "idle1";
        let desiredMainFrame: MainFrameName = curIdlePose;
        if (absYaw >= 0.8 && isFlyingPhase && curSpeed > 62 && now >= rt.happyUntil) {
          desiredMainFrame = (rt.yaw >= 0 ? FLY_R_CYCLE : FLY_L_CYCLE)[rt.flyIdx];
        } else if (absYaw >= 0.055) {
          let bestLvl = 1;
          let bestDiff = Infinity;
          for (let li = 0; li < TURN_YAWS.length; li++) {
            const d = Math.abs(absYaw - TURN_YAWS[li]);
            if (d < bestDiff) {
              bestDiff = d;
              bestLvl = li + 1;
            }
          }
          const prefix = rt.yaw >= 0 ? "turnR" : "turnL";
          if (now < rt.happyUntil) {
            const hLvl = bestLvl <= 2 ? 2 : bestLvl <= 4 ? 4 : bestLvl <= 6 ? 6 : 8;
            desiredMainFrame = `${prefix}${hLvl}Happy` as MainFrameName;
          } else {
            desiredMainFrame = `${prefix}${bestLvl}${rt.isBlinking ? "Blink" : ""}` as MainFrameName;
          }
        } else {
          if (now < rt.happyUntil) {
            desiredMainFrame = "happy";
          } else if (rt.phase === "dancing") {
            desiredMainFrame = DANCE_CYCLE[danceIdx];
          } else if (rt.isBlinking) {
            desiredMainFrame = `${curIdlePose}Blink` as MainFrameName;
          }
        }
        rt.mainFrame = desiredMainFrame;

        // Smoothly glide crown head-anchor offset linearly with continuous yaw
        let targetHeadOx = rt.yaw * 1.1;
        let targetHeadOy = 0;
        if (desiredMainFrame.startsWith("fly")) {
          targetHeadOx = 2.3 * visualTurnDir;
          targetHeadOy = -0.4;
        } else if (desiredMainFrame === "dance1") {
          targetHeadOx = -1.2;
        } else if (desiredMainFrame === "dance2") {
          targetHeadOy = -1.2;
        } else if (desiredMainFrame === "dance3") {
          targetHeadOx = 1.2;
        }
        const headEase = 1 - Math.exp(-16 * dt);
        rt.smoothHeadOx += (targetHeadOx - rt.smoothHeadOx) * headEase;
        rt.smoothHeadOy += (targetHeadOy - rt.smoothHeadOy) * headEase;

        if (nextMainFrames[idx] !== desiredMainFrame) {
          nextMainFrames[idx] = desiredMainFrame;
          mainFramesChanged = true;
        }
        if (nextFacings[idx] !== visualTurnDir) {
          nextFacings[idx] = visualTurnDir;
          facingsChanged = true;
        }
        if (nextIdleExprs[idx] !== rt.idleExpr) {
          nextIdleExprs[idx] = rt.idleExpr;
          idleExprsChanged = true;
        }
      });

      if (enteredChanged) {
        prevEntered = nextEntered;
        setEnteredByMember(nextEntered);
      }
      if (mainFramesChanged) {
        prevMainFrames = nextMainFrames;
        setMainFramesByMember(nextMainFrames);
      }
      if (facingsChanged) {
        prevFacings = nextFacings;
        setFacingsByMember(nextFacings);
      }
      if (idleExprsChanged) {
        prevIdleExprs = nextIdleExprs;
        setIdleExprsByMember(nextIdleExprs);
      }

      applyDomPositions(danceIdx, dancingNow, beatClock, bounds);
      if (isInViewport && !document.hidden && !isPausedRef.current) {
        animId = requestAnimationFrame(tick);
      } else {
        animId = 0;
      }
    };

    syncPlayback();

    const handleResize = () => {
      const updatedSlots = getStageSlots();
      const b = getRoamBounds();
      runtimeRef.current.forEach((rt, idx) => {
        rt.homeX = updatedSlots[idx].x;
        rt.homeY = updatedSlots[idx].y;
        if (rt.phase === "dancing") {
          rt.x = updatedSlots[idx].x;
          rt.y = updatedSlots[idx].y;
          rt.targetX = updatedSlots[idx].x;
          rt.targetY = updatedSlots[idx].y;
        } else if (rt.phase !== "waiting" && rt.phase !== "entering") {
          rt.x = Math.max(b.minX, Math.min(b.maxX, rt.x));
          rt.y = Math.max(b.minY, Math.min(b.maxY, rt.y));
          rt.targetX = Math.max(b.minX, Math.min(b.maxX, rt.targetX));
          rt.targetY = Math.max(b.minY, Math.min(b.maxY, rt.targetY));
        }
      });
      applyDomPositions(0, isDancingRef.current, beatClock, b);
    };

    window.addEventListener("resize", handleResize, { passive: true });
    return () => {
      syncPlaybackRef.current = null;
      stopLoop();
      io.disconnect();
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", onVisibility);
      activeTimersRef.current.forEach((t) => clearTimeout(t));
      activeTimersRef.current = [];
    };
  }, [visible]);

  const handleMemberClick = (
    index: number,
    e: React.MouseEvent | React.KeyboardEvent
  ) => {
    e.stopPropagation();
    const now = performance.now();
    const rt = runtimeRef.current[index];
    const spec = MEMBERS[index];
    if (!rt) return;

    rt.happyUntil = now + 1050;
    rt.hopVel = -240;
    rt.hopY = -1;

    // Sympathetic wave ripple across the rest of NewJeans!
    MEMBERS.forEach((_, otherIdx) => {
      if (otherIdx === index) return;
      const dist = Math.abs(otherIdx - index);
      const neighbor = runtimeRef.current[otherIdx];
      if (!neighbor || neighbor.phase === "waiting" || neighbor.phase === "entering") {
        return;
      }
      const rippleTimer = window.setTimeout(() => {
        neighbor.happyUntil = Math.max(neighbor.happyUntil, performance.now() + 560);
        if (neighbor.hopY === 0) {
          neighbor.hopVel = dist === 1 ? -115 : -78;
          neighbor.hopY = -1;
        }
      }, dist * 65);
      activeTimersRef.current.push(rippleTimer);
    });

    const clickNum = clickCountRef.current[index]++;
    const quote = spec.quotes[clickNum % spec.quotes.length];
    const emoteId = nextIdRef.current++;

    setEmotesByMember((prev) =>
      prev.map((item, idx) => (idx === index ? { id: emoteId, quote } : item))
    );

    const clearTimer = window.setTimeout(() => {
      setEmotesByMember((prev) =>
        prev.map((item, idx) =>
          idx === index && item?.id === emoteId ? null : item
        )
      );
    }, 1100);
    activeTimersRef.current.push(clearTimer);
  };

  if (!visible) return null;

  return (
    <div
      ref={trackRef}
      aria-label="NewJeans pixel companions"
      className="absolute inset-0 pointer-events-none select-none z-30 overflow-hidden"
    >
      {/* Layer 1 (z-10): Dynamic Curved Pixel-Stepped Powerpuff Energy Ribbons behind all avatars */}
      <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
        <canvas
          ref={trailCanvasRef}
          aria-hidden="true"
          className="w-full h-full block pointer-events-none"
          style={{ imageRendering: "pixelated" }}
        />
      </div>

      {/* Layer 2 (z-20): Interactive 36x32 NJ x PPG Avatars */}
      <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden">
        {memberArt.map((art, index) => {
          const {
            member,
            mainSvgNodes,
            idleLayerNodes,
            fluidHairAssets,
            bunnyIconNodes,
            heartNodes,
            singleNoteNodes,
            doubleNoteNodes,
          } = art;
          const isEntered = enteredByMember[index];
          const currentMainFrame = mainFramesByMember[index] || "idle1";
          const currentIdleExpr = idleExprsByMember[index] || "open";
          const emote = emotesByMember[index];
          const memberNotes = notesByMember[index] || [];
          const isHoveredOrFocused = activeHoverId === member.id;
          const isArticulatedIdle =
            currentMainFrame === "idle1" ||
            currentMainFrame === "idle1Blink" ||
            currentMainFrame === "idleFolded1" ||
            currentMainFrame === "idleFolded1Blink";
          const isBlinkingIdle =
            currentMainFrame === "idle1Blink" ||
            currentMainFrame === "idleFolded1Blink";
          const headNodesIdle = isBlinkingIdle
            ? idleLayerNodes.headBlink
            : currentIdleExpr === "glanceL"
              ? idleLayerNodes.headGlanceL
              : currentIdleExpr === "glanceR"
                ? idleLayerNodes.headGlanceR
                : currentIdleExpr === "happy"
                  ? idleLayerNodes.headHappy
                  : idleLayerNodes.headOpen;

          return (
            <button
              key={member.id}
              ref={(el) => {
                itemRefs.current[index] = el;
              }}
              type="button"
              onClick={(e) => handleMemberClick(index, e)}
              onPointerDown={(e) => e.stopPropagation()}
              onPointerEnter={() => {
                runtimeRef.current[index].hovered = true;
                setActiveHoverId(member.id);
              }}
              onPointerLeave={() => {
                runtimeRef.current[index].hovered = false;
                setActiveHoverId((prev) => (prev === member.id ? null : prev));
              }}
              onFocus={() => {
                runtimeRef.current[index].focused = true;
                setActiveHoverId(member.id);
              }}
              onBlur={() => {
                runtimeRef.current[index].focused = false;
                setActiveHoverId((prev) => (prev === member.id ? null : prev));
              }}
              aria-label={`${member.name} pixel PPG sprite — click to say hi`}
              className={`group absolute top-0 left-0 min-w-[52px] min-h-[52px] flex flex-col items-center justify-end bg-transparent border-0 p-0 focus:outline-none ${
                isEntered
                  ? "opacity-100 pointer-events-auto cursor-pointer"
                  : "opacity-0 pointer-events-none"
              }`}
              style={{
                transformOrigin: "center center",
              }}
            >
              {/* Hover / Focus Retro Pixel Name Tag */}
              <AnimatePresence>
                {isHoveredOrFocused && !emote && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 3 }}
                    transition={{ duration: 0.14, ease: "easeOut" }}
                    className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 pointer-events-none z-40 whitespace-nowrap"
                  >
                    <div
                      className={`flex items-center gap-1.5 px-2 py-0.5 rounded-none border-2 font-mono text-[10px] font-bold uppercase tracking-wider ${
                        isDarkMode
                          ? "bg-[#141418] text-white"
                          : "bg-[#fafafa] text-zinc-950"
                      }`}
                      style={{
                        borderColor: member.accentHex,
                        boxShadow: isDarkMode
                          ? "2px 2px 0 0 #09090b"
                          : "2px 2px 0 0 #18181b",
                      }}
                    >
                      <svg
                        width="10"
                        height="12"
                        viewBox="0 0 5 6"
                        shapeRendering="crispEdges"
                        aria-hidden="true"
                      >
                        {bunnyIconNodes}
                      </svg>
                      <span>{member.name}</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Click / Encounter Emote Speech Bubble + Rising Pixel Heart */}
              <AnimatePresence>
                {emote && (
                  <motion.div
                    key={emote.id}
                    initial={{ opacity: 0, y: 6, scale: 0.9 }}
                    animate={{ opacity: 1, y: -4, scale: 1 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.22, ease: "easeOut" }}
                    className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 pointer-events-none z-40 flex flex-col items-center gap-1 whitespace-nowrap"
                  >
                    <svg
                      width="14"
                      height="12"
                      viewBox="0 0 7 6"
                      shapeRendering="crispEdges"
                      aria-hidden="true"
                    >
                      {heartNodes}
                    </svg>
                    <div
                      className={`px-2 py-0.5 rounded-none border-2 font-mono text-[10px] font-bold tracking-wide ${
                        isDarkMode
                          ? "bg-[#141418] text-white"
                          : "bg-[#fafafa] text-zinc-950"
                      }`}
                      style={{
                        borderColor: member.accentHex,
                        boxShadow: isDarkMode
                          ? "2px 2px 0 0 #09090b"
                          : "2px 2px 0 0 #18181b",
                      }}
                    >
                      {emote.quote}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Floating Pixel Music Notes when Vinyl Playback Syncs Choreography */}
              <AnimatePresence>
                {memberNotes.map((note) => (
                  <motion.div
                    key={note.id}
                    initial={{ opacity: 0.95, y: 0, x: note.offsetX, scale: 0.85 }}
                    animate={{ opacity: 0, y: -24, x: note.offsetX + 5, scale: 1.05 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.0, ease: "linear" }}
                    className="absolute -top-4 left-1/2 -translate-x-1/2 pointer-events-none"
                  >
                    <svg
                      width={note.isDouble ? "14" : "10"}
                      height="12"
                      viewBox={note.isDouble ? "0 0 7 6" : "0 0 5 6"}
                      shapeRendering="crispEdges"
                      aria-hidden="true"
                    >
                      {note.isDouble ? doubleNoteNodes : singleNoteNodes}
                    </svg>
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Soft Ground Shadow (only visible when hovering near the floor) */}
              <div
                ref={(el) => {
                  shadowRefs.current[index] = el;
                }}
                className={`absolute -bottom-[6px] left-1/2 -translate-x-1/2 w-[50%] h-[3px] pointer-events-none ${
                  isDarkMode ? "bg-black/65" : "bg-zinc-900/15"
                }`}
              />

              {/* Crisp 72x64 Unified Pixel NJ x PPG Avatar (Single SVG Pass + 60fps Fluid Hair & Joint <g> Articulation) */}
              <div
                className="relative w-[90px] h-[80px] md:w-[108px] md:h-[96px] transition-transform duration-150 group-hover:-translate-y-1 group-focus-visible:outline-2 group-focus-visible:outline-offset-2"
                style={{
                  outlineColor: member.accentHex,
                }}
              >
                <svg
                  className="w-full h-full block pointer-events-none"
                  viewBox={`0 0 ${GRID_WIDTH} ${GRID_HEIGHT}`}
                  shapeRendering="crispEdges"
                  aria-hidden="true"
                >
                  <g
                    ref={(el) => {
                      bodyGroupRefs.current[index] = el;
                    }}
                  >
                    <g
                      ref={(el) => {
                        hairSvgRefs.current[index] = el;
                      }}
                    >
                      <ellipse
                        ref={(el) => {
                          fluidHairCrownInkRefs.current[index] = el;
                        }}
                        cx={fluidHairAssets.initialCrownCx}
                        cy={fluidHairAssets.initialCrownCy}
                        rx={fluidHairAssets.initialCrownRx}
                        ry={fluidHairAssets.initialCrownRy}
                        fill={fluidHairAssets.inkHex}
                        stroke={fluidHairAssets.inkHex}
                        strokeWidth={2}
                      />
                      <path
                        ref={(el) => {
                          fluidHairOutlineRefs.current[index] = el;
                        }}
                        d={fluidHairAssets.initialFillD}
                        fill={fluidHairAssets.inkHex}
                        stroke={fluidHairAssets.inkHex}
                        strokeWidth={2}
                        strokeLinejoin="round"
                        strokeLinecap="round"
                      />
                      {!fluidHairAssets.bunsBehindCrown && (
                        <ellipse
                          ref={(el) => {
                            fluidHairCrownFillRefs.current[index] = el;
                          }}
                          cx={fluidHairAssets.initialCrownCx}
                          cy={fluidHairAssets.initialCrownCy}
                          rx={fluidHairAssets.initialCrownRx}
                          ry={fluidHairAssets.initialCrownRy}
                          fill={fluidHairAssets.hairHex}
                        />
                      )}
                      <path
                        ref={(el) => {
                          fluidHairFillRefs.current[index] = el;
                        }}
                        d={fluidHairAssets.initialFillD}
                        fill={fluidHairAssets.hairHex}
                      />
                      <path
                        ref={(el) => {
                          fluidHairSheenRefs.current[index] = el;
                        }}
                        d={fluidHairAssets.initialSheenD}
                        fill="none"
                        stroke={fluidHairAssets.sheenHex}
                        strokeWidth={1.05}
                        strokeLinecap="round"
                      />
                      {fluidHairAssets.leftAccNodes && (
                        <g
                          ref={(el) => {
                            fluidHairClipLRefs.current[index] = el;
                          }}
                          transform={fluidHairAssets.initialClipLTransform}
                        >
                          {fluidHairAssets.leftAccNodes}
                        </g>
                      )}
                      {fluidHairAssets.rightAccNodes && (
                        <g
                          ref={(el) => {
                            fluidHairClipRRefs.current[index] = el;
                          }}
                          transform={fluidHairAssets.initialClipRTransform}
                        >
                          {fluidHairAssets.rightAccNodes}
                        </g>
                      )}
                      {fluidHairAssets.bunsBehindCrown && (
                        <ellipse
                          ref={(el) => {
                            fluidHairCrownFillRefs.current[index] = el;
                          }}
                          cx={fluidHairAssets.initialCrownCx}
                          cy={fluidHairAssets.initialCrownCy}
                          rx={fluidHairAssets.initialCrownRx}
                          ry={fluidHairAssets.initialCrownRy}
                          fill={fluidHairAssets.hairHex}
                        />
                      )}
                    </g>
                    {isArticulatedIdle ? (
                      <>
                        <g
                          ref={(el) => {
                            leftLegRefs.current[index] = el;
                          }}
                        >
                          {idleLayerNodes.leftLeg}
                        </g>
                        <g
                          ref={(el) => {
                            rightLegRefs.current[index] = el;
                          }}
                        >
                          {idleLayerNodes.rightLeg}
                        </g>
                        {!idleLayerNodes.isFolded && (
                          <>
                            <g
                              ref={(el) => {
                                leftArmRefs.current[index] = el;
                              }}
                            >
                              {idleLayerNodes.leftArm}
                            </g>
                            <g
                              ref={(el) => {
                                rightArmRefs.current[index] = el;
                              }}
                            >
                              {idleLayerNodes.rightArm}
                            </g>
                          </>
                        )}
                        <g
                          ref={(el) => {
                            torsoRefs.current[index] = el;
                          }}
                        >
                          {idleLayerNodes.torso}
                        </g>
                        {idleLayerNodes.isFolded && (
                          <>
                            <g
                              ref={(el) => {
                                leftArmRefs.current[index] = el;
                              }}
                            >
                              {idleLayerNodes.leftArm}
                            </g>
                            <g
                              ref={(el) => {
                                rightArmRefs.current[index] = el;
                              }}
                            >
                              {idleLayerNodes.rightArm}
                            </g>
                          </>
                        )}
                        <g
                          ref={(el) => {
                            headRefs.current[index] = el;
                          }}
                        >
                          {headNodesIdle}
                        </g>
                      </>
                    ) : (
                      <g>{mainSvgNodes[currentMainFrame]}</g>
                    )}
                  </g>
                </svg>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
