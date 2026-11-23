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
  | "happy"
  | "dance1"
  | "dance2"
  | "dance3";

interface MemberSpec {
  id: "minji" | "hanni" | "danielle" | "haerin" | "hyein";
  name: string;
  accentHex: string;
  pastelHex: string;
  hairHex: string;
  hairSheenHex: string;
  skirtHex: string;
  eyeRow: number;
  blushRow: number;
  baseFacing: 1 | -1;
  entrySide: "left" | "right";
  entryDelayMs: number;
  desktopSlotRatio: number;
  mobileSlotRatio: number;
  quotes: string[];
  catQuotes: string[];
  baseGrid: string[];
}

const GRID_WIDTH = 16;
const GRID_HEIGHT = 24;

// Member palette legend on 16x24 pixel grids:
// O = outline, K = skin, k = blush/cheek, E = eyes, W = white,
// H = hair base, h = hair highlight, A = signature accent, B = pastel trim, D = denim/dark skirt
const MEMBERS: MemberSpec[] = [
  {
    id: "minji",
    name: "Minji",
    accentHex: "#0084FF", // Blue
    pastelHex: "#93c5fd",
    hairHex: "#1e1b24",
    hairSheenHex: "#3f3a4d",
    skirtHex: "#1d4ed8",
    eyeRow: 7,
    blushRow: 8,
    baseFacing: 1,
    entrySide: "left",
    entryDelayMs: 80,
    desktopSlotRatio: 0.085,
    mobileSlotRatio: 0.125,
    quotes: ["Attention!", "Blue~"],
    catQuotes: ["Kitty!", "Cute~"],
    // Attention / OMG blue cap + long straight dark hair + varsity jacket + denim skirt
    baseGrid: [
      "................",
      ".....OOOOOO.....",
      "....OAAAAAAO....",
      "...OAAAWWAAAO...",
      "...OAAAAAAAAAAO.",
      "..OHHhKKKKhHHHO.",
      "..OHHKKKKKKHHO..",
      "..OHHKEKKEKHHO..",
      "..OHHkKKKKkHHO..",
      "..OHHKKKKKKHHO..",
      "..OHHOOOOOOHHO..",
      "..OHOWAWWAWOHO..",
      "..OHOWAAAAWOHO..",
      "..OHOKAAAAKOHO..",
      "..OHOODDDDOOHO..",
      "...O.ODBBBDO.O..",
      "....ODDDDDDO....",
      "....OKO..OKO....",
      "....OKO..OKO....",
      "....OWO..OWO....",
      "....OWO..OWO....",
      "...OAAO..OAAO...",
      "...OWWO..OWWO...",
      "...OOOO..OOOO...",
    ],
  },
  {
    id: "hanni",
    name: "Hanni",
    accentHex: "#FF4088", // Pink
    pastelHex: "#fbcfe8",
    hairHex: "#231c24",
    hairSheenHex: "#473a48",
    skirtHex: "#f472b6",
    eyeRow: 7,
    blushRow: 8,
    baseFacing: 1,
    entrySide: "left",
    entryDelayMs: 240,
    desktopSlotRatio: 0.178,
    mobileSlotRatio: 0.31,
    quotes: ["OMG!", "Bunnies!"],
    catQuotes: ["So cute~", "Kitty!"],
    // OMG plush bunny beanie ears + short bob + pink knit + chunky white leg warmers
    baseGrid: [
      "...OO......OO...",
      "..OAAO....OAAO..",
      "..OAWO....OWAO..",
      "..OAWO....OWAO..",
      "...OAWWWWWWAO...",
      "..OAWWHhhHWWAO..",
      "..OWHKKKKKKHWO..",
      "..OWHKEKKEKHWO..",
      "..OWHkKKKKkHWO..",
      "...OWKKKKKKWO...",
      "....OOOOOOOO....",
      "..OKOOAAAAOOKO..",
      "..OK.OAAAAO.KO..",
      "..O..OABBAO..O..",
      "....OOBBBBOO....",
      "....OBBBBBBO....",
      "....OKO..OKO....",
      "....OWO..OWO....",
      "...OWWO..OWWO...",
      "...OWBO..OBWO...",
      "...OWWO..OWWO...",
      "...OAAO..OAAO...",
      "...OWWO..OWWO...",
      "...OOOO..OOOO...",
    ],
  },
  {
    id: "danielle",
    name: "Danielle",
    accentHex: "#FFB800", // Yellow
    pastelHex: "#fef08a",
    hairHex: "#78350f",
    hairSheenHex: "#d97706",
    skirtHex: "#2563eb",
    eyeRow: 6,
    blushRow: 7,
    baseFacing: 1,
    entrySide: "left",
    entryDelayMs: 400,
    desktopSlotRatio: 0.271,
    mobileSlotRatio: 0.5,
    quotes: ["Super Shy~", "Sunshine!"],
    catQuotes: ["Psps~", "Hi kitty!"],
    // Super Shy twin space buns + yellow bunny ribbons + wavy golden hair + raglan top
    baseGrid: [
      "................",
      "..OOO......OOO..",
      ".OHhHO....OHhHO.",
      ".OHAAHOOOOHAAHO.",
      "..OHHhKKKKhHHO..",
      "..OHHKKKKKKHHO..",
      "..OHHKEKKEKHHO..",
      "..OHHkKKKKkHHO..",
      "..OHHKKKKKKHHO..",
      "..OHHOOOOOOHHO..",
      "..OHOWAAAAWOHO..",
      "..OHOKAWWAKOHO..",
      "..OH.OAAAAO.HO..",
      "..O..OAAAAO..O..",
      "....OODDDDOO....",
      "....ODBBBBDO....",
      "....OKO..OKO....",
      "....OKO..OKO....",
      "....OKO..OKO....",
      "....OWO..OWO....",
      "....OAO..OAO....",
      "...OAAO..OAAO...",
      "...OWWO..OWWO...",
      "...OOOO..OOOO...",
    ],
  },
  {
    id: "haerin",
    name: "Haerin",
    accentHex: "#00D084", // Green
    pastelHex: "#a7f3d0",
    hairHex: "#18181b",
    hairSheenHex: "#3f3f46",
    skirtHex: "#27272a",
    eyeRow: 8,
    blushRow: 9,
    baseFacing: -1,
    entrySide: "right",
    entryDelayMs: 160,
    desktopSlotRatio: 0.364,
    mobileSlotRatio: 0.69,
    quotes: ["Mew~", "Cool~"],
    catQuotes: ["Twin~", "Meow~"],
    // NewJeans / OMG cat-ear beanie + lifted signature cat eyes + emerald cardigan
    baseGrid: [
      "................",
      "...OO......OO...",
      "..OABO....OBAO..",
      "..OAAOOOOOOAAO..",
      "..OAAAAAAAAAAO..",
      "..OHHhKKKKhHHO..",
      "..OHHKKKKKKHHO..",
      "..OHHEKKKKEHHO..",
      "..OHHKEKKEKHHO..",
      "..OHHkKKKKkHHO..",
      "..OHHOOOOOOHHO..",
      "..OHOABBBBAOHO..",
      "..OHOAAAAAAOHO..",
      "..OHOKABBAKOHO..",
      "..OHOODDDDOOHO..",
      "...O.ODDDDO.O...",
      "....OKO..OKO....",
      "....OKO..OKO....",
      "....OKO..OKO....",
      "....OWO..OWO....",
      "....OBO..OBO....",
      "...OAAO..OAAO...",
      "...OWWO..OWWO...",
      "...OOOO..OOOO...",
    ],
  },
  {
    id: "hyein",
    name: "Hyein",
    accentHex: "#9B51E0", // Purple
    pastelHex: "#ddd6fe",
    hairHex: "#1c172b",
    hairSheenHex: "#4c3b73",
    skirtHex: "#312e81",
    eyeRow: 6,
    blushRow: 7,
    baseFacing: -1,
    entrySide: "right",
    entryDelayMs: 320,
    desktopSlotRatio: 0.457,
    mobileSlotRatio: 0.875,
    quotes: ["Ditto!", "Hype Boy!"],
    catQuotes: ["Aw~", "Kitty!"],
    // Cookie / Get Up taller maknae proportion + blunt full bangs + lavender beanie + oversized jacket
    baseGrid: [
      "....OOOOOOOO....",
      "...OAAAAAAAAO...",
      "...OABBBBBBAO...",
      "..OHHHHHHHHHHO..",
      "..OHHhHHHHhHHO..",
      "..OHHKKKKKKHHO..",
      "..OHHKEKKEKHHO..",
      "..OHHkKKKKkHHO..",
      "..OHHOOOOOOHHO..",
      "..OHOWAAAAWOHO..",
      "..OHOWABBAWOHO..",
      "..OHOKAAAAKOHO..",
      "..OHOOBBBBOOHO..",
      "..OHOODDDDOOHO..",
      "...O.ODDDDO.O...",
      "....OKO..OKO....",
      "....OKO..OKO....",
      "....OKO..OKO....",
      "....OWO..OWO....",
      "....OBO..OBO....",
      "....OWO..OWO....",
      "...OAAO..OAAO...",
      "...OWWO..OWWO...",
      "...OOOO..OOOO...",
    ],
  },
];

const DANCE_CYCLE: SpriteFrameName[] = ["dance1", "dance2", "dance3", "dance2"];
const WALK_CYCLE: SpriteFrameName[] = ["walk1", "walk2"];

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

function buildMemberFrames(member: MemberSpec): Record<SpriteFrameName, string[]> {
  const idle = member.baseGrid.map(normalizeRow);
  const isHaerin = member.id === "haerin";

  // 1. IDLE BOB: lively 1px idle breath dip on head & torso
  const idleBob = idle.map((row, idx) => {
    if (idx === 0) return "................";
    if (idx <= 15) return idle[idx - 1];
    return row;
  });

  // 2. BLINK: close eyes cleanly to crisp O lash
  const blink = idle.map((row, idx) => {
    if (idx === member.eyeRow) {
      return replaceCharInRow(row, "E", "O");
    }
    if (isHaerin && idx === member.eyeRow - 1) {
      return replaceCharInRow(row, "E", "K");
    }
    return row;
  });

  // 3. HAPPY: ^ ^ cheerful eyes, intensified blush, V-raised celebration hands
  const happy = idle.map((row, idx) => {
    let r = row;
    if (idx === member.eyeRow) {
      r = replaceCharInRow(r, "E", "O");
    } else if (isHaerin && idx === member.eyeRow - 1) {
      r = replaceCharInRow(r, "E", "K");
    }
    if (idx === member.blushRow) {
      r = setRowChar(r, 5, "k");
      r = setRowChar(r, 10, "k");
    }
    if (idx === 9) {
      r = setRowChar(r, 1, "O");
      r = setRowChar(r, 14, "O");
    } else if (idx === 10) {
      r = setRowChar(r, 0, "O");
      r = setRowChar(r, 1, "K");
      r = setRowChar(r, 14, "K");
      r = setRowChar(r, 15, "O");
    } else if (idx === 11) {
      r = setRowChar(r, 1, "O");
      r = setRowChar(r, 14, "O");
    }
    return r;
  });

  // 4. WALK 1 (left foot forward, right foot tucked up, arm swing)
  const walk1 = idle.map((row, idx) => {
    if (idx === 12) {
      let r = setRowChar(row, 1, "O");
      r = setRowChar(r, 2, "K");
      return r;
    }
    if (idx >= 18 && idx <= 22) {
      const leftHalf = shiftRowHoriz(row.slice(0, 8).padEnd(GRID_WIDTH, "."), -1).slice(0, 8);
      const nextRightSource = idx + 1 < GRID_HEIGHT ? idle[idx + 1] : "................";
      const rightHalf = shiftRowHoriz(nextRightSource.slice(8).padStart(GRID_WIDTH, "."), 0).slice(8);
      return leftHalf + rightHalf;
    }
    if (idx === 23) {
      return idle[23].slice(0, 8) + "........";
    }
    return row;
  });

  // 5. WALK 2 (1px stride drop on head/torso, right foot forward, left foot lifted)
  const walk2 = idle.map((row, idx) => {
    if (idx === 0) return "................";
    if (idx >= 1 && idx <= 15) {
      let r = idle[idx - 1];
      if (idx === 12) {
        r = setRowChar(r, 13, "K");
        r = setRowChar(r, 14, "O");
      }
      return r;
    }
    if (idx >= 18 && idx <= 22) {
      const nextLeftSource = idx + 1 < GRID_HEIGHT ? idle[idx + 1] : "................";
      const leftHalf = nextLeftSource.slice(0, 8);
      const rightHalf = shiftRowHoriz(row.slice(8).padStart(GRID_WIDTH, "."), 1).slice(8);
      return leftHalf + rightHalf;
    }
    if (idx === 23) {
      return "........" + idle[23].slice(8);
    }
    return row;
  });

  // 6. DANCE 1 (groove sway left + left hand up high waving + right toe tap)
  const dance1 = idle.map((row, idx) => {
    if (idx <= 14) {
      let r = shiftRowHoriz(row, -1);
      if (idx === 7) {
        r = setRowChar(r, 0, "O");
      } else if (idx === 8) {
        r = setRowChar(r, 0, "K");
        r = setRowChar(r, 1, "O");
      } else if (idx === 9) {
        r = setRowChar(r, 0, "O");
      }
      return r;
    }
    if (idx === 21 || idx === 22) {
      return row.slice(0, 8) + shiftRowHoriz(row.slice(8).padStart(GRID_WIDTH, "."), 1).slice(8);
    }
    return row;
  });

  // 7. DANCE 2 (rhythm down-beat knee bend: upper body shifts +1px down, hands together center)
  const dance2 = idle.map((row, idx) => {
    if (idx === 0) return "................";
    if (idx <= 16) {
      let r = idle[idx - 1];
      if (idx === 12) {
        r = setRowChar(r, 7, "K");
        r = setRowChar(r, 8, "K");
      }
      return r;
    }
    return row;
  });

  // 8. DANCE 3 (groove sway right + right hand up high waving + left toe tap)
  const dance3 = idle.map((row, idx) => {
    if (idx <= 14) {
      let r = shiftRowHoriz(row, 1);
      if (idx === 7) {
        r = setRowChar(r, 15, "O");
      } else if (idx === 8) {
        r = setRowChar(r, 14, "O");
        r = setRowChar(r, 15, "K");
      } else if (idx === 9) {
        r = setRowChar(r, 15, "O");
      }
      return r;
    }
    if (idx === 21 || idx === 22) {
      return shiftRowHoriz(row.slice(0, 8).padEnd(GRID_WIDTH, "."), -1).slice(0, 8) + row.slice(8);
    }
    return row;
  });

  return { idle, idleBob, blink, walk1, walk2, happy, dance1, dance2, dance3 };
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
        O: isDarkMode ? "#3f3f46" : "#18181b",
        K: "#ffdec4",
        k: "#fda4af",
        E: member.id === "haerin" ? "#052e16" : "#09090b",
        W: isDarkMode ? "#f4f4f5" : "#ffffff",
        H: member.hairHex,
        h: member.hairSheenHex,
        A: member.accentHex,
        B: member.pastelHex,
        D: member.skirtHex,
      };

      const frameSvgNodes: Record<SpriteFrameName, React.ReactNode[]> = {
        idle: renderRects(frames.idle, palette),
        idleBob: renderRects(frames.idleBob, palette),
        blink: renderRects(frames.blink, palette),
        walk1: renderRects(frames.walk1, palette),
        walk2: renderRects(frames.walk2, palette),
        happy: renderRects(frames.happy, palette),
        dance1: renderRects(frames.dance1, palette),
        dance2: renderRects(frames.dance2, palette),
        dance3: renderRects(frames.dance3, palette),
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
      x: m.entrySide === "left" ? -72 - idx * 24 : 1600,
      homeX: 160 + idx * 110,
      targetX: 160 + idx * 110,
      facing: m.entrySide === "left" ? 1 : -1,
      waitElapsedMs: 0,
      walkAccum: 0,
      walkIdx: idx % 2,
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
      const spriteWidth = isDesktop ? 44 : 34;
      const minX = isDesktop ? 24 : 16;
      const maxX = isDesktop
        ? Math.max(minX + 260, Math.min(width - spriteWidth - 20, width * 0.56))
        : Math.max(minX + 180, width - spriteWidth - 16);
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

      for (let attempt = 0; attempt < 12; attempt++) {
        const candidate = Math.round(minX + Math.random() * span);
        const travelDist = Math.abs(candidate - curX);
        if (travelDist < Math.min(60, span * 0.22)) continue;

        let nearestPeerDist = Infinity;
        runtimeRef.current.forEach((other, oIdx) => {
          if (oIdx === selfIdx) return;
          const refX = other.phase === "pacing" ? other.targetX : other.x;
          const d = Math.abs(candidate - refX);
          if (d < nearestPeerDist) nearestPeerDist = d;
        });

        const score = Math.min(nearestPeerDist, 85) + Math.min(travelDist, 140) * 0.2;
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
      rt.walkIdx = idx % 2;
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
        if (
          (rt.phase === "entering" || rt.phase === "pacing") &&
          WALK_CYCLE[rt.walkIdx] === "walk2"
        ) {
          stepBounceY = -3;
        } else if (dancingNow && rt.phase === "dancing") {
          stepBounceY = danceIdx === 1 || danceIdx === 3 ? 0 : -3;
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
      const danceIdx = Math.floor(beatClock / 0.22) % DANCE_CYCLE.length;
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
      const catHalfW = isDesktop ? 27 : 22;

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
            if (rt.walkAccum >= 0.13) {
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
            if (rt.walkAccum >= 0.13) {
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
            const memberCenter = rt.x + (isDesktop ? 22 : 17);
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
              const roamSpeed = 46 + (idx % 3) * 7;
              if (Math.abs(dx) <= roamSpeed * dt + 1) {
                rt.x = rt.targetX;
                // Face gently toward the center of stage when arriving
                rt.facing = rt.x < (minX + maxX) / 2 ? 1 : -1;
                rt.phase = "idle";
                rt.paceCooldown = 2.5 + Math.random() * 4.0;
              } else {
                const dir = dx > 0 ? 1 : -1;
                rt.x += dir * roamSpeed * dt;
                rt.facing = dir;
                rt.walkAccum += dt;
                if (rt.walkAccum >= 0.155) {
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
      className="absolute inset-x-0 bottom-4 md:bottom-3 h-24 pointer-events-none select-none z-30 overflow-visible"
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
            className={`group absolute bottom-0 left-0 min-w-[44px] min-h-[54px] flex flex-col items-center justify-end bg-transparent border-0 p-0 focus:outline-none will-change-transform ${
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
              className="w-[34px] h-[51px] md:w-[44px] md:h-[66px] transition-transform duration-150 group-hover:-translate-y-0.5 group-focus-visible:outline-2 group-focus-visible:outline-offset-2"
              style={{
                outlineColor: member.accentHex,
              }}
            >
              <svg
                className="w-full h-full block transition-transform duration-150"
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
