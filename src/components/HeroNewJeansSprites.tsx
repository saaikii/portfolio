import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";

interface HeroNewJeansSpritesProps {
  visible: boolean;
  isDarkMode: boolean;
  isDancing?: boolean;
  paused?: boolean;
}

type SpriteFrameName =
  | "idle"
  | "idleBob"
  | "blink"
  | "fly1"
  | "fly2"
  | "fly3"
  | "fly4"
  | "happy"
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
  irisHex: string;
  dressHex: string;
  dressShadeHex: string;
  baseFacing: 1 | -1;
  entrySide: "left" | "right";
  entryDelayMs: number;
  desktopSlotRatio: number;
  mobileSlotRatio: number;
  quotes: string[];
  idleGrid: string[];
  flyHead1: string[];
  flyHead2: string[];
}

const GRID_WIDTH = 36;
const GRID_HEIGHT = 32;

// 36x32 Pixelated NJ x PPG Palette Legend:
// O = crisp outline, E = jet-black pupils/brows/lashes/dress-stripe/shoes,
// e = crisp white eye sparkle, W = bright white sclera / tights / shoe shine,
// K = warm PPG skin, d = subtle shadow, m = coral-red open tongue,
// H = hair base color, h = hair highlight sheen,
// I = PPG colored eye iris, A = PPG dress color, a = dress hem shade,
// B = sky-blue butterfly bow, P = purple butterfly clip, Y = yellow butterfly clip, R = red/orange butterfly clip
const MEMBERS: MemberSpec[] = [
  {
    id: "haerin",
    name: "Haerin",
    accentHex: "#22C55E",
    pastelHex: "#86efac",
    skinHex: "#ffdec4",
    skinShadowHex: "#eab996",
    hairHex: "#ea580c",
    hairSheenHex: "#fb923c",
    irisHex: "#22c55e",
    dressHex: "#22c55e",
    dressShadeHex: "#16a34a",
    baseFacing: 1,
    entrySide: "left",
    entryDelayMs: 80,
    desktopSlotRatio: 0.08,
    mobileSlotRatio: 0.12,
    quotes: ["Mew~", "Cool~"],
    // Orange hair with braided cat-ear loops, scalloped bangs, fierce angled brows, rounded green PPG eyes, ^ cat mouth, green dress
    idleGrid: [
      "........OO................OO........",
      ".......OHhO..............OhHO.......",
      "......OHhOHO............OHOhHO......",
      ".....OHhO.OHOOOOOOOOOOOHO.OhHO......",
      "....OHHOOHhHHHHHHHHHHHHHhHOOHHO.....",
      "....OHhHHHHHHHHHHHHHHHHHHHHHHhHO....",
      "...OHHHHHHHHHHHHHHHHHHHHHHHHHHHHO...",
      "...OHHHhHHhHHHHHHhHHHHHHhHHHHhHHO...",
      "...OHHHEEEEEKKKKHHHKKKKKEEEEEHHHO...",
      "...OHHKOOWIIEEOOKKKKOOEEIIWOOKHHO...",
      "...OHHKOWWIEeeEOKKKKOEeeEIWWOKHHO...",
      "...OHHKOWWIEeeEOKKKKOEeeEIWWOKHHO...",
      "...OHHKOWWIIEEEOKKKKOEEEIIWWOKHHO...",
      "...OHHKKOWWIIEOOKKKKOOEIIWWOKKHHO...",
      "...OHHKKKOOOOOKKKKKKKKOOOOOKKKHHO...",
      "...OHHKKKKKKKKKKKEEEKKKKKKKKKKHHO...",
      "...OHHHKKKKKKKKKEKKKEKKKKKKKKHHHO...",
      "...OHHO.OOKKKKKKKKKKKKKKKKOO.OHHO...",
      "...OHHO...OOOOOAAAAAAOOOOO...OHHO...",
      "...OHHO...OKKO.OAAAAO.OKKO...OHHO...",
      "...OHHO..OKKO..OEEEEO..OKKO..OHHO...",
      "..OHHHO...OO...OEEEEO...OO...OHHHO..",
      "..OHHHO.......OAAAAAAO.......OHHHO..",
      "..OH.HO.......OaaaaaaO.......OH.HO..",
      "..O..O.......OOWWOOOWWO.......O..O..",
      ".............OOWWOOOWWO.............",
      ".............OOWWOOOWWO.............",
      ".............OOWEOOOWEO.............",
      ".............OOEEOOOEEO.............",
      "..............OOO..OOO..............",
      "....................................",
      "....................................",
    ],
    flyHead1: [
      "........OO............OO............",
      ".......OHhO..........OhHO...........",
      "......OHhOHO........OHOhHO..........",
      ".....OHhO.OHOOOOOOOOHO.OhHO.........",
      "....OHHOOHhHHHHHHHHHHhHOOHHO........",
      "....OHhHHHHHHHHHHHHHHHHHHHHhHO......",
      "...OHHHHHHHHHHHHHHHHHHHHHHHHHHO.....",
      "...OHHHhHHhHHHHHhHHHHhHHHHHHHHO.....",
      "...OHHHHEEEEEKKKHHHKKKEEEEEHHHO.....",
      "..OHHHKKOWIIEEOOKKKOOEEIIWOKKHO.....",
      "..OHHHKOWWIEeeEOKKKOEeeEIWWOKHO.....",
      "..OHHHKOWWIEeeEOKKKOEeeEIWWOKHO.....",
      "..OHHHKOWWIIEEEOKKKOEEEIIWWOKHO.....",
      ".OHHHHHKOWWIIEOOKKKOOEIIWWOKKHO.....",
      ".OHHHHKKKOOOOOKKKKKKKOOOOOKKKO......",
      ".OHHHKKKKKKKKKKKEEEKKKKKKKKKKO......",
      ".OHHO.OHKKKKKKKKEKKEKKKKKKKOO.......",
      "OHHO...OOKKKKKKKKKKKKKKKKOO.........",
    ],
    flyHead2: [
      "....................................",
      "........OO............OO............",
      ".......OHhO..........OhHO...........",
      "......OHhOHO........OHOhHO..........",
      ".....OHhO.OHOOOOOOOOHO.OhHO.........",
      "....OHHOOHhHHHHHHHHHHhHOOHHO........",
      "....OHhHHHHHHHHHHHHHHHHHHHHhHO......",
      "...OHHHHHHHHHHHHHHHHHHHHHHHHHHO.....",
      "...OHHHhHHhHHHHHhHHHHhHHHHHHHHO.....",
      "...OHHHHEEEEEKKKHHHKKKEEEEEHHHO.....",
      "..OHHHKKOWIIEEOOKKKOOEEIIWOKKHO.....",
      "..OHHHKOWWIEeeEOKKKOEeeEIWWOKHO.....",
      "..OHHHKOWWIEeeEOKKKOEeeEIWWOKHO.....",
      "..OHHHKOWWIIEEEOKKKOEEEIIWWOKHO.....",
      ".OHHHHHKOWWIIEOOKKKOOEIIWWOKKHO.....",
      ".OHHHHKKKOOOOOKKKKKKKOOOOOKKKO......",
      ".OHHHKKKKKKKKKKKEEEKKKKKKKKKKO......",
      ".OHHO.OHKKKKKKKKEKKEKKKKKKKOO.......",
    ],
  },
  {
    id: "danielle",
    name: "Danielle",
    accentHex: "#FACC15",
    pastelHex: "#fef08a",
    skinHex: "#ffdec4",
    skinShadowHex: "#eab996",
    hairHex: "#27272a",
    hairSheenHex: "#52525b",
    irisHex: "#facc15",
    dressHex: "#facc15",
    dressShadeHex: "#eab308",
    baseFacing: 1,
    entrySide: "left",
    entryDelayMs: 220,
    desktopSlotRatio: 0.175,
    mobileSlotRatio: 0.31,
    quotes: ["Super Shy~", "Sunshine!"],
    // Black hair with TWO round twin-buns, smooth oval face, outer lashes, starry rounded yellow PPG eyes, open happy smile, yellow dress
    idleGrid: [
      "....OOOO....................OOOO....",
      "...OHhhHO..................OHhhHO...",
      "..OHhHHhHO..OOOOOOOOOOOO..OHhHHhHO..",
      "..OHHHHHHHOOHHHHHHHHHHHHOOHHHHHHHO..",
      "..OHHHHHHHhHHHHHHHHHHHHHHhHHHHHHHO..",
      "...OOHHHHHHHHHHHHHHHHHHHHHHHHHHOO...",
      "....OHHHHHHHHKKKKKKKKKKHHHHHHHHO....",
      "....OHHHKKKKKKKKHHHHKKKKKKKKHHHO....",
      "....OHKKKOOOOOOKKKKKKOOOOOOKKKHO....",
      "...EEHKKOWIIEEOOKKKKOOEEIIWOKKHEE...",
      "....OHKOWWIEeeEOKKKKOEeeEIWWOKHO....",
      "...EEHKOWWIEeeEOKKKKOEeeEIWWOKHEE...",
      "....OHKOWWIIEeEOKKKKOEeEIIWWOKHO....",
      "...EEHKKOWWIIEOOKKKKOOEIIWWOKKHEE...",
      "....OHKKKOOOOOKKKKKKKKOOOOOKKKHO....",
      ".....OKKKKKKKKKKEEEEEKKKKKKKKHO.....",
      "......OOKKKKKKKKKEmmEKKKKKKKOO......",
      "........OOKKKKKKKKKKKKKKKKOO........",
      "..........OOOOOAAAAAAOOOOO..........",
      "..........OKKO.OAAAAO.OKKO..........",
      ".........OKKO..OEEEEO..OKKO.........",
      "..........OO...OEEEEO...OO..........",
      "..............OAAAAAAO..............",
      "..............OaaaaaaO..............",
      ".............OOWWOOOWWO.............",
      ".............OOWWOOOWWO.............",
      ".............OOWWOOOWWO.............",
      ".............OOWEOOOWEO.............",
      ".............OOEEOOOEEO.............",
      "..............OOO..OOO..............",
      "....................................",
      "....................................",
    ],
    flyHead1: [
      "....OOOO................OOOO........",
      "...OHhhHO..............OHhhHO.......",
      "..OHhHHhHO.OOOOOOOOOO.OHhHHhHO......",
      "..OHHHHHHHOHHHHHHHHHHOHHHHHHHO......",
      "..OHHHHHHhHHHHHHHHHHHHhHHHHHHHO.....",
      "...OOHHHHHHHHHHHHHHHHHHHHHHHHOO.....",
      "....OHHHHHHHKKKKKKKKHHHHHHHHHHO.....",
      "....OHHKKKKKKKHHHKKKKKKKKHHHHO......",
      "....OHKKOOOOOOKKKKOOOOOOKKKHHO......",
      "...EEHKKOWIIEEOOKKKOOEEIIWOKKHE.....",
      "....OHKOWWIEeeEOKKKOEeeEIWWOKHO.....",
      "...EEHKOWWIEeeEOKKKOEeeEIWWOKHEE....",
      "....OHKOWWIIEeEOKKKOEeEIIWWOKHO.....",
      "...EEHKKOWWIIEOOKKKOOEIIWWOKKHE.....",
      "....OHKKKOOOOOKKKKKKKOOOOOKKKO......",
      ".....OKKKKKKKKKKEEEEEKKKKKKKKO......",
      "......OOKKKKKKKKKEmmEKKKKKKOO.......",
      "........OOKKKKKKKKKKKKKKKOO.........",
    ],
    flyHead2: [
      "....................................",
      "....OOOO................OOOO........",
      "...OHhhHO..............OHhhHO.......",
      "..OHhHHhHO.OOOOOOOOOO.OHhHHhHO......",
      "..OHHHHHHHOHHHHHHHHHHOHHHHHHHO......",
      "..OHHHHHHhHHHHHHHHHHHHhHHHHHHHO.....",
      "...OOHHHHHHHHHHHHHHHHHHHHHHHHOO.....",
      "....OHHHHHHHKKKKKKKKHHHHHHHHHHO.....",
      "....OHHKKKKKKKHHHKKKKKKKKHHHHO......",
      "....OHKKOOOOOOKKKKOOOOOOKKKHHO......",
      "...EEHKKOWIIEEOOKKKOOEEIIWOKKHE.....",
      "....OHKOWWIEeeEOKKKOEeeEIWWOKHO.....",
      "...EEHKOWWIEeeEOKKKOEeeEIWWOKHEE....",
      "....OHKOWWIIEeEOKKKOEeEIIWWOKHO.....",
      "...EEHKKOWWIIEOOKKKOOEIIWWOKKHE.....",
      "....OHKKKOOOOOKKKKKKKOOOOOKKKO......",
      ".....OKKKKKKKKKKEEEEEKKKKKKKKO......",
      "......OOKKKKKKKKKEmmEKKKKKKOO.......",
    ],
  },
  {
    id: "minji",
    name: "Minji",
    accentHex: "#2563EB",
    pastelHex: "#93c5fd",
    skinHex: "#ffdec4",
    skinShadowHex: "#eab996",
    hairHex: "#27272a",
    hairSheenHex: "#52525b",
    irisHex: "#3b82f6",
    dressHex: "#2563eb",
    dressShadeHex: "#1d4ed8",
    baseFacing: 1,
    entrySide: "left",
    entryDelayMs: 360,
    desktopSlotRatio: 0.27,
    mobileSlotRatio: 0.5,
    quotes: ["Attention!", "Blue~"],
    // Long jet-black hair parted in center with two cute top cowlicks (matching Danielle's tone), calm dark brows, rounded blue PPG eyes, sweet smile, blue dress
    idleGrid: [
      "..............O......O..............",
      "...............O....O...............",
      "................O..O................",
      "...........OOOOOOOOOOOOOO...........",
      "........OOHHHHHHHHHHHHHHHHOO........",
      "......OHhHHHHHHHHKKHHHHHHHHhHO......",
      ".....OHHHHHHHHHKKKKKKHHHHHHHHHO.....",
      "....OHHHHHHHHKKKKKKKKKKHHHHHHHHO....",
      "....OHHHHEEEEEKKKHHKKKEEEEEHHHHO....",
      "...OHHHKKOWIIEEOOKKKOOEEIIWOKKHHHO..",
      "...OHHHKOWWIEeeEOKKKOEeeEIWWOKHHHO..",
      "...OHHHKOWWIEeeEOKKKOEeeEIWWOKHHHO..",
      "...OHHHKOWWIIEEEOKKKOEEEIIWWOKHHHO..",
      "...OHHHKKOWWIIEOOKKKOOEIIWWOKKHHHO..",
      "...OHHHHKKOOOOOKKKKKKKOOOOOKKKHHHO..",
      "...OHHHHKKKKKKKKKKKKKKKKKKKKKKKHHHO.",
      "...OHHHHKKKKKKKKKEEEEKKKKKKKKKKHHHO.",
      "..OHHHHH.OOKKKKKKKKKKKKKKKKOO.HHHHO.",
      "..OHHHO...OOOOOAAAAAAOOOOO...OHHHHO.",
      "..OHHHO...OKKO.OAAAAO.OKKO...OHHHHO.",
      "..OHHO...OKKO..OEEEEO..OKKO...OHHHO.",
      "..OHHO....OO...OEEEEO...OO....OHHHO.",
      ".OHHHO........OAAAAAAO........OHHHO.",
      ".OH.HO........OaaaaaaO........OH.HO.",
      ".O..O........OOWWOOOWWO........O..O.",
      ".............OOWWOOOWWO.............",
      ".............OOWWOOOWWO.............",
      ".............OOWEOOOWEO.............",
      ".............OOEEOOOEEO.............",
      "..............OOO..OOO..............",
      "....................................",
      "....................................",
    ],
    flyHead1: [
      "............O......O................",
      ".............O....O.................",
      "..............O..O..................",
      "..........OOOOOOOOOOOOOO............",
      ".......OOHHHHHHHHHHHHHHHHOO.........",
      ".....OHhHHHHHHHKKHHHHHHHHHhHO.......",
      "....OHHHHHHHHHKKKKKHHHHHHHHHHO......",
      "...OHHHHHHHHKKKKKKKKKHHHHHHHHHO.....",
      "...OHHHHHEEEEEKKHHKKKEEEEEHHHHO.....",
      "..OHHHHKKOWIIEEOOKKKOOEEIIWOKKHO....",
      "..OHHHHKOWWIEeeEOKKKOEeeEIWWOKHO....",
      "..OHHHHKOWWIEeeEOKKKOEeeEIWWOKHO....",
      "..OHHHHKOWWIIEEEOKKKOEEEIIWWOKHO....",
      ".OHHHHHKKOWWIIEOOKKKOOEIIWWOKKHO....",
      ".OHHHHHKKKOOOOOKKKKKKKOOOOOKKKO.....",
      ".OHHHHHKKKKKKKKKKKKKKKKKKKKKKKO.....",
      ".OHHHHO.KKKKKKKKKEEEEKKKKKKKKOO.....",
      "OHHHO....OOKKKKKKKKKKKKKKKKOO.......",
    ],
    flyHead2: [
      "....................................",
      "............O......O................",
      ".............O....O.................",
      "..............O..O..................",
      "..........OOOOOOOOOOOOOO............",
      ".......OOHHHHHHHHHHHHHHHHOO.........",
      ".....OHhHHHHHHHKKHHHHHHHHHhHO.......",
      "....OHHHHHHHHHKKKKKHHHHHHHHHHO......",
      "...OHHHHHHHHKKKKKKKKKHHHHHHHHHO.....",
      "...OHHHHHEEEEEKKHHKKKEEEEEHHHHO.....",
      "..OHHHHKKOWIIEEOOKKKOOEEIIWOKKHO....",
      "..OHHHHKOWWIEeeEOKKKOEeeEIWWOKHO....",
      "..OHHHHKOWWIEeeEOKKKOEeeEIWWOKHO....",
      "..OHHHHKOWWIIEEEOKKKOEEEIIWWOKHO....",
      ".OHHHHHKKOWWIIEOOKKKOOEIIWWOKKHO....",
      ".OHHHHHKKKOOOOOKKKKKKKOOOOOKKKO.....",
      ".OHHHHHKKKKKKKKKKKKKKKKKKKKKKKO.....",
      ".OHHHHO.KKKKKKKKKEEEEKKKKKKKKOO.....",
    ],
  },
  {
    id: "hyein",
    name: "Hyein",
    accentHex: "#A855F7",
    pastelHex: "#d8b4fe",
    skinHex: "#f5c6a5",
    skinShadowHex: "#e2a582",
    hairHex: "#dc2626",
    hairSheenHex: "#f97316",
    irisHex: "#a855f7",
    dressHex: "#a855f7",
    dressShadeHex: "#9333ea",
    baseFacing: -1,
    entrySide: "right",
    entryDelayMs: 180,
    desktopSlotRatio: 0.365,
    mobileSlotRatio: 0.69,
    quotes: ["Ditto!", "Hype Boy!"],
    // Crimson-red hair with high sweeping ponytail, sky-blue butterfly bow (B), top cowlicks, purple butterfly clip (P), rounded purple PPG eyes, smug smile, purple dress
    idleGrid: [
      "............O..OO...................",
      "..........OO.O.OHO..OOOO............",
      ".........OHhOBBOHOOHHHHHO...........",
      "........OHHHOBBHHHHHHHHHHHO.........",
      ".......OHHHHHHHHHHHHHHHHHHHHO.......",
      "......OHhHHHHHHHHHHHHHHHHHHhHO......",
      ".....OHHHHHHHHHHHHHHHHHHHHHHHHO.....",
      ".....OHHHhHHHHHHHHHHHHHHHHhHHHO.....",
      ".....OHHKKhHHKKKKhHHHHhKKHHHHHO.....",
      "....OHHKKOWIIEEOOKKKKOOEEIIWOKKHO...",
      "....OHHKOWWIEeeEOKKKKOEeeEIWWOKHO...",
      "....OHHKOWWIEeeEOKKKKOEeeEIWWOKHO...",
      "....OHHKOWWIIEEEOKKKKOEEEIIWWOKHO...",
      "....OHHKKOWWIIEOOKKKKOOEIIWWOKKHPO..",
      "....OHHKKKOOOOOKKKKKKKKOOOOOKKKHPPO.",
      ".....OHKKKKKKKKKKKEEEEKKKKKKKKHHPO..",
      ".....OOHKKKKKKKKKKOddOKKKKKKKKHO....",
      ".......OOKKKKKKKKKKKKKKKKKKKOO......",
      "..........OOOOOAAAAAAOOOOO..........",
      "..........OKKO.OAAAAO.OKKO..........",
      ".........OKKO..OEEEEO..OKKO.........",
      "..........OO...OEEEEO...OO..........",
      "..............OAAAAAAO..............",
      "..............OaaaaaaO..............",
      ".............OOWWOOOWWO.............",
      ".............OOWWOOOWWO.............",
      ".............OOWWOOOWWO.............",
      ".............OOWEOOOWEO.............",
      ".............OOEEOOOEEO.............",
      "..............OOO..OOO..............",
      "....................................",
      "....................................",
    ],
    flyHead1: [
      "............O..OO...................",
      "......OOOOO.OO.OHO..................",
      "...OOOHHHHHHOBBOHOOOOOOO............",
      "..OHHHHHHHHHOBBHHHHHHHHHHO..........",
      ".OHHHHHHHHHOHHHHHHHHHHHHHHhO........",
      ".OHHHHO..OHHHHHHHHHHHHHHHHHHO.......",
      "..OOO...OHHHhHHHHHHHHHHHHHHHhO......",
      ".......OHHHHKKhHHKKKhHHKKHHHHHO.....",
      ".......OHKKOOOOOOKKKKKOOOOOKKHO.....",
      ".......OHKKOWIIEEOOKKKOOEEIIWOKHO...",
      ".......OHKOWWIEeeEOKKKOEeeEIWWOKHO..",
      ".......OHKOWWIEeeEOKKKOEeeEIWWOKPO..",
      ".......OHKOWWIIEEEOKKKOEEEIIWWOKPO..",
      ".......OHKKOWWIIEOOKKKOOEIIWWOKPPO..",
      "........OHKKOOOOOKKKKKKKOOOOOKKHPO..",
      "........OHKKKKKKKKEEEEKKKKKKKKHO....",
      ".........OOKKKKKKKOddOKKKKKKOO......",
      "...........OOKKKKKKKKKKKKKOO........",
    ],
    flyHead2: [
      "....................................",
      "............O..OO...................",
      "......OOOOO.OO.OHO..................",
      "...OOOHHHHHHOBBOHOOOOOOO............",
      "..OHHHHHHHHHOBBHHHHHHHHHHO..........",
      ".OHHHHHHHHHOHHHHHHHHHHHHHHhO........",
      ".OHHHHO..OHHHHHHHHHHHHHHHHHHO.......",
      "..OOO...OHHHhHHHHHHHHHHHHHHHhO......",
      ".......OHHHHKKhHHKKKhHHKKHHHHHO.....",
      ".......OHKKOOOOOOKKKKKOOOOOKKHO.....",
      ".......OHKKOWIIEEOOKKKOOEEIIWOKHO...",
      ".......OHKOWWIEeeEOKKKOEeeEIWWOKHO..",
      ".......OHKOWWIEeeEOKKKOEeeEIWWOKPO..",
      ".......OHKOWWIIEEEOKKKOEEEIIWWOKPO..",
      ".......OHKKOWWIIEOOKKKOOEIIWWOKPPO..",
      "........OHKKOOOOOKKKKKKKOOOOOKKHPO..",
      "........OHKKKKKKKKEEEEKKKKKKKKHO....",
      ".........OOKKKKKKKOddOKKKKKKOO......",
    ],
  },
  {
    id: "hanni",
    name: "Hanni",
    accentHex: "#EC4899",
    pastelHex: "#f9a8d4",
    skinHex: "#ffdec4",
    skinShadowHex: "#eab996",
    hairHex: "#db2777",
    hairSheenHex: "#f472b6",
    irisHex: "#ec4899",
    dressHex: "#ec4899",
    dressShadeHex: "#be185d",
    baseFacing: -1,
    entrySide: "right",
    entryDelayMs: 320,
    desktopSlotRatio: 0.46,
    mobileSlotRatio: 0.88,
    quotes: ["OMG!", "Bunnies!"],
    // Magenta-pink hair with tall twin-tails + yellow (Y) & red/orange (R) butterfly clips, blunt bangs, rounded pink PPG eyes, happy open D-smile, pink dress
    idleGrid: [
      ".........................OOOO.......",
      "...OOOO.................OHRRHO......",
      "..OHYYHO....OOOOOOOOOO.OHRYRYHO.....",
      ".OHRYYRHOOHHHHHHHHHHHHHOOHRYRHO.....",
      ".OHRHRHHHHHHHHHHHHHHHHHHHHHHHHO.....",
      "OHHHhHHHHHHHHHHHHHHHHHHHHHHhHHHO....",
      "OHHHOOHHHHHHHHHHHHHHHHHHHHHOOHHO....",
      "OHHHOOHHHhHHhHHHHHHhHHhHHHHOOHHO....",
      "OHHHOOHKKOOOOOOKKKKKKOOOOOOKHOHO....",
      "OHHHOOHKKOWIIEEOOKKKKOOEEIIWOKKHO...",
      "OHHHOOHKOWWIEeeEOKKKKOEeeEIWWOKHO...",
      ".OHHOOHKOWWIEeeEOKKKKOEeeEIWWOKHO...",
      ".OHHOOHKOWWIIEEEOKKKKOEEEIIWWOKHO...",
      ".OHHOOHKKOWWIIEOOKKKKOOEIIWWOKKHHO..",
      ".OHHO.OHKKOOOOOKKKKKKKKOOOOOKKHHHO..",
      "..OHO.OHKKKKKKKKKKEEEEEKKKKKKKKOHO..",
      "..OHO..OOKKKKKKKKKKEmmEKKKKKKKO.OO..",
      "..OO.....OOKKKKKKKKKKKKKKKKKOO..OO..",
      "..........OOOOOAAAAAAOOOOO..........",
      "..........OKKO.OAAAAO.OKKO..........",
      ".........OKKO..OEEEEO..OKKO.........",
      "..........OO...OEEEEO...OO..........",
      "..............OAAAAAAO..............",
      "..............OaaaaaaO..............",
      ".............OOWWOOOWWO.............",
      ".............OOWWOOOWWO.............",
      ".............OOWWOOOWWO.............",
      ".............OOWEOOOWEO.............",
      ".............OOEEOOOEEO.............",
      "..............OOO..OOO..............",
      "....................................",
      "....................................",
    ],
    flyHead1: [
      ".......................OOOO.........",
      "..OOOO................OHRRHO........",
      ".OHYYHO...OOOOOOOOOO.OHRYRYHO.......",
      "OHRYYRHOOHHHHHHHHHHHHOOHRYRHO.......",
      "OHRHRHHHHHHHHHHHHHHHHHHHHHHHHO......",
      "OHHhHHHHHHHHHHHHHHHHHHHHHHHHhHO.....",
      "OHHOOHHHHHHHHHHHHHHHHHHHHHHHHHO.....",
      "OHHOOHHHhHHhHHHHhHHhHHHHHHHHHHO.....",
      "OHHOOHKKOOOOOOKKKKOOOOOOKKKHHHO.....",
      "OHHOOHKKOWIIEEOOKKKOOEEIIWOKKHO.....",
      "OHHOOHKOWWIEeeEOKKKOEeeEIWWOKHO.....",
      "OHHOOHKOWWIEeeEOKKKOEeeEIWWOKHO.....",
      ".OHOOHKOWWIIEEEOKKKOEEEIIWWOKHO.....",
      ".OHOOHKKOWWIIEOOKKKOOEIIWWOKKHO.....",
      ".OHO.OHKKOOOOOKKKKKKKOOOOOKKKO......",
      ".OHHOOHKKKKKKKKKEEEEEKKKKKKKKO......",
      ".OHHO.OOKKKKKKKKKEmmEKKKKKKOO.......",
      ".OHHO...OOKKKKKKKKKKKKKKKKOO........",
    ],
    flyHead2: [
      "....................................",
      ".......................OOOO.........",
      "..OOOO................OHRRHO........",
      ".OHYYHO...OOOOOOOOOO.OHRYRYHO.......",
      "OHRYYRHOOHHHHHHHHHHHHOOHRYRHO.......",
      "OHRHRHHHHHHHHHHHHHHHHHHHHHHHHO......",
      "OHHhHHHHHHHHHHHHHHHHHHHHHHHHhHO.....",
      "OHHOOHHHHHHHHHHHHHHHHHHHHHHHHHO.....",
      "OHHOOHHHhHHhHHHHhHHhHHHHHHHHHHO.....",
      "OHHOOHKKOOOOOOKKKKOOOOOOKKKHHHO.....",
      "OHHOOHKKOWIIEEOOKKKOOEEIIWOKKHO.....",
      "OHHOOHKOWWIEeeEOKKKOEeeEIWWOKHO.....",
      "OHHOOHKOWWIEeeEOKKKOEeeEIWWOKHO.....",
      ".OHOOHKOWWIIEEEOKKKOEEEIIWWOKHO.....",
      ".OHOOHKKOWWIIEOOKKKOOEIIWWOKKHO.....",
      ".OHO.OHKKOOOOOKKKKKKKOOOOOKKKO......",
      ".OHHOOHKKKKKKKKKEEEEEKKKKKKKKO......",
      ".OHHO.OOKKKKKKKKKEmmEKKKKKKOO.......",
    ],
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

const FLY_CYCLE: SpriteFrameName[] = ["fly1", "fly2", "fly3", "fly4"];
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

// Dedicated RIGHT-facing superhero PPG flying lower-body poses (rows 18..31 = 14 rows, width 36)
// Superhero arm forward-right, back arm trailing, diagonal A-line dress, tucked knee & stretched rear leg
const FLY_PPG_LOWER_1 = [
  "..........OOOOOOAAAAOOOOOO..........", // 18: crisp chin-to-dress join
  ".........OKKO.OAAAAAAO.OKKKO........", // 19: trailing arm back-left, hero arm reaching forward-right!
  ".........OKKO.OEEEEEEO..OKKKO.......", // 20: black PPG dress stripe + extended hero fist
  "..........OO..OEEEEEEO...OOO........", // 21: stripe lower
  ".............OAAAAAAAAO.............", // 22: angled flying dress
  "............OaaaaaaaaaO.............", // 23: hem shade
  ".........OOWWOO...OOWWO.............", // 24: trailing back leg + tucked front knee!
  ".......OOWWOO.....OOWEO.............", // 25: stretched white tights + front Mary-Jane shoe!
  ".....OOWEOO.......OOEEO.............", // 26: trailing shoe strap
  "....OOEEOO.........OOO..............", // 27: trailing black Mary-Jane shoe
  ".....OOO............................", // 28
  "....................................", // 29
  "....................................", // 30
  "....................................", // 31
];

const FLY_PPG_LOWER_2 = [
  "..........OOOOOOAAAAOOOOOO..........", // 18
  ".........OKKO.OAAAAAAO.OKKKO........", // 19
  ".........OKKO.OEEEEEEO..OKKKO.......", // 20
  "..........OO..OEEEEEEO...OOO........", // 21
  ".............OAAAAAAAAO.............", // 22
  "............OaaaaaaaaaO.............", // 23
  "..........OOWWOO..OOWWO.............", // 24: subtle hover flutter of legs
  "........OOWWOO....OOWEO.............", // 25
  "......OOWEOO......OOEEO.............", // 26
  ".....OOEEOO........OOO..............", // 27
  "......OOO...........................", // 28
  "....................................", // 29
  "....................................", // 30
  "....................................", // 31
];

const FLY_PPG_LOWER_3 = [
  "..........OOOOOOAAAAOOOOOO..........", // 18
  "........OKKO..OAAAAAAO.OKKKO........", // 19: slight flutter back on trailing arm
  "........OKKO..OEEEEEEO..OKKKO.......", // 20
  ".........OO...OEEEEEEO...OOO........", // 21
  ".............OAAAAAAAAO.............", // 22
  "............OaaaaaaaaaO.............", // 23
  ".........OOWWOO...OOWWO.............", // 24
  ".......OOWWOO.....OOWWO.............", // 25: front knee raised slightly higher
  ".....OOWEOO.......OOWEO.............", // 26
  "....OOEEOO........OOEEO.............", // 27
  ".....OOO...........OOO..............", // 28
  "....................................", // 29
  "....................................", // 30
  "....................................", // 31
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

function tailorFlyLowerForMember(lower: string[], member: MemberSpec): string[] {
  const hasStreamingHair =
    member.id === "haerin" || member.id === "minji" || member.id === "hanni";
  if (!hasStreamingHair) return lower.map(normalizeRow);
  return lower.map((row, relIdx) => {
    let r = normalizeRow(row);
    // Stream flowing long hair/twin-tails smoothly backward during flight
    if (relIdx <= 5 && r.slice(1, 6) === ".....") {
      if (member.id === "minji" || member.id === "haerin") {
        r = r.slice(0, 1) + "OHHHO" + r.slice(6);
      } else if (member.id === "hanni" && relIdx <= 3) {
        r = r.slice(0, 1) + "OHHO" + r.slice(5);
      }
    }
    return normalizeRow(r);
  });
}

function closePpgEyesRow(row: string, rowIdx: number): string {
  let r = "";
  for (let c = 0; c < row.length; c++) {
    const ch = row[c];
    if (ch === "W" || ch === "I" || ch === "E" || ch === "e") {
      r += rowIdx === 11 ? "E" : "K";
    } else {
      r += ch;
    }
  }
  return r;
}

function happyPpgEyesRow(row: string, rowIdx: number): string {
  let r = "";
  for (let c = 0; c < row.length; c++) {
    const ch = row[c];
    if (ch === "W" || ch === "I" || ch === "E" || ch === "e") {
      if (rowIdx === 10 && ((c >= 9 && c <= 13) || (c >= 22 && c <= 26))) {
        r += "E";
      } else if (rowIdx === 11 && (c === 8 || c === 14 || c === 21 || c === 27)) {
        r += "E";
      } else {
        r += "K";
      }
    } else {
      r += ch;
    }
  }
  return r;
}

function buildMemberFrames(member: MemberSpec): Record<SpriteFrameName, string[]> {
  const idle = member.idleGrid.map(normalizeRow);
  const blankRow = ".".repeat(GRID_WIDTH);
  const half = GRID_WIDTH / 2;

  // 1. IDLE BOB: gentle mid-air hover breath
  const idleBob = idle.map((row, idx) => {
    if (idx === 0) return blankRow;
    return idle[idx - 1];
  });

  // 2. BLINK: expressive huge PPG eyes blink smoothly
  const blink = idle.map((row, idx) => {
    if (idx >= 9 && idx <= 14) {
      return closePpgEyesRow(row, idx);
    }
    return row;
  });

  // 3. HAPPY: ^ ^ joyful eyes + cheerful raised arms
  const happy = idle.map((row, idx) => {
    let r = row;
    if (idx >= 9 && idx <= 14) {
      r = happyPpgEyesRow(r, idx);
    }
    if (idx === 17) {
      r = setRowChar(setRowChar(setRowChar(r, 8, "O"), 9, "K"), 26, "K");
      r = setRowChar(r, 27, "O");
    } else if (idx === 18) {
      r = setRowChar(setRowChar(setRowChar(r, 8, "O"), 9, "K"), 26, "K");
      r = setRowChar(r, 27, "O");
    } else if (idx === 19 || idx === 20 || idx === 21) {
      for (const c of [8, 9, 10, 11, 12, 13, 22, 23, 24, 25, 26, 27]) {
        if (r[c] === "K" || r[c] === "O") {
          r = setRowChar(r, c, ".");
        }
      }
    }
    return normalizeRow(r);
  });

  // 4..7 TRUE DIRECTIONAL POWERPUFF SUPERHERO FLYING CYCLE
  const fHead1 = member.flyHead1.map(normalizeRow);
  const fHead2 = member.flyHead2.map(normalizeRow);
  const fly1 = [...fHead1, ...tailorFlyLowerForMember(FLY_PPG_LOWER_1, member)];
  const fly2 = [...fHead2, ...tailorFlyLowerForMember(FLY_PPG_LOWER_2, member)];
  const fly3 = [...fHead1, ...tailorFlyLowerForMember(FLY_PPG_LOWER_3, member)];
  const fly4 = [...fHead2, ...tailorFlyLowerForMember(FLY_PPG_LOWER_2, member)];

  // 8..11 SYNCHRONIZED 4-BEAT PPG HOVER DANCE
  const dance1 = idle.map((row, idx) => {
    if (idx <= 23) {
      let r = shiftRowHoriz(row, -1);
      if (idx === 17 || idx === 18) {
        r = setRowChar(setRowChar(r, 7, "O"), 8, "K");
      }
      return normalizeRow(r);
    }
    if (idx >= 26) {
      return row.slice(0, half) + shiftRowHoriz(row.slice(half).padStart(GRID_WIDTH, "."), 1).slice(half);
    }
    return row;
  });

  const dance2 = idle.map((row, idx) => {
    if (idx === 0) return blankRow;
    if (idx <= 24) return idle[idx - 1];
    return row;
  });

  const dance3 = idle.map((row, idx) => {
    if (idx <= 23) {
      let r = shiftRowHoriz(row, 1);
      if (idx === 17 || idx === 18) {
        r = setRowChar(setRowChar(r, 27, "K"), 28, "O");
      }
      return normalizeRow(r);
    }
    if (idx >= 26) {
      return shiftRowHoriz(row.slice(0, half).padEnd(GRID_WIDTH, "."), -1).slice(0, half) + row.slice(half);
    }
    return row;
  });

  const dance4 = idle.map((row, idx) => {
    let r = row;
    if (idx === 17 || idx === 18) {
      r = setRowChar(setRowChar(r, 8, "O"), 9, "K");
      r = setRowChar(setRowChar(r, 26, "K"), 27, "O");
    } else if (idx === 19 || idx === 20 || idx === 21) {
      for (const c of [9, 10, 11, 12, 13, 22, 23, 24, 25, 26]) {
        if (r[c] === "K" || r[c] === "O") {
          r = setRowChar(r, c, ".");
        }
      }
    }
    return normalizeRow(r);
  });

  return {
    idle,
    idleBob,
    blink,
    fly1,
    fly2,
    fly3,
    fly4,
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
  const shadowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const isDancingRef = useRef(isDancing);
  const isPausedRef = useRef(paused);
  const syncPlaybackRef = useRef<(() => void) | null>(null);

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

  useEffect(() => {
    isPausedRef.current = paused;
    syncPlaybackRef.current?.();
  }, [paused]);

  const memberArt = useMemo(() => {
    return MEMBERS.map((member) => {
      const frames = buildMemberFrames(member);
      const isBlackHair = member.id === "danielle" || member.id === "minji";
      const palette: Record<string, string> = {
        O: isDarkMode ? "#18181f" : "#111115",
        E: "#09090b",
        e: "#ffffff",
        W: "#ffffff",
        K: member.skinHex,
        d: member.skinShadowHex,
        m: "#f43f5e",
        H: isDarkMode && isBlackHair ? "#2e2c34" : member.hairHex,
        h: isDarkMode && isBlackHair ? "#55515e" : member.hairSheenHex,
        I: member.irisHex,
        A: member.dressHex,
        a: member.dressShadeHex,
        B: "#38bdf8",
        P: "#a855f7",
        Y: "#facc15",
        R: "#f97316",
      };

      const frameSvgNodes: Record<SpriteFrameName, React.ReactNode[]> = {
        idle: renderRects(frames.idle, palette),
        idleBob: renderRects(frames.idleBob, palette),
        blink: renderRects(frames.blink, palette),
        fly1: renderRects(frames.fly1, palette),
        fly2: renderRects(frames.fly2, palette),
        fly3: renderRects(frames.fly3, palette),
        fly4: renderRects(frames.fly4, palette),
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
      x: m.entrySide === "left" ? -90 - idx * 28 : 1600,
      y: 260 + (idx % 3) * 70,
      vx: 0,
      vy: 0,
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
    }))
  );

  useEffect(() => {
    if (!visible) return;

    const getRoamBounds = () => {
      const width = trackRef.current?.clientWidth || window.innerWidth || 1024;
      const height = trackRef.current?.clientHeight || window.innerHeight || 768;
      const isDesktop = width >= 768;
      const spriteWidth = isDesktop ? 72 : 58;
      const spriteHeight = isDesktop ? 64 : 52;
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
      const { minX, maxX, minY, maxY, isDesktop } = bounds;
      const spanX = Math.max(80, maxX - minX);
      const spanY = Math.max(80, maxY - minY);
      let bestX = Math.round(minX + Math.random() * spanX);
      let bestY = Math.round(minY + Math.random() * spanY);
      let bestScore = -Infinity;

      for (let attempt = 0; attempt < 20; attempt++) {
        const candX = Math.round(minX + Math.random() * spanX);
        const candY = Math.round(minY + Math.random() * spanY);
        const travelDist = Math.hypot(candX - curX, candY - curY);
        if (travelDist < Math.min(130, Math.hypot(spanX, spanY) * 0.22)) continue;

        let nearestPeerDist = Infinity;
        runtimeRef.current.forEach((other, oIdx) => {
          if (oIdx === selfIdx) return;
          const refX = other.phase === "flying" ? other.targetX : other.x;
          const refY = other.phase === "flying" ? other.targetY : other.y;
          const d = Math.hypot(candX - refX, candY - refY);
          if (d < nearestPeerDist) nearestPeerDist = d;
        });

        // Subtle penalty only for resting directly behind top-left music player on desktop
        const inPlayerCardZone = isDesktop && candX < 410 && candY < 210 ? -75 : 0;

        const score =
          Math.min(nearestPeerDist, 160) +
          Math.min(travelDist, 320) * 0.22 +
          inPlayerCardZone;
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

    const initialFrames: SpriteFrameName[] = MEMBERS.map(() => "idle");
    const initialFacings: (1 | -1)[] = MEMBERS.map((m) =>
      m.entrySide === "left" ? 1 : -1
    );
    const initialEntered: boolean[] = MEMBERS.map(() => false);

    setFramesByMember(initialFrames);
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
      rt.x = m.entrySide === "left" ? -86 : initialBounds.width + 20;
      rt.y = startY;
      rt.vx = 0;
      rt.vy = 0;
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

      const maxHalfW = bounds.isDesktop ? 10.2 : 8.2;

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
        const shadowEl = shadowRefs.current[idx];
        let hoverY = 0;
        if (rt.phase === "entering" || rt.phase === "flying") {
          hoverY = Math.sin(clock * 7.2 + idx * 1.4) * 3;
        } else if (dancingNow && rt.phase === "dancing") {
          hoverY = danceIdx === 1 ? -2 : danceIdx === 3 ? -8 : -4;
        } else if (rt.phase === "idle" || rt.phase === "encounter") {
          hoverY = Math.sin(clock * 2.9 + idx * 1.35) * 4.5;
        }

        const totalX = rt.x;
        const totalY = Math.round(rt.y + rt.hopY + hoverY);
        const tiltSign = rt.facing;
        const visualPitch = rt.pitchDeg * tiltSign;

        if (el) {
          el.style.transform = `translate3d(${totalX.toFixed(1)}px, ${totalY}px, 0) rotate(${visualPitch.toFixed(1)}deg)`;
        }

        // Sample body-center anchor slightly behind facing side so curved trail emerges cleanly behind avatar
        const anchorX = totalX + spriteWidth * 0.5 - rt.facing * 5;
        const anchorY = totalY + spriteHeight * 0.5;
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
    let prevFrames: SpriteFrameName[] = [...initialFrames];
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
            if (dist >= 44 && dist <= 94) {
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
          rt.pitchDeg += (targetDeg - rt.pitchDeg) * Math.min(1, dt * 9);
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
          if (dist <= 3.5) {
            return true;
          }
          rt.flyElapsed += dt;
          const rampUp = Math.min(1, rt.flyElapsed / 0.22);
          const slowDown = dist < 44 ? 0.52 + 0.48 * (dist / 44) : 1;
          const targetSpeed = baseSpeed * (0.45 + 0.55 * rampUp) * slowDown;

          let dirX = dx / dist;
          let dirY = dy / dist;
          if (allowArc && dist > 48) {
            const arcStrength = Math.sin(Math.min(1, dist / 240) * Math.PI) * 0.28;
            const perpX = -dirY * rt.swoopSign * arcStrength;
            const perpY = dirX * rt.swoopSign * arcStrength;
            const norm = Math.hypot(dirX + perpX, dirY + perpY) || 1;
            dirX = (dirX + perpX) / norm;
            dirY = (dirY + perpY) / norm;
          }

          const desVx = dirX * targetSpeed;
          const desVy = dirY * targetSpeed;
          const blend = 1 - Math.exp(-8.5 * dt);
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
            rt.facing = rt.vx > 0 ? 1 : -1;
          }
          const curSpeed = Math.max(40, Math.hypot(rt.vx, rt.vy));
          const angleDeg = Math.max(-13, Math.min(13, (rt.vy / curSpeed) * 14));
          easePitch(angleDeg);

          rt.flyAccum += dt;
          if (rt.flyAccum >= 0.088) {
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
            rt.vx = rt.facing * 90;
            rt.vy = 0;
            rt.trail = [];
            if (!nextEntered[idx]) {
              nextEntered[idx] = true;
              enteredChanged = true;
            }
          }
        } else if (rt.phase === "entering") {
          // Crisp curved 2D Powerpuff superhero zoom onto the hero stage!
          const speed = dancingNow ? 275 : 215;
          if (steerToward(rt.homeX, rt.homeY, speed, true)) {
            rt.x = rt.homeX;
            rt.y = rt.homeY;
            rt.vx = 0;
            rt.vy = 0;
            rt.facing = spec.baseFacing;
            rt.pitchDeg = 0;
            rt.phase = dancingNow ? "dancing" : "idle";
            rt.roamCooldown = 1.2 + idx * 0.65 + Math.random() * 1.2;
          }
        } else if (dancingNow) {
          // Fly smoothly back into synchronized 5-member choreography formation when vinyl plays
          const dist = Math.hypot(rt.homeX - rt.x, rt.homeY - rt.y);
          if (dist > 4 && rt.phase !== "dancing") {
            if (rt.phase !== "flying") {
              rt.phase = "flying";
              rt.flyElapsed = 0;
            }
            if (steerToward(rt.homeX, rt.homeY, 200, true)) {
              rt.x = rt.homeX;
              rt.y = rt.homeY;
              rt.vx = 0;
              rt.vy = 0;
              rt.facing = spec.baseFacing;
              easePitch(0);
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
            rt.roamCooldown = 1.4 + Math.random() * 2.0;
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
                rt.roamCooldown = 1.5 + Math.random() * 2.0;
              }
            }
          } else if (rt.phase === "idle") {
            rt.vx *= Math.exp(-10 * dt);
            rt.vy *= Math.exp(-10 * dt);
            easePitch(0);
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
              rt.roamCooldown = 1.8 + Math.random() * 1.8;
              easePitch(0);
            } else {
              const flySpeed = 148 + (idx % 3) * 16;
              if (steerToward(rt.targetX, rt.targetY, flySpeed, true)) {
                rt.x = rt.targetX;
                rt.y = rt.targetY;
                rt.vx = 0;
                rt.vy = 0;
                rt.facing = rt.x < (bounds.minX + bounds.maxX) / 2 ? 1 : -1;
                easePitch(0);
                rt.phase = "idle";
                rt.roamCooldown = 1.8 + Math.random() * 3.0;
              }
            }
          }
        }

        // Smoothly ramp trail energy with flight speed & retract cleanly on arrival
        const isFlyingPhase = rt.phase === "entering" || rt.phase === "flying";
        const speedNorm = Math.min(1, Math.hypot(rt.vx, rt.vy) / 110);
        const targetTrailPower = isFlyingPhase ? Math.max(0.32, speedNorm) : 0;
        const powerRate = targetTrailPower > rt.trailPower ? 8.5 : 2.8;
        rt.trailPower += (targetTrailPower - rt.trailPower) * Math.min(1, powerRate * dt);
        if (rt.trailPower < 0.01 && targetTrailPower === 0) {
          rt.trailPower = 0;
        }

        // Determine active sprite frame
        let desiredFrame: SpriteFrameName = "idle";
        if (now < rt.happyUntil) {
          desiredFrame = "happy";
        } else if (rt.phase === "entering" || rt.phase === "flying") {
          desiredFrame = FLY_CYCLE[rt.flyIdx];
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
          const isFlyFrame =
            currentFrame === "fly1" ||
            currentFrame === "fly2" ||
            currentFrame === "fly3" ||
            currentFrame === "fly4";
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

              {/* Crisp 36x32 Pixel NJ x PPG Avatar */}
              <div
                className="w-[58px] h-[52px] md:w-[72px] md:h-[64px] transition-transform duration-150 group-hover:-translate-y-1 group-focus-visible:outline-2 group-focus-visible:outline-offset-2"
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
                    transform: `scaleX(${svgScaleX})`,
                    filter: isDarkMode
                      ? "drop-shadow(0 0 1px rgba(255,255,255,0.22))"
                      : undefined,
                  }}
                >
                  {frameSvgNodes[currentFrame]}
                </svg>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
