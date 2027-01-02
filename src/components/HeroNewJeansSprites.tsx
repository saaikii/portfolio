import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";

interface HeroNewJeansSpritesProps {
  visible: boolean;
  isDarkMode: boolean;
  isDancing?: boolean;
  paused?: boolean;
}

type MainFrameName =
  | "idle1"
  | "idle2"
  | "idle3"
  | "idle4"
  | "idle5"
  | "idle6"
  | "idle7"
  | "idle8"
  | "idle1Blink"
  | "idle2Blink"
  | "idle3Blink"
  | "idle4Blink"
  | "idle5Blink"
  | "idle6Blink"
  | "idle7Blink"
  | "idle8Blink"
  | "idleFolded1"
  | "idleFolded2"
  | "idleFolded3"
  | "idleFolded4"
  | "idleFolded1Blink"
  | "idleFolded2Blink"
  | "idleFolded3Blink"
  | "idleFolded4Blink"
  | "happy"
  | "fly1"
  | "fly2"
  | "fly3"
  | "fly4"
  | "dance1"
  | "dance2"
  | "dance3"
  | "dance4";

type HairPhysicsFrameName =
  | "rest"
  | "lift"
  | "breezeL1"
  | "breezeL2"
  | "breezeR1"
  | "breezeR2"
  | "swayL"
  | "swayR"
  | "glide"
  | "flyA"
  | "flyB"
  | "climb"
  | "dive";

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
// Y = sunny yellow clip, T = warm tangerine clip, R = coral-red clip, B = sky-blue clip, P = lavender butterfly clip
const MEMBERS: MemberSpec[] = [
  {
    id: "haerin",
    name: "Haerin",
    accentHex: "#16C60C",
    pastelHex: "#86efac",
    skinHex: "#ffe1c6",
    skinShadowHex: "#eab996",
    hairHex: "#f3870d",
    hairSheenHex: "#ffae3d",
    hairShadeHex: "#c45c05",
    irisHex: "#14c80c",
    irisLightHex: "#6ee76b",
    dressHex: "#14c80c",
    dressShadeHex: "#0b9407",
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
    accentHex: "#FF2E88",
    pastelHex: "#f9a8d4",
    skinHex: "#ffe1c6",
    skinShadowHex: "#eab996",
    hairHex: "#a91b7e",
    hairSheenHex: "#d94bb0",
    hairShadeHex: "#761057",
    irisHex: "#f42c7f",
    irisLightHex: "#ff78b4",
    dressHex: "#f42c7f",
    dressShadeHex: "#c91560",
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
    accentHex: "#1E6BF1",
    pastelHex: "#93c5fd",
    skinHex: "#ffe1c6",
    skinShadowHex: "#eab996",
    hairHex: "#16161c",
    hairSheenHex: "#444656",
    hairShadeHex: "#0a0a0e",
    irisHex: "#1f6cf1",
    irisLightHex: "#69a9ff",
    dressHex: "#1f6cf1",
    dressShadeHex: "#154eb8",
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
    accentHex: "#FACC15",
    pastelHex: "#fef08a",
    skinHex: "#ffe1c6",
    skinShadowHex: "#eab996",
    hairHex: "#16161c",
    hairSheenHex: "#444656",
    hairShadeHex: "#0a0a0e",
    irisHex: "#facc15",
    irisLightHex: "#fef08a",
    dressHex: "#facc15",
    dressShadeHex: "#ca9304",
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
    accentHex: "#9B4DFF",
    pastelHex: "#d8b4fe",
    skinHex: "#ffe1c6",
    skinShadowHex: "#eab996",
    hairHex: "#eb4716",
    hairSheenHex: "#ff7847",
    hairShadeHex: "#b52e09",
    irisHex: "#9a4df4",
    irisLightHex: "#c896ff",
    dressHex: "#9a4df4",
    dressShadeHex: "#7429c9",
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

const FLY_CYCLE: MainFrameName[] = ["fly1", "fly2", "fly3", "fly4"];
const DANCE_CYCLE: MainFrameName[] = ["dance1", "dance2", "dance3", "dance4"];

const IDLE_POSES_BY_MEMBER: Record<MemberSpec["id"], MainFrameName[]> = {
  haerin: ["idle1"],
  hanni: ["idle1"],
  minji: ["idle1"],
  danielle: ["idleFolded1"],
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

function drawBackHairPhysics(
  memberId: MemberSpec["id"],
  hx: number,
  hy: number,
  hairState: HairPhysicsFrameName
): PixelGrid {
  const g = new PixelGrid();
  const isWind =
    hairState === "glide" ||
    hairState === "flyA" ||
    hairState === "flyB" ||
    hairState === "climb" ||
    hairState === "dive";

  const swayDir =
    hairState === "swayL"
      ? -1
      : hairState === "swayR"
        ? 1
        : hairState === "breezeL2"
          ? -0.48
          : hairState === "breezeR2"
            ? 0.48
            : hairState === "breezeL1"
              ? -0.22
              : hairState === "breezeR1"
                ? 0.22
                : 0;
  const isLift = hairState === "lift";
  const wave = hairState === "flyA" ? 1.5 : hairState === "flyB" ? -1.5 : 0;
  const vSlope = hairState === "climb" ? 3.2 : hairState === "dive" ? -3.0 : 0;
  const sweepScale = hairState === "glide" ? 0.65 : 1.0;

  if (memberId === "haerin") {
    g.fillEllipse(hx + (isWind ? -1.4 : 0), hy - 4.0, 19.0, 11.0, "H");
    if (isWind) {
      // Haerin: Smooth golden-orange locks streaming naturally backward with notched blade tips
      const len = sweepScale;
      const sx1 = -18 * len;
      const sx2 = -31 * len;
      const sx3 = -36 * len;
      g.drawPolyline(
        [
          [hx - 7, hy + 2.5, 6.2],
          [hx + sx1, hy + 6.5 + vSlope * 0.45 + wave, 5.6],
          [hx + sx2, hy + 8.5 + vSlope * 0.85 + wave * 1.1, 3.0],
          [hx + sx3, hy + 10.0 + vSlope + wave * 1.2, 1.0],
        ],
        "H"
      );
      g.drawPolyline(
        [
          [hx - 4, hy + 9.0, 5.8],
          [hx + sx1 + 1.5, hy + 15.0 + vSlope * 0.5 - wave * 0.8, 5.0],
          [hx + sx2 + 3.0, hy + 18.5 + vSlope * 0.85 - wave, 2.5],
          [hx + sx3 + 4.5, hy + 20.5 + vSlope - wave, 0.9],
        ],
        "H"
      );
      g.drawPolyline(
        [
          [hx + 2.5, hy + 12.0, 4.4],
          [hx + sx1 + 8.0, hy + 19.0 + vSlope * 0.4 + wave * 0.6, 3.6],
          [hx + sx2 + 12.0, hy + 22.5 + vSlope * 0.7 + wave * 0.8, 1.5],
        ],
        "H"
      );
      g.drawStroke(hx - 13, hy + 6 + vSlope * 0.3, hx + sx2 + 3, hy + 8.5 + vSlope * 0.8, 0.9, "h");
      g.drawStroke(hx - 10, hy + 14.5 + vSlope * 0.4, hx + sx2 + 5, hy + 18.0 + vSlope * 0.75, 0.8, "s");
    } else {
      // Haerin's iconic flaring golden-orange cape behind torso with 4 clean upward notch splits at hem
      const flare = isLift ? 1.8 : 0;
      const maxRow = isLift ? 31 : 32;
      for (let row = 0; row <= maxRow; row++) {
        const y = Math.round(hy - 2.5 + row);
        const prog = row / maxRow;
        const offsetX = swayDir * Math.pow(prog, 1.35) * 3.6;
        const hw = 18.8 + prog * (5.6 + flare);
        const startX = Math.round(hx - hw + offsetX);
        const endX = Math.round(hx + hw + offsetX);
        for (let x = startX; x <= endX; x++) {
          const dxFromCenter = x - (hx + offsetX);
          const notchZone = prog > 0.76;
          const slitDepth = (prog - 0.76) / 0.24;
          if (
            notchZone &&
            (Math.abs(Math.abs(dxFromCenter) - 13.8) < slitDepth * 1.9 ||
              Math.abs(Math.abs(dxFromCenter) - 19.8) < slitDepth * 1.7)
          ) {
            continue;
          }
          g.set(x, y, "H");
        }
      }
      g.drawStroke(
        hx - 17.8 + swayDir * 1.8,
        hy + 4,
        hx - 22.0 + swayDir * 2.8,
        hy + 24,
        0.85,
        "h"
      );
      g.drawStroke(
        hx + 17.8 + swayDir * 1.8,
        hy + 4,
        hx + 22.0 + swayDir * 2.8,
        hy + 24,
        0.85,
        "h"
      );
    }
  } else if (memberId === "hanni") {
    g.fillEllipse(hx, hy - 4.8, 17.6, 9.6, "H");
    const clipNodes: Array<{ x: number; y: number }> = [];
    if (isWind) {
      const len = sweepScale;
      const s1 = -21 * len;
      const s2 = -31 * len;
      const s3 = -37 * len;
      g.drawPolyline(
        [
          [hx - 12, hy - 9.5, 4.2],
          [hx + s1, hy - 11.5 + vSlope * 0.4 + wave, 5.0],
          [hx + s2, hy - 7.5 + vSlope * 0.8 + wave * 1.1, 3.6],
          [hx + s3, hy - 3.5 + vSlope + wave * 1.2, 1.2],
        ],
        "H"
      );
      g.drawPolyline(
        [
          [hx - 10.5, hy - 1.5, 3.8],
          [hx + s1 + 1.5, hy + 1.2 + vSlope * 0.45 - wave, 4.5],
          [hx + s2 + 1.5, hy + 5.2 + vSlope * 0.8 - wave, 3.0],
          [hx + s3 + 3.0, hy + 8.5 + vSlope - wave, 1.1],
        ],
        "H"
      );
      g.drawStroke(hx - 18, hy - 10.5 + vSlope * 0.35 + wave, hx + s2, hy - 8 + vSlope * 0.8 + wave, 0.9, "h");
      clipNodes.push({ x: hx - 14.0, y: hy - 11.5 }, { x: hx - 12.5, y: hy - 5.0 });
    } else {
      // Hanni: Tall high-curving magenta twin-tails arching ABOVE crown corners before sweeping outward!
      const liftOut = isLift ? 2.8 : 0;
      const liftUp = isLift ? -1.8 : 0;
      for (const side of [-1, 1] as const) {
        const sxShift = swayDir * 3.0;
        g.drawPolyline(
          [
            [hx + side * 14.5, hy - 11.5, 3.8],
            [hx + side * (22.0 + liftOut * 0.5) + sxShift * 0.35, hy - 12.2 + liftUp * 0.4, 5.3],
            [hx + side * (27.0 + liftOut * 0.8) + sxShift * 0.65, hy - 0.5 + liftUp * 0.7, 5.4],
            [hx + side * (27.8 + liftOut) + sxShift * 0.9, hy + 11.5 + liftUp, 4.2],
            [hx + side * (25.5 + liftOut) + sxShift, hy + 18.2 + liftUp, 2.3],
          ],
          "H"
        );
        // Outward-flicked J-hook crescent twin-tail tip
        g.fillTriangle(
          hx + side * (23.2 + liftOut) + sxShift,
          hy + 15.8 + liftUp,
          hx + side * (28.0 + liftOut) + sxShift,
          hy + 15.8 + liftUp,
          hx + side * (31.5 + liftOut) + sxShift,
          hy + 22.0 + liftUp,
          "H"
        );
        g.drawStroke(
          hx + side * (21.8 + liftOut * 0.4) + sxShift * 0.4,
          hy - 12.0 + liftUp * 0.35,
          hx + side * (27.0 + liftOut * 0.75) + sxShift * 0.7,
          hy + 4.0 + liftUp * 0.65,
          1.1,
          "h"
        );
        clipNodes.push({
          x: hx + side * 16.8 + sxShift * 0.25,
          y: hy - 12.6 + liftUp * 0.2,
        });
      }
    }

    g.outlineOpaque("O");

    // 3-Butterfly Autumn Clusters nestled natively on BOTH of Hanni's twin-tails (image_78f74273.png / image_902ad11b.png!)
    const clips = new PixelGrid();
    clipNodes.forEach((pos, idx) => {
      const side = idx === 0 ? -1 : 1;
      if (isWind) {
        drawPixelButterfly(clips, pos.x, pos.y, idx === 0 ? "Y" : "T");
        drawPixelButterfly(clips, pos.x - 3.6, pos.y + 2.4, idx === 0 ? "R" : "Y");
        drawPixelButterfly(clips, pos.x - 1.2, pos.y - 3.4, "T");
      } else {
        drawPixelButterfly(clips, pos.x, pos.y, idx === 0 ? "Y" : "R");
        drawPixelButterfly(clips, pos.x + side * 3.8, pos.y + 2.8, idx === 0 ? "T" : "Y");
        drawPixelButterfly(clips, pos.x - side * 2.2, pos.y + 3.4, idx === 0 ? "R" : "T");
      }
    });
    clips.outlineOpaque("O");
    g.compositeFrom(clips);
    return g;
  } else if (memberId === "minji") {
    g.fillEllipse(hx + (isWind ? -1.0 : 0), hy - 4.4, 19.2, 11.0, "H");
    if (isWind) {
      const len = sweepScale;
      g.drawPolyline(
        [
          [hx - 6.5, hy + 2.5, 6.8],
          [hx - 20 * len, hy + 6.0 + vSlope * 0.45 + wave, 6.0],
          [hx - 31 * len, hy + 8.5 + vSlope * 0.8 + wave * 1.1, 3.2],
          [hx - 37 * len, hy + 10.0 + vSlope + wave * 1.2, 0.9],
        ],
        "H"
      );
      g.drawPolyline(
        [
          [hx - 4.0, hy + 9.2, 5.8],
          [hx - 18.5 * len, hy + 15.2 + vSlope * 0.5 - wave * 0.7, 5.0],
          [hx - 30.0 * len, hy + 19.2 + vSlope * 0.8 - wave, 2.4],
          [hx - 34.5 * len, hy + 21.2 + vSlope - wave, 0.85],
        ],
        "H"
      );
      g.drawStroke(hx - 14.5, hy + 4.8 + vSlope * 0.35, hx - 28 * len, hy + 7.2 + vSlope * 0.75, 0.8, "h");
    } else {
      // Minji: Sleek raven-black hair cloak wrapping smoothly behind torso & ending in 5 sharp sweeping points!
      const flare = isLift ? 2.0 : 0;
      for (let row = 0; row <= 28; row++) {
        const y = Math.round(hy - 3.0 + row);
        const prog = row / 28;
        const offsetX = swayDir * Math.pow(prog, 1.4) * 3.8;
        const hw = 18.8 + prog * (5.2 + flare);
        const innerGap = row >= 25 ? 8.0 : 0;
        for (let x = Math.round(hx - hw + offsetX); x <= Math.round(hx + hw + offsetX); x++) {
          if (innerGap > 0 && Math.abs(x - (hx + offsetX)) < innerGap) continue;
          g.set(x, y, "H");
        }
      }
      // 5 Iconic razor-sharp flaring black hair tips across lower edge (image_78f74273.png / image_d30d3b64.png)
      for (const side of [-1, 1] as const) {
        const offX = swayDir * 3.8;
        const liftY = isLift ? -1.4 : 0;
        const baseX = hx + side * (15.2 + flare * 0.5) + offX;
        const outerX = hx + side * (23.2 + flare) + offX;
        g.fillTriangle(
          hx + side * 8.8 + offX,
          hy + 22.5 + liftY,
          hx + side * 16.0 + offX,
          hy + 22.5 + liftY,
          hx + side * 12.8 + offX,
          hy + 29.5 + liftY,
          "H"
        );
        g.fillTriangle(
          baseX,
          hy + 22.5 + liftY,
          outerX,
          hy + 22.5 + liftY,
          hx + side * (20.6 + flare) + offX,
          hy + 30.5 + liftY,
          "H"
        );
        g.fillTriangle(
          outerX - side * 3.2,
          hy + 22.0 + liftY,
          outerX + side * 1.8,
          hy + 22.0 + liftY,
          outerX + side * (4.8 + flare * 0.6),
          hy + 28.0 + liftY,
          "H"
        );
        // Glossy sheen arcs on Minji's sleek raven hair dome & flowing side locks
        g.drawStroke(hx + side * 6.5, hy - 12.0, hx + side * 14.5, hy - 9.0, 0.75, "h");
        g.drawStroke(hx + side * 18.0 + offX * 0.4, hy + 4.0, hx + side * 21.5 + offX * 0.8, hy + 20.0, 0.7, "h");
      }
    }
  } else if (memberId === "danielle") {
    // Danielle: Jet-black crown + iconic big 3-scalloped puffy clover space buns!
    g.fillEllipse(hx, hy - 4.8, 18.5, 10.2, "H");
    const lagX = isWind ? -1.8 * sweepScale : swayDir * 1.2;
    const lagY = isWind ? vSlope * 0.25 + wave * 0.4 : isLift ? -1.2 : 0;
    for (const side of [-1, 1] as const) {
      const bx = hx + side * 15.8 + lagX;
      const by = hy - 12.5 + lagY;
      g.fillCircle(bx, by, 5.4, "H");
      g.fillCircle(bx + side * 2.0, by - 3.4, 3.6, "H");
      g.fillCircle(bx + side * 4.6, by + 0.5, 3.4, "H");
      g.drawStroke(bx - 1.6, by - 3.8, bx + 2.0, by - 3.8, 0.85, "h");
      g.drawStroke(bx + side * 3.8, by - 1.2, bx + side * 5.2, by + 1.2, 0.65, "h");
    }
  } else if (memberId === "hyein") {
    // Hyein: Flame red-orange crown + dramatic high sweeping S-curved ponytail + sky-blue butterfly clip!
    g.fillEllipse(hx, hy - 4.6, 18.6, 10.2, "H");
    let clipX = hx + 3.2;
    let clipY = hy - 15.6;
    if (isWind) {
      const len = sweepScale;
      g.drawPolyline(
        [
          [hx - 2.5, hy - 15.0, 5.0],
          [hx - 14.5 * len, hy - 19.0 + vSlope * 0.4 + wave, 5.4],
          [hx - 28.0 * len, hy - 17.0 + vSlope * 0.8 + wave * 1.1, 3.6],
          [hx - 35.5 * len, hy - 12.5 + vSlope + wave * 1.2, 1.1],
        ],
        "H"
      );
      g.drawStroke(
        hx - 6.5,
        hy - 18.0 + vSlope * 0.35 + wave,
        hx - 24 * len,
        hy - 17.2 + vSlope * 0.7 + wave,
        1.0,
        "h"
      );
      clipX = hx - 3.5;
      clipY = hy - 16.5;
    } else {
      const sw = swayDir * 3.4;
      const liftY = isLift ? -1.8 : 0;
      g.drawPolyline(
        [
          [hx + 2.5, hy - 14.2, 5.2],
          [hx + 12.5 + sw * 0.35, hy - 17.6 + liftY, 5.8],
          [hx + 22.0 + sw * 0.65, hy - 10.5 + liftY * 0.7, 5.4],
          [hx + 25.2 + sw * 0.9, hy + 2.0 + liftY * 0.4, 4.4],
          [hx + 29.0 + sw, hy + 8.5 + liftY * 0.3, 2.6],
          [hx + 33.2 + sw, hy + 7.6 + liftY * 0.3, 0.95],
        ],
        "H"
      );
      g.drawStroke(hx + 5.5, hy - 16.6 + liftY, hx + 20.0 + sw * 0.5, hy - 12.6 + liftY, 1.0, "h");
      clipX = hx + 3.2 + sw * 0.15;
      clipY = hy - 15.4 + liftY * 0.4;
    }

    g.outlineOpaque("O");

    // Iconic sky-blue butterfly clip pinned cleanly atop Hyein's ponytail root (image_9ee741fe.png / image_248a6645.png!)
    const clip = new PixelGrid();
    drawPixelButterfly(clip, clipX, clipY, "B");
    clip.outlineOpaque("O");
    g.compositeFrom(clip);
    return g;
  }

  g.outlineOpaque("O");
  return g;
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
  [2.5, -14.2, 4.8],
  [12.5, -17.6, 5.7],
  [22.0, -10.5, 5.3],
  [25.2, 2.0, 4.3],
  [29.0, 8.5, 2.5],
  [33.2, 7.6, 0.65],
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
  fillD: string;
  sheenD: string;
  clipLTransform?: string;
  clipRTransform?: string;
}

function computeFluidHairPaths(
  memberId: MemberSpec["id"],
  clock: number,
  idx: number,
  lagX: number
): FluidHairPathsResult {
  const hx = 35.5;
  const hy = 25.0;
  const p = idx * 1.45;
  const lagPush = lagX * 1.45;

  const clothWave = (u: number, phaseOff = 0, freqMul = 1, ampMul = 1): number => {
    const env = u * u * 0.84 + u * 0.16;
    const primary = Math.sin(clock * 2.45 * freqMul - u * 2.75 + p + phaseOff) * 2.05;
    const secondary = Math.sin(clock * 1.18 * freqMul - u * 1.7 + p * 1.6 + phaseOff * 0.7) * 0.95;
    const shimmer = Math.sin(clock * 3.8 * freqMul - u * 4.2 + p * 0.8 + phaseOff) * 0.32;
    return (primary + secondary + shimmer) * env * ampMul + lagPush * env;
  };

  if (memberId === "haerin") {
    const steps = 12;
    const leftPts: string[] = [];
    const rightPts: string[] = [];
    const sheenL: string[] = [];
    const sheenR: string[] = [];

    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const y = 22.5 + u * 31.8;
      const w = clothWave(u);
      const flare = Math.sin(clock * 2.1 - u * 2.3 + p) * 0.45 * (u * u * 0.8 + u * 0.2);
      const hw = 18.8 + u * 5.6 + flare;
      const cx = hx + w;
      leftPts.push(`${(cx - hw).toFixed(2)} ${y.toFixed(2)}`);
      rightPts.push(`${(cx + hw).toFixed(2)} ${y.toFixed(2)}`);
      if (i >= 2 && i <= 10) {
        sheenL.push(`${(cx - hw + 1.8).toFixed(2)} ${y.toFixed(2)}`);
        sheenR.push(`${(cx + hw - 1.8).toFixed(2)} ${y.toFixed(2)}`);
      }
    }

    const w1 = clothWave(1.0);
    const wNotch = clothWave(0.84);
    const cx1 = hx + w1;
    const cxN = hx + wNotch;
    const bY = 54.3;
    const rip = (k: number) => Math.sin(clock * 2.85 - 2.6 + p + k * 0.6) * 0.42;

    const hemPts = [
      `${(cx1 - 21.6).toFixed(2)} ${(bY + rip(-2)).toFixed(2)}`,
      `${(cxN - 19.6).toFixed(2)} ${(bY - 4.4).toFixed(2)}`,
      `${(cx1 - 17.6).toFixed(2)} ${(bY + rip(-1)).toFixed(2)}`,
      `${(cx1 - 15.6).toFixed(2)} ${(bY + rip(-0.5)).toFixed(2)}`,
      `${(cxN - 13.8).toFixed(2)} ${(bY - 4.8).toFixed(2)}`,
      `${(cx1 - 11.8).toFixed(2)} ${(bY + rip(0)).toFixed(2)}`,
      `${cx1.toFixed(2)} ${(bY - 0.25 + rip(0.5)).toFixed(2)}`,
      `${(cx1 + 11.8).toFixed(2)} ${(bY + rip(1)).toFixed(2)}`,
      `${(cxN + 13.8).toFixed(2)} ${(bY - 4.8).toFixed(2)}`,
      `${(cx1 + 15.6).toFixed(2)} ${(bY + rip(1.5)).toFixed(2)}`,
      `${(cx1 + 17.6).toFixed(2)} ${(bY + rip(2)).toFixed(2)}`,
      `${(cxN + 19.6).toFixed(2)} ${(bY - 4.4).toFixed(2)}`,
      `${(cx1 + 21.6).toFixed(2)} ${(bY + rip(2.5)).toFixed(2)}`,
    ];

    const fillD = `M${leftPts[0]} L${leftPts.slice(1).join(" L")} L${hemPts.join(" L")} L${rightPts.reverse().join(" L")} Z`;
    const sheenD = `M${sheenL[0]} L${sheenL.slice(1).join(" L")} M${sheenR[0]} L${sheenR.slice(1).join(" L")}`;
    return { fillD, sheenD };
  }

  if (memberId === "minji") {
    const steps = 11;
    const leftPts: string[] = [];
    const rightPts: string[] = [];
    const sheenL: string[] = [];
    const sheenR: string[] = [];

    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const y = 22.0 + u * 25.0;
      const w = clothWave(u);
      const flare = Math.sin(clock * 2.0 - u * 2.2 + p) * 0.4 * (u * u * 0.8 + u * 0.2);
      const hw = 18.8 + u * 5.2 + flare;
      const cx = hx + w;
      leftPts.push(`${(cx - hw).toFixed(2)} ${y.toFixed(2)}`);
      rightPts.push(`${(cx + hw).toFixed(2)} ${y.toFixed(2)}`);
      if (i >= 2 && i <= 9) {
        sheenL.push(`${(cx - hw + 1.6).toFixed(2)} ${y.toFixed(2)}`);
        sheenR.push(`${(cx + hw - 1.6).toFixed(2)} ${y.toFixed(2)}`);
      }
    }

    const w1 = clothWave(1.0);
    const wMid = clothWave(0.82);
    const cx1 = hx + w1;
    const cxM = hx + wMid;
    const tw = (k: number) => Math.sin(clock * 2.95 - 2.9 + p + k * 0.55) * 0.82;
    const ty = (k: number) => Math.cos(clock * 2.4 - 2.4 + p + k * 0.55) * 0.35;

    const hemPts = [
      `${(cx1 - 26.8 + tw(-2)).toFixed(2)} ${(52.8 + ty(-2)).toFixed(2)}`,
      `${(cxM - 22.8).toFixed(2)} 47.4`,
      `${(cx1 - 20.6 + tw(-1)).toFixed(2)} ${(55.2 + ty(-1)).toFixed(2)}`,
      `${(cxM - 16.2).toFixed(2)} 47.6`,
      `${(cx1 - 12.8 + tw(0)).toFixed(2)} ${(54.0 + ty(0)).toFixed(2)}`,
      `${(cxM - 8.2).toFixed(2)} 46.8`,
      `${cxM.toFixed(2)} 46.0`,
      `${(cxM + 8.2).toFixed(2)} 46.8`,
      `${(cx1 + 12.8 + tw(1)).toFixed(2)} ${(54.0 + ty(1)).toFixed(2)}`,
      `${(cxM + 16.2).toFixed(2)} 47.6`,
      `${(cx1 + 20.6 + tw(2)).toFixed(2)} ${(55.2 + ty(2)).toFixed(2)}`,
      `${(cxM + 22.8).toFixed(2)} 47.4`,
      `${(cx1 + 26.8 + tw(3)).toFixed(2)} ${(52.8 + ty(3)).toFixed(2)}`,
    ];

    const fillD = `M${leftPts[0]} L${leftPts.slice(1).join(" L")} L${hemPts.join(" L")} L${rightPts.reverse().join(" L")} Z`;
    const topSheenY = 14.4 + Math.sin(clock * 1.9 + p) * 0.2;
    const sheenD = `M${sheenL[0]} L${sheenL.slice(1).join(" L")} M${sheenR[0]} L${sheenR.slice(1).join(" L")} M${(hx - 14.0).toFixed(2)} ${topSheenY.toFixed(2)} Q${(hx - 10.0).toFixed(2)} ${(topSheenY - 2.2).toFixed(2)} ${(hx - 6.5).toFixed(2)} ${(topSheenY - 1.5).toFixed(2)} M${(hx + 6.5).toFixed(2)} ${(topSheenY - 1.5).toFixed(2)} Q${(hx + 10.0).toFixed(2)} ${(topSheenY - 2.2).toFixed(2)} ${(hx + 14.0).toFixed(2)} ${topSheenY.toFixed(2)}`;
    return { fillD, sheenD };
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
      for (let i = 0; i < numSamples; i++) {
        const u = i / (numSamples - 1);
        const [lx, ly, lr] = evalCatmullRom3(HANNI_TAIL_SPINE, u);
        const env = u * u * 0.85 + u * 0.15;
        const dx = clothWave(u, sidePhase, 1.0, 1.08);
        const dy = Math.cos(clock * 2.15 - u * 2.5 + p + sidePhase) * 0.72 * env;
        samples.push({
          x: hx + side * lx + dx,
          y: hy + ly + dy,
          r: lr,
        });
      }
      const { poly, sheen } = buildSplineRibbonPath(samples);
      polys.push(poly);
      if (sheen) sheens.push(sheen);

      const anchor = samples[2];
      const clipDeg = (samples[3].x - samples[1].x) * 0.9;
      const tr = `translate(${anchor.x.toFixed(2)} ${(anchor.y - 0.6).toFixed(2)}) rotate(${clipDeg.toFixed(2)}) translate(-36 -32)`;
      if (side === -1) clipLTransform = tr;
      else clipRTransform = tr;
    }

    return {
      fillD: polys.join(" "),
      sheenD: sheens.join(" "),
      clipLTransform,
      clipRTransform,
    };
  }

  if (memberId === "hyein") {
    const numSamples = 16;
    const samples: Array<{ x: number; y: number; r: number }> = [];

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
        env;
      const dy = Math.cos(clock * 2.2 - u * 2.4 + p) * 0.55 * env;

      samples.push({
        x: hx + lx + nrmX * wNorm + lagPush * env,
        y: hy + ly + nrmY * wNorm + dy,
        r: lr,
      });
    }

    const { poly, sheen } = buildSplineRibbonPath(samples);
    const clipAnchor = samples[1];
    const clipDeg = (samples[2].y - samples[0].y) * 1.1;
    const clipRTransform = `translate(${(clipAnchor.x - 1.2).toFixed(2)} ${(clipAnchor.y - 1.0).toFixed(2)}) rotate(${clipDeg.toFixed(2)}) translate(-36 -32)`;
    return {
      fillD: poly,
      sheenD: sheen,
      clipRTransform,
    };
  }

  // Danielle: soft spring-buoyant puffy twin space buns pivoted cleanly at temple attachments
  const bunWaveL = Math.sin(clock * 2.45 - 0.55 + p) * 2.9 + lagPush * 1.8;
  const bunWaveR = Math.sin(clock * 2.45 - 0.95 + p) * 2.9 + lagPush * 1.8;
  const bunYWaveL = Math.cos(clock * 2.45 - 0.55 + p) * 0.45;
  const bunYWaveR = Math.cos(clock * 2.45 - 0.95 + p) * 0.45;
  return {
    fillD: "",
    sheenD: "",
    clipLTransform: `translate(${(21.5 + lagPush * 0.45).toFixed(2)} ${(14.5 + bunYWaveL).toFixed(2)}) rotate(${bunWaveL.toFixed(2)}) translate(-21.5 -14.5)`,
    clipRTransform: `translate(${(49.5 + lagPush * 0.45).toFixed(2)} ${(14.5 + bunYWaveR).toFixed(2)}) rotate(${bunWaveR.toFixed(2)}) translate(-49.5 -14.5)`,
  };
}

function buildFluidHairAccessories(
  memberId: MemberSpec["id"]
): { leftGrid: string[] | null; rightGrid: string[] | null } {
  if (memberId === "hanni") {
    const left = new PixelGrid();
    drawPixelButterfly(left, 36, 32, "Y");
    drawPixelButterfly(left, 36 - 3.8, 32 + 2.8, "T");
    drawPixelButterfly(left, 36 + 2.2, 32 + 3.4, "R");
    left.outlineOpaque("O");

    const right = new PixelGrid();
    drawPixelButterfly(right, 36, 32, "R");
    drawPixelButterfly(right, 36 + 3.8, 32 + 2.8, "Y");
    drawPixelButterfly(right, 36 - 2.2, 32 + 3.4, "T");
    right.outlineOpaque("O");
    return { leftGrid: left.toRows(), rightGrid: right.toRows() };
  }

  if (memberId === "hyein") {
    const right = new PixelGrid();
    drawPixelButterfly(right, 36, 32, "B");
    right.outlineOpaque("O");
    return { leftGrid: null, rightGrid: right.toRows() };
  }

  if (memberId === "danielle") {
    const hx = 35.5;
    const hy = 25.0;
    const left = new PixelGrid();
    const lx = hx - 15.8;
    const by = hy - 12.5;
    left.fillCircle(lx, by, 5.4, "H");
    left.fillCircle(lx - 2.0, by - 3.4, 3.6, "H");
    left.fillCircle(lx - 4.6, by + 0.5, 3.4, "H");
    left.drawStroke(lx - 1.6, by - 3.8, lx + 2.0, by - 3.8, 0.85, "h");
    left.drawStroke(lx - 3.8, by - 1.2, lx - 5.2, by + 1.2, 0.65, "h");
    left.outlineOpaque("O");

    const right = new PixelGrid();
    const rx = hx + 15.8;
    right.fillCircle(rx, by, 5.4, "H");
    right.fillCircle(rx + 2.0, by - 3.4, 3.6, "H");
    right.fillCircle(rx + 4.6, by + 0.5, 3.4, "H");
    right.drawStroke(rx - 1.6, by - 3.8, rx + 2.0, by - 3.8, 0.85, "h");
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

  if (isFly) {
    // Streamlined Powerpuff superhero diagonal flight pose (right-facing)
    const dx = bx;
    const dy = by;
    const flutter = pose.legMode === "fly2" ? 0.9 : pose.legMode === "fly3" ? -0.9 : 0;

    // 1. Trailing rear leg extended back along flight vector
    g.drawPolyline(
      [
        [dx - 7.5, dy + 22.0, 2.0],
        [dx - 15.2, dy + 25.2 + flutter, 2.05],
        [dx - 22.0, dy + 28.0 + flutter, 1.95],
      ],
      "W"
    );
    g.fillEllipse(dx - 24.0, dy + 28.8 + flutter, 2.9, 2.2, "E");
    g.set(dx - 22.8, dy + 27.3 + flutter, "W");
    g.set(dx - 21.8, dy + 27.3 + flutter, "W");

    // 2. Front tucked leg bent gracefully under dress
    const kneeLift = pose.legMode === "fly3" ? -1.1 : 0;
    g.drawPolyline(
      [
        [dx - 2.0, dy + 22.0, 2.0],
        [dx + 2.6, dy + 24.6 + kneeLift, 2.1],
        [dx - 1.4, dy + 28.8 + kneeLift, 1.95],
      ],
      "W"
    );
    g.fillEllipse(dx - 0.6, dy + 29.8 + kneeLift, 2.9, 2.2, "E");
    g.set(dx, dy + 28.2 + kneeLift, "W");
    g.set(dx + 1, dy + 28.2 + kneeLift, "W");

    // 3. Trailing back arm swept neatly behind waist (plump rounded PPG paddle!)
    g.drawPolyline(
      [
        [dx - 5.5, dy + 15.0, 2.15],
        [dx - 13.6, dy + 18.8 - flutter * 0.4, 2.35],
      ],
      "K"
    );

    // 4. Streamlined diagonal A-line PPG dress with thick centered black belt
    for (let row = 0; row <= 10; row++) {
      const y = dy + 12.5 + row;
      const tiltX = dx - row * 0.82;
      const hw = 5.6 + row * 0.36;
      const ch = row === 4 || row === 5 ? "E" : row === 10 ? "a" : "A";
      for (let x = Math.round(tiltX - hw); x <= Math.round(tiltX + hw); x++) {
        g.set(x, y, ch);
      }
    }

    // 5. Heroic front arm punching cleanly forward-upward (plump rounded mitten)
    g.drawPolyline(
      [
        [dx + 4.6, dy + 14.6, 2.3],
        [dx + 13.2, dy + 12.0, 2.45],
        [dx + 16.4, dy + 11.2, 2.55],
      ],
      "K"
    );

    g.outlineOpaque("O");
    return g;
  }

  // Standing / Hovering / Dancing poses
  const stepL = pose.legMode === "stepLeft" ? -1.6 : 0;
  const stepR = pose.legMode === "stepRight" ? 1.6 : 0;

  if (pose.legMode === "kick") {
    // Cute buoyant mid-air PPG hover kick (left leg down, right knee tucked softly!)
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

    // Softly tucked hovering right leg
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
    // Alternating mid-air PPG hover kick (right leg down, left knee tucked softly!)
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

    // Softly tucked hovering left leg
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
    // Buoyant air-float tuck (both legs slightly bent/lifted on upward hover beat!)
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
    // 1. Crisp white tights (separated cleanly)
    for (let row = 0; row <= 7; row++) {
      const y = by + 24.5 + row;
      for (let lx = -1.8; lx <= 1.8; lx += 1) {
        g.set(bx - 3.8 + stepL + lx, y, "W");
        g.set(bx + 3.8 + stepR + lx, y, "W");
      }
    }
    // 2. Rounded black Mary-Jane shoes with iconic white U-cutout
    for (const side of [-1, 1] as const) {
      const sx = bx + side * 3.8 + (side < 0 ? stepL : stepR);
      g.fillEllipse(sx, by + 32.8, 3.0, 2.2, "E");
      g.set(sx - 0.8, by + 31.2, "W");
      g.set(sx, by + 31.3, "W");
      g.set(sx + 0.8, by + 31.2, "W");
    }
  }

  // 3. Plump, soft rounded Powerpuff Girls paddle arms (clearly visible & never clipped thin!)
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
          [bx + side * 12.0, by + 17.0, 2.5],
          [bx + side * 14.4, by + 18.2, 2.6],
        ],
        "K"
      );
    } else {
      // Relaxed down/hover arm angled cleanly clear of the A-line dress skirt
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

  // 4. Classic A-line PPG dress with thick horizontal black waist belt
  for (let row = 0; row <= 10; row++) {
    const y = by + 13.0 + row;
    const hw = 6.0 + row * 0.36;
    const ch = row === 4 || row === 5 ? "E" : row === 10 ? "a" : "A";
    for (let x = Math.round(bx - hw); x <= Math.round(bx + hw); x++) {
      g.set(x, y, ch);
    }
  }

  g.outlineOpaque("O");

  // Cozy folded arms tucked plumply across front chest under chin (Danielle's signature pose!)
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
    // Subtle dark crease separating left & right cozy mittens cleanly
    folded.set(bx, by + 15.6, "O");
    folded.set(bx, by + 16.6, "O");
    folded.set(bx, by + 17.5, "O");
    g.compositeFrom(folded);
  }

  // Subtle crisp centerline divider between white tights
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

  // Cute rounded peeking ear for Hyein where ponytail sweeps clear (image_9ee741fe.png / image_248a6645.png!)
  if (memberId === "hyein") {
    for (const side of [-1, 1] as const) {
      g.fillCircle(hx + side * 18.8, hy + 0.6, 2.8, "O");
      g.fillCircle(hx + side * 18.7, hy + 0.6, 1.6, "K");
    }
  }

  // Crisp wide oval PPG head
  g.fillEllipse(hx, hy, 19.4, 14.3, "O");
  g.fillEllipse(hx, hy, 18.0, 12.9, "K");
  // Subtle warm chin shadow arc
  for (let x = Math.round(hx - 8); x <= Math.round(hx + 8); x++) {
    if (g.get(x, hy + 12) === "K") {
      g.set(x, hy + 12, "d");
    }
  }

  // Huge expressive Powerpuff eyes
  const eyeShiftX = isFly ? 1.3 : 0;
  const eyeLx = hx - 9.0 + eyeShiftX;
  const eyeRx = hx + 9.0 + eyeShiftX;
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
      // Outer crisp black socket & bright white sclera
      g.fillEllipse(ex, ey, 7.2, 6.8, "O");
      g.fillEllipse(ex, ey, 5.9, 5.5, "W");
      // Rich colored iris crescent shifted toward nose bridge + optional glance offset
      const irisCx = ex - side * 1.4 + glanceX;
      g.fillEllipseClipped(irisCx, ey + glanceY, 5.1, 5.1, "I", scleraSet);
      // Curved luminous inner-iris rim accent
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
      // Giant jet-black PPG pupil
      const pupilCx = ex - side * 2.4 + glanceX;
      g.fillEllipseClipped(pupilCx, ey + 0.1 + glanceY, 3.7, 4.0, "E", new Set(["I", "l", "W"]));
      // Crisp round upper-inner white catchlight
      g.fillEllipseClipped(pupilCx + side * 0.55, ey - 1.5 + glanceY, 1.3, 1.3, "e", pupilSet);

      // Danielle: Iconic Bubbles-style triple starry glints + 3 outer curved eyelashes + 2 lower lashes!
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
        // Two delicate lower lashes directly beneath eye
        g.set(ex + side * 2.2, ey + 6.9, "E");
        g.set(ex + side * 2.8, ey + 7.8, "E");
        g.set(ex + side * 0.4, ey + 7.1, "E");
        g.set(ex + side * 0.8, ey + 8.0, "E");
      }

      // Haerin: Cool slanted-inward kitty eyelids + sharp corner eyelash!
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

      // Minji: Distinct thick confident straight dark eyebrows tucked neatly above inner eyes (image_2680b9be.png!)
      if (memberId === "minji") {
        for (let bxOff = 1.6; bxOff <= 5.6; bxOff += 1) {
          g.set(ex - side * bxOff, ey - 7.5, "E");
          g.set(ex - side * bxOff, ey - 8.2, "E");
        }
      }
    }
  }

  // Expressive signature mouths
  const mx = hx + eyeShiftX;
  const my = hy + 8.2;

  if (pose.eyeMode === "happy" || (memberId === "hanni" && !isFly) || (memberId === "danielle" && isFly)) {
    // Joyful open D-smile with coral-pink tongue
    for (let x = Math.round(mx - 2.6); x <= Math.round(mx + 2.6); x++) {
      g.set(x, my - 1.2, "O");
    }
    g.set(mx - 2.6, my, "O");
    g.set(mx - 1.6, my, "E");
    g.set(mx, my, "E");
    g.set(mx + 1.6, my, "E");
    g.set(mx + 2.6, my, "O");
    g.set(mx - 1.8, my + 1.2, "O");
    g.set(mx - 0.6, my + 1.2, "m");
    g.set(mx + 0.6, my + 1.2, "m");
    g.set(mx + 1.8, my + 1.2, "m");
    g.set(mx + 2.6, my + 1.2, "O");
    g.set(mx - 0.8, my + 2.3, "O");
    g.set(mx + 0.4, my + 2.3, "O");
    g.set(mx + 1.6, my + 2.3, "O");
  } else if (memberId === "haerin") {
    // Crisp iconic small kitty inverted-V ^ mouth
    g.set(mx, my - 0.4, "O");
    g.set(mx + 1, my - 0.4, "O");
    g.set(mx - 1, my + 0.6, "O");
    g.set(mx + 2, my + 0.6, "O");
    g.set(mx - 1.8, my + 1.4, "O");
    g.set(mx + 2.8, my + 1.4, "O");
  } else if (memberId === "hyein") {
    // Hyein's gentle cute curved double smirk smile (image_9ee741fe.png / image_248a6645.png)
    g.set(mx - 1, my - 0.2, "O");
    g.set(mx + 1, my - 0.2, "O");
    g.set(mx - 2.5, my + 0.8, "O");
    g.set(mx - 1.5, my + 1.8, "O");
    g.set(mx, my + 1.8, "O");
    g.set(mx + 1.5, my + 1.8, "O");
    g.set(mx + 2.5, my + 0.8, "O");
  } else {
    // Sweet Minji / Danielle crisp U-smile
    g.set(mx - 2.6, my - 0.2, "O");
    g.set(mx - 1.6, my + 0.9, "O");
    g.set(mx, my + 1.2, "O");
    g.set(mx + 1.6, my + 0.9, "O");
    g.set(mx + 2.6, my - 0.2, "O");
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

  if (memberId === "haerin") {
    // Haerin: Sweeping golden-orange curved anime bangs sitting right across top eye rim with 3 curved notches!
    paintBangsWithBottomEdge((raw) => {
      for (let x = Math.round(hx - 17.6); x <= Math.round(hx + 17.6); x++) {
        const dx = x - hx;
        const arch = Math.sqrt(Math.max(0, 1 - (dx / 19.2) * (dx / 19.2)));
        const topY = Math.round(hy - 12.6 * arch - 1.0);
        // Gentle sweeping bangs curve + 3 crisp upward V-splits
        let botY = Math.round(hy - 5.0 - Math.abs(dx) * 0.04 + Math.sin(dx * 0.14) * 0.5);
        if (Math.abs(dx - 0.4) <= 1.2) botY -= 3;
        if (Math.abs(dx + 8.0) <= 1.1 || Math.abs(dx - 8.4) <= 1.1) botY -= 3;
        for (let y = Math.max(0, topY); y <= botY; y++) {
          raw.set(x, y, y === topY + 2 || y === topY + 3 ? "h" : "H");
        }
      }
    });

    // Two crisp HOLLOW braided beaded triangular cat-ear loops (distinct tiny circles with clear interior triangle!)
    const ox = Math.round(hx - 35.5 + (isFly ? -1.4 : 0));
    const oy = Math.round(hy - 25.0);
    // Top-left pixel coordinates of each 2x2 golden-orange bead along left ear outer & inner legs
    const leftBeads: Array<[number, number]> = [
      // Outer leg (5 distinct tiny circular beads climbing from outer crown edge up to tip)
      [18 + ox, 15 + oy],
      [19 + ox, 12 + oy],
      [20 + ox, 9 + oy],
      [21 + ox, 6 + oy],
      [22 + ox, 3 + oy], // shared apex bead
      // Inner leg (3 crisp diagonal beads connecting upper crown cleanly to apex bead)
      [30 + ox, 9 + oy],
      [28 + ox, 7 + oy],
      [25 + ox, 5 + oy],
    ];
    // Symmetrical mirror across center (x -> 70 - x + 2*ox for 2x2 top-left)
    const rightBeads: Array<[number, number]> = leftBeads.map(([bx0, by0]) => [
      70 - bx0 + 2 * ox,
      by0,
    ]);
    const allBeads = [...leftBeads, ...rightBeads];
    const earOverlay = new PixelGrid();
    // Pass 1: Stamp chamfered 4x4 dark outline rings so every bead keeps a crisp pinched seam
    for (const [bx0, by0] of allBeads) {
      earOverlay.set(bx0, by0 - 1, "O");
      earOverlay.set(bx0 + 1, by0 - 1, "O");
      earOverlay.set(bx0 - 1, by0, "O");
      earOverlay.set(bx0 + 2, by0, "O");
      earOverlay.set(bx0 - 1, by0 + 1, "O");
      earOverlay.set(bx0 + 2, by0 + 1, "O");
      earOverlay.set(bx0, by0 + 2, "O");
      earOverlay.set(bx0 + 1, by0 + 2, "O");
    }
    // Pass 2: Stamp crisp 2x2 golden-orange circular bead cores with specular top-left gleam
    for (const [bx0, by0] of allBeads) {
      earOverlay.set(bx0, by0, "h");
      earOverlay.set(bx0 + 1, by0, "H");
      earOverlay.set(bx0, by0 + 1, "H");
      earOverlay.set(bx0 + 1, by0 + 1, "H");
    }
    g.compositeFrom(earOverlay);
  } else if (memberId === "hanni") {
    // Hanni: Crisp magenta blunt hime bangs with 2 delicate V-notches + long glossy right-cheek hime lock!
    paintBangsWithBottomEdge((raw) => {
      for (let x = Math.round(hx - 17.4); x <= Math.round(hx + 17.4); x++) {
        const dx = x - hx;
        const arch = Math.sqrt(Math.max(0, 1 - (dx / 19.2) * (dx / 19.2)));
        const topY = Math.round(hy - 12.6 * arch - 1.0);
        let botY = Math.round(hy - 6.2);
        if (Math.abs(dx + 5.8) <= 1.0 || Math.abs(dx - 5.8) <= 1.0) botY -= 3;
        for (let y = Math.max(0, topY); y <= botY; y++) {
          raw.set(x, y, y === topY + 2 || y === topY + 3 ? "h" : "H");
        }
      }
    });

    const sideLock = new PixelGrid();
    const lockPts: Array<[number, number, number]> = isFly
      ? [
          [hx + 12.2, hy - 6.8, 1.8],
          [hx + 14.8, hy - 1.0, 1.6],
          [hx + 14.0, hy + 5.2, 1.15],
          [hx + 11.4, hy + 9.2, 0.55],
        ]
      : [
          [hx + 13.6, hy - 6.8, 1.8],
          [hx + 17.0, hy - 0.2, 1.6],
          [hx + 16.5, hy + 6.6, 1.15],
          [hx + 13.8, hy + 10.6, 0.55],
        ];
    sideLock.drawPolyline(lockPts, "H");
    sideLock.outlineOpaque("O");
    g.compositeFrom(sideLock);
  } else if (memberId === "minji") {
    // Minji: Tall graceful inverted-V center forehead part curving cleanly down temples past cheeks (image_d30d3b64.png!)
    paintBangsWithBottomEdge((raw) => {
      for (let x = Math.round(hx - 18.0); x <= Math.round(hx + 18.0); x++) {
        const dx = x - hx;
        const absDx = Math.abs(dx);
        const arch = Math.sqrt(Math.max(0, 1 - (dx / 19.2) * (dx / 19.2)));
        const topY = Math.round(hy - 12.8 * arch - 1.0);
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

    // Twin delicate curved sprout antennae rising from Minji's crown part
    const windLean = isFly ? -2.0 : 0;
    for (const sgn of [-1, 1] as const) {
      g.drawPolyline(
        [
          [hx, hy - 14.2, 0.45],
          [hx + sgn * 2.2 + windLean * 0.35, hy - 16.8, 0.45],
          [hx + sgn * 4.8 + windLean * 0.8, hy - 19.6, 0.45],
        ],
        "H"
      );
    }
  } else if (memberId === "danielle") {
    // Danielle: Open smooth forehead hairline + iconic long thin front black lock sweeping in FRONT of right eye!
    paintBangsWithBottomEdge((raw) => {
      for (let x = Math.round(hx - 17.6); x <= Math.round(hx + 17.6); x++) {
        const dx = x - hx;
        const absDx = Math.abs(dx);
        const arch = Math.sqrt(Math.max(0, 1 - (dx / 19.2) * (dx / 19.2)));
        const topY = Math.round(hy - 12.6 * arch - 1.0);
        const botY =
          absDx < 5.4
            ? Math.round(hy - 10.2 + absDx * 0.32)
            : Math.round(hy - 8.5 + (absDx - 5.4) * 0.45);
        for (let y = Math.max(0, topY); y <= botY; y++) {
          raw.set(x, y, y === topY + 2 ? "h" : "H");
        }
      }
    });

    // Iconic sleek black strand sweeping directly across the front of Danielle's right eye down to lower cheek (image_8878a5ca.png / image_2680b9be.png!)
    const lockPts: Array<[number, number, number]> = isFly
      ? [
          [hx + 7.2, hy - 8.2, 1.2],
          [hx + 10.6, hy - 2.0, 1.15],
          [hx + 12.2, hy + 4.4, 0.75],
          [hx + 11.4, hy + 8.8, 0.45],
        ]
      : [
          [hx + 6.4, hy - 8.4, 1.2],
          [hx + 10.8, hy - 1.8, 1.15],
          [hx + 13.0, hy + 4.8, 0.75],
          [hx + 12.0, hy + 9.6, 0.45],
        ];
    g.drawPolyline(lockPts, "H");
  } else if (memberId === "hyein") {
    // Hyein: Fiery red-orange choppy center-parted bangs + twin curved cowlick sprouts + diagonal cheek strand + purple butterfly clip!
    paintBangsWithBottomEdge((raw) => {
      for (let x = Math.round(hx - 17.6); x <= Math.round(hx + 17.6); x++) {
        const dx = x - hx;
        const absDx = Math.abs(dx);
        const arch = Math.sqrt(Math.max(0, 1 - (dx / 19.2) * (dx / 19.2)));
        const topY = Math.round(hy - 12.6 * arch - 1.0);
        let botY = Math.round(hy - 6.4 - Math.max(0, 3.0 - absDx) * 0.65);
        if (Math.abs(dx + 2.0) <= 1.1) botY -= 2.5;
        if (Math.abs(dx - 4.8) <= 1.1) botY -= 1.8;
        for (let y = Math.max(0, topY); y <= botY; y++) {
          raw.set(x, y, y === topY + 2 || y === topY + 3 ? "h" : "H");
        }
      }
    });

    // Two crisp upward-left curved whisker cowlicks above bang part (image_9ee741fe.png / image_248a6645.png!)
    const lean = isFly ? -1.6 : 0;
    g.drawPolyline(
      [
        [hx - 3.2, hy - 13.2, 0.6],
        [hx - 5.8 + lean, hy - 18.8, 0.55],
        [hx - 8.6 + lean, hy - 21.0, 0.45],
      ],
      "H"
    );
    g.drawPolyline(
      [
        [hx - 3.2, hy - 13.2, 0.6],
        [hx - 7.8 + lean, hy - 16.0, 0.55],
        [hx - 11.2 + lean, hy - 16.5, 0.45],
      ],
      "H"
    );

    // Long diagonal red-orange cheek strand across right temple -> jawline
    const cheekLock = new PixelGrid();
    const strandPts: Array<[number, number, number]> = isFly
      ? [
          [hx + 6.0, hy - 8.6, 1.5],
          [hx + 11.6, hy - 2.6, 1.35],
          [hx + 14.8, hy + 3.4, 1.05],
          [hx + 15.6, hy + 7.6, 0.55],
        ]
      : [
          [hx + 6.0, hy - 8.6, 1.5],
          [hx + 12.2, hy - 2.4, 1.35],
          [hx + 16.0, hy + 4.0, 1.05],
          [hx + 16.8, hy + 8.4, 0.55],
        ];
    cheekLock.drawPolyline(strandPts, "H");
    cheekLock.outlineOpaque("O");
    g.compositeFrom(cheekLock);

    // Iconic lavender-purple butterfly clip pinning bottom of Hyein's cheek lock (image_9ee741fe.png / image_248a6645.png!)
    const pin = new PixelGrid();
    const px0 = isFly ? hx + 14.4 : hx + 15.8;
    const py0 = hy + 4.8;
    drawPixelButterfly(pin, px0, py0, "P");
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

function renderBackHairFrame(
  memberId: MemberSpec["id"],
  hairState: HairPhysicsFrameName
): string[] {
  const isWind =
    hairState === "glide" ||
    hairState === "flyA" ||
    hairState === "flyB" ||
    hairState === "climb" ||
    hairState === "dive";
  const hx = 35.5 + (isWind ? 2.5 : 0);
  const hy = 25.0;
  return drawBackHairPhysics(memberId, hx, hy, hairState).toRows();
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
  const isFolded = memberId === "danielle";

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

  // Personality-tuned arms: tucked cleanly behind torso (or cozily clasped in front for Danielle)
  const buildArm = (side: -1 | 1): string[] => {
    const g = new PixelGrid();
    if (isFolded) {
      g.drawPolyline(
        [
          [bx + side * 7.4, by + 15.6, 2.25],
          [bx + side * 1.8, by + 16.4, 2.35],
        ],
        "K"
      );
      g.outlineOpaque("O");
      // Keep crisp mitten center crease on upper folded layer
      if (side === 1) {
        g.set(bx, by + 15.6, "O");
        g.set(bx, by + 16.6, "O");
        g.set(bx, by + 17.5, "O");
      }
    } else if (memberId === "hanni") {
      // Hanni: cheerful lifted poise arms
      g.drawPolyline(
        [
          [bx + side * 5.0, by + 15.0, 2.35],
          [bx + side * 12.2, by + 15.0, 2.5],
          [bx + side * 14.8, by + 14.8, 2.65],
        ],
        "K"
      );
      g.outlineOpaque("O");
    } else if (memberId === "haerin") {
      // Haerin: cool composed kitty poise (subtly asymmetric relaxed right arm)
      if (side === -1) {
        g.drawPolyline(
          [
            [bx - 4.8, by + 15.2, 2.35],
            [bx - 12.0, by + 16.8, 2.5],
            [bx - 14.2, by + 18.0, 2.6],
          ],
          "K"
        );
      } else {
        g.drawPolyline(
          [
            [bx + 4.8, by + 15.2, 2.35],
            [bx + 11.4, by + 17.8, 2.45],
            [bx + 13.0, by + 19.8, 2.6],
          ],
          "K"
        );
      }
      g.outlineOpaque("O");
    } else if (memberId === "minji") {
      // Minji: confident balanced sweep
      g.drawPolyline(
        [
          [bx + side * 4.8, by + 15.2, 2.35],
          [bx + side * 11.6, by + 17.4, 2.5],
          [bx + side * 13.6, by + 19.2, 2.6],
        ],
        "K"
      );
      g.outlineOpaque("O");
    } else if (memberId === "hyein") {
      // Hyein: playful maknae asymmetry (left relaxed low, right buoyant poise)
      if (side === -1) {
        g.drawPolyline(
          [
            [bx - 4.8, by + 15.2, 2.35],
            [bx - 11.0, by + 18.2, 2.45],
            [bx - 12.6, by + 20.6, 2.6],
          ],
          "K"
        );
      } else {
        g.drawPolyline(
          [
            [bx + 4.8, by + 15.0, 2.35],
            [bx + 12.0, by + 15.8, 2.5],
            [bx + 14.4, by + 16.2, 2.65],
          ],
          "K"
        );
      }
      g.outlineOpaque("O");
    } else {
      g.drawPolyline(
        [
          [bx + side * 4.6, by + 15.2, 2.35],
          [bx + side * 12.0, by + 17.0, 2.5],
          [bx + side * 14.4, by + 18.2, 2.6],
        ],
        "K"
      );
      g.outlineOpaque("O");
    }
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

function buildMemberArtFrames(member: MemberSpec): {
  mainFrames: Record<MainFrameName, string[]>;
  backHairFrames: Record<HairPhysicsFrameName, string[]>;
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

  const idlePoses: Record<
    | "idle1"
    | "idle2"
    | "idle3"
    | "idle4"
    | "idle5"
    | "idle6"
    | "idle7"
    | "idle8"
    | "idleFolded1"
    | "idleFolded2"
    | "idleFolded3"
    | "idleFolded4",
    FramePose
  > = {
    idle1: { ...basePose, armMode: "wide", legMode: "stand" },
    idle2: { ...basePose, bodyDy: -1, armMode: "poise", legMode: "tuck" },
    idle3: { ...basePose, headDy: -1, bodyDy: -1, armMode: "poise", legMode: "tuck" },
    idle4: { ...basePose, headDy: -1, armMode: "wide", legMode: "stand" },
    idle5: { ...basePose, armMode: "wide", legMode: "stand" },
    idle6: { ...basePose, bodyDy: -1, armMode: "poise", legMode: "kick" },
    idle7: { ...basePose, headDy: -1, bodyDy: -1, armMode: "poise", legMode: "kick" },
    idle8: { ...basePose, headDy: -1, armMode: "wide", legMode: "stand" },
    idleFolded1: { ...basePose, armMode: "folded", legMode: "stand" },
    idleFolded2: { ...basePose, bodyDy: -1, armMode: "folded", legMode: "tuck" },
    idleFolded3: { ...basePose, headDy: -1, bodyDy: -1, armMode: "folded", legMode: "tuck" },
    idleFolded4: { ...basePose, headDy: -1, armMode: "folded", legMode: "stand" },
  };

  const mainFrames: Record<MainFrameName, string[]> = {
    idle1: renderMainMemberFrame(member.id, idlePoses.idle1),
    idle2: renderMainMemberFrame(member.id, idlePoses.idle2),
    idle3: renderMainMemberFrame(member.id, idlePoses.idle3),
    idle4: renderMainMemberFrame(member.id, idlePoses.idle4),
    idle5: renderMainMemberFrame(member.id, idlePoses.idle5),
    idle6: renderMainMemberFrame(member.id, idlePoses.idle6),
    idle7: renderMainMemberFrame(member.id, idlePoses.idle7),
    idle8: renderMainMemberFrame(member.id, idlePoses.idle8),
    idle1Blink: renderMainMemberFrame(member.id, { ...idlePoses.idle1, eyeMode: "blink" }),
    idle2Blink: renderMainMemberFrame(member.id, { ...idlePoses.idle2, eyeMode: "blink" }),
    idle3Blink: renderMainMemberFrame(member.id, { ...idlePoses.idle3, eyeMode: "blink" }),
    idle4Blink: renderMainMemberFrame(member.id, { ...idlePoses.idle4, eyeMode: "blink" }),
    idle5Blink: renderMainMemberFrame(member.id, { ...idlePoses.idle5, eyeMode: "blink" }),
    idle6Blink: renderMainMemberFrame(member.id, { ...idlePoses.idle6, eyeMode: "blink" }),
    idle7Blink: renderMainMemberFrame(member.id, { ...idlePoses.idle7, eyeMode: "blink" }),
    idle8Blink: renderMainMemberFrame(member.id, { ...idlePoses.idle8, eyeMode: "blink" }),
    idleFolded1: renderMainMemberFrame(member.id, idlePoses.idleFolded1),
    idleFolded2: renderMainMemberFrame(member.id, idlePoses.idleFolded2),
    idleFolded3: renderMainMemberFrame(member.id, idlePoses.idleFolded3),
    idleFolded4: renderMainMemberFrame(member.id, idlePoses.idleFolded4),
    idleFolded1Blink: renderMainMemberFrame(member.id, { ...idlePoses.idleFolded1, eyeMode: "blink" }),
    idleFolded2Blink: renderMainMemberFrame(member.id, { ...idlePoses.idleFolded2, eyeMode: "blink" }),
    idleFolded3Blink: renderMainMemberFrame(member.id, { ...idlePoses.idleFolded3, eyeMode: "blink" }),
    idleFolded4Blink: renderMainMemberFrame(member.id, { ...idlePoses.idleFolded4, eyeMode: "blink" }),
    happy: renderMainMemberFrame(member.id, {
      ...basePose,
      eyeMode: "happy",
      armMode: "up",
      legMode: "kick",
    }),
    fly1: renderMainMemberFrame(member.id, {
      headDx: 2.5,
      headDy: 0,
      bodyDx: -1.5,
      bodyDy: 0,
      eyeMode: "open",
      armMode: "fly",
      legMode: "fly1",
      isFlyPose: true,
    }),
    fly2: renderMainMemberFrame(member.id, {
      headDx: 2.5,
      headDy: 0,
      bodyDx: -1.5,
      bodyDy: 0,
      eyeMode: "open",
      armMode: "fly",
      legMode: "fly2",
      isFlyPose: true,
    }),
    fly3: renderMainMemberFrame(member.id, {
      headDx: 2.5,
      headDy: 0,
      bodyDx: -1.5,
      bodyDy: 0,
      eyeMode: "open",
      armMode: "fly",
      legMode: "fly3",
      isFlyPose: true,
    }),
    fly4: renderMainMemberFrame(member.id, {
      headDx: 2.5,
      headDy: 0,
      bodyDx: -1.5,
      bodyDy: 0,
      eyeMode: "open",
      armMode: "fly",
      legMode: "fly2",
      isFlyPose: true,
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

  const backHairFrames: Record<HairPhysicsFrameName, string[]> = {
    rest: renderBackHairFrame(member.id, "rest"),
    lift: renderBackHairFrame(member.id, "lift"),
    breezeL1: renderBackHairFrame(member.id, "breezeL1"),
    breezeL2: renderBackHairFrame(member.id, "breezeL2"),
    breezeR1: renderBackHairFrame(member.id, "breezeR1"),
    breezeR2: renderBackHairFrame(member.id, "breezeR2"),
    swayL: renderBackHairFrame(member.id, "swayL"),
    swayR: renderBackHairFrame(member.id, "swayR"),
    glide: renderBackHairFrame(member.id, "glide"),
    flyA: renderBackHairFrame(member.id, "flyA"),
    flyB: renderBackHairFrame(member.id, "flyB"),
    climb: renderBackHairFrame(member.id, "climb"),
    dive: renderBackHairFrame(member.id, "dive"),
  };

  const idleLayers = renderIdleArticulatedLayers(member.id);

  return { mainFrames, backHairFrames, idleLayers };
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
  hairFrame: HairPhysicsFrameName;
  hairScaleX: 1 | -1;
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
  const [hairFramesByMember, setHairFramesByMember] = useState<HairPhysicsFrameName[]>(() =>
    MEMBERS.map(() => "rest")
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
      const { mainFrames, backHairFrames, idleLayers } = buildMemberArtFrames(member);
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

      const mainSvgNodes: Record<MainFrameName, React.ReactNode[]> = {
        idle1: renderRects(mainFrames.idle1, palette),
        idle2: renderRects(mainFrames.idle2, palette),
        idle3: renderRects(mainFrames.idle3, palette),
        idle4: renderRects(mainFrames.idle4, palette),
        idle5: renderRects(mainFrames.idle5, palette),
        idle6: renderRects(mainFrames.idle6, palette),
        idle7: renderRects(mainFrames.idle7, palette),
        idle8: renderRects(mainFrames.idle8, palette),
        idle1Blink: renderRects(mainFrames.idle1Blink, palette),
        idle2Blink: renderRects(mainFrames.idle2Blink, palette),
        idle3Blink: renderRects(mainFrames.idle3Blink, palette),
        idle4Blink: renderRects(mainFrames.idle4Blink, palette),
        idle5Blink: renderRects(mainFrames.idle5Blink, palette),
        idle6Blink: renderRects(mainFrames.idle6Blink, palette),
        idle7Blink: renderRects(mainFrames.idle7Blink, palette),
        idle8Blink: renderRects(mainFrames.idle8Blink, palette),
        idleFolded1: renderRects(mainFrames.idleFolded1, palette),
        idleFolded2: renderRects(mainFrames.idleFolded2, palette),
        idleFolded3: renderRects(mainFrames.idleFolded3, palette),
        idleFolded4: renderRects(mainFrames.idleFolded4, palette),
        idleFolded1Blink: renderRects(mainFrames.idleFolded1Blink, palette),
        idleFolded2Blink: renderRects(mainFrames.idleFolded2Blink, palette),
        idleFolded3Blink: renderRects(mainFrames.idleFolded3Blink, palette),
        idleFolded4Blink: renderRects(mainFrames.idleFolded4Blink, palette),
        happy: renderRects(mainFrames.happy, palette),
        fly1: renderRects(mainFrames.fly1, palette),
        fly2: renderRects(mainFrames.fly2, palette),
        fly3: renderRects(mainFrames.fly3, palette),
        fly4: renderRects(mainFrames.fly4, palette),
        dance1: renderRects(mainFrames.dance1, palette),
        dance2: renderRects(mainFrames.dance2, palette),
        dance3: renderRects(mainFrames.dance3, palette),
        dance4: renderRects(mainFrames.dance4, palette),
      };

      const backHairSvgNodes: Record<HairPhysicsFrameName, React.ReactNode[]> = {
        rest: renderRects(backHairFrames.rest, palette),
        lift: renderRects(backHairFrames.lift, palette),
        breezeL1: renderRects(backHairFrames.breezeL1, palette),
        breezeL2: renderRects(backHairFrames.breezeL2, palette),
        breezeR1: renderRects(backHairFrames.breezeR1, palette),
        breezeR2: renderRects(backHairFrames.breezeR2, palette),
        swayL: renderRects(backHairFrames.swayL, palette),
        swayR: renderRects(backHairFrames.swayR, palette),
        glide: renderRects(backHairFrames.glide, palette),
        flyA: renderRects(backHairFrames.flyA, palette),
        flyB: renderRects(backHairFrames.flyB, palette),
        climb: renderRects(backHairFrames.climb, palette),
        dive: renderRects(backHairFrames.dive, palette),
      };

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
        crown: FLUID_HAIR_CROWNS[member.id],
        inkHex: palette.O,
        hairHex: palette.H,
        sheenHex: palette.h,
        bunsBehindCrown: member.id === "danielle",
        leftAccNodes: idleAccGrids.leftGrid ? renderRects(idleAccGrids.leftGrid, palette) : null,
        rightAccNodes: idleAccGrids.rightGrid ? renderRects(idleAccGrids.rightGrid, palette) : null,
        initialFillD: fluidInitial.fillD,
        initialSheenD: fluidInitial.sheenD,
        initialClipLTransform: fluidInitial.clipLTransform,
        initialClipRTransform: fluidInitial.clipRTransform,
      };

      return {
        member,
        mainSvgNodes,
        backHairSvgNodes,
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
      pitchDeg: 0,
      waitElapsedMs: 0,
      flyAccum: 0,
      flyIdx: idx % FLY_CYCLE.length,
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
      hairFrame: "rest",
      hairScaleX: 1,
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
    const initialHairFrames: HairPhysicsFrameName[] = MEMBERS.map(() => "rest");
    const initialFacings: (1 | -1)[] = MEMBERS.map((m) =>
      m.entrySide === "left" ? 1 : -1
    );
    const initialIdleExprs: IdleExprName[] = MEMBERS.map(() => "open");
    const initialEntered: boolean[] = MEMBERS.map(() => false);

    setMainFramesByMember(initialMainFrames);
    setHairFramesByMember(initialHairFrames);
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
      rt.pitchDeg = 0;
      rt.waitElapsedMs = 0;
      rt.flyAccum = 0;
      rt.flyIdx = idx % FLY_CYCLE.length;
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
      rt.hairFrame = "rest";
      rt.hairScaleX = 1;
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
        const isFoldedArm = MEMBERS[idx].id === "danielle";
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
        const isSettledIdle = wIdle >= 0.96 && Math.abs(rt.pitchDeg) < 0.05;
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
          if (Math.abs(idleBankDeg) > 0.01) {
            bodyGroupEl.setAttribute(
              "transform",
              `translate(36 32) rotate(${idleBankDeg.toFixed(3)}) translate(-36 -32)`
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
          const isFluidIdle = rt.hairFrame === "rest";
          if (isFluidIdle) {
            // Crown stays locked cleanly behind head while lower hair ripples at 60fps with continuous traveling cloth waves
            const fluid = computeFluidHairPaths(
              MEMBERS[idx].id,
              clock,
              idx,
              rt.hairLagX * pxToSvg
            );
            const crownTx = rt.hairLagX * pxToSvg * 0.45 + headDx * 0.92;
            const crownTy = rt.hairLagY * pxToSvg * 0.65 + headDy * 0.94;
            hairEl.setAttribute(
              "transform",
              `translate(${crownTx.toFixed(3)} ${crownTy.toFixed(3)})`
            );
            const outlinePathEl = fluidHairOutlineRefs.current[idx];
            const fillPathEl = fluidHairFillRefs.current[idx];
            const sheenPathEl = fluidHairSheenRefs.current[idx];
            const clipLEl = fluidHairClipLRefs.current[idx];
            const clipREl = fluidHairClipRRefs.current[idx];
            if (outlinePathEl) outlinePathEl.setAttribute("d", fluid.fillD);
            if (fillPathEl) fillPathEl.setAttribute("d", fluid.fillD);
            if (sheenPathEl) sheenPathEl.setAttribute("d", fluid.sheenD);
            if (clipLEl && fluid.clipLTransform) {
              clipLEl.setAttribute("transform", fluid.clipLTransform);
            }
            if (clipREl && fluid.clipRTransform) {
              clipREl.setAttribute("transform", fluid.clipRTransform);
            }
          } else {
            // Wind-swept high-speed flight / dance hair lag in SVG 72x64 units
            const flyHairDeg = Math.max(-3.0, Math.min(3.0, -rt.hairLagX * 1.15)) * (1 - wIdle);
            const hairTx = rt.hairLagX * pxToSvg;
            const hairTy = rt.hairLagY * pxToSvg;
            hairEl.setAttribute(
              "transform",
              `translate(${(36 + hairTx).toFixed(3)} ${(25 + hairTy).toFixed(3)}) rotate(${flyHairDeg.toFixed(3)}) scale(${rt.hairScaleX} 1) translate(-36 -25)`
            );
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
    let prevHairFrames: HairPhysicsFrameName[] = [...initialHairFrames];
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
      let hairFramesChanged = false;
      let facingsChanged = false;
      let idleExprsChanged = false;
      let enteredChanged = false;
      const nextMainFrames = [...prevMainFrames];
      const nextHairFrames = [...prevHairFrames];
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

          // Continuous aerodynamic bank weighted gently by speed & eased back smoothly before hover
          const horizRef = Math.max(64, Math.abs(rt.vx));
          const slopeDeg = (Math.atan2(rt.vy, horizRef) * 180) / Math.PI;
          const localForwardTilt = Math.max(-24, Math.min(28, 5 + slopeDeg * 0.52));
          const speedWeight = Math.min(1, curSpd / 85);
          const arrivalEase = u > 0.72 ? Math.max(0, 1 - (u - 0.72) / 0.28) : 1;
          const targetWorldPitch = localForwardTilt * speedWeight * arrivalEase * rt.facing;
          easePitch(targetWorldPitch);

          rt.flyAccum += dt;
          if (rt.flyAccum >= 0.15) {
            rt.flyAccum = 0;
            rt.flyIdx = (rt.flyIdx + 1) % FLY_CYCLE.length;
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

        // Critically damped 2D spring hair physics projected smoothly into rotated sprite space
        const totalHeadVx = rt.vx + rt.hoverVx;
        const totalHeadVy = rt.vy + rt.hoverVy + rt.hopVel;
        const pRad = (rt.pitchDeg * Math.PI) / 180;
        const pCos = Math.cos(pRad);
        const pSin = Math.sin(pRad);
        const localHeadVx = totalHeadVx * pCos + totalHeadVy * pSin;
        const localHeadVy = -totalHeadVx * pSin + totalHeadVy * pCos;
        const targetLagX = Math.max(-1.6, Math.min(1.6, -localHeadVx * 0.009));
        const targetLagY = Math.max(-1.5, Math.min(1.5, -localHeadVy * 0.009));
        const stiffness = 48;
        const damping = 13.8;
        const ax = (targetLagX - rt.hairLagX) * stiffness - rt.hairVelX * damping;
        const ay = (targetLagY - rt.hairLagY) * stiffness - rt.hairVelY * damping;
        rt.hairVelX += ax * dt;
        rt.hairVelY += ay * dt;
        rt.hairLagX = Math.max(-2.0, Math.min(2.0, rt.hairLagX + rt.hairVelX * dt));
        rt.hairLagY = Math.max(-1.8, Math.min(1.8, rt.hairLagY + rt.hairVelY * dt));

        // Tie trail ribbon energy strictly to movement speed & taper smoothly into rest
        const isFlyingPhase = rt.phase === "entering" || rt.phase === "flying";
        const curSpeed = Math.hypot(rt.vx, rt.vy);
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

        // Determine active main body/face pose (zero limb-snap blinking!)
        const idlePool = IDLE_POSES_BY_MEMBER[spec.id];
        const curIdlePose = idlePool[rt.idlePoseIdx % idlePool.length] || "idle1";
        let desiredMainFrame: MainFrameName = curIdlePose;
        if (now < rt.happyUntil) {
          desiredMainFrame = "happy";
        } else if (rt.phase === "entering" || (rt.phase === "flying" && curSpeed > 32)) {
          desiredMainFrame = FLY_CYCLE[rt.flyIdx];
        } else if (rt.phase === "dancing") {
          desiredMainFrame = DANCE_CYCLE[danceIdx];
        } else if (rt.isBlinking) {
          desiredMainFrame = `${curIdlePose}Blink` as MainFrameName;
        }

        // Determine realistic physics-driven hair silhouette frame + directional flip
        let desiredHairFrame: HairPhysicsFrameName = "rest";
        let nextHairScaleX: 1 | -1 = 1;
        if (rt.phase === "entering" || (rt.phase === "flying" && curSpeed > 32)) {
          nextHairScaleX = rt.facing;
          if (curSpeed < 105) {
            desiredHairFrame = "glide";
          } else if (rt.vy < -48) {
            desiredHairFrame = "climb";
          } else if (rt.vy > 48) {
            desiredHairFrame = "dive";
          } else {
            desiredHairFrame = rt.flyIdx % 2 === 0 ? "flyA" : "flyB";
          }
        } else if (now < rt.brakeUntil) {
          // Critically-damped hair spring flows seamlessly back through fluid 60fps idle curves
          nextHairScaleX = 1;
          desiredHairFrame = "rest";
        } else if (rt.phase === "dancing") {
          nextHairScaleX = 1;
          desiredHairFrame = danceIdx === 0 ? "swayL" : danceIdx === 2 ? "swayR" : "lift";
        } else if (rt.hopVel < -45 || rt.hopVel > 45) {
          nextHairScaleX = 1;
          desiredHairFrame = "lift";
        } else if (rt.phase === "idle" || rt.phase === "encounter") {
          nextHairScaleX = 1;
          desiredHairFrame = "rest";
        }
        rt.hairFrame = desiredHairFrame;
        rt.hairScaleX = nextHairScaleX;

        if (nextMainFrames[idx] !== desiredMainFrame) {
          nextMainFrames[idx] = desiredMainFrame;
          mainFramesChanged = true;
        }
        if (nextHairFrames[idx] !== desiredHairFrame) {
          nextHairFrames[idx] = desiredHairFrame;
          hairFramesChanged = true;
        }
        if (nextFacings[idx] !== rt.facing) {
          nextFacings[idx] = rt.facing;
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
      if (hairFramesChanged) {
        prevHairFrames = nextHairFrames;
        setHairFramesByMember(nextHairFrames);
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
            backHairSvgNodes,
            idleLayerNodes,
            fluidHairAssets,
            bunnyIconNodes,
            heartNodes,
            singleNoteNodes,
            doubleNoteNodes,
          } = art;
          const isEntered = enteredByMember[index];
          const currentMainFrame = mainFramesByMember[index] || "idle1";
          const currentHairFrame = hairFramesByMember[index] || "rest";
          const currentFacing = facingsByMember[index] || member.baseFacing;
          const currentIdleExpr = idleExprsByMember[index] || "open";
          const emote = emotesByMember[index];
          const memberNotes = notesByMember[index] || [];
          const isHoveredOrFocused = activeHoverId === member.id;
          const isFlyFrame =
            currentMainFrame === "fly1" ||
            currentMainFrame === "fly2" ||
            currentMainFrame === "fly3" ||
            currentMainFrame === "fly4";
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
          const svgScaleX = isFlyFrame ? currentFacing : 1;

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
                      {currentHairFrame === "rest" ? (
                        <>
                          <ellipse
                            cx={35.5}
                            cy={fluidHairAssets.crown.cy}
                            rx={fluidHairAssets.crown.rx}
                            ry={fluidHairAssets.crown.ry}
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
                              cx={35.5}
                              cy={fluidHairAssets.crown.cy}
                              rx={fluidHairAssets.crown.rx}
                              ry={fluidHairAssets.crown.ry}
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
                              cx={35.5}
                              cy={fluidHairAssets.crown.cy}
                              rx={fluidHairAssets.crown.rx}
                              ry={fluidHairAssets.crown.ry}
                              fill={fluidHairAssets.hairHex}
                            />
                          )}
                        </>
                      ) : (
                        backHairSvgNodes[currentHairFrame]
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
                      <g
                        transform={
                          svgScaleX === -1
                            ? `translate(${GRID_WIDTH} 0) scale(-1 1)`
                            : undefined
                        }
                      >
                        {mainSvgNodes[currentMainFrame]}
                      </g>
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
