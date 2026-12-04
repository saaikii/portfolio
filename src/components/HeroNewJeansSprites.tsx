import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";

interface HeroNewJeansSpritesProps {
  visible: boolean;
  isDarkMode: boolean;
  isDancing?: boolean;
  paused?: boolean;
}

type MainFrameName =
  | "idle"
  | "idleRest"
  | "idleFolded"
  | "idleLeftUp"
  | "idleRightUp"
  | "idleKick"
  | "blink"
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

const GRID_WIDTH = 54;
const GRID_HEIGHT = 48;

// 54x48 Pixelated NJ x PPG Palette Legend:
// O = crisp cartoon ink outline, E = jet-black pupils/brows/lashes/dress-belt/shoes,
// e = crisp white eye sparkle, W = bright white sclera / tights / shoe strap shine,
// K = warm PPG skin, d = subtle skin shadow, m = coral-pink open tongue,
// H = hair base color, h = hair highlight sheen, s = hair depth shadow,
// I = PPG colored eye iris, l = luminous iris highlight rim,
// A = PPG dress color, a = dress hem shade,
// Y = sunny yellow clip, R = coral-orange clip, B = sky-blue clip, P = lavender butterfly clip
const MEMBERS: MemberSpec[] = [
  {
    id: "haerin",
    name: "Haerin",
    accentHex: "#16C60C",
    pastelHex: "#86efac",
    skinHex: "#ffe0c4",
    skinShadowHex: "#eab996",
    hairHex: "#f5820d",
    hairSheenHex: "#fca63d",
    hairShadeHex: "#c96206",
    irisHex: "#12c90c",
    irisLightHex: "#4ade80",
    dressHex: "#12c90c",
    dressShadeHex: "#0c9608",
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
    skinHex: "#ffe0c4",
    skinShadowHex: "#eab996",
    hairHex: "#a61b82",
    hairSheenHex: "#d140ab",
    hairShadeHex: "#78105d",
    irisHex: "#ff2e88",
    irisLightHex: "#ff7ab3",
    dressHex: "#ff2e88",
    dressShadeHex: "#d6166b",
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
    skinHex: "#ffe0c4",
    skinShadowHex: "#eab996",
    hairHex: "#18181f",
    hairSheenHex: "#3e3e4b",
    hairShadeHex: "#101015",
    irisHex: "#1e6bf1",
    irisLightHex: "#60a5fa",
    dressHex: "#1e6bf1",
    dressShadeHex: "#1551bd",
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
    skinHex: "#ffe0c4",
    skinShadowHex: "#eab996",
    hairHex: "#18181f",
    hairSheenHex: "#3e3e4b",
    hairShadeHex: "#101015",
    irisHex: "#facc15",
    irisLightHex: "#fde047",
    dressHex: "#facc15",
    dressShadeHex: "#ca9a04",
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
    skinHex: "#ffe0c4",
    skinShadowHex: "#eab996",
    hairHex: "#e8481c",
    hairSheenHex: "#ff7247",
    hairShadeHex: "#b52f0c",
    irisHex: "#9844ec",
    irisLightHex: "#c084fc",
    dressHex: "#9844ec",
    dressShadeHex: "#7728c8",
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
  haerin: ["idle", "idleKick", "idleRest", "idleKick", "idleLeftUp"],
  hanni: ["idle", "idleKick", "idleRightUp", "idleRest", "idleLeftUp", "idleFolded"],
  minji: ["idle", "idleRest", "idleKick", "idleRightUp", "idleFolded"],
  danielle: ["idleFolded", "idle", "idleKick", "idleFolded", "idleLeftUp", "idleRightUp"],
  hyein: ["idleKick", "idle", "idleLeftUp", "idleRightUp", "idleRest"],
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
  armMode: "down" | "poise" | "folded" | "up" | "leftUp" | "rightUp" | "fly";
  legMode: "stand" | "kick" | "stepLeft" | "stepRight" | "fly1" | "fly2" | "fly3";
  isFlyPose?: boolean;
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

  const swayDir = hairState === "swayL" ? -1 : hairState === "swayR" ? 1 : 0;
  const isLift = hairState === "lift";
  const wave = hairState === "flyA" ? 1.2 : hairState === "flyB" ? -1.2 : 0;
  const vSlope = hairState === "climb" ? 5.2 : hairState === "dive" ? -5.0 : 0;
  const sweepScale = hairState === "glide" ? 0.62 : 1.0;

  if (memberId === "haerin") {
    g.fillEllipse(hx + (isWind ? -1.0 : 0), hy - 3.0, 14.3, 8.2, "H");
    if (isWind) {
      // Rich bright orange straight hair streaming naturally backward with notched blade tips
      const len = sweepScale;
      const sx1 = -14 * len;
      const sx2 = -24 * len;
      const sx3 = -28 * len;
      g.drawPolyline(
        [
          [hx - 5, hy + 2, 4.8],
          [hx + sx1, hy + 5 + vSlope * 0.45 + wave, 4.4],
          [hx + sx2, hy + 6.5 + vSlope * 0.85 + wave * 1.1, 2.3],
          [hx + sx3, hy + 7.5 + vSlope + wave * 1.2, 0.8],
        ],
        "H"
      );
      g.drawPolyline(
        [
          [hx - 3, hy + 7, 4.5],
          [hx + sx1 + 1, hy + 11.5 + vSlope * 0.5 - wave * 0.8, 3.8],
          [hx + sx2 + 2, hy + 14.0 + vSlope * 0.85 - wave, 1.9],
          [hx + sx3 + 3, hy + 15.5 + vSlope - wave, 0.7],
        ],
        "H"
      );
      g.drawPolyline(
        [
          [hx + 2, hy + 9, 3.5],
          [hx + sx1 + 6, hy + 14.5 + vSlope * 0.4 + wave * 0.6, 2.8],
          [hx + sx2 + 9, hy + 17.0 + vSlope * 0.7 + wave * 0.8, 1.2],
        ],
        "H"
      );
      g.drawStroke(hx - 10, hy + 4.5 + vSlope * 0.3, hx + sx2 + 2, hy + 6.5 + vSlope * 0.8, 0.7, "h");
      g.drawStroke(hx - 8, hy + 11 + vSlope * 0.4, hx + sx2 + 4, hy + 13.5 + vSlope * 0.75, 0.6, "s");
    } else {
      // Official sheet trapezoid orange cape hanging cleanly behind arms & torso with 4 sharp bottom comb notches
      const flare = isLift ? 1.4 : 0;
      const maxRow = isLift ? 23 : 24;
      for (let row = 0; row <= maxRow; row++) {
        const y = Math.round(hy - 2 + row);
        const prog = row / maxRow;
        const offsetX = swayDir * Math.pow(prog, 1.35) * 2.8;
        const hw = 14.2 + prog * (4.1 + flare);
        const startX = Math.round(hx - hw + offsetX);
        const endX = Math.round(hx + hw + offsetX);
        for (let x = startX; x <= endX; x++) {
          const dxFromCenter = x - (hx + offsetX);
          const notchZone = prog > 0.78;
          // Four distinct upward V-slit comb notches along the bottom hair curtain (matching ref!)
          const slitDepth = (prog - 0.78) / 0.22;
          if (
            notchZone &&
            (Math.abs(Math.abs(dxFromCenter) - 10.6) < slitDepth * 1.45 ||
              Math.abs(Math.abs(dxFromCenter) - 15.2) < slitDepth * 1.3)
          ) {
            continue;
          }
          g.set(x, y, "H");
        }
      }
      g.drawStroke(
        hx - 13.5 + swayDir * 1.4,
        hy + 3,
        hx - 16.5 + swayDir * 2.2,
        hy + 18,
        0.65,
        "h"
      );
      g.drawStroke(
        hx + 13.5 + swayDir * 1.4,
        hy + 3,
        hx + 16.5 + swayDir * 2.2,
        hy + 18,
        0.65,
        "h"
      );
    }
  } else if (memberId === "hanni") {
    g.fillEllipse(hx, hy - 3.6, 14.0, 7.6, "H");
    const clipNodes: Array<{ x: number; y: number }> = [];
    if (isWind) {
      const len = sweepScale;
      const s1 = -16 * len;
      const s2 = -24 * len;
      const s3 = -29 * len;
      g.drawPolyline(
        [
          [hx - 9, hy - 7, 3.2],
          [hx + s1, hy - 8.5 + vSlope * 0.4 + wave, 3.8],
          [hx + s2, hy - 5.5 + vSlope * 0.8 + wave * 1.1, 2.7],
          [hx + s3, hy - 2.5 + vSlope + wave * 1.2, 1.0],
        ],
        "H"
      );
      g.drawPolyline(
        [
          [hx - 8, hy - 1, 2.8],
          [hx + s1 + 1, hy + 1.0 + vSlope * 0.45 - wave, 3.4],
          [hx + s2 + 1, hy + 4.0 + vSlope * 0.8 - wave, 2.3],
          [hx + s3 + 2, hy + 6.5 + vSlope - wave, 0.85],
        ],
        "H"
      );
      g.drawStroke(hx - 14, hy - 8 + vSlope * 0.35 + wave, hx + s2, hy - 6 + vSlope * 0.8 + wave, 0.7, "h");
      clipNodes.push({ x: hx - 10.5, y: hy - 8.5 }, { x: hx - 9.5, y: hy - 3.5 });
    } else {
      // High curving magenta twin-tails springing cleanly out from crown & curling gently at tips
      const liftOut = isLift ? 2.2 : 0;
      const liftUp = isLift ? -1.4 : 0;
      for (const side of [-1, 1] as const) {
        const sxShift = swayDir * 2.4;
        g.drawPolyline(
          [
            [hx + side * 11, hy - 9, 2.9],
            [hx + side * (16.5 + liftOut * 0.5) + sxShift * 0.35, hy - 9 + liftUp * 0.4, 4.0],
            [hx + side * (20.5 + liftOut * 0.8) + sxShift * 0.65, hy - 0.5 + liftUp * 0.7, 4.1],
            [hx + side * (21.2 + liftOut) + sxShift * 0.9, hy + 8.5 + liftUp, 3.2],
            [hx + side * (19.6 + liftOut) + sxShift, hy + 13.8 + liftUp, 1.8],
          ],
          "H"
        );
        // Outward-flicked pointed crescent twin-tail tip
        g.fillTriangle(
          hx + side * (17.8 + liftOut) + sxShift,
          hy + 12.0 + liftUp,
          hx + side * (21.4 + liftOut) + sxShift,
          hy + 12.0 + liftUp,
          hx + side * (23.6 + liftOut) + sxShift,
          hy + 16.5 + liftUp,
          "H"
        );
        g.drawStroke(
          hx + side * 16.5 + sxShift * 0.4,
          hy - 9,
          hx + side * (20.5 + liftOut * 0.6) + sxShift * 0.7,
          hy + 3,
          0.9,
          "h"
        );
        g.drawStroke(
          hx + side * 15.5 + sxShift * 0.5,
          hy + 1,
          hx + side * 18.0 + sxShift * 0.8,
          hy + 10,
          0.7,
          "s"
        );
        clipNodes.push({
          x: hx + side * 12.6 + sxShift * 0.25,
          y: hy - 9.4 + liftUp * 0.2,
        });
      }
    }

    g.outlineOpaque("O");

    // Butterfly hair clip clusters attached natively to the twin-tail arches
    const clips = new PixelGrid();
    clipNodes.forEach((pos, idx) => {
      const cA = idx % 2 === 0 ? "Y" : "R";
      const cB = idx % 2 === 0 ? "R" : "Y";
      // Butterfly clip 1
      clips.set(pos.x - 1, pos.y - 1, cA);
      clips.set(pos.x + 1, pos.y - 1, cA);
      clips.set(pos.x - 1, pos.y + 1, cA);
      clips.set(pos.x + 1, pos.y + 1, cA);
      clips.set(pos.x, pos.y, "O");
      // Second tiny orange/yellow butterfly nestled beside it
      const nx = pos.x + (isWind ? -2.1 : idx === 0 ? -2.4 : 2.4);
      const ny = pos.y + 1.8;
      clips.set(nx - 1, ny - 1, cB);
      clips.set(nx + 1, ny - 1, cB);
      clips.set(nx - 1, ny + 1, cB);
      clips.set(nx + 1, ny + 1, cB);
      clips.set(nx, ny, "O");
    });
    clips.outlineOpaque("O");
    g.compositeFrom(clips);
    return g;
  } else if (memberId === "minji") {
    g.fillEllipse(hx + (isWind ? -0.8 : 0), hy - 3.4, 14.5, 8.3, "H");
    if (isWind) {
      const len = sweepScale;
      g.drawPolyline(
        [
          [hx - 5, hy + 2, 5.2],
          [hx - 15 * len, hy + 4.5 + vSlope * 0.45 + wave, 4.6],
          [hx - 24 * len, hy + 6.5 + vSlope * 0.8 + wave * 1.1, 2.4],
          [hx - 28 * len, hy + 7.5 + vSlope + wave * 1.2, 0.7],
        ],
        "H"
      );
      g.drawPolyline(
        [
          [hx - 3, hy + 7, 4.5],
          [hx - 14 * len, hy + 11.5 + vSlope * 0.5 - wave * 0.7, 3.8],
          [hx - 23 * len, hy + 14.5 + vSlope * 0.8 - wave, 1.8],
          [hx - 26 * len, hy + 16.0 + vSlope - wave, 0.65],
        ],
        "H"
      );
      g.drawStroke(hx - 11, hy + 3.5 + vSlope * 0.35, hx - 21 * len, hy + 5.5 + vSlope * 0.75, 0.55, "h");
    } else {
      // Sleek continuous jet-black hair cloak wrapping behind arms & torso down to sharp flaring tips
      const flare = isLift ? 1.6 : 0;
      for (let row = 0; row <= 21; row++) {
        const y = Math.round(hy - 2.5 + row);
        const prog = row / 21;
        const offsetX = swayDir * Math.pow(prog, 1.4) * 3.0;
        const hw = 14.2 + prog * (4.0 + flare);
        // Keep seamless across head/shoulders/torso, opening cleanly behind ankles below row 18
        const innerGap = row >= 19 ? 6.2 : 0;
        for (let x = Math.round(hx - hw + offsetX); x <= Math.round(hx + hw + offsetX); x++) {
          if (innerGap > 0 && Math.abs(x - (hx + offsetX)) < innerGap) continue;
          g.set(x, y, "H");
        }
      }
      // Signature outward-swept sharp tips at outer bottom sides (matching ref image_d30d3b64.png!)
      for (const side of [-1, 1] as const) {
        const offX = swayDir * 3.0;
        const liftY = isLift ? -1.0 : 0;
        const baseX = hx + side * (11.5 + flare * 0.5) + offX;
        const outerX = hx + side * (17.5 + flare) + offX;
        g.fillTriangle(
          hx + side * 6.8 + offX,
          hy + 17 + liftY,
          hx + side * 12.2 + offX,
          hy + 17 + liftY,
          hx + side * 9.8 + offX,
          hy + 22.0 + liftY,
          "H"
        );
        g.fillTriangle(
          baseX,
          hy + 17 + liftY,
          outerX,
          hy + 17 + liftY,
          hx + side * (15.5 + flare) + offX,
          hy + 22.8 + liftY,
          "H"
        );
        g.fillTriangle(
          outerX - side * 2.4,
          hy + 16.5 + liftY,
          outerX + side * 1.4,
          hy + 16.5 + liftY,
          outerX + side * (3.6 + flare * 0.6),
          hy + 21.0 + liftY,
          "H"
        );
        g.drawStroke(hx + side * 5, hy - 9.0, hx + side * 11, hy - 6.8, 0.55, "h");
      }
    }
  } else if (memberId === "danielle") {
    // Jet-black crown + iconic triple-lobed puffy scalloped odango buns (from image_8878a5ca.png!)
    g.fillEllipse(hx, hy - 3.6, 13.9, 7.6, "H");
    const lagX = isWind ? -1.4 * sweepScale : swayDir * 0.9;
    const lagY = isWind ? vSlope * 0.22 + wave * 0.3 : isLift ? -0.9 : 0;
    for (const side of [-1, 1] as const) {
      const bx = hx + side * 11.8 + lagX;
      const by = hy - 9.5 + lagY;
      // Triple puffy clover silhouette matching Danielle's distinctive heart/cloud buns
      g.fillCircle(bx, by, 4.1, "H");
      g.fillCircle(bx + side * 1.5, by - 2.6, 2.7, "H");
      g.fillCircle(bx + side * 3.5, by + 0.4, 2.5, "H");
      g.drawStroke(bx - 1.2, by - 2.8, bx + 1.4, by - 2.8, 0.65, "h");
    }
  } else if (memberId === "hyein") {
    // Flame red-orange crown + dramatic high sweeping ponytail + sky-blue butterfly clip!
    g.fillEllipse(hx, hy - 3.5, 14.0, 7.6, "H");
    let clipX = hx + 2.5;
    let clipY = hy - 11.6;
    if (isWind) {
      const len = sweepScale;
      g.drawPolyline(
        [
          [hx - 2, hy - 11.2, 3.8],
          [hx - 11 * len, hy - 14.2 + vSlope * 0.4 + wave, 4.0],
          [hx - 21 * len, hy - 12.8 + vSlope * 0.8 + wave * 1.1, 2.7],
          [hx - 27 * len, hy - 9.5 + vSlope + wave * 1.2, 0.85],
        ],
        "H"
      );
      g.drawStroke(
        hx - 5,
        hy - 13.5 + vSlope * 0.35 + wave,
        hx - 18 * len,
        hy - 13.0 + vSlope * 0.7 + wave,
        0.8,
        "h"
      );
      clipX = hx - 2.5;
      clipY = hy - 12.2;
    } else {
      // Sweeping S-curve high ponytail arching up-right behind shoulder & curling outward!
      const sw = swayDir * 2.6;
      const liftY = isLift ? -1.4 : 0;
      g.drawPolyline(
        [
          [hx + 2.0, hy - 10.6, 4.0],
          [hx + 9.5 + sw * 0.35, hy - 13.2 + liftY, 4.4],
          [hx + 16.5 + sw * 0.65, hy - 8.0 + liftY * 0.7, 4.0],
          [hx + 19.0 + sw * 0.9, hy + 1.5 + liftY * 0.4, 3.4],
          [hx + 21.8 + sw, hy + 6.5 + liftY * 0.3, 2.0],
          [hx + 25.0 + sw, hy + 5.8 + liftY * 0.3, 0.7],
        ],
        "H"
      );
      g.drawStroke(hx + 4, hy - 12.5 + liftY, hx + 15 + sw * 0.5, hy - 9.5 + liftY, 0.8, "h");
      clipX = hx + 2.5 + sw * 0.15;
      clipY = hy - 11.4 + liftY * 0.4;
    }

    g.outlineOpaque("O");

    // Iconic sky-blue butterfly clip pinned cleanly atop Hyein's ponytail root (from image_248a6645.png!)
    const clip = new PixelGrid();
    clip.set(clipX - 1, clipY - 1, "B");
    clip.set(clipX + 1, clipY - 1, "B");
    clip.set(clipX - 1, clipY + 1, "B");
    clip.set(clipX + 1, clipY + 1, "B");
    clip.set(clipX, clipY, "O");
    clip.outlineOpaque("O");
    g.compositeFrom(clip);
    return g;
  }

  g.outlineOpaque("O");
  return g;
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
    const flutter = pose.legMode === "fly2" ? 0.7 : pose.legMode === "fly3" ? -0.7 : 0;

    // 1. Trailing rear leg extended back along flight vector
    g.drawPolyline(
      [
        [dx - 5.5, dy + 16.5, 1.4],
        [dx - 11.5, dy + 19.0 + flutter, 1.45],
        [dx - 16.5, dy + 21.0 + flutter, 1.4],
      ],
      "W"
    );
    g.fillEllipse(dx - 18.0, dy + 21.6 + flutter, 2.1, 1.6, "E");
    g.set(dx - 17.0, dy + 20.5 + flutter, "W");

    // 2. Front tucked leg bent gracefully under dress
    const kneeLift = pose.legMode === "fly3" ? -0.8 : 0;
    g.drawPolyline(
      [
        [dx - 1.5, dy + 16.5, 1.4],
        [dx + 2.0, dy + 18.5 + kneeLift, 1.5],
        [dx - 1.0, dy + 21.6 + kneeLift, 1.4],
      ],
      "W"
    );
    g.fillEllipse(dx - 0.5, dy + 22.3 + kneeLift, 2.1, 1.6, "E");
    g.set(dx, dy + 21.2 + kneeLift, "W");

    // 3. Trailing back arm swept neatly behind waist
    g.drawPolyline(
      [
        [dx - 4.2, dy + 11.2, 1.3],
        [dx - 9.2, dy + 13.8 - flutter * 0.4, 1.25],
      ],
      "K"
    );

    // 4. Streamlined diagonal A-line PPG dress
    for (let row = 0; row <= 8; row++) {
      const y = dy + 9.5 + row;
      const tiltX = dx - row * 0.62;
      const hw = 4.3 + row * 0.28;
      const ch = row === 3 || row === 4 ? "E" : row === 8 ? "a" : "A";
      for (let x = Math.round(tiltX - hw); x <= Math.round(tiltX + hw); x++) {
        g.set(x, y, ch);
      }
    }

    // 5. Heroic front arm punching cleanly forward-upward
    g.drawPolyline(
      [
        [dx + 3.5, dy + 11.0, 1.4],
        [dx + 10.0, dy + 9.2, 1.5],
        [dx + 12.2, dy + 8.6, 1.65],
      ],
      "K"
    );

    g.outlineOpaque("O");
    return g;
  }

  // Standing / Hovering / Dancing poses
  const stepL = pose.legMode === "stepLeft" ? -1.2 : 0;
  const stepR = pose.legMode === "stepRight" ? 1.2 : 0;

  if (pose.legMode === "kick") {
    // Cute buoyant mid-air PPG hover kick (left leg extended gently down, right knee tucked softly!)
    for (let row = 0; row <= 5; row++) {
      const y = by + 19 + row;
      for (let lx = -1; lx <= 1; lx++) {
        g.set(bx - 2.6 + lx, y, "W");
      }
    }
    g.fillEllipse(bx - 2.6, by + 25.0, 2.2, 1.7, "E");
    g.set(bx - 3.1, by + 23.8, "W");
    g.set(bx - 2.1, by + 23.8, "W");

    // Softly tucked hovering right leg
    g.drawPolyline(
      [
        [bx + 2.5, by + 18.5, 1.35],
        [bx + 4.0, by + 20.8, 1.4],
        [bx + 2.4, by + 22.8, 1.35],
      ],
      "W"
    );
    g.fillEllipse(bx + 2.6, by + 23.4, 2.1, 1.6, "E");
    g.set(bx + 2.7, by + 22.3, "W");
  } else {
    // 1. White tights (left & right legs separated cleanly)
    for (let row = 0; row <= 5; row++) {
      const y = by + 19 + row;
      for (let lx = -1; lx <= 1; lx++) {
        g.set(bx - 2.8 + stepL + lx, y, "W");
        g.set(bx + 2.8 + stepR + lx, y, "W");
      }
    }
    // 2. Rounded black Mary-Jane shoes with white strap highlight
    for (const side of [-1, 1] as const) {
      const sx = bx + side * 2.8 + (side < 0 ? stepL : stepR);
      g.fillEllipse(sx, by + 25.0, 2.2, 1.7, "E");
      g.set(sx - 0.5, by + 23.8, "W");
      g.set(sx + 0.5, by + 23.8, "W");
    }
  }

  // 3. Expressive PPG arms: folded (Danielle signature!), poised out, waving, or relaxed
  const drawLeftArm = () => {
    if (pose.armMode === "up" || pose.armMode === "leftUp") {
      g.drawPolyline(
        [
          [bx - 4.5, by + 11.5, 1.4],
          [bx - 8.4, by + 7.2, 1.6],
        ],
        "K"
      );
    } else if (pose.armMode === "poise") {
      g.drawPolyline(
        [
          [bx - 4.5, by + 11.5, 1.35],
          [bx - 8.2, by + 13.8, 1.5],
        ],
        "K"
      );
    } else if (pose.armMode === "folded") {
      return; // folded arms draw cleanly OVER upper dress after dress fill!
    } else {
      g.drawPolyline(
        [
          [bx - 4.8, by + 11.5, 1.4],
          [bx - 6.8, by + 16.5, 1.5],
        ],
        "K"
      );
    }
  };

  const drawRightArm = () => {
    if (pose.armMode === "up" || pose.armMode === "rightUp") {
      g.drawPolyline(
        [
          [bx + 4.5, by + 11.5, 1.4],
          [bx + 8.4, by + 7.2, 1.6],
        ],
        "K"
      );
    } else if (pose.armMode === "poise") {
      g.drawPolyline(
        [
          [bx + 4.5, by + 11.5, 1.35],
          [bx + 8.2, by + 13.8, 1.5],
        ],
        "K"
      );
    } else if (pose.armMode === "folded") {
      return;
    } else {
      g.drawPolyline(
        [
          [bx + 4.8, by + 11.5, 1.4],
          [bx + 6.8, by + 16.5, 1.5],
        ],
        "K"
      );
    }
  };

  drawLeftArm();
  drawRightArm();

  // 4. Classic A-line PPG dress with thick horizontal black waist belt
  for (let row = 0; row <= 8; row++) {
    const y = by + 10 + row;
    const hw = 4.6 + row * 0.28;
    const ch = row === 3 || row === 4 ? "E" : row === 8 ? "a" : "A";
    for (let x = Math.round(bx - hw); x <= Math.round(bx + hw); x++) {
      g.set(x, y, ch);
    }
  }

  g.outlineOpaque("O");

  // Cozy folded arms tucked across front chest under chin (matches Danielle's reference pose!)
  if (pose.armMode === "folded") {
    const folded = new PixelGrid();
    folded.drawPolyline(
      [
        [bx - 4.8, by + 11.8, 1.4],
        [bx - 1.2, by + 12.6, 1.5],
      ],
      "K"
    );
    folded.drawPolyline(
      [
        [bx + 4.8, by + 11.8, 1.4],
        [bx + 1.2, by + 12.6, 1.5],
      ],
      "K"
    );
    folded.outlineOpaque("O");
    g.compositeFrom(folded);
  }

  // Subtle crisp centerline divider between white tights
  if (pose.legMode !== "kick") {
    for (let y = by + 20; y <= by + 26; y++) {
      g.set(bx, y, "O");
    }
  }
  if (memberId === "minji" || memberId === "haerin") {
    g.set(bx - 3, by + 10, "A");
    g.set(bx + 3, by + 10, "A");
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

  // Subtle peeking ear for Hyein (ponytail leaves right ear open!)
  if (memberId === "hyein") {
    for (const side of [-1, 1] as const) {
      g.fillCircle(hx + side * 14.3, hy + 0.5, 2.2, "O");
      g.fillCircle(hx + side * 14.2, hy + 0.5, 1.2, "K");
    }
  }

  // Crisp oval PPG head
  g.fillEllipse(hx, hy, 14.6, 10.9, "O");
  g.fillEllipse(hx, hy, 13.5, 9.8, "K");
  // Subtle warm chin shadow arc
  for (let x = Math.round(hx - 6); x <= Math.round(hx + 6); x++) {
    if (g.get(x, hy + 9) === "K") {
      g.set(x, hy + 9, "d");
    }
  }

  // Eyes (shifted slightly toward flight direction when flying)
  const eyeShiftX = isFly ? 1.0 : 0;
  const eyeLx = hx - 6.8 + eyeShiftX;
  const eyeRx = hx + 6.8 + eyeShiftX;
  const ey = hy + 0.4;

  if (pose.eyeMode === "blink") {
    for (const ex of [eyeLx, eyeRx]) {
      g.drawStroke(ex - 4, ey + 0.5, ex + 4, ey + 0.5, 0.5, "E");
      g.set(ex - 4.5, ey - 0.3, "E");
      g.set(ex + 4.5, ey - 0.3, "E");
    }
  } else if (pose.eyeMode === "happy") {
    for (const ex of [eyeLx, eyeRx]) {
      g.drawPolyline(
        [
          [ex - 4.2, ey + 1.4, 0.55],
          [ex - 2.0, ey - 1.2, 0.55],
          [ex + 0.2, ey - 1.8, 0.55],
          [ex + 2.2, ey - 1.2, 0.55],
          [ex + 4.2, ey + 1.4, 0.55],
        ],
        "E"
      );
    }
  } else {
    const scleraSet = new Set(["W"]);
    const pupilSet = new Set(["E"]);
    for (const side of [-1, 1] as const) {
      const ex = side < 0 ? eyeLx : eyeRx;
      // Outer black socket & crisp white sclera
      g.fillEllipse(ex, ey, 5.4, 5.1, "O");
      g.fillEllipse(ex, ey, 4.4, 4.1, "W");
      // Colored iris crescent shifted gently toward nose bridge
      const irisCx = ex - side * 1.1;
      g.fillEllipseClipped(irisCx, ey, 3.85, 3.85, "I", scleraSet);
      // Soft iris rim accent on outer curved arc
      g.set(ex - side * 3.1, ey - 2.0, "l");
      g.set(ex - side * 3.1, ey + 2.0, "l");
      // Large black PPG pupil
      const pupilCx = ex - side * 1.8;
      g.fillEllipseClipped(pupilCx, ey + 0.1, 2.8, 3.0, "E", new Set(["I", "l", "W"]));
      // Crisp 2x2 white catchlight inside upper-inner pupil
      const gx = Math.round(pupilCx + side * 0.4);
      const gy = Math.round(ey - 1.2);
      g.set(gx, gy, "e");
      g.set(gx + 1, gy, "e");
      g.set(gx, gy + 1, "e");
      g.set(gx + 1, gy + 1, "e");

      // Danielle: double lower extra starry glints + 3 outer curved eyelashes + subtle lower lashes!
      if (memberId === "danielle") {
        g.fillEllipseClipped(pupilCx - side * 0.9, ey + 1.6, 0.65, 0.65, "e", pupilSet);
        g.fillEllipseClipped(pupilCx + side * 0.7, ey + 1.8, 0.55, 0.55, "e", pupilSet);
        g.set(ex - side * 2.8, ey + 1.4, "l");
        for (let lIdx = 0; lIdx < 3; lIdx++) {
          const ly0 = ey + 0.6 + lIdx * 1.3;
          const lx0 = ex + side * (4.6 - lIdx * 0.5);
          g.set(lx0 + side * 1.0, ly0 + 0.3, "E");
          g.set(lx0 + side * 2.0, ly0 + 0.7, "E");
        }
        g.set(ex + side * 1.8, ey + 5.2, "E");
        g.set(ex + side * 2.4, ey + 5.9, "E");
      }

      // Haerin: cool slightly stern inward-sloped upper kitty eyelids + tiny top outer corner eyelash!
      if (memberId === "haerin") {
        for (let dx = -3; dx <= 4; dx++) {
          const innerProg = side < 0 ? (dx + 3) / 7 : (4 - dx) / 7;
          const lidY = Math.round(ey - 4.2 + innerProg * 1.8);
          for (let yFill = Math.round(ey - 5); yFill <= lidY; yFill++) {
            g.set(ex + dx, yFill, yFill === lidY ? "O" : "K");
          }
        }
        g.set(ex + side * 5.2, ey - 3.6, "E");
        g.set(ex + side * 6.0, ey - 4.1, "E");
      }

      // Minji: distinct small straight dark brow bars tucked neatly inside V-part above eyes!
      if (memberId === "minji") {
        g.set(ex - side * 1.4, ey - 5.7, "E");
        g.set(ex - side * 2.4, ey - 5.7, "E");
        g.set(ex - side * 3.4, ey - 5.7, "E");
      }
    }
  }

  // Expressive signature mouths
  const mx = hx + eyeShiftX;
  const my = hy + 6.2;

  if (pose.eyeMode === "happy" || (memberId === "hanni" && !isFly) || (memberId === "danielle" && isFly)) {
    // Joyful open D-smile with coral-pink tongue
    for (let x = Math.round(mx - 2); x <= Math.round(mx + 2); x++) {
      g.set(x, my - 1, "O");
    }
    g.set(mx - 2, my, "O");
    g.set(mx - 1, my, "E");
    g.set(mx, my, "E");
    g.set(mx + 1, my, "E");
    g.set(mx + 2, my, "O");
    g.set(mx - 1, my + 1, "O");
    g.set(mx, my + 1, "m");
    g.set(mx + 1, my + 1, "m");
    g.set(mx + 2, my + 1, "O");
    g.set(mx, my + 2, "O");
    g.set(mx + 1, my + 2, "O");
  } else if (memberId === "haerin") {
    // Crisp iconic small kitty inverted-V ^ mouth
    g.set(mx, my, "O");
    g.set(mx + 1, my, "O");
    g.set(mx - 1, my + 1, "O");
    g.set(mx + 2, my + 1, "O");
  } else if (memberId === "hyein") {
    // Cute gentle double-curved smirk smile (image_248a6645.png)
    g.set(mx - 1, my, "O");
    g.set(mx, my, "O");
    g.set(mx - 2, my + 1, "O");
    g.set(mx - 1, my + 2, "O");
    g.set(mx, my + 2, "O");
    g.set(mx + 1, my + 2, "O");
    g.set(mx + 2, my + 1, "O");
  } else {
    // Sweet Minji / Danielle U-smile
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

  const paintBangsWithBottomEdge = (fillFn: (target: PixelGrid) => void) => {
    const raw = new PixelGrid();
    fillFn(raw);
    for (let y = 0; y < raw.h; y++) {
      for (let x = 0; x < raw.w; x++) {
        if (raw.get(x, y) !== ".") continue;
        const aboveIsBang = y > 0 && raw.get(x, y - 1) !== ".";
        const leftIsBang = x > 0 && raw.get(x - 1, y) !== "." && y > hy - 6;
        const rightIsBang = x < raw.w - 1 && raw.get(x + 1, y) !== "." && y > hy - 6;
        if (aboveIsBang || leftIsBang || rightIsBang) {
          g.set(x, y, "O");
        }
      }
    }
    g.compositeFrom(raw);
  };

  if (memberId === "haerin") {
    // Bright orange bangs with 3 crisp triangular V-notches (matching image_5e0275de.png!)
    paintBangsWithBottomEdge((raw) => {
      for (let x = Math.round(hx - 13.2); x <= Math.round(hx + 13.2); x++) {
        const dx = x - hx;
        const arch = Math.sqrt(Math.max(0, 1 - (dx / 14.5) * (dx / 14.5)));
        const topY = Math.round(hy - 9.4 * arch - 0.8);
        let botY = Math.round(hy - 4.0 - Math.abs(dx) * 0.04);
        if (Math.abs(dx) <= 1.1) botY -= 2;
        if (Math.abs(dx + 6.4) <= 1.0 || Math.abs(dx - 6.4) <= 1.0) botY -= 2;
        for (let y = Math.max(0, topY); y <= botY; y++) {
          raw.set(x, y, y === topY + 2 ? "h" : "H");
        }
      }
    });

    // Two beaded braided diagonal triangular cat-ear loops (tilted outward subtly as in sheet!)
    const catShift = isFly ? -1 : 0;
    for (const side of [-1, 1] as const) {
      const baseCx = hx + side * 8.2 + catShift;
      const apexX = baseCx + side * 1.8;
      const apexY = hy - 15.6;
      const earOverlay = new PixelGrid();
      const leftLeg: Array<[number, number]> = [
        [baseCx - 4.0, hy - 8.5],
        [baseCx - 2.0, hy - 11.0],
        [baseCx - 0.2, hy - 13.4],
        [apexX, apexY],
      ];
      const rightLeg: Array<[number, number]> = [
        [baseCx + 4.0, hy - 8.5],
        [baseCx + 3.2, hy - 11.0],
        [baseCx + 2.4, hy - 13.4],
        [apexX, apexY],
      ];
      [...leftLeg, ...rightLeg].forEach(([bx, by], bIdx) => {
        earOverlay.fillCircle(bx, by, 1.15, bIdx % 2 === 0 ? "H" : "h");
      });
      earOverlay.outlineOpaque("O");
      for (let x = Math.round(baseCx - 5); x <= Math.round(baseCx + 5); x++) {
        for (let y = Math.round(hy - 8); y <= Math.round(hy - 6); y++) {
          if (earOverlay.get(x, y) === "O") earOverlay.set(x, y, ".");
        }
      }
      g.compositeFrom(earOverlay);
    }
  } else if (memberId === "hanni") {
    // Rich magenta blunt high bangs with 2 crisp small V-notches + long right-cheek strand!
    paintBangsWithBottomEdge((raw) => {
      for (let x = Math.round(hx - 13.0); x <= Math.round(hx + 13.0); x++) {
        const dx = x - hx;
        const arch = Math.sqrt(Math.max(0, 1 - (dx / 14.5) * (dx / 14.5)));
        const topY = Math.round(hy - 9.4 * arch - 0.8);
        let botY = Math.round(hy - 4.6);
        if (Math.abs(dx + 4.4) <= 0.9 || Math.abs(dx - 4.4) <= 0.9) botY -= 2;
        for (let y = Math.max(0, topY); y <= botY; y++) {
          raw.set(x, y, y === topY + 2 ? "h" : "H");
        }
      }
    });

    // Long glossy side-bang strand framing Hanni's right cheek (image_a03e5064.png)
    const sideLock = new PixelGrid();
    const lockPts: Array<[number, number, number]> = isFly
      ? [
          [hx + 9.2, hy - 5.2, 1.35],
          [hx + 11.2, hy - 0.8, 1.2],
          [hx + 10.5, hy + 4.0, 0.85],
          [hx + 8.6, hy + 7.0, 0.45],
        ]
      : [
          [hx + 10.2, hy - 5.2, 1.35],
          [hx + 12.8, hy - 0.2, 1.2],
          [hx + 12.4, hy + 5.0, 0.85],
          [hx + 10.4, hy + 8.0, 0.45],
        ];
    sideLock.drawPolyline(lockPts, "H");
    sideLock.outlineOpaque("O");
    g.compositeFrom(sideLock);
  } else if (memberId === "minji") {
    // Iconic tall inverted-V center forehead part curving gracefully around upper eyes (image_d30d3b64.png!)
    paintBangsWithBottomEdge((raw) => {
      for (let x = Math.round(hx - 13.6); x <= Math.round(hx + 13.6); x++) {
        const dx = x - hx;
        const absDx = Math.abs(dx);
        const arch = Math.sqrt(Math.max(0, 1 - (dx / 14.5) * (dx / 14.5)));
        const topY = Math.round(hy - 9.6 * arch - 0.8);
        // Steep tall inverted V opening high on crown apex down past inner eye tops & brows
        const botY =
          absDx < 1.2
            ? Math.round(hy - 9.4 + absDx * 0.9)
            : absDx < 7.5
            ? Math.round(hy - 8.5 + (absDx - 1.2) * 0.54)
            : Math.round(hy - 5.1 + (absDx - 7.5) * 0.65);
        for (let y = Math.max(0, topY); y <= botY; y++) {
          raw.set(x, y, y === topY + 2 ? "h" : "H");
        }
      }
    });

    // Two tall razor-thin V-antennae crown ahoge (drawn un-outlined AFTER scalp outline for exact crisp 1px look!)
    const windLean = isFly ? -1.5 : 0;
    g.set(hx, hy - 11, "H");
    g.set(hx - 1 + windLean * 0.3, hy - 12, "H");
    g.set(hx - 2 + windLean * 0.6, hy - 13, "H");
    g.set(hx - 3 + windLean * 0.8, hy - 14, "H");
    g.set(hx - 4 + windLean, hy - 15, "H");

    g.set(hx + 1 + windLean * 0.3, hy - 12, "H");
    g.set(hx + 2 + windLean * 0.6, hy - 13, "H");
    g.set(hx + 3 + windLean * 0.8, hy - 14, "H");
    g.set(hx + 4 + windLean, hy - 15, "H");
  } else if (memberId === "danielle") {
    // Open forehead hairline + signature long black front lock sweeping over her right eye!
    paintBangsWithBottomEdge((raw) => {
      for (let x = Math.round(hx - 13.2); x <= Math.round(hx + 13.2); x++) {
        const dx = x - hx;
        const absDx = Math.abs(dx);
        const arch = Math.sqrt(Math.max(0, 1 - (dx / 14.5) * (dx / 14.5)));
        const topY = Math.round(hy - 9.4 * arch - 0.8);
        const botY =
          absDx < 4.0
            ? Math.round(hy - 7.8 + absDx * 0.32)
            : Math.round(hy - 6.5 + (absDx - 4.0) * 0.45);
        for (let y = Math.max(0, topY); y <= botY; y++) {
          raw.set(x, y, y === topY + 2 ? "h" : "H");
        }
      }
    });

    // Signature thin glossy black lock sweeping across her right eye/cheek (image_8878a5ca.png!)
    const lockPts: Array<[number, number, number]> = isFly
      ? [
          [hx + 6.5, hy - 6.2, 0.9],
          [hx + 9.2, hy - 1.5, 0.85],
          [hx + 9.8, hy + 3.2, 0.55],
          [hx + 9.2, hy + 6.4, 0.35],
        ]
      : [
          [hx + 5.8, hy - 6.2, 0.9],
          [hx + 9.4, hy - 1.2, 0.85],
          [hx + 10.6, hy + 3.6, 0.55],
          [hx + 9.8, hy + 7.2, 0.35],
        ];
    g.drawPolyline(lockPts, "H");
  } else if (memberId === "hyein") {
    // Flame red-orange center-parted choppy bangs + sprout cowlicks + diagonal cheek strand + purple clip!
    paintBangsWithBottomEdge((raw) => {
      for (let x = Math.round(hx - 13.2); x <= Math.round(hx + 13.2); x++) {
        const dx = x - hx;
        const absDx = Math.abs(dx);
        const arch = Math.sqrt(Math.max(0, 1 - (dx / 14.5) * (dx / 14.5)));
        const topY = Math.round(hy - 9.4 * arch - 0.8);
        let botY = Math.round(hy - 4.8 - Math.max(0, 2.2 - absDx) * 0.65);
        if (Math.abs(dx + 1.5) <= 0.9) botY -= 2;
        if (Math.abs(dx - 3.5) <= 0.9) botY -= 1;
        for (let y = Math.max(0, topY); y <= botY; y++) {
          raw.set(x, y, y === topY + 2 ? "h" : "H");
        }
      }
    });

    // Two crisp upward-left curved whisker cowlicks above bang part (image_248a6645.png!)
    const lean = isFly ? -1.2 : 0;
    g.drawStroke(hx - 2.5, hy - 10, hx - 4.5 + lean, hy - 14.5, 0.5, "H");
    g.drawStroke(hx - 4.5 + lean, hy - 14.5, hx - 6.5 + lean, hy - 16.0, 0.45, "H");
    g.drawStroke(hx - 2.5, hy - 10, hx - 6.0 + lean, hy - 12.2, 0.5, "H");
    g.drawStroke(hx - 6.0 + lean, hy - 12.2, hx - 8.5 + lean, hy - 12.5, 0.45, "H");

    // Long diagonal red-orange cheek strand across right temple -> jawline
    const cheekLock = new PixelGrid();
    const strandPts: Array<[number, number, number]> = isFly
      ? [
          [hx + 4.5, hy - 6.5, 1.15],
          [hx + 8.8, hy - 2.0, 1.05],
          [hx + 11.2, hy + 2.6, 0.8],
          [hx + 11.8, hy + 5.8, 0.45],
        ]
      : [
          [hx + 4.5, hy - 6.5, 1.15],
          [hx + 9.2, hy - 1.8, 1.05],
          [hx + 12.2, hy + 3.0, 0.8],
          [hx + 12.8, hy + 6.4, 0.45],
        ];
    cheekLock.drawPolyline(strandPts, "H");
    cheekLock.outlineOpaque("O");
    g.compositeFrom(cheekLock);

    // Lavender-purple butterfly hair clip pinning bottom of Hyein's cheek lock (image_248a6645.png!)
    const pin = new PixelGrid();
    const px0 = isFly ? hx + 11.0 : hx + 12.0;
    const py0 = hy + 3.6;
    pin.set(px0 - 1, py0 - 1, "P");
    pin.set(px0 + 1, py0 - 1, "P");
    pin.set(px0 - 1, py0 + 1, "P");
    pin.set(px0 + 1, py0 + 1, "P");
    pin.set(px0, py0, "O");
    pin.outlineOpaque("O");
    g.compositeFrom(pin);
  }

  return g;
}

function renderMainMemberFrame(memberId: MemberSpec["id"], pose: FramePose): string[] {
  const cx = 26.5;
  const cy = 18.5;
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
  const hx = 26.5 + (isWind ? 2.0 : 0);
  const hy = 18.5;
  return drawBackHairPhysics(memberId, hx, hy, hairState).toRows();
}

function buildMemberArtFrames(member: MemberSpec): {
  mainFrames: Record<MainFrameName, string[]>;
  backHairFrames: Record<HairPhysicsFrameName, string[]>;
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

  const mainFrames: Record<MainFrameName, string[]> = {
    idle: renderMainMemberFrame(member.id, basePose),
    idleRest: renderMainMemberFrame(member.id, {
      ...basePose,
      armMode: "down",
      legMode: "stand",
    }),
    idleFolded: renderMainMemberFrame(member.id, {
      ...basePose,
      armMode: "folded",
      legMode: "stand",
    }),
    idleLeftUp: renderMainMemberFrame(member.id, {
      ...basePose,
      headDx: -0.4,
      armMode: "leftUp",
      legMode: "kick",
    }),
    idleRightUp: renderMainMemberFrame(member.id, {
      ...basePose,
      headDx: 0.4,
      armMode: "rightUp",
      legMode: "kick",
    }),
    idleKick: renderMainMemberFrame(member.id, {
      ...basePose,
      armMode: "poise",
      legMode: "kick",
    }),
    blink: renderMainMemberFrame(member.id, {
      ...basePose,
      eyeMode: "blink",
      legMode: "kick",
    }),
    happy: renderMainMemberFrame(member.id, {
      ...basePose,
      eyeMode: "happy",
      armMode: "up",
      legMode: "kick",
    }),
    fly1: renderMainMemberFrame(member.id, {
      headDx: 2.0,
      headDy: 0,
      bodyDx: -1.0,
      bodyDy: 0,
      eyeMode: "open",
      armMode: "fly",
      legMode: "fly1",
      isFlyPose: true,
    }),
    fly2: renderMainMemberFrame(member.id, {
      headDx: 2.0,
      headDy: 0,
      bodyDx: -1.0,
      bodyDy: 0,
      eyeMode: "open",
      armMode: "fly",
      legMode: "fly2",
      isFlyPose: true,
    }),
    fly3: renderMainMemberFrame(member.id, {
      headDx: 2.0,
      headDy: 0,
      bodyDx: -1.0,
      bodyDy: 0,
      eyeMode: "open",
      armMode: "fly",
      legMode: "fly3",
      isFlyPose: true,
    }),
    fly4: renderMainMemberFrame(member.id, {
      headDx: 2.0,
      headDy: 0,
      bodyDx: -1.0,
      bodyDy: 0,
      eyeMode: "open",
      armMode: "fly",
      legMode: "fly2",
      isFlyPose: true,
    }),
    dance1: renderMainMemberFrame(member.id, {
      ...basePose,
      headDx: -1,
      bodyDx: -0.5,
      armMode: "leftUp",
      legMode: "stepRight",
    }),
    dance2: renderMainMemberFrame(member.id, {
      ...basePose,
      headDy: -1,
      bodyDy: -1,
      armMode: "poise",
    }),
    dance3: renderMainMemberFrame(member.id, {
      ...basePose,
      headDx: 1,
      bodyDx: 0.5,
      armMode: "rightUp",
      legMode: "stepLeft",
    }),
    dance4: renderMainMemberFrame(member.id, {
      ...basePose,
      armMode: "up",
    }),
  };

  const backHairFrames: Record<HairPhysicsFrameName, string[]> = {
    rest: renderBackHairFrame(member.id, "rest"),
    lift: renderBackHairFrame(member.id, "lift"),
    swayL: renderBackHairFrame(member.id, "swayL"),
    swayR: renderBackHairFrame(member.id, "swayR"),
    glide: renderBackHairFrame(member.id, "glide"),
    flyA: renderBackHairFrame(member.id, "flyA"),
    flyB: renderBackHairFrame(member.id, "flyB"),
    climb: renderBackHairFrame(member.id, "climb"),
    dive: renderBackHairFrame(member.id, "dive"),
  };

  return { mainFrames, backHairFrames };
}

function renderRects(grid: string[], palette: Record<string, string>): React.ReactNode[] {
  const rects: React.ReactNode[] = [];
  for (let y = 0; y < grid.length; y++) {
    const row = grid[y];
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      if (ch !== "." && palette[ch]) {
        let span = 1;
        while (x + span < row.length && row[x + span] === ch) {
          span++;
        }
        rects.push(
          <rect
            key={`${x}-${y}`}
            x={x}
            y={y}
            width={span}
            height={1}
            fill={palette[ch]}
          />
        );
        x += span;
      } else {
        x++;
      }
    }
  }
  return rects;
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

interface MemberRuntime {
  phase: "waiting" | "entering" | "idle" | "flying" | "dancing" | "encounter";
  x: number;
  y: number;
  vx: number;
  vy: number;
  hoverVx: number;
  hoverVy: number;
  flyElapsed: number;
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
  const hairSvgRefs = useRef<(SVGSVGElement | null)[]>([]);
  const shadowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const isDancingRef = useRef(isDancing);
  const isPausedRef = useRef(paused);
  const syncPlaybackRef = useRef<(() => void) | null>(null);

  const [enteredByMember, setEnteredByMember] = useState<boolean[]>(() =>
    MEMBERS.map(() => false)
  );
  const [mainFramesByMember, setMainFramesByMember] = useState<MainFrameName[]>(() =>
    MEMBERS.map(() => "idle")
  );
  const [hairFramesByMember, setHairFramesByMember] = useState<HairPhysicsFrameName[]>(() =>
    MEMBERS.map(() => "rest")
  );
  const [facingsByMember, setFacingsByMember] = useState<(1 | -1)[]>(() =>
    MEMBERS.map((m) => (m.entrySide === "left" ? 1 : -1))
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
      const { mainFrames, backHairFrames } = buildMemberArtFrames(member);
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
        R: "#ff6b5a",
        B: "#67e8f9",
        P: "#c084fc",
      };

      const mainSvgNodes: Record<MainFrameName, React.ReactNode[]> = {
        idle: renderRects(mainFrames.idle, palette),
        idleRest: renderRects(mainFrames.idleRest, palette),
        idleFolded: renderRects(mainFrames.idleFolded, palette),
        idleLeftUp: renderRects(mainFrames.idleLeftUp, palette),
        idleRightUp: renderRects(mainFrames.idleRightUp, palette),
        idleKick: renderRects(mainFrames.idleKick, palette),
        blink: renderRects(mainFrames.blink, palette),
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

      return {
        member,
        mainSvgNodes,
        backHairSvgNodes,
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
      hopY: 0,
      hopVel: 0,
      happyUntil: 0,
      encounterUntil: 0,
      encounterFlyAfter: true,
      hovered: false,
      focused: false,
      trail: [],
      trailPower: 0,
      idleMoodTimer: 0.75 + idx * 0.28,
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
      const spriteWidth = isDesktop ? 108 : 82;
      const spriteHeight = isDesktop ? 96 : 73;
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

    const initialMainFrames: MainFrameName[] = MEMBERS.map(() => "idle");
    const initialHairFrames: HairPhysicsFrameName[] = MEMBERS.map(() => "rest");
    const initialFacings: (1 | -1)[] = MEMBERS.map((m) =>
      m.entrySide === "left" ? 1 : -1
    );
    const initialEntered: boolean[] = MEMBERS.map(() => false);

    setMainFramesByMember(initialMainFrames);
    setHairFramesByMember(initialHairFrames);
    setFacingsByMember(initialFacings);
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
      rt.swoopSign = idx % 2 === 0 ? 1 : -1;
      rt.facing = m.entrySide === "left" ? 1 : -1;
      rt.pitchDeg = 0;
      rt.waitElapsedMs = 0;
      rt.flyAccum = 0;
      rt.flyIdx = idx % FLY_CYCLE.length;
      rt.roamCooldown = 1.4 + idx * 0.65;
      rt.blinkCooldown = 1.4 + idx * 0.5;
      rt.isBlinking = false;
      rt.hopY = 0;
      rt.hopVel = 0;
      rt.happyUntil = 0;
      rt.encounterUntil = 0;
      rt.encounterFlyAfter = true;
      rt.hovered = false;
      rt.focused = false;
      rt.trail = [];
      rt.trailPower = 0;
      rt.idleMoodTimer = 0.75 + idx * 0.28;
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

      const maxHalfW = bounds.isDesktop ? 13.5 : 10.5;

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

        const stampPass = (
          widthRatio: number,
          fillStyle: string,
          uStart: number,
          rippleEdge: boolean
        ) => {
          scratchCtx.fillStyle = fillStyle;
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
                Math.sin(u * 16 - clock * 16 + idx * 1.9) *
                0.75 *
                (1 - u / 0.48);
              baseHalfW = Math.max(0, baseHalfW + wave);
            }

            const r = baseHalfW * widthRatio;
            if (r < 0.4) continue;

            const pt = resampled[k];
            const { nx, ny } = tangents[k];
            const useBlock2 = r >= 1.5;
            const step = useBlock2 ? 0.9 : 0.65;
            const spanR = useBlock2 ? r - 0.45 : r;
            const sz = useBlock2 ? 2 : 1;
            for (let d = -spanR; d <= spanR + 0.001; d += step) {
              const px = Math.round(pt.x + nx * d);
              const py = Math.round(pt.y + ny * d);
              scratchCtx.fillRect(px, py, sz, sz);
            }
          }
        };

        // Classic 3-tone Powerpuff pixel streamer: signature outer, pastel middle, glowing core
        stampPass(1.0, member.accentHex, 0.02, true);
        stampPass(0.68, member.pastelHex, 0.07, false);
        stampPass(0.32, trailCoreColors[idx], 0.14, false);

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
        let hoverX = 0;
        let hoverY = 0;
        let idleSwayDeg = 0;
        if (rt.phase === "entering" || rt.phase === "flying") {
          hoverY = Math.sin(clock * 5.2 + idx * 1.4) * 2.2;
          rt.hoverVx = 0;
          rt.hoverVy = Math.cos(clock * 5.2 + idx * 1.4) * 2.2 * 5.2;
        } else if (dancingNow && rt.phase === "dancing") {
          hoverY = danceIdx === 1 ? -2 : danceIdx === 3 ? -8 : -4;
          rt.hoverVx = 0;
          rt.hoverVy = 0;
        } else if (rt.phase === "idle" || rt.phase === "encounter") {
          hoverX = Math.cos(clock * 1.65 + idx * 1.7) * 2.8;
          hoverY = Math.sin(clock * 2.45 + idx * 1.35) * 5.2;
          idleSwayDeg = Math.sin(clock * 1.85 + idx * 1.15) * 2.2;
          rt.hoverVx = -Math.sin(clock * 1.65 + idx * 1.7) * 2.8 * 1.65;
          rt.hoverVy = Math.cos(clock * 2.45 + idx * 1.35) * 5.2 * 2.45;
        } else {
          rt.hoverVx = 0;
          rt.hoverVy = 0;
        }

        const totalX = rt.x + hoverX;
        const totalY = rt.y + rt.hopY + hoverY;
        const tiltSign = rt.facing;
        const visualPitch = rt.pitchDeg * tiltSign + idleSwayDeg;

        if (el) {
          el.style.transform = `translate3d(${totalX.toFixed(1)}px, ${totalY.toFixed(1)}px, 0) rotate(${visualPitch.toFixed(1)}deg)`;
        }

        if (hairEl) {
          const lagDeg = Math.max(-6.5, Math.min(6.5, -rt.hairLagX * 2.0));
          hairEl.style.transform = `translate3d(${rt.hairLagX.toFixed(2)}px, ${rt.hairLagY.toFixed(2)}px, 0) rotate(${lagDeg.toFixed(2)}deg) scaleX(${rt.hairScaleX})`;
        }

        // Sample body-center anchor slightly behind facing side so curved trail emerges cleanly behind torso
        const anchorX = totalX + spriteWidth * 0.5 - rt.facing * 10;
        const anchorY = totalY + spriteHeight * 0.56;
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
          const heightAboveFloor = Math.max(0, maxY - rt.y);
          const floorFade = Math.max(0, 1 - heightAboveFloor / 85);
          shadowEl.style.opacity = floorFade.toFixed(2);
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
      let enteredChanged = false;
      const nextMainFrames = [...prevMainFrames];
      const nextHairFrames = [...prevHairFrames];
      const nextFacings = [...prevFacings];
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
              initRt.facing = partnerCenter >= initCenter ? 1 : -1;
              partnerRt.facing = -initRt.facing as 1 | -1;
              initRt.pitchDeg = 0;
              partnerRt.pitchDeg = 0;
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

        // Vertical jump physics (on click / wave / encounter)
        if (rt.hopY < 0 || rt.hopVel < 0) {
          rt.hopVel += 820 * dt;
          rt.hopY += rt.hopVel * dt;
          if (rt.hopY >= 0) {
            rt.hopY = 0;
            rt.hopVel = 0;
          }
        }

        // Independent blink timer
        rt.blinkCooldown -= dt;
        if (rt.blinkCooldown <= 0) {
          if (!rt.isBlinking) {
            rt.isBlinking = true;
            rt.blinkCooldown = 0.14;
          } else {
            rt.isBlinking = false;
            rt.blinkCooldown = 2.2 + Math.random() * 2.6;
          }
        }

        const easePitch = (targetDeg: number) => {
          rt.pitchDeg += (targetDeg - rt.pitchDeg) * Math.min(1, dt * 7.5);
        };

        const steerToward = (
          tx: number,
          ty: number,
          baseSpeed: number,
          allowArc: boolean
        ) => {
          const dx = tx - rt.x;
          const dy = ty - rt.y;
          const dist = Math.hypot(dx, dy);
          if (dist <= 3.0) {
            return true;
          }
          rt.flyElapsed += dt;
          const rampUp = Math.min(1, rt.flyElapsed / 0.28);
          const slowDown = dist < 72 ? 0.34 + 0.66 * (dist / 72) : 1;
          const targetSpeed = baseSpeed * (0.4 + 0.6 * rampUp) * slowDown;

          let dirX = dx / dist;
          let dirY = dy / dist;
          if (allowArc && dist > 64) {
            const arcStrength = Math.sin(Math.min(1, dist / 280) * Math.PI) * 0.32;
            const perpX = -dirY * rt.swoopSign * arcStrength;
            const perpY = dirX * rt.swoopSign * arcStrength;
            const norm = Math.hypot(dirX + perpX, dirY + perpY) || 1;
            dirX = (dirX + perpX) / norm;
            dirY = (dirY + perpY) / norm;
          }

          const desVx = dirX * targetSpeed;
          const desVy = dirY * targetSpeed;
          const blend = 1 - Math.exp(-6.5 * dt);
          rt.vx += (desVx - rt.vx) * blend;
          rt.vy += (desVy - rt.vy) * blend;

          const stepX = rt.vx * dt;
          const stepY = rt.vy * dt;
          if (Math.hypot(stepX, stepY) >= dist && dist < 14) {
            return true;
          }

          rt.x += stepX;
          rt.y += stepY;

          if (Math.abs(rt.vx) > 16) {
            rt.lastMoveVx = rt.vx >= 0 ? 1 : -1;
          }
          if (Math.abs(rt.vx) > 26) {
            rt.facing = rt.vx > 0 ? 1 : -1;
          }
          const curSpeed = Math.max(40, Math.hypot(rt.vx, rt.vy));
          // Always bank smoothly FORWARD into the flight vector (softening near arrival)
          const arrivalEase = dist < 56 ? dist / 56 : 1;
          const slopeTilt = (rt.vy / curSpeed) * 6;
          const angleDeg = Math.max(4, Math.min(18, 12 + slopeTilt)) * arrivalEase;
          easePitch(angleDeg);

          rt.flyAccum += dt;
          if (rt.flyAccum >= 0.13) {
            rt.flyAccum = 0;
            rt.flyIdx = (rt.flyIdx + 1) % FLY_CYCLE.length;
          }
          return false;
        };

        if (rt.phase === "waiting") {
          rt.waitElapsedMs += dt * 1000;
          easePitch(0);
          if (rt.waitElapsedMs >= spec.entryDelayMs) {
            rt.phase = "entering";
            rt.flyElapsed = 0;
            rt.vx = rt.facing * 95;
            rt.vy = 0;
            rt.trail = [];
            if (!nextEntered[idx]) {
              nextEntered[idx] = true;
              enteredChanged = true;
            }
          }
        } else if (rt.phase === "entering") {
          // Crisp curved 2D Powerpuff superhero zoom onto the hero stage!
          const speed = dancingNow ? 280 : 225;
          if (steerToward(rt.homeX, rt.homeY, speed, true)) {
            rt.x = rt.homeX;
            rt.y = rt.homeY;
            rt.vx = 0;
            rt.vy = 0;
            rt.facing = spec.baseFacing;
            rt.pitchDeg = 0;
            rt.brakeUntil = now + 260;
            rt.phase = dancingNow ? "dancing" : "idle";
            rt.roamCooldown = 2.0 + idx * 0.75 + Math.random() * 1.4;
          }
        } else if (dancingNow) {
          // Fly smoothly back into synchronized 5-member choreography formation when vinyl plays
          const dist = Math.hypot(rt.homeX - rt.x, rt.homeY - rt.y);
          if (dist > 4 && rt.phase !== "dancing") {
            if (rt.phase !== "flying") {
              rt.phase = "flying";
              rt.flyElapsed = 0;
            }
            if (steerToward(rt.homeX, rt.homeY, 210, true)) {
              rt.x = rt.homeX;
              rt.y = rt.homeY;
              rt.vx = 0;
              rt.vy = 0;
              rt.facing = spec.baseFacing;
              easePitch(0);
              rt.brakeUntil = now + 240;
              rt.phase = "dancing";
            }
          } else if (dist > 6) {
            rt.phase = "flying";
            rt.flyElapsed = 0;
            rt.swoopSign = idx % 2 === 0 ? 1 : -1;
          } else {
            rt.x = rt.homeX;
            rt.y = rt.homeY;
            rt.vx = 0;
            rt.vy = 0;
            rt.facing = spec.baseFacing;
            easePitch(0);
            rt.phase = "dancing";
          }
        } else {
          if (rt.phase === "dancing") {
            rt.phase = "idle";
            rt.roamCooldown = 2.0 + Math.random() * 2.2;
          }

          if (rt.phase === "encounter") {
            rt.vx *= Math.exp(-10 * dt);
            rt.vy *= Math.exp(-10 * dt);
            easePitch(0);
            if (now >= rt.encounterUntil) {
              if (rt.encounterFlyAfter) {
                const nextT = pickRoamTarget(idx, rt.x, rt.y, bounds);
                rt.targetX = nextT.x;
                rt.targetY = nextT.y;
                rt.phase = "flying";
                rt.flyElapsed = 0;
                rt.swoopSign = Math.random() < 0.5 ? 1 : -1;
                rt.flyAccum = 0;
              } else {
                rt.phase = "idle";
                rt.roamCooldown = 2.2 + Math.random() * 2.4;
              }
            }
          } else if (rt.phase === "idle") {
            rt.vx *= Math.exp(-10 * dt);
            rt.vy *= Math.exp(-10 * dt);
            easePitch(0);

            // Dynamic expressive body hover animation cycle so stopped members stay lively!
            rt.idleMoodTimer -= dt;
            if (rt.idleMoodTimer <= 0) {
              const pool = IDLE_POSES_BY_MEMBER[spec.id];
              rt.idlePoseIdx = (rt.idlePoseIdx + 1) % pool.length;
              rt.idleMoodTimer = 0.72 + Math.random() * 0.78;
            }

            if (!rt.hovered && !rt.focused) {
              rt.roamCooldown -= dt;
              if (rt.roamCooldown <= 0) {
                const nextT = pickRoamTarget(idx, rt.x, rt.y, bounds);
                rt.targetX = nextT.x;
                rt.targetY = nextT.y;
                rt.phase = "flying";
                rt.flyElapsed = 0;
                rt.swoopSign = Math.random() < 0.5 ? 1 : -1;
                rt.flyAccum = 0;
              }
            }
          } else if (rt.phase === "flying") {
            if (rt.hovered || rt.focused) {
              rt.phase = "idle";
              rt.roamCooldown = 2.2 + Math.random() * 2.4;
              rt.brakeUntil = now + 260;
              easePitch(0);
            } else {
              const flySpeed = 178 + (idx % 3) * 16;
              if (steerToward(rt.targetX, rt.targetY, flySpeed, true)) {
                rt.x = rt.targetX;
                rt.y = rt.targetY;
                rt.vx = 0;
                rt.vy = 0;
                rt.facing = rt.x < (bounds.minX + bounds.maxX) / 2 ? 1 : -1;
                easePitch(0);
                rt.brakeUntil = now + 260;
                rt.phase = "idle";
                rt.roamCooldown = 2.6 + Math.random() * 3.4;
              }
            }
          }
        }

        // Realistic 2D spring-damper hair physics driven by true head velocity + vertical hover bobbing
        const totalHeadVx = rt.vx + rt.hoverVx;
        const totalHeadVy = rt.vy + rt.hoverVy + rt.hopVel;
        const windJitter = Math.hypot(rt.vx, rt.vy) > 40 ? Math.sin(beatClock * 13 + idx * 2.1) * 0.45 : 0;
        const targetLagX = Math.max(-2.8, Math.min(2.8, -totalHeadVx * 0.015));
        const targetLagY = Math.max(-2.4, Math.min(2.4, -totalHeadVy * 0.014 + windJitter));
        const stiffness = 58;
        const damping = 9.5;
        const ax = (targetLagX - rt.hairLagX) * stiffness - rt.hairVelX * damping;
        const ay = (targetLagY - rt.hairLagY) * stiffness - rt.hairVelY * damping;
        rt.hairVelX += ax * dt;
        rt.hairVelY += ay * dt;
        rt.hairLagX = Math.max(-3.2, Math.min(3.2, rt.hairLagX + rt.hairVelX * dt));
        rt.hairLagY = Math.max(-2.8, Math.min(2.8, rt.hairLagY + rt.hairVelY * dt));

        // Tie trail ribbon energy strictly to movement speed & taper cleanly BEFORE landing!
        const isFlyingPhase = rt.phase === "entering" || rt.phase === "flying";
        const curSpeed = Math.hypot(rt.vx, rt.vy);
        const activeGoalX = rt.phase === "entering" || dancingNow ? rt.homeX : rt.targetX;
        const activeGoalY = rt.phase === "entering" || dancingNow ? rt.homeY : rt.targetY;
        const distToGoal = Math.hypot(activeGoalX - rt.x, activeGoalY - rt.y);
        const arriveRamp = isFlyingPhase && distToGoal < 64 ? Math.max(0, (distToGoal - 14) / 50) : 1;
        const speedNorm = Math.min(1, curSpeed / 120);
        const targetTrailPower = isFlyingPhase && curSpeed > 44 ? speedNorm * arriveRamp : 0;
        const powerRate = targetTrailPower > rt.trailPower ? 9.0 : isFlyingPhase ? 10.5 : 15.0;
        rt.trailPower += (targetTrailPower - rt.trailPower) * Math.min(1, powerRate * dt);
        if (rt.trailPower < 0.015 && targetTrailPower === 0) {
          rt.trailPower = 0;
        }

        // Determine active main body/face pose
        const idlePool = IDLE_POSES_BY_MEMBER[spec.id];
        const curIdlePose = idlePool[rt.idlePoseIdx % idlePool.length] || "idle";
        let desiredMainFrame: MainFrameName = curIdlePose;
        if (now < rt.happyUntil) {
          desiredMainFrame = "happy";
        } else if (rt.phase === "entering" || (rt.phase === "flying" && curSpeed > 52)) {
          desiredMainFrame = FLY_CYCLE[rt.flyIdx];
        } else if (rt.phase === "dancing") {
          desiredMainFrame = DANCE_CYCLE[danceIdx];
        } else if (rt.isBlinking && curIdlePose !== "idleLeftUp" && curIdlePose !== "idleRightUp") {
          desiredMainFrame = "blink";
        }

        // Determine realistic physics-driven hair silhouette frame + directional flip
        let desiredHairFrame: HairPhysicsFrameName = "rest";
        let nextHairScaleX: 1 | -1 = 1;
        if (rt.phase === "entering" || (rt.phase === "flying" && curSpeed > 52)) {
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
          // Braking inertia carry-through: hair swooshes forward cleanly before settling!
          nextHairScaleX = 1;
          desiredHairFrame = rt.lastMoveVx >= 0 ? "swayR" : "swayL";
        } else if (rt.phase === "dancing") {
          nextHairScaleX = 1;
          desiredHairFrame = danceIdx === 0 ? "swayL" : danceIdx === 2 ? "swayR" : "lift";
        } else if (rt.hopVel < -45) {
          nextHairScaleX = 1;
          desiredHairFrame = "lift";
        } else if (rt.hoverVy > 4.2 || rt.hopVel > 45) {
          // Buoyant downstroke: hair flares softly upward!
          nextHairScaleX = 1;
          desiredHairFrame = "lift";
        } else if (Math.abs(rt.hoverVx) > 2.4) {
          nextHairScaleX = 1;
          desiredHairFrame = rt.hoverVx > 0 ? "swayL" : "swayR";
        }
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
            bunnyIconNodes,
            heartNodes,
            singleNoteNodes,
            doubleNoteNodes,
          } = art;
          const isEntered = enteredByMember[index];
          const currentMainFrame = mainFramesByMember[index] || "idle";
          const currentHairFrame = hairFramesByMember[index] || "rest";
          const currentFacing = facingsByMember[index] || member.baseFacing;
          const emote = emotesByMember[index];
          const memberNotes = notesByMember[index] || [];
          const isHoveredOrFocused = activeHoverId === member.id;
          const isFlyFrame =
            currentMainFrame === "fly1" ||
            currentMainFrame === "fly2" ||
            currentMainFrame === "fly3" ||
            currentMainFrame === "fly4";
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
              className={`group absolute top-0 left-0 min-w-[52px] min-h-[52px] flex flex-col items-center justify-end bg-transparent border-0 p-0 focus:outline-none will-change-transform ${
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

              {/* Crisp 54x48 Dual-Layer Pixel NJ x PPG Avatar (BackHair Physics Layer + Expressive Body/Head Layer) */}
              <div
                className="relative w-[82px] h-[73px] md:w-[108px] md:h-[96px] transition-transform duration-150 group-hover:-translate-y-1 group-focus-visible:outline-2 group-focus-visible:outline-offset-2"
                style={{
                  outlineColor: member.accentHex,
                  filter: isDarkMode
                    ? "drop-shadow(0 0 1.5px rgba(255,255,255,0.28))"
                    : undefined,
                }}
              >
                <svg
                  ref={(el) => {
                    hairSvgRefs.current[index] = el;
                  }}
                  className="absolute inset-0 w-full h-full block pointer-events-none"
                  viewBox={`0 0 ${GRID_WIDTH} ${GRID_HEIGHT}`}
                  shapeRendering="crispEdges"
                  aria-hidden="true"
                  style={{
                    transformOrigin: "50% 34%",
                  }}
                >
                  {backHairSvgNodes[currentHairFrame]}
                </svg>
                <svg
                  className="relative z-10 w-full h-full block pointer-events-none"
                  viewBox={`0 0 ${GRID_WIDTH} ${GRID_HEIGHT}`}
                  shapeRendering="crispEdges"
                  aria-hidden="true"
                  style={{
                    transform: `scaleX(${svgScaleX})`,
                  }}
                >
                  {mainSvgNodes[currentMainFrame]}
                </svg>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
