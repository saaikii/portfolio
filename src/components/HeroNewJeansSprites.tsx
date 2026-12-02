import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import type { CatLiveState } from "./HeroPixelCat";

interface HeroNewJeansSpritesProps {
  visible: boolean;
  isDarkMode: boolean;
  isDancing?: boolean;
  catLiveRef?: React.MutableRefObject<CatLiveState | null>;
  onCatEncounter?: (fromX: number) => void;
}

type SpriteFrameName =
  | "idle"
  | "idleBob"
  | "blink"
  | "walk1"
  | "walk2"
  | "walk3"
  | "walk4"
  | "happy"
  | "dance1"
  | "dance2"
  | "dance3"
  | "dance4";

interface MemberSpec {
  id: "minji" | "hanni" | "danielle" | "haerin" | "hyein";
  name: string;
  accentHex: string;
  pastelHex: string;
  hairHex: string;
  hairSheenHex: string;
  skirtHex: string;
  skirtHighlightHex: string;
  eyeHex: string;
  baseFacing: 1 | -1;
  entrySide: "left" | "right";
  entryDelayMs: number;
  desktopSlotRatio: number;
  mobileSlotRatio: number;
  quotes: string[];
  catQuotes: string[];
  idleGrid: string[];
  walkHeadIdle: string[];
  walkHeadBob: string[];
}

const GRID_WIDTH = 20;
const GRID_HEIGHT = 28;

// Detailed 20x28 chibi pixel palette legend:
// O = outline, K = warm skin, d = skin shadow, k = blush,
// E = eye iris, e = crisp eye shine/highlight,
// W = crisp white, w = cool light fabric shadow,
// H = hair base, h = hair highlight,
// A = signature accent, B = pastel trim/detail,
// D = skirt/shorts base, s = skirt/denim highlight, S = cool deep shadow
const MEMBERS: MemberSpec[] = [
  {
    id: "minji",
    name: "Minji",
    accentHex: "#0084FF",
    pastelHex: "#93c5fd",
    hairHex: "#1c1926",
    hairSheenHex: "#46405c",
    skirtHex: "#1d4ed8",
    skirtHighlightHex: "#3b82f6",
    eyeHex: "#0f172a",
    baseFacing: 1,
    entrySide: "left",
    entryDelayMs: 80,
    desktopSlotRatio: 0.085,
    mobileSlotRatio: 0.125,
    quotes: ["Attention!", "Blue~"],
    catQuotes: ["Kitty!", "Cute~"],
    // Blue baseball cap with white crown panel, sleek dark hair, varsity jacket & blue skirt
    idleGrid: [
      "....................",
      ".......OOOOOO.......",
      ".....OOAAWWAAOO.....",
      "....OAAAWWWWAAAO....",
      "...OAAAAAAAAAAAAO...",
      "....OHhHHHHHHhHO....",
      "....OHKKKKKKKKHO....",
      "....OHKEeKKeEKHO....",
      "....OHKEEKKEEKHO....",
      "....OHKkKKKKkKHO....",
      "....OHHOKKKKOHHO....",
      "...OHHOdOAWOdOHHO...",
      "...OHOAAWWWWAAOHO...",
      "..OHHOAAWWWWAAOHHO..",
      "..OKKOAABBBBAAOKKO..",
      "...OO.OAAAAAAO.OO...",
      ".....ODsDDDDsDO.....",
      "....ODsDDDDDDsDO....",
      "....ODsDDSSDDsDO....",
      "....OBSSSSSSSSBO....",
      ".....OKKO..OKKO.....",
      ".....OWWO..OWWO.....",
      ".....OBBO..OBBO.....",
      ".....OWwO..OwWO.....",
      "....OAAWO..OWAAO....",
      "....OWWWO..OWWWO....",
      "....OOOOO..OOOOO....",
      "....................",
    ],
    walkHeadIdle: [
      "....................",
      ".......OOOOOO.......",
      ".....OOAAWWAAOO.....",
      "....OAAAWWWWAAAO....",
      "....OAAAAAAAAAAAAO..",
      "....OHhHHHHHHhHO....",
      "....OHhHHHHKKKKO....",
      "....OHHhHHKEeKEO....",
      "....OHHhHHKEEKEO....",
      "....OHHhhHKkKKKO....",
      "....OHHhHHOKKKOO....",
      "....OHHHHOOOOO......",
    ],
    walkHeadBob: [
      ".......OOOOOO.......",
      ".....OOAAWWAAOO.....",
      "....OAAAWWWWAAAO....",
      "....OAAAAAAAAAAAAO..",
      "....OHhHHHHHHhHO....",
      "....OHhHHHHKKKKO....",
      "....OHHhHHKEeKEO....",
      "....OHHhHHKEEKEO....",
      "....OHHhhHKkKKKO....",
      "....OHHhHHOKKKOO....",
      "....OHHHHOOOOO......",
      "....OHHOAWWAAO......",
    ],
  },
  {
    id: "hanni",
    name: "Hanni",
    accentHex: "#FF4088",
    pastelHex: "#fbcfe8",
    hairHex: "#231c24",
    hairSheenHex: "#524154",
    skirtHex: "#ec4899",
    skirtHighlightHex: "#f472b6",
    eyeHex: "#0f172a",
    baseFacing: 1,
    entrySide: "left",
    entryDelayMs: 240,
    desktopSlotRatio: 0.178,
    mobileSlotRatio: 0.31,
    quotes: ["OMG!", "Bunnies!"],
    catQuotes: ["So cute~", "Kitty!"],
    // Floppy pink-lined white bunny beanie, cozy cropped pink zip-up, pleated skirt & leg warmers
    idleGrid: [
      "...OOO........OOO...",
      "..OAWWO......OWWAO..",
      "..OAPWO......OWPAO..",
      "..OAWWWWWWWWWWWWAO..",
      "...OWWWAAAAAAAWWO...",
      "....OHhHHHHHHhHO....",
      "...OWHKKKKKKKKHWO...",
      "...OWHKEeKKeEKHWO...",
      "...OWHKEEKKEEKHWO...",
      "...OWHKkKKKKkKHWO...",
      "....OHHOKKKKOHHO....",
      "...OHOdOAWWAOdOHO...",
      "..OAAOAAWWWWAAOAAO..",
      ".OABBOAAWWWWAAOBBAO.",
      ".OKKOAABBBBBAAOKKO..",
      "..OO.OAAAAAAAAO.OO..",
      ".....ODsDDDDsDO.....",
      "....ODsDWWWWDsDO....",
      "....ODsDDDDDDsDO....",
      "....OWSSSSSSSSWO....",
      ".....OKKO..OKKO.....",
      ".....OWwO..OwWO.....",
      ".....OBwO..OwBO.....",
      ".....OWWO..OWWO.....",
      "....OAAWO..OWAAO....",
      "....OWWWO..OWWWO....",
      "....OOOOO..OOOOO....",
      "....................",
    ],
    walkHeadIdle: [
      "....................",
      "...OOO..............",
      "..OAWWO..OOOOO......",
      "..OAPWOOOWWWWWAO....",
      "..OAWWWOWWAAAAWWO...",
      "...OAWWOHhHHHHhHO...",
      "....OOWOHhHKKKKWO...",
      "....OWHHhHKEeKEO....",
      "....OWHHHHKEEKEO....",
      "....OWHHhhKkKKKO....",
      ".....OHHHHOdKKOO....",
      ".....OHHHOOOOO......",
    ],
    walkHeadBob: [
      "...OOO..............",
      "..OAWWO..OOOOO......",
      "..OAPWOOOWWWWWAO....",
      "..OAWWWOWWAAAAWWO...",
      "...OAWWOHhHHHHhHO...",
      "....OOWOHhHKKKKWO...",
      "....OWHHhHKEeKEO....",
      "....OWHHHHKEEKEO....",
      "....OWHHhhKkKKKO....",
      ".....OHHHHOdKKOO....",
      ".....OHHHOOOOO......",
      ".....OWWOAWWWO......",
    ],
  },
  {
    id: "danielle",
    name: "Danielle",
    accentHex: "#FFB800",
    pastelHex: "#fef08a",
    hairHex: "#78350f",
    hairSheenHex: "#d97706",
    skirtHex: "#2563eb",
    skirtHighlightHex: "#60a5fa",
    eyeHex: "#1e1b18",
    baseFacing: 1,
    entrySide: "left",
    entryDelayMs: 400,
    desktopSlotRatio: 0.271,
    mobileSlotRatio: 0.5,
    quotes: ["Super Shy~", "Sunshine!"],
    catQuotes: ["Psps~", "Hi kitty!"],
    // Curly chestnut twin-buns with gold ties, sunny cardigan vest, crisp denim skirt & yellow sneakers
    idleGrid: [
      "...OOO........OOO...",
      "..OHhhO......OhhHO..",
      "..OHAAOOOOOOOOAAHO..",
      "...OOHhHHHHHHhHOO...",
      "....OHhHHHHHHhHO....",
      "....OHhHHHHHHhHO....",
      "....OHKKKKKKKKHO....",
      "....OHKEeKKeEKHO....",
      "....OHKEEKKEEKHO....",
      "....OHKkKKKKkKHO....",
      "....OHHOKKKKOHHO....",
      "...OHOdOAWWAOdOHO...",
      "..OHOAAOAAAAOAAOHO..",
      ".OHHOAWOAWWWAOWOHHO.",
      ".OK.OAAABBBBAAAO.KO.",
      "..O..OAAAAAAAAO..O..",
      ".....ODsDDDDsDO.....",
      "....ODsDDBBBDDsO....",
      "....ODsDDDDDDsDO....",
      "....OBSSSSSSSSBO....",
      ".....OKKO..OKKO.....",
      ".....OKKO..OKKO.....",
      ".....OWWO..OWWO.....",
      ".....OAAO..OAAO.....",
      "....OAAWO..OWAAO....",
      "....OWWWO..OWWWO....",
      "....OOOOO..OOOOO....",
      "....................",
    ],
    walkHeadIdle: [
      "....................",
      "......OOOO..........",
      ".....OHhhHO.........",
      "...OOOHAAhHOOOOO....",
      "..OHhHHHHhHHHHHhHO..",
      "..OHAAHHHhHHHHHhHO..",
      "...OOOHHhHHKKKKO....",
      "....OHHHhHKEeKEO....",
      "....OHHHHHKEEKEO....",
      "....OHHHhhKkKKKO....",
      ".....OHHhHOKKKOO....",
      ".....OHHHHOOOOO.....",
    ],
    walkHeadBob: [
      "......OOOO..........",
      ".....OHhhHO.........",
      "...OOOHAAhHOOOOO....",
      "..OHhHHHHhHHHHHhHO..",
      "..OHAAHHHhHHHHHhHO..",
      "...OOOHHhHHKKKKO....",
      "....OHHHhHKEeKEO....",
      "....OHHHHHKEEKEO....",
      "....OHHHhhKkKKKO....",
      ".....OHHhHOKKKOO....",
      ".....OHHHHOOOOO.....",
      ".....OHHOAWWAAO.....",
    ],
  },
  {
    id: "haerin",
    name: "Haerin",
    accentHex: "#00D084",
    pastelHex: "#a7f3d0",
    hairHex: "#18181b",
    hairSheenHex: "#3f3f46",
    skirtHex: "#27272a",
    skirtHighlightHex: "#52525b",
    eyeHex: "#064e3b",
    baseFacing: -1,
    entrySide: "right",
    entryDelayMs: 160,
    desktopSlotRatio: 0.364,
    mobileSlotRatio: 0.69,
    quotes: ["Mew~", "Cool~"],
    catQuotes: ["Twin~", "Meow~"],
    // Emerald cat-ear headphones, sharp hime-cut dark hair, green-piped track top & charcoal skirt
    idleGrid: [
      "....................",
      "...OO..........OO...",
      "..OABO..OOOO..OBAO..",
      "..OAAOOOOOOOOOOAAO..",
      "...OABBBBBBBBBBAO...",
      "....OHhHHHHHHhHO....",
      "....OHKKKKKKKKHO....",
      "....OHKEeKKeEKHO....",
      "....OHKEEKKEEKHO....",
      "....OHKkKKKKkKHO....",
      "....OHHOKKKKOHHO....",
      "...OHOdOABBAOdOHO...",
      "..OHOAAOAAAAOAAOHO..",
      ".OHHOBBOAAAAOBBOHHO.",
      ".OK.OAAWAAAAWAAO.KO.",
      "..O..OBBBBBBBBO..O..",
      ".....ODsDDDDsDO.....",
      "....ODsDDDDDDsDO....",
      "....ODsDDSSDDsDO....",
      "....OBSSSSSSSSBO....",
      ".....OKKO..OKKO.....",
      ".....OKKO..OKKO.....",
      ".....OAAO..OAAO.....",
      ".....OWWO..OWWO.....",
      "....OAAWO..OWAAO....",
      "....OWWWO..OWWWO....",
      "....OOOOO..OOOOO....",
      "....................",
    ],
    walkHeadIdle: [
      "....................",
      "......OO...OO.......",
      ".....OABAOABAO......",
      "....OOAAAAAAAOO.....",
      "....OABBBBBBBBAO....",
      "....OHhHHHHKKKKO....",
      "....OHHhHHKEeKEO....",
      "....OHHAAHKEEKEO....",
      "....OHHBBhKkKKKO....",
      "....OHHAAHOKKKOO....",
      ".....OHHHHOOOOO.....",
      ".....OHHHHOOOOO.....",
    ],
    walkHeadBob: [
      "......OO...OO.......",
      ".....OABAOABAO......",
      "....OOAAAAAAAOO.....",
      "....OABBBBBBBBAO....",
      "....OHhHHHHKKKKO....",
      "....OHHhHHKEeKEO....",
      "....OHHAAHKEEKEO....",
      "....OHHBBhKkKKKO....",
      "....OHHAAHOKKKOO....",
      ".....OHHHHOOOOO.....",
      ".....OHHHHOOOOO.....",
      ".....OHHOABBBBO.....",
    ],
  },
  {
    id: "hyein",
    name: "Hyein",
    accentHex: "#9B51E0",
    pastelHex: "#ddd6fe",
    hairHex: "#1c172b",
    hairSheenHex: "#554282",
    skirtHex: "#312e81",
    skirtHighlightHex: "#6366f1",
    eyeHex: "#1e1b4b",
    baseFacing: -1,
    entrySide: "right",
    entryDelayMs: 320,
    desktopSlotRatio: 0.457,
    mobileSlotRatio: 0.875,
    quotes: ["Ditto!", "Hype Boy!"],
    catQuotes: ["Aw~", "Kitty!"],
    // Chic purple beret, glossy long dark-violet hair, oversized sweater & purple chunky sneakers
    idleGrid: [
      ".....OOOOOOOOOO.....",
      "....OAAAAAAAAAAO....",
      "...OABBBBBBBBBBAO...",
      "....OHhHHHHHHhHO....",
      "....OHHhHHHHHhHO....",
      "....OHhHHHHHHhHO....",
      "....OHKKKKKKKKHO....",
      "....OHKEeKKeEKHO....",
      "....OHKEEKKEEKHO....",
      "....OHKkKKKKkKHO....",
      "....OHHOKKKKOHHO....",
      "...OHOdOAWWAOdOHO...",
      "..OHOAAOWWWWWAAOHO..",
      ".OHHOBBOAAAAAAOBBHO.",
      ".OK.OAAWABBBBAWAAKO.",
      "..O..OBBBBBBBBO..O..",
      ".....ODsDDDDsDO.....",
      "....ODsDDBBBDDsO....",
      "....ODsDDDDDDsDO....",
      "....OBSSSSSSSSBO....",
      ".....OWWO..OWWO.....",
      ".....OWwO..OwWO.....",
      ".....OBBO..OBBO.....",
      ".....OWWO..OWWO.....",
      "....OAAWO..OWAAO....",
      "....OWWWO..OWWWO....",
      "....OOOOO..OOOOO....",
      "....................",
    ],
    walkHeadIdle: [
      "....................",
      ".....OOOOOOOOOO.....",
      "....OAAAAAAAAAAO....",
      "...OABBBBBBBBBBAO...",
      "....OHhHHHHHHhHO....",
      "....OHHhHHHKKKKO....",
      "....OHHhHHKEeKEO....",
      "....OHHhHHKEEKEO....",
      "....OHHhhHKkKKKO....",
      "....OHHhHHOKKKOO....",
      "....OHhHHHOOOOO.....",
      "....OHHHHOOOOO......",
    ],
    walkHeadBob: [
      ".....OOOOOOOOOO.....",
      "....OAAAAAAAAAAO....",
      "...OABBBBBBBBBBAO...",
      "....OHhHHHHHHhHO....",
      "....OHHhHHHKKKKO....",
      "....OHHhHHKEeKEO....",
      "....OHHhHHKEEKEO....",
      "....OHHhhHKkKKKO....",
      "....OHHhHHOKKKOO....",
      "....OHhHHHOOOOO.....",
      "....OHHHHOOOOO......",
      "....OHHOAWWAAO......",
    ],
  },
];

// Four-frame human stride loop + four-step synchronized choreography
const WALK_CYCLE: SpriteFrameName[] = ["walk1", "walk2", "walk3", "walk4"];
const DANCE_CYCLE: SpriteFrameName[] = ["dance1", "dance2", "dance3", "dance4"];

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

// Dedicated RIGHT-facing 3/4-profile lower-body poses (rows 12..27, width 20)
// Stride 1: Front right leg kicked forward, rear left leg stretched back, near arm swinging back
const WALK_LOWER_STRIDE_1 = [
  "....OHOAWWWWAAO.....", // row 12: shoulder + collar
  "...OHHOAAWWAAAO.....", // row 13: back hair tip + chest
  "...OAO.OAAAAABO.....", // row 14: back arm swinging left + front torso
  "..OKKO.OAABBAAO.....", // row 15: back hand + front pocket/trim
  "...OO..ODsDDsDO.....", // row 16: waist + skirt top
  "......ODsDDDDsDO....", // row 17: flowing skirt mid
  ".....ODsDDDDDDsDO...", // row 18: skirt flare
  ".....OBSSSSSSSSBO...", // row 19: skirt hem
  ".....OKKO....OKKO...", // row 20: split legs front/back
  "....OKKO......OKKO..", // row 21: extending thighs
  "....OWWO......OWWO..", // row 22: socks
  "...OBBWO......OWBBO.", // row 23: sock stripe
  "..OAAWWO......OAAWWO", // row 24: sneakers angled right
  "..OWWWWO......OWWWWO", // row 25: white soles
  "..OOOOOO......OOOOOO", // row 26: shoe outlines
  "....................", // row 27
];

// Stride 2: Passing frame (spring lift — planted standing leg vertical, rear foot lifted & tucking forward)
const WALK_LOWER_PASS_1 = [
  "....OHHOAAAWWAAO....", // row 12: slightly raised torso
  ".....OHOAAWWAAAO....", // row 13
  ".....OAAOABBBAAO....", // row 14: near arm vertical at hip
  ".....OAAOAAAAAOO....", // row 15
  ".....OKKOAAAAO......", // row 16: relaxed hand at side
  "......OOODsDDsDO....", // row 17: skirt lifted 1px
  "......ODsDDDDDsDO...", // row 18
  "......OBSSSSSSSBO...", // row 19
  ".......OKKO..OKKO...", // row 20: passing legs close together
  ".......OKKO..OWWO...", // row 21: tucked knee lifting rear sock
  ".......OWWO..OAAWO..", // row 22: rear sneaker raised mid-swing
  ".......OBBO..OWWWO..", // row 23
  ".......OWWO..OOOOO..", // row 24: standing leg sock
  ".......OAAWO........", // row 25: planted sneaker sole
  ".......OWWWO........", // row 26: floor contact
  ".......OOOOO........", // row 27
];

// Stride 3: Opposite stride (near arm swings forward across torso, far leg extended forward, near leg behind)
const WALK_LOWER_STRIDE_2 = [
  "....OHHOAWWWWAAO....", // row 12: torso leans 1px into stride
  ".....OHOAAWWAAAO....", // row 13
  ".....OAOAAOAAAO.....", // row 14: far arm back, near shoulder sweeping forward
  ".....OOOAAOAAAKKO...", // row 15: near hand swinging right
  ".......OAAOBBBOOO...", // row 16: waist & cuff
  "......ODsDDDDsDO....", // row 17: skirt sway
  ".....ODsDDDDDDsDO...", // row 18
  ".....OBSSSSSSSSBO...", // row 19
  ".....OKKO....OKKO...", // row 20: opposite stride scissor
  "....OKKO......OKKO..", // row 21
  "....OWWO......OWWO..", // row 22
  "...OBBWO......OWBBO.", // row 23
  "..OAAWWO......OAAWWO", // row 24
  "..OWWWWO......OWWWWO", // row 25
  "..OOOOOO......OOOOOO", // row 26
  "....................", // row 27
];

// Stride 4: Opposite passing lift (standing leg vertical, front leg preparing heel strike)
const WALK_LOWER_PASS_2 = [
  "....OHHOAAAWWAAO....", // row 12
  ".....OHOAAWWAAAO....", // row 13
  ".....OAAOAAAAAO.....", // row 14
  "......OAAOABBBKO....", // row 15
  "......OKKOAAAAOO....", // row 16
  ".......OOODsDDsDO...", // row 17
  "......ODsDDDDDsDO...", // row 18
  "......OBSSSSSSSBO...", // row 19
  ".......OKKO.OKKO....", // row 20
  "......OWWO...OKKO...", // row 21: opposite rear heel lifting cleanly
  ".....OAAWO...OWWO...", // row 22
  ".....OWWWO...OBBO...", // row 23
  ".....OOOOO...OWWO...", // row 24
  ".............OAAWO..", // row 25
  ".............OWWWO..", // row 26
  ".............OOOOO..", // row 27
];

function normalizeRow(row: string): string {
  if (row.length === GRID_WIDTH) return row;
  if (row.length > GRID_WIDTH) return row.slice(0, GRID_WIDTH);
  return row.padEnd(GRID_WIDTH, ".");
}

function shiftRowHoriz(row: string, dx: -1 | 0 | 1): string {
  const r = normalizeRow(row);
  if (dx === 0) return r;
  if (dx === -1) return r.slice(1) + ".";
  return "." + r.slice(0, GRID_WIDTH - 1);
}

function setRowChar(row: string, col: number, ch: string): string {
  if (col < 0 || col >= GRID_WIDTH) return row;
  return row.slice(0, col) + ch + row.slice(col + 1);
}

function replaceCharInRow(row: string, from: string, to: string): string {
  return row.split(from).join(to);
}

function tailorLowerWalkForMember(lower: string[], member: MemberSpec): string[] {
  const isLongHair = member.id === "hyein" || member.id === "minji";
  return lower.map((row, relIdx) => {
    let r = normalizeRow(row);
    // Tailor silhouette touches on shoulders/back hair so walk profile stays distinct per member
    if (member.id === "hanni" && relIdx <= 1) {
      // Hanni's fluffy white hoodie collar rim
      r = replaceCharInRow(r, "OHHO", "OWWO");
    } else if (!isLongHair && relIdx === 1) {
      // Shorter hair stays tucked above collar
      r = r.replace("...OHHO", "....OHO");
    }
    return normalizeRow(r);
  });
}

function buildMemberFrames(member: MemberSpec): Record<SpriteFrameName, string[]> {
  const idle = member.idleGrid.map(normalizeRow);
  const blankRow = ".".repeat(GRID_WIDTH);
  const half = GRID_WIDTH / 2;

  // 1. IDLE BOB: lively 1px head & upper-body breath dip + subtle hair tip/skirt settle
  const idleBob = idle.map((row, idx) => {
    if (idx === 0) return blankRow;
    if (idx <= 19) return idle[idx - 1];
    return row;
  });

  // 2. BLINK: clean closed lash curves with eyelid shading
  const blink = idle.map((row, idx) => {
    if (idx === 7) {
      return replaceCharInRow(replaceCharInRow(row, "e", "K"), "E", "K");
    }
    if (idx === 8) {
      return replaceCharInRow(row, "E", "O");
    }
    return row;
  });

  // 3. HAPPY: joyful ^ ^ smiling eyes, extra rosy cheeks & raised celebration V-arms
  const happy = idle.map((row, idx) => {
    let r = row;
    if (idx === 7) {
      r = replaceCharInRow(replaceCharInRow(r, "e", "O"), "E", "O");
    } else if (idx === 8) {
      r = replaceCharInRow(r, "E", "K");
    }
    if (idx === 9) {
      r = setRowChar(setRowChar(r, 6, "k"), 7, "k");
      r = setRowChar(setRowChar(r, 12, "k"), 13, "k");
    }
    // Lower normal hanging hands at rows 14..15 and raise both hands cheerfully at rows 10..12
    if (idx === 14 || idx === 15) {
      for (const c of [1, 2, 3, 4, 15, 16, 17, 18]) {
        if (r[c] === "K") r = setRowChar(r, c, ".");
      }
      r = setRowChar(setRowChar(r, 1, "."), 18, ".");
      r = setRowChar(setRowChar(r, 2, "."), 17, ".");
    }
    if (idx === 10) {
      r = setRowChar(setRowChar(r, 1, "O"), 18, "O");
      r = setRowChar(setRowChar(r, 2, "K"), 17, "K");
    } else if (idx === 11) {
      r = setRowChar(setRowChar(r, 1, "O"), 18, "O");
      r = setRowChar(setRowChar(r, 2, "A"), 17, "A");
    } else if (idx === 12) {
      r = setRowChar(setRowChar(r, 2, "O"), 17, "O");
      r = setRowChar(setRowChar(r, 3, "A"), 16, "A");
    }
    return normalizeRow(r);
  });

  // 4..7 TRUE DIRECTIONAL 4-FRAME WALK CYCLE (head turned right in 3/4 profile + 4-phase stride)
  const headIdle = member.walkHeadIdle.map(normalizeRow);
  const headBob = member.walkHeadBob.map(normalizeRow);
  const walk1 = [...headIdle, ...tailorLowerWalkForMember(WALK_LOWER_STRIDE_1, member)];
  const walk2 = [...headBob, ...tailorLowerWalkForMember(WALK_LOWER_PASS_1, member)];
  const walk3 = [...headIdle, ...tailorLowerWalkForMember(WALK_LOWER_STRIDE_2, member)];
  const walk4 = [...headBob, ...tailorLowerWalkForMember(WALK_LOWER_PASS_2, member)];

  // 8..11 SYNCHRONIZED 4-BEAT K-POP CHOREOGRAPHY
  // Dance 1: Sway left, left arm popped up, right foot tapped out
  const dance1 = idle.map((row, idx) => {
    if (idx <= 19) {
      let r = shiftRowHoriz(row, -1);
      if (idx === 10) {
        r = setRowChar(setRowChar(r, 0, "O"), 1, "K");
      } else if (idx === 11) {
        r = setRowChar(setRowChar(r, 0, "O"), 1, "A");
      } else if (idx === 12) {
        r = setRowChar(setRowChar(r, 1, "O"), 2, "A");
      }
      return normalizeRow(r);
    }
    if (idx >= 23) {
      return row.slice(0, half) + shiftRowHoriz(row.slice(half).padStart(GRID_WIDTH, "."), 1).slice(half);
    }
    return row;
  });

  // Dance 2: Sharp on-beat knee-bend dip + chest-pop shoulders
  const dance2 = idle.map((row, idx) => {
    if (idx === 0) return blankRow;
    if (idx <= 20) return idle[idx - 1];
    return row;
  });

  // Dance 3: Sway right, right arm popped up, left foot tapped out
  const dance3 = idle.map((row, idx) => {
    if (idx <= 19) {
      let r = shiftRowHoriz(row, 1);
      if (idx === 10) {
        r = setRowChar(setRowChar(r, 18, "K"), 19, "O");
      } else if (idx === 11) {
        r = setRowChar(setRowChar(r, 18, "A"), 19, "O");
      } else if (idx === 12) {
        r = setRowChar(setRowChar(r, 17, "A"), 18, "O");
      }
      return normalizeRow(r);
    }
    if (idx >= 23) {
      return shiftRowHoriz(row.slice(0, half).padEnd(GRID_WIDTH, "."), -1).slice(0, half) + row.slice(half);
    }
    return row;
  });

  // Dance 4: Upbeat center bunny-pose clap / bounce (both hands tucked high near cheeks, rosy smile!)
  const dance4 = idle.map((row, idx) => {
    let r = row;
    if (idx === 9) {
      r = setRowChar(setRowChar(r, 6, "k"), 13, "k");
    }
    if (idx === 11) {
      r = setRowChar(setRowChar(r, 4, "O"), 15, "O");
      r = setRowChar(setRowChar(r, 5, "K"), 14, "K");
    } else if (idx === 12) {
      r = setRowChar(setRowChar(r, 4, "O"), 15, "O");
      r = setRowChar(setRowChar(r, 5, "A"), 14, "A");
    } else if (idx === 14 || idx === 15) {
      r = setRowChar(setRowChar(r, 1, "."), 18, ".");
      r = setRowChar(setRowChar(r, 2, "."), 17, ".");
    }
    return normalizeRow(r);
  });

  return {
    idle,
    idleBob,
    blink,
    walk1,
    walk2,
    walk3,
    walk4,
    happy,
    dance1,
    dance2,
    dance3,
    dance4,
  };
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

interface MemberRuntime {
  phase: "waiting" | "entering" | "idle" | "pacing" | "dancing" | "encounter";
  x: number;
  homeX: number;
  targetX: number;
  facing: 1 | -1;
  waitElapsedMs: number;
  walkAccum: number;
  walkIdx: number;
  paceCooldown: number;
  blinkCooldown: number;
  isBlinking: boolean;
  hopY: number;
  hopVel: number;
  happyUntil: number;
  encounterUntil: number;
  hovered: boolean;
  focused: boolean;
}

export const HeroNewJeansSprites: React.FC<HeroNewJeansSpritesProps> = ({
  visible,
  isDarkMode,
  isDancing = false,
  catLiveRef,
  onCatEncounter,
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const isDancingRef = useRef(isDancing);
  const onCatEncounterRef = useRef(onCatEncounter);

  useEffect(() => {
    onCatEncounterRef.current = onCatEncounter;
  }, [onCatEncounter]);

  const [enteredByMember, setEnteredByMember] = useState<boolean[]>(() =>
    MEMBERS.map(() => false)
  );
  const [framesByMember, setFramesByMember] = useState<SpriteFrameName[]>(() =>
    MEMBERS.map(() => "idle")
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

  const memberArt = useMemo(() => {
    return MEMBERS.map((member) => {
      const frames = buildMemberFrames(member);
      const palette: Record<string, string> = {
        O: isDarkMode ? "#27272a" : "#18181b",
        K: "#ffdec4",
        d: "#f1be9b",
        k: "#fb7185",
        E: member.eyeHex,
        e: "#ffffff",
        W: isDarkMode ? "#f4f4f5" : "#ffffff",
        w: isDarkMode ? "#d4d4d8" : "#e4e4e7",
        H: member.hairHex,
        h: member.hairSheenHex,
        A: member.accentHex,
        B: member.pastelHex,
        D: member.skirtHex,
        s: member.skirtHighlightHex,
        S: isDarkMode ? "#18181b" : "#334155",
      };

      const frameSvgNodes: Record<SpriteFrameName, React.ReactNode[]> = {
        idle: renderRects(frames.idle, palette),
        idleBob: renderRects(frames.idleBob, palette),
        blink: renderRects(frames.blink, palette),
        walk1: renderRects(frames.walk1, palette),
        walk2: renderRects(frames.walk2, palette),
        walk3: renderRects(frames.walk3, palette),
        walk4: renderRects(frames.walk4, palette),
        happy: renderRects(frames.happy, palette),
        dance1: renderRects(frames.dance1, palette),
        dance2: renderRects(frames.dance2, palette),
        dance3: renderRects(frames.dance3, palette),
        dance4: renderRects(frames.dance4, palette),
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
        frameSvgNodes,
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
      x: m.entrySide === "left" ? -64 - idx * 24 : 1600,
      homeX: 160 + idx * 110,
      targetX: 160 + idx * 110,
      facing: m.entrySide === "left" ? 1 : -1,
      waitElapsedMs: 0,
      walkAccum: 0,
      walkIdx: idx % WALK_CYCLE.length,
      paceCooldown: 1.5 + idx * 0.75,
      blinkCooldown: 1.5 + idx * 0.6,
      isBlinking: false,
      hopY: 0,
      hopVel: 0,
      happyUntil: 0,
      encounterUntil: 0,
      hovered: false,
      focused: false,
    }))
  );

  useEffect(() => {
    if (!visible) return;

    const getRoamBounds = () => {
      const width = trackRef.current?.clientWidth || window.innerWidth || 1024;
      const isDesktop = width >= 768;
      const spriteWidth = isDesktop ? 48 : 38;
      const pad = Math.max(20, Math.min(56, width * 0.05));
      const minX = pad;
      const maxX = Math.max(minX + 60, width - spriteWidth - pad);
      return { width, isDesktop, spriteWidth, minX, maxX };
    };

    const getStageSlots = () => {
      const { width, isDesktop, spriteWidth } = getRoamBounds();
      const halfSprite = spriteWidth / 2;

      return MEMBERS.map((m) => {
        const ratio = isDesktop ? m.desktopSlotRatio : m.mobileSlotRatio;
        const center = width * ratio;
        return Math.round(
          Math.max(10, Math.min(width - spriteWidth - 10, center - halfSprite))
        );
      });
    };

    const pickRoamTarget = (selfIdx: number, curX: number, minX: number, maxX: number) => {
      const span = Math.max(80, maxX - minX);
      let bestCandidate = Math.round(minX + Math.random() * span);
      let bestScore = -Infinity;

      for (let attempt = 0; attempt < 14; attempt++) {
        const candidate = Math.round(minX + Math.random() * span);
        const travelDist = Math.abs(candidate - curX);
        if (travelDist < Math.min(90, span * 0.18)) continue;

        let nearestPeerDist = Infinity;
        runtimeRef.current.forEach((other, oIdx) => {
          if (oIdx === selfIdx) return;
          const refX = other.phase === "pacing" ? other.targetX : other.x;
          const d = Math.abs(candidate - refX);
          if (d < nearestPeerDist) nearestPeerDist = d;
        });

        const score = Math.min(nearestPeerDist, 110) + Math.min(travelDist, 220) * 0.25;
        if (score > bestScore) {
          bestScore = score;
          bestCandidate = candidate;
        }
      }
      return bestCandidate;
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
    const widthNow = trackRef.current?.clientWidth || window.innerWidth || 1024;

    const initialFrames: SpriteFrameName[] = MEMBERS.map(() => "idle");
    const initialFacings: (1 | -1)[] = MEMBERS.map((m) =>
      m.entrySide === "left" ? 1 : -1
    );
    const initialEntered: boolean[] = MEMBERS.map(() => false);

    setFramesByMember(initialFrames);
    setFacingsByMember(initialFacings);
    setEnteredByMember(initialEntered);

    runtimeRef.current.forEach((rt, idx) => {
      const m = MEMBERS[idx];
      rt.homeX = initialSlots[idx];
      rt.targetX = initialSlots[idx];
      rt.phase = "waiting";
      rt.x = m.entrySide === "left" ? -56 : widthNow + 16;
      rt.facing = m.entrySide === "left" ? 1 : -1;
      rt.waitElapsedMs = 0;
      rt.walkAccum = 0;
      rt.walkIdx = idx % WALK_CYCLE.length;
      rt.paceCooldown = 1.6 + idx * 0.75;
      rt.blinkCooldown = 1.4 + idx * 0.5;
      rt.isBlinking = false;
      rt.hopY = 0;
      rt.hopVel = 0;
      rt.happyUntil = 0;
      rt.encounterUntil = 0;
      rt.hovered = false;
      rt.focused = false;
    });

    const applyDomPositions = (danceIdx: number, dancingNow: boolean) => {
      runtimeRef.current.forEach((rt, idx) => {
        const el = itemRefs.current[idx];
        if (!el) return;
        let stepBounceY = 0;
        const wf = WALK_CYCLE[rt.walkIdx];
        if (
          (rt.phase === "entering" || rt.phase === "pacing") &&
          (wf === "walk2" || wf === "walk4")
        ) {
          stepBounceY = -2;
        } else if (dancingNow && rt.phase === "dancing") {
          stepBounceY = danceIdx === 1 ? 0 : danceIdx === 3 ? -4 : -2;
        }
        const totalY = Math.round(rt.hopY + stepBounceY);
        el.style.transform = `translate3d(${rt.x.toFixed(1)}px, ${totalY}px, 0)`;
      });
    };

    applyDomPositions(0, false);

    let animId = 0;
    let lastTime = performance.now();
    let beatClock = 0;
    let noteClock = 0;
    // Rare global encounter cooldown (~9s grace on entry, then ~28-42s between encounters)
    let nextEncounterEligibleAt = lastTime + 9000;
    let prevFrames: SpriteFrameName[] = [...initialFrames];
    let prevFacings: (1 | -1)[] = [...initialFacings];
    let prevEntered: boolean[] = [...initialEntered];

    const onVisibility = () => {
      if (!document.hidden) {
        lastTime = performance.now();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    const tick = (now: number) => {
      if (document.hidden) {
        lastTime = now;
        animId = requestAnimationFrame(tick);
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const { minX, maxX, isDesktop } = getRoamBounds();
      const dancingNow = isDancingRef.current;
      beatClock += dt;
      const danceIdx = Math.floor(beatClock / 0.21) % DANCE_CYCLE.length;
      const idleBobPhase = Math.floor(beatClock / 0.45) % 2;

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

      let framesChanged = false;
      let facingsChanged = false;
      let enteredChanged = false;
      const nextFrames = [...prevFrames];
      const nextFacings = [...prevFacings];
      const nextEntered = [...prevEntered];

      const catState = catLiveRef?.current ?? null;
      const catHalfW = isDesktop ? 29 : 23;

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

        if (rt.phase === "waiting") {
          rt.waitElapsedMs += dt * 1000;
          if (rt.waitElapsedMs >= spec.entryDelayMs) {
            rt.phase = "entering";
            if (!nextEntered[idx]) {
              nextEntered[idx] = true;
              enteredChanged = true;
            }
          }
        } else if (rt.phase === "entering") {
          const speed = dancingNow ? 210 : 145;
          const dx = rt.homeX - rt.x;
          if (Math.abs(dx) <= speed * dt) {
            rt.x = rt.homeX;
            rt.facing = spec.baseFacing;
            rt.phase = dancingNow ? "dancing" : "idle";
            rt.paceCooldown = 1.6 + idx * 0.7 + Math.random() * 1.4;
          } else {
            const stepDir = dx > 0 ? 1 : -1;
            rt.x += stepDir * speed * dt;
            rt.facing = stepDir;
            rt.walkAccum += dt;
            if (rt.walkAccum >= 0.105) {
              rt.walkAccum = 0;
              rt.walkIdx = (rt.walkIdx + 1) % WALK_CYCLE.length;
            }
          }
        } else if (dancingNow) {
          // Rejoin synchronized 5-member choreography formation when vinyl plays
          const drift = rt.homeX - rt.x;
          if (Math.abs(drift) > 4) {
            rt.phase = "pacing";
            const danceWalkSpeed = 125;
            const stepDir = drift > 0 ? 1 : -1;
            rt.x += stepDir * Math.min(Math.abs(drift), danceWalkSpeed * dt);
            rt.facing = stepDir;
            rt.walkAccum += dt;
            if (rt.walkAccum >= 0.105) {
              rt.walkAccum = 0;
              rt.walkIdx = (rt.walkIdx + 1) % WALK_CYCLE.length;
            }
          } else {
            rt.x = rt.homeX;
            rt.facing = spec.baseFacing;
            rt.phase = "dancing";
          }
        } else {
          if (rt.phase === "dancing") {
            rt.phase = "idle";
            rt.paceCooldown = 1.8 + Math.random() * 2.4;
          }

          // Check for rare cat encounter when roaming/idling naturally
          if (
            catState &&
            catState.phase !== "entering" &&
            now >= nextEncounterEligibleAt &&
            (rt.phase === "idle" || rt.phase === "pacing") &&
            !rt.hovered &&
            !rt.focused &&
            now > rt.happyUntil
          ) {
            const memberCenter = rt.x + (isDesktop ? 24 : 19);
            const catCenter = catState.x + catHalfW;
            if (Math.abs(memberCenter - catCenter) <= 52) {
              // Lock global encounter cooldown (~28 to 42 seconds) so interactions remain rare & cozy
              nextEncounterEligibleAt = now + 28_000 + Math.random() * 14_000;
              rt.phase = "encounter";
              rt.facing = catCenter >= memberCenter ? 1 : -1;

              if (catState.phase === "sleep") {
                rt.encounterUntil = now + 1850;
                showMemberQuote(idx, "Shh~", 1250);
              } else {
                rt.encounterUntil = now + 2150;
                rt.happyUntil = now + 1150;
                rt.hopVel = -120;
                rt.hopY = -1;
                const catQuote =
                  spec.catQuotes[Math.floor(Math.random() * spec.catQuotes.length)];
                showMemberQuote(idx, catQuote, 1300);
                onCatEncounterRef.current?.(rt.x);
              }
            }
          }

          if (rt.phase === "encounter") {
            if (now >= rt.encounterUntil) {
              rt.targetX = pickRoamTarget(idx, rt.x, minX, maxX);
              rt.phase = "pacing";
              rt.walkAccum = 0;
            }
          } else if (rt.phase === "idle") {
            if (!rt.hovered && !rt.focused) {
              rt.paceCooldown -= dt;
              if (rt.paceCooldown <= 0) {
                rt.targetX = pickRoamTarget(idx, rt.x, minX, maxX);
                rt.phase = "pacing";
                rt.walkAccum = 0;
              }
            }
          } else if (rt.phase === "pacing") {
            if (rt.hovered || rt.focused) {
              rt.phase = "idle";
              rt.paceCooldown = 2.0 + Math.random() * 2.0;
            } else {
              const dx = rt.targetX - rt.x;
              const roamSpeed = 52 + (idx % 3) * 7;
              if (Math.abs(dx) <= roamSpeed * dt + 1) {
                rt.x = rt.targetX;
                rt.facing = rt.x < (minX + maxX) / 2 ? 1 : -1;
                rt.phase = "idle";
                rt.paceCooldown = 2.5 + Math.random() * 4.0;
              } else {
                const dir = dx > 0 ? 1 : -1;
                rt.x += dir * roamSpeed * dt;
                rt.facing = dir;
                rt.walkAccum += dt;
                if (rt.walkAccum >= 0.125) {
                  rt.walkAccum = 0;
                  rt.walkIdx = (rt.walkIdx + 1) % WALK_CYCLE.length;
                }
              }
            }
          }
        }

        // Determine active sprite frame
        let desiredFrame: SpriteFrameName = "idle";
        if (now < rt.happyUntil) {
          desiredFrame = "happy";
        } else if (rt.phase === "entering" || rt.phase === "pacing") {
          desiredFrame = WALK_CYCLE[rt.walkIdx];
        } else if (rt.phase === "dancing") {
          desiredFrame = DANCE_CYCLE[danceIdx];
        } else if (rt.isBlinking) {
          desiredFrame = "blink";
        } else if (rt.phase === "idle" || rt.phase === "encounter") {
          desiredFrame = (idleBobPhase + idx) % 2 === 1 ? "idleBob" : "idle";
        }

        if (nextFrames[idx] !== desiredFrame) {
          nextFrames[idx] = desiredFrame;
          framesChanged = true;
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
      if (framesChanged) {
        prevFrames = nextFrames;
        setFramesByMember(nextFrames);
      }
      if (facingsChanged) {
        prevFacings = nextFacings;
        setFacingsByMember(nextFacings);
      }

      applyDomPositions(danceIdx, dancingNow);
      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);

    const handleResize = () => {
      const updatedSlots = getStageSlots();
      const { minX: rMin, maxX: rMax } = getRoamBounds();
      runtimeRef.current.forEach((rt, idx) => {
        rt.homeX = updatedSlots[idx];
        if (rt.phase === "dancing") {
          rt.x = updatedSlots[idx];
          rt.targetX = updatedSlots[idx];
        } else if (rt.phase !== "waiting" && rt.phase !== "entering") {
          rt.x = Math.max(rMin, Math.min(rMax, rt.x));
          rt.targetX = Math.max(rMin, Math.min(rMax, rt.targetX));
        }
      });
      applyDomPositions(0, isDancingRef.current);
    };

    window.addEventListener("resize", handleResize, { passive: true });
    return () => {
      cancelAnimationFrame(animId);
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
      className="absolute inset-x-0 bottom-4 md:bottom-3 h-20 pointer-events-none select-none z-30 overflow-visible"
    >
      {memberArt.map((art, index) => {
        const {
          member,
          frameSvgNodes,
          bunnyIconNodes,
          heartNodes,
          singleNoteNodes,
          doubleNoteNodes,
        } = art;
        const isEntered = enteredByMember[index];
        const currentFrame = framesByMember[index] || "idle";
        const currentFacing = facingsByMember[index] || member.baseFacing;
        const emote = emotesByMember[index];
        const memberNotes = notesByMember[index] || [];
        const isHoveredOrFocused = activeHoverId === member.id;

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
            aria-label={`${member.name} pixel sprite — click to say hi`}
            className={`group absolute bottom-0 left-0 min-w-[44px] min-h-[48px] flex flex-col items-center justify-end bg-transparent border-0 p-0 focus:outline-none will-change-transform ${
              isEntered
                ? "opacity-100 pointer-events-auto cursor-pointer"
                : "opacity-0 pointer-events-none"
            }`}
            style={{
              transformOrigin: "center bottom",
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

            {/* Click Emote Speech Bubble + Rising Pixel Heart */}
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

            {/* Grounded pixel shadow beneath sneakers */}
            <div
              className={`absolute -bottom-[2px] left-1/2 -translate-x-1/2 w-[66%] h-[3px] pointer-events-none ${
                isDarkMode ? "bg-black/60" : "bg-zinc-900/15"
              }`}
            />

            {/* Crisp 16-bit Pixel Sprite (hover lift + directional facing flip isolated cleanly from rAF position) */}
            <div
              className="w-[38px] h-[54px] md:w-[48px] md:h-[68px] transition-transform duration-150 group-hover:-translate-y-0.5 group-focus-visible:outline-2 group-focus-visible:outline-offset-2"
              style={{
                outlineColor: member.accentHex,
              }}
            >
              <svg
                className="w-full h-full block"
                viewBox={`0 0 ${GRID_WIDTH} ${GRID_HEIGHT}`}
                shapeRendering="crispEdges"
                aria-hidden="true"
                style={{
                  transform: `scaleX(${currentFacing})`,
                }}
              >
                {frameSvgNodes[currentFrame]}
              </svg>
            </div>
          </button>
        );
      })}
    </div>
  );
};
