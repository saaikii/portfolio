/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  ArrowUp,
  Facebook,
  Github,
  Linkedin,
  X,
  Layout,
  Layers,
  ArrowUpRight,
  Copy,
  Check,
  AppWindow,
  BoxSelect,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  ArrowRight,
  RefreshCw,
  Trash2,
  Send,
  AlertCircle,
} from "lucide-react";
import React, { useEffect, useRef, useState, useMemo, lazy, Suspense, useCallback } from "react";
import Matter from "matter-js";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useSpring,
  useMotionValue,
  useInView,
} from "motion/react";
import CollaborativeHeroCursors from "./components/CollaborativeHeroCursors";
import { startSequentialPreload } from "./utils/assetPreloader";
import { isCrawlerOrAuditBot } from "./utils/isAuditBot";
import HoverImageReveal from "./components/HoverImageReveal";
import {
  type Experience,
} from "./components/ExperienceAccordionItem";
import {
  type Certification,
} from "./components/CertificationAccordionItem";
import Lenis from "lenis";
import { SafeImage } from "./components/SafeImage";
import TextEmerge from "./components/TextEmerge";
import { AboutCarousel } from "./components/AboutCarousel";
import { PixelTransitionOverlay } from "./components/PixelTransitionOverlay";
import { PixelCursor } from "./components/PixelCursor";
import { HeroNewJeansSprites } from "./components/HeroNewJeansSprites";
import { PixelCornerBrackets } from "./components/PixelCornerBrackets";
import { PixelMenuTriggerIcon } from "./components/PixelMenuTriggerIcon";
import {
  PixelLinkedInIcon,
  PixelGitHubIcon,
  PixelFacebookIcon,
  PixelXIcon,
} from "./components/PixelSocialIcons";
import { ViewportCollabDrag } from "./components/ViewportCollabDrag";
import { CollabCursorPortal } from "./components/CollabCursorPortal";
import { GameOverModal, type GameOverReason } from "./components/GameOverModal";

const CurvedMenu = lazy(() =>
  import("./components/CurvedMenu").then((m) => ({ default: m.CurvedMenu }))
);
const ResumeModal = lazy(() =>
  import("./components/ResumeModal").then((m) => ({ default: m.ResumeModal }))
);
const Confetti = lazy(() =>
  import("./components/Confetti").then((m) => ({ default: m.Confetti }))
);
const MusicPlayerProfile = lazy(() =>
  import("./components/MusicPlayerProfile").then((m) => ({ default: m.MusicPlayerProfile }))
);
const PixelArtNight = lazy(() => import("./components/originkit/ui/pixel-art-night"));
const Marquee = lazy(() =>
  import("./components/Marquee").then((m) => ({ default: m.Marquee }))
);
const VinylRecord = lazy(() =>
  import("./components/VinylRecord").then((m) => ({ default: m.VinylRecord }))
);
const VerticalScrollProgress = lazy(() =>
  import("./components/VerticalScrollProgress").then((m) => ({ default: m.VerticalScrollProgress }))
);
const InkRevealPortrait = lazy(() =>
  import("./components/InkRevealPortrait").then((m) => ({ default: m.InkRevealPortrait }))
);

import { Analytics } from "@vercel/analytics/react";
import imgDark from "./assets/profile.jpg";
import njIcon from "./assets/nj-icon.jpg";
import figmaLogo from "./assets/figma.png";
import reactLogo from "./assets/react.png";
import tsLogo from "./assets/typescript.png";
import framerLogo from "./assets/framer.png";

interface Technology {
  name: string;
  icon: React.ReactNode;
}

interface Project {
  id: number;
  title: string;
  year: string;
  category: string;
  image: string;
  images?: string[];
  description: string;
  technologies?: Technology[];
  tags: string[];
  liveDemoUrl?: string;
  caseStudyUrl?: string;
  stargazersCount?: number;
  forksCount?: number;
  watchersCount?: number;
  fullName?: string;
  languageStats?: Record<string, number>;
  updatedAt?: string;
}

interface ProjectLanguage {
  name: string;
  percentage: number;
  color: string;
}

const LANGUAGE_COLORS: Record<string, string> = {
  "typescript": "#3178c6",
  "javascript": "#f1e05a",
  "python": "#3572a5",
  "html": "#e34c26",
  "css": "#563d7c",
  "go": "#00add8",
  "rust": "#b07219",
  "php": "#4f5d95",
  "ruby": "#701516",
  "vue": "#41b883",
  "c++": "#f34b7d",
  "c#": "#178600",
  "java": "#b07219",
  "jupyter notebook": "#da5b0b",
  "shell": "#89e051",
  "assembly": "#6e4c13",
  "svelte": "#ff3e00",
  "blade": "#f7523f",
  "hack": "#878787",
  "web technology": "#a1a1aa",
  "other": "#71717a",
};

const AnimatedPercentage = ({ value, duration = 1200 }: { value: number; duration?: number }) => {
  const [currentValue, setCurrentValue] = useState(0);

  useEffect(() => {
    let startTimestamp: number | null = null;
    let animationFrameId: number;

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      // Ease out cubic
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      setCurrentValue(easeProgress * value);
      
      if (progress < 1) {
        animationFrameId = window.requestAnimationFrame(step);
      }
    };
    
    animationFrameId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(animationFrameId);
    };
  }, [value, duration]);

  const isInteger = Number.isInteger(value);
  const formattedValue = isInteger 
    ? Math.round(currentValue).toString() 
    : currentValue.toFixed(1);

  return <>{formattedValue}%</>;
};

const ABOUT_MEMBER_CURSORS = [
  { name: "Minji", color: "#0084FF" },
  { name: "Hanni", color: "#FF4088" },
  { name: "Danielle", color: "#FFD600" },
  { name: "Haerin", color: "#00E676" },
  { name: "Hyein", color: "#9C27B0" },
];

const isDesktopWordViewport = (): boolean => {
  if (typeof window === "undefined") return true;
  if (window.innerWidth < 768) return false;
  if (
    typeof window.matchMedia === "function" &&
    window.matchMedia("(pointer: coarse) and (hover: none)").matches
  ) {
    return false;
  }
  return true;
};

const Word = ({
  children,
  progress,
  range,
  isItalic,
  isDarkMode,
  cursorIndex,
}: {
  children: React.ReactNode;
  progress: any;
  range: [number, number];
  isItalic?: boolean;
  isDarkMode: boolean;
  cursorIndex?: number;
  key?: string;
}) => {
  const wordRef = useRef<HTMLSpanElement>(null);
  const [isDesktop, setIsDesktop] = useState<boolean>(() => isDesktopWordViewport());
  const [isCursorActive, setIsCursorActive] = useState<boolean>(() => {
    const latest = typeof progress?.get === "function" ? progress.get() : 0;
    return latest > range[0] && latest < range[1];
  });

  useEffect(() => {
    const handleResize = () => {
      const next = isDesktopWordViewport();
      setIsDesktop((prev) => (prev !== next ? next : prev));
    };
    window.addEventListener("resize", handleResize, { passive: true });
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (!progress || typeof progress.on !== "function") return;
    const syncActive = (latest: number) => {
      const next = latest > range[0] && latest < range[1];
      setIsCursorActive((prev) => (prev !== next ? next : prev));
    };
    if (typeof progress.get === "function") {
      syncActive(progress.get());
    }
    return progress.on("change", syncActive);
  }, [progress, range[0], range[1]]);

  const opacity = useTransform(progress, (latest: number) => {
    if (latest <= range[0]) return 0;
    if (latest >= range[1]) return 1;
    return (latest - range[0]) / (range[1] - range[0]);
  });

  const x = useTransform(progress, (latest: number) => {
    if (latest <= range[0]) return -35;
    if (latest >= range[1]) return 0;
    const pct = (latest - range[0]) / (range[1] - range[0]);
    return -35 * (1 - pct);
  });

  const cursorOpacity = useTransform(progress, (latest: number) => {
    if (latest <= range[0] || latest >= range[1]) return 0;
    return 1;
  });

  const wordZIndex = useTransform(progress, (latest: number) => {
    if (latest > range[0] && latest < range[1]) {
      const pct = (latest - range[0]) / (range[1] - range[0]);
      return 20 + Math.round(pct * 40);
    }
    return 1;
  });

  const cursorFlyX = useTransform(progress, (latest: number) => {
    if (latest <= range[0]) return 28;
    if (latest >= range[1]) return 12;
    const pct = (latest - range[0]) / (range[1] - range[0]);
    if (pct < 0.25) return 28 * (1 - pct / 0.25);
    if (pct > 0.85) return 12 * ((pct - 0.85) / 0.15);
    return 0;
  });

  const cursorFlyY = useTransform(progress, (latest: number) => {
    if (latest <= range[0]) return -22;
    if (latest >= range[1]) return -10;
    const pct = (latest - range[0]) / (range[1] - range[0]);
    if (pct < 0.25) return -22 * (1 - pct / 0.25);
    if (pct > 0.85) return -10 * ((pct - 0.85) / 0.15);
    return 0;
  });

  const boxScale = useTransform(progress, (latest: number) => {
    if (latest <= range[0]) return 1.15;
    if (latest >= range[1]) return 0.95;
    const pct = (latest - range[0]) / (range[1] - range[0]);
    if (pct < 0.22) return 1.15 - 0.15 * (pct / 0.22);
    if (pct > 0.85) return 1.0 - 0.05 * ((pct - 0.85) / 0.15);
    return 1.0;
  });

  const memberIndex = useMemo(() => {
    if (typeof cursorIndex === "number") return Math.abs(cursorIndex) % ABOUT_MEMBER_CURSORS.length;
    let hash = 0;
    const str = String(children || "");
    for (let i = 0; i < str.length; i++) {
      hash = (hash << 5) - hash + str.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash) % ABOUT_MEMBER_CURSORS.length;
  }, [children, cursorIndex]);

  const member = ABOUT_MEMBER_CURSORS[memberIndex];

  return (
    <>
      <motion.span
        ref={wordRef}
        style={{
          x,
          zIndex: wordZIndex,
          willChange: "transform",
        }}
        className={`relative inline-block transition-colors duration-300 my-0.5 mx-[1px] ${
          isItalic
            ? isDarkMode
              ? "font-display italic font-normal pr-1 text-zinc-100"
              : "font-display italic font-normal pr-1 text-zinc-950"
            : isDarkMode
              ? "text-zinc-100 font-light"
              : "text-zinc-900 font-light"
        }`}
      >
        <motion.span style={{ opacity }} className="inline-block">
          {children}
        </motion.span>
      </motion.span>

      <CollabCursorPortal
        active={isDesktop && isCursorActive}
        targetRef={wordRef}
        zIndexClass="z-[89]"
        wrapperClassName="hidden md:block"
      >
        {/* Pixel Selection Outline Box around active Word being dragged */}
        <motion.span
          style={{
            opacity: cursorOpacity,
            scale: boxScale,
            outline: `1.5px solid ${member.color}`,
          }}
          className="absolute -inset-1 rounded-none pointer-events-none select-none block"
        >
          <span className="absolute -top-0.5 -left-0.5 w-1 h-1 bg-white border border-black/40 z-10" />
          <span className="absolute -top-0.5 -right-0.5 w-1 h-1 bg-white border border-black/40 z-10" />
          <span className="absolute -bottom-0.5 -left-0.5 w-1 h-1 bg-white border border-black/40 z-10" />
          <span className="absolute -bottom-0.5 -right-0.5 w-1 h-1 bg-white border border-black/40 z-10" />

          {/* Collaborative Member Pixel Cursor flying in & dragging this word */}
          <motion.span
            style={{
              x: cursorFlyX,
              y: cursorFlyY,
            }}
            className="absolute -top-3 -right-2.5 flex items-center pointer-events-none select-none z-20"
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 11 12"
              fill="none"
              shapeRendering="crispEdges"
              className="shrink-0"
              style={{ filter: "drop-shadow(1px 1px 0 rgba(0,0,0,0.4))" }}
            >
              <path
                d="M0,0h2v10H0z M2,1h1v1H2z M3,2h1v1H3z M4,3h1v1H4z M5,4h1v1H5z M6,5h1v1H6z M7,6h2v2H7z M4,8h2v2H4z M5,10h2v2H5z M1,9h2v1H1z M2,8h2v1H2z"
                fill="#ffffff"
              />
              <path
                d="M1,1h1v8H1z M2,2h1v6H2z M3,3h1v4H3z M4,4h1v4H4z M5,5h1v2H5z M6,6h2v1H6z M4,8h1v2H4z M5,9h1v2H5z"
                fill={member.color}
              />
            </svg>
            <span
              className="ml-0.5 px-1.5 py-0.2 rounded-none border border-white/90 text-[8.5px] font-mono font-bold text-white whitespace-nowrap shadow-[2px_2px_0_0_rgba(0,0,0,0.45)] tracking-wider"
              style={{ backgroundColor: member.color }}
            >
              {member.name}
            </span>
          </motion.span>
        </motion.span>
      </CollabCursorPortal>
    </>
  );
};

const getLanguagesForProject = (project: any): ProjectLanguage[] => {
  if (project.languageStats && typeof project.languageStats === "object" && Object.keys(project.languageStats).length > 0) {
    const totalBytes = Object.values(project.languageStats).reduce((sum: number, val: any) => sum + (Number(val) || 0), 0) as number;
    if (totalBytes > 0) {
      const languages: ProjectLanguage[] = Object.entries(project.languageStats)
        .map(([name, bytes]: [string, any]) => {
          const pct = parseFloat(((Number(bytes) / totalBytes) * 100).toFixed(1));
          const lower = name.toLowerCase();
          const color = LANGUAGE_COLORS[lower] || LANGUAGE_COLORS["other"] || "#71717a";
          return { name, percentage: pct, color };
        })
        .sort((a, b) => b.percentage - a.percentage);

      const currentSum = languages.reduce((sum, item) => sum + item.percentage, 0);
      if (languages.length > 0 && currentSum > 0) {
        const diff = parseFloat((100 - currentSum).toFixed(1));
        languages[0].percentage = parseFloat((languages[0].percentage + diff).toFixed(1));
      }
      return languages.filter(lang => lang.percentage > 0);
    }
  }

  const nameMap = new Map<string, number>();
  
  const seed = (project.id || 0) + (project.title ? project.title.charCodeAt(0) : 0);
  
  if (project.category) {
    const catLower = project.category.toLowerCase();
    if (catLower.includes("typescript")) {
      nameMap.set("TypeScript", 60);
    } else if (catLower.includes("javascript")) {
      nameMap.set("JavaScript", 60);
    } else if (catLower.includes("python")) {
      nameMap.set("Python", 60);
    } else if (catLower.includes("ruby")) {
      nameMap.set("Ruby", 60);
    } else if (catLower.includes("rust")) {
      nameMap.set("Rust", 60);
    } else if (catLower.includes("go")) {
      nameMap.set("Go", 60);
    } else if (catLower.includes("php")) {
      nameMap.set("PHP", 60);
    } else if (catLower.includes("c++")) {
      nameMap.set("C++", 60);
    } else if (catLower.includes("c#")) {
      nameMap.set("C#", 60);
    } else if (catLower.includes("java")) {
      nameMap.set("Java", 60);
    }
  }
  
  if (project.technologies && Array.isArray(project.technologies)) {
    project.technologies.forEach((tech: any) => {
      const techName = tech.name;
      const lower = techName.toLowerCase();
      
      if (["typescript", "javascript", "python", "php", "rust", "go", "ruby", "c++", "c#", "java", "css", "html", "svelte"].includes(lower)) {
        const formattedName = techName === "js" ? "JavaScript" : (techName === "ts" ? "TypeScript" : techName);
        nameMap.set(formattedName, (nameMap.get(formattedName) || 0) + 50);
      } else {
        if (lower.includes("react") || lower.includes("next") || lower.includes("vite")) {
          nameMap.set("TypeScript", (nameMap.get("TypeScript") || 0) + 45);
          nameMap.set("CSS", (nameMap.get("CSS") || 0) + 15);
          nameMap.set("HTML", (nameMap.get("HTML") || 0) + 5);
        } else if (lower.includes("vue") || lower.includes("nuxt")) {
          nameMap.set("Vue", (nameMap.get("Vue") || 0) + 45);
          nameMap.set("TypeScript", (nameMap.get("TypeScript") || 0) + 20);
          nameMap.set("CSS", (nameMap.get("CSS") || 0) + 15);
        } else if (lower.includes("svelte")) {
          nameMap.set("Svelte", (nameMap.get("Svelte") || 0) + 45);
          nameMap.set("TypeScript", (nameMap.get("TypeScript") || 0) + 20);
          nameMap.set("CSS", (nameMap.get("CSS") || 0) + 15);
        } else if (lower.includes("tailwind") || lower.includes("css") || lower.includes("layout") || lower.includes("design")) {
          nameMap.set("CSS", (nameMap.get("CSS") || 0) + 30);
        } else if (lower.includes("node") || lower.includes("express") || lower.includes("js")) {
          nameMap.set("JavaScript", (nameMap.get("JavaScript") || 0) + 35);
        } else if (lower.includes("django") || lower.includes("flask") || lower.includes("python") || lower === "fastapi") {
          nameMap.set("Python", (nameMap.get("Python") || 0) + 45);
        } else if (lower.includes("laravel") || lower.includes("symfony") || lower.includes("php")) {
          nameMap.set("PHP", (nameMap.get("PHP") || 0) + 45);
        } else if (lower.includes("rails") || lower.includes("ruby")) {
          nameMap.set("Ruby", (nameMap.get("Ruby") || 0) + 45);
        } else if (lower.includes("postgres") || lower.includes("sql") || lower.includes("mongodb") || lower.includes("prisma") || lower.includes("supabase")) {
          nameMap.set("TypeScript", (nameMap.get("TypeScript") || 0) + 15);
          nameMap.set("SQL", (nameMap.get("SQL") || 0) + 20);
        } else if (lower.includes("webgl") || lower.includes("three") || lower.includes("canvas") || lower.includes("spline")) {
          nameMap.set("TypeScript", (nameMap.get("TypeScript") || 0) + 35);
          nameMap.set("GLSL", (nameMap.get("GLSL") || 0) + 15);
          nameMap.set("CSS", (nameMap.get("CSS") || 0) + 5);
        }
      }
    });
  }

  if (nameMap.size === 0) {
    nameMap.set("TypeScript", 65);
    nameMap.set("CSS", 25);
    nameMap.set("HTML", 10);
  }

  const items: { name: string; weight: number }[] = [];
  nameMap.forEach((weight, name) => {
    const charSum = name.split("").reduce((sum, c) => sum + c.charCodeAt(0), 0);
    const randomFactor = 1 + (((seed + charSum) % 15) - 7) / 20;
    items.push({ name, weight: Math.max(5, Math.round(weight * randomFactor)) });
  });

  const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);

  const languages: ProjectLanguage[] = items
    .map((item) => {
      let pct = parseFloat(((item.weight / totalWeight) * 100).toFixed(1));
      return { name: item.name, percentage: pct, color: "" };
    })
    .sort((a, b) => b.percentage - a.percentage);

  const currentSum = languages.reduce((sum, item) => sum + item.percentage, 0);
  if (languages.length > 0) {
    const diff = parseFloat((100 - currentSum).toFixed(1));
    languages[0].percentage = parseFloat((languages[0].percentage + diff).toFixed(1));
  }

  languages.forEach((lang) => {
    const lower = lang.name.toLowerCase();
    lang.color = LANGUAGE_COLORS[lower] || LANGUAGE_COLORS["other"];
    if (lower === "sql") lang.color = "#e38c00";
    if (lower === "glsl") lang.color = "#563d7c";
  });

  return languages.filter(lang => lang.percentage > 0);
};

const formatLastUpdated = (dateString?: string, lang?: string) => {
  if (!dateString) return "";
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return "";
    
    const options: Intl.DateTimeFormatOptions = { year: "numeric", month: "short", day: "numeric" };
    
    let locale = "en-US";
    if (lang === "es") locale = "es-ES";
    else if (lang === "fr") locale = "fr-FR";
    else if (lang === "de") locale = "de-DE";
    else if (lang === "ja") locale = "ja-JP";
    else if (lang === "zh") locale = "zh-CN";
    
    return d.toLocaleDateString(locale, options);
  } catch (e) {
    return "";
  }
};

const isProjectMatch = (featured: Project, githubRepo: Project) => {
  const featuredUrls = [featured.caseStudyUrl, featured.liveDemoUrl].filter(Boolean) as string[];
  const githubUrls = [githubRepo.caseStudyUrl, githubRepo.liveDemoUrl].filter(Boolean) as string[];
  
  for (const fUrl of featuredUrls) {
    if (githubRepo.fullName && fUrl.toLowerCase().replace(/\/$/, '').endsWith(githubRepo.fullName.toLowerCase())) {
      return true;
    }
    for (const gUrl of githubUrls) {
      if (fUrl.toLowerCase().replace(/\/$/, '') === gUrl.toLowerCase().replace(/\/$/, '')) {
        return true;
      }
    }
  }

  const cleanString = (str?: string) => {
    if (!str) return "";
    return str.toLowerCase().replace(/[-_\s]/g, "");
  };

  const cleanFeaturedTitle = cleanString(featured.title);
  const cleanGithubTitle = cleanString(githubRepo.title);

  if (cleanFeaturedTitle && cleanFeaturedTitle === cleanGithubTitle) {
    return true;
  }

  const featuredTitleLower = featured.title.toLowerCase().trim();
  const githubTitleLower = githubRepo.title.toLowerCase().trim();

  if (
    (featuredTitleLower === "gensantos portal" && githubTitleLower === "gensantos") ||
    (featuredTitleLower === "gensantos" && githubTitleLower === "gensantos portal")
  ) {
    return true;
  }

  if (githubRepo.fullName) {
    const parts = githubRepo.fullName.split("/");
    const repoSlug = parts[parts.length - 1];
    if (cleanString(repoSlug) === cleanFeaturedTitle) {
      return true;
    }
  }

  return false;
};

const PROJECTS: Project[] = [
  {
    id: 1,
    title: "Cemcdo Tourism",
    year: "2025",
    category: "Blade Repo",
    image: "/projects/cemcdo-tourism/thumbnail.jpg",
    images: [
      "/projects/cemcdo-tourism/thumbnail.jpg",
      "/projects/cemcdo-tourism/screenshot1.jpg",
      "/projects/cemcdo-tourism/screenshot2.jpg",
      "/projects/cemcdo-tourism/screenshot3.jpg",
      "/projects/cemcdo-tourism/screenshot4.jpg",
      "/projects/cemcdo-tourism/screenshot5.jpg",
      "/projects/cemcdo-tourism/screenshot6.jpg",
      "/projects/cemcdo-tourism/screenshot7.jpg",
    ],
    description:
      "An immersive digital tourism portal and localized guide system designed to highlight cultural heritage, local attractions, and travel points of interest. Formulated with fluid scroll micro-animations, multi-category search indices, and modern UX flows that drive community and local business engagements.",
    tags: ["Blade"],
    liveDemoUrl: "https://gensantourism.gensantos.gov.ph",
    caseStudyUrl: "https://github.com/saaikii/CEMCDO-tourism",
    stargazersCount: 1,
    forksCount: 0,
    languageStats: { "Blade": 4410, "PHP": 4050, "Hack": 680, "CSS": 310, "HTML": 260, "Python": 190, "JavaScript": 100 },
    updatedAt: "2025-05-12T14:30:22Z"
  },
  {
    id: 2,
    title: "GenSantos Portal",
    year: "2024",
    category: "Web & Municipal Portal",
    image: "/projects/gensantos-portal/thumbnail.jpg",
    images: [
      "/projects/gensantos-portal/thumbnail.jpg",
      "/projects/gensantos-portal/screenshot1.jpg",
    ],
    description:
      "A comprehensive municipal web platform and public information hub built for the city of General Santos. Integrates regional services, community registrations, and civic newsboards using an eye-safe, high-contrast dashboard system built for speed and seamless interactions.",
    technologies: [
      {
        name: "Figma",
        icon: (
          <img src={figmaLogo} alt="Figma" loading="lazy" className="w-4 h-4 object-contain" />
        ),
      },
      {
        name: "React",
        icon: (
          <img src={reactLogo} alt="React" loading="lazy" className="w-4 h-4 object-contain" />
        ),
      },
      { name: "Tailwind CSS", icon: <Layout size={16} /> },
    ],
    tags: ["City Portal", "Civic Tech", "UX/UI", "Community"],
    liveDemoUrl: "https://gensantos.gov.ph",
    languageStats: { "TypeScript": 142104, "CSS": 58210, "HTML": 12104 },
    updatedAt: "2024-11-20T09:15:00Z"
  },
  {
    id: 3,
    title: "ABTC Capstone",
    year: "2024",
    category: "Full-Stack Dashboard System",
    image: "",
    images: [],
    description:
      "Our premier engineering capstone and control system built to manage complex diagnostics, academic evaluations, and secure data pipelines. Designed with rich canvas trackers, micro-charts and interactive stats layouts to convert legacy spreadsheets into a unified workspace.",
    technologies: [
      {
        name: "React",
        icon: (
          <img src={reactLogo} alt="React" loading="lazy" className="w-4 h-4 object-contain" />
        ),
      },
      {
        name: "TypeScript",
        icon: (
          <img
            src={tsLogo}
            alt="TypeScript"
            loading="lazy"
            className="w-4 h-4 object-contain"
          />
        ),
      },
      { name: "D3.js", icon: <Layers size={16} /> },
    ],
    tags: ["Capstone", "Diagnostics", "Charts", "Management"],
    caseStudyUrl: "https://github.com/saaikii/ABTC-capstone",
    languageStats: { "TypeScript": 210452, "HTML": 10521 },
    updatedAt: "2024-08-04T16:45:10Z"
  },
  {
    id: 4,
    title: "Portfolio",
    year: "2026",
    category: "Interactive Portfolio Experience",
    image: "/hero_preview.jpg",
    images: [],
    description:
      "A crafted interactive developer portfolio combining aesthetic purity with rigorous functional engineering. Features real-time theme customization, advanced language selection, smooth fluid layout transitions, and high-performance interactive graphic showcases.",
    technologies: [
      {
        name: "React",
        icon: (
          <img src={reactLogo} alt="React" loading="lazy" className="w-4 h-4 object-contain" />
        ),
      },
      {
        name: "Framer",
        icon: (
          <img
            src={framerLogo}
            alt="Framer"
            loading="lazy"
            className="w-4 h-4 object-contain"
          />
        ),
      },
      {
        name: "TypeScript",
        icon: (
          <img
            src={tsLogo}
            alt="TypeScript"
            loading="lazy"
            className="w-4 h-4 object-contain"
          />
        ),
      },
    ],
    tags: ["Aesthetic", "Portfolio", "Interactivity", "Vite"],
    liveDemoUrl: "https://rafaelworks.vercel.app",
    languageStats: { "TypeScript": 194020, "CSS": 34912, "HTML": 10521 },
    updatedAt: "2026-06-25T10:10:00Z"
  },
];

const EXPERIENCES: Experience[] = [
  {
    id: 1,
    year: "2022 — 2026",
    role: "B.S. in Information Technology",
    company: "Holy Trinity College of General Santos City",
    description:
      "Successfully graduated with a Bachelor of Science in Information Technology. Focused on enterprise software systems, data network design, advanced computer programming, and full-stack system architecture. Acquired core competencies in designing, developing, deploying, and maintaining secure database models and robust interactive terminal applications.",
    skills: [],
  },
  {
    id: 2,
    year: "486 Hours",
    role: "IT / Systems Development Intern",
    company: "LGU-Gensan (City Mayor's Office - ICTD)",
    description:
      "Completed a comprehensive 486-hour internship within the Information and Communications Technology Division (ICTD). Contributed to localized systems development, network troubleshooting, and database maintenance to streamline public service applications and municipal IT operations.",
    skills: ["Network Care", "Database Support", "Systems Dev", "IT Troubleshooting"],
  },
];const CERTIFICATIONS_LIST: Record<string, Certification[]> = {
  en: [
    {
      id: "01",
      code: "TESDA-CSS",
      title: "TESDA CSS NC II",
      issuer: "TESDA",
      desc: "National certificate validating core competencies in setting up computer networks, configuring servers, and maintaining systems hardware."
    },
    {
      id: "02",
      code: "CISCO-CTM",
      title: "Cyber Threat Management",
      issuer: "Cisco Networking Academy",
      desc: "Validated skill in cybersecurity governance, vulnerability scanning, active defense policies, and threat intelligence management systems."
    },
    {
      id: "03",
      code: "CISCO-IC",
      title: "Introduction to Cybersecurity",
      issuer: "Cisco Networking Academy",
      desc: "Acquired core knowledge in digital privacy, network risk vectors, cybersecurity landscapes, and foundational threat protection."
    },
    {
      id: "04",
      code: "CISCO-PT",
      title: "Exploring Networking with Cisco Packet Tracer",
      issuer: "Cisco Networking Academy",
      desc: "Hands-on virtual simulation experience designing switches, routing topologies, subnet arrays, and testing live packet telemetry."
    }
  ]
};

interface ProjectCardProps {
  key?: any;
  project: Project;
  index: number;
  isDarkMode: any;
  setSelectedProject: (project: any) => void;
  setCurrentImageIndex: (idx: any) => void;
  isVisible?: boolean;
  currentLang?: string;
}

const ProjectCardInner = ({
  project,
  index,
  isDarkMode,
  setSelectedProject,
  setCurrentImageIndex,
  isVisible = true,
  currentLang = "en",
}: ProjectCardProps) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div id={`project-card-${project.id}`} className="w-full relative">
      <motion.div
        initial={{ opacity: 0, x: index % 2 === 0 ? -25 : 25, y: 15 }}
        whileInView={{ opacity: 1, x: 0, y: 0 }}
        viewport={{ once: true, amount: 0.05 }}
        transition={{
          type: "tween",
          ease: [0.16, 1, 0.3, 1],
          duration: 0.65,
          delay: Math.min(index * 0.05, 0.15),
        }}
        style={{ willChange: "transform, opacity" }}
      >
        <motion.div
          className={`group cursor-pointer w-full relative pl-0 md:pl-8 ${
            index % 2 === 1 ? "md:mt-32" : ""
          }`}
          onClick={() => {
            setSelectedProject(project);
            setCurrentImageIndex(0);
          }}
          whileHover={{ scale: 0.985 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          style={{ willChange: "transform" }}
        >
          {/* Shared background container for layout animation */}
          <motion.div
            layoutId={`project-bg-${project.id}`}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className={`absolute inset-0 -inset-x-2 md:-inset-x-4 rounded-none -z-10 pointer-events-none ${isDarkMode ? "bg-[#09090b]/0" : "bg-[#f8f9fa]/0"}`}
          />

          {/* Pixel active marker line along the left edge */}
          <div className="hidden md:block absolute left-0 top-2 bottom-2 w-[2px] rounded-none overflow-hidden bg-zinc-200/30 dark:bg-zinc-800/20">
            <div
              className={`w-full h-full bg-zinc-400 dark:bg-zinc-500 transition-transform duration-500 ease-out origin-top ${
                isHovered ? "scale-y-100 bg-zinc-950 dark:bg-zinc-100" : "scale-y-[0.35]"
              }`}
            />
          </div>

          <div className="flex flex-col gap-4 md:gap-8">
            {/* Image Container */}
            <motion.div
              layoutId={`project-image-${project.id}`}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              style={{
                willChange: "transform",
                boxShadow: isDarkMode ? "4px 4px 0 0 #000000" : "4px 4px 0 0 #18181b",
              }}
              className={`aspect-[4/3] rounded-none border-2 overflow-hidden relative flex items-center justify-center ${
                isDarkMode ? "bg-zinc-900 border-zinc-800" : "bg-zinc-100 border-zinc-800/80"
              }`}
            >
              <PixelCornerBrackets
                isDarkMode={isDarkMode}
                size="md"
                interactive={true}
                active={isHovered}
                insetClass="inset-2"
                zIndexClass="z-30"
              />
              {isVisible ? (
                (!project.image && (!project.images || project.images.length === 0)) ? (
                  /* GitHub Icon Placeholder */
                  <div className="flex flex-col items-center justify-center gap-3 w-full h-full bg-zinc-950/40 dark:bg-zinc-950/60 p-4 transition-all duration-500 group-hover:bg-zinc-950/25">
                    <motion.div
                      whileHover={{ rotate: 12, scale: 1.1 }}
                      className="p-4 rounded-none bg-zinc-800/20 dark:bg-zinc-800/40 border-2 border-zinc-700/40 text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-200 group-hover:border-zinc-500/60 transition-all duration-300 shadow-[2px_2px_0_0_#09090b]"
                    >
                      <Github size={36} className="stroke-[1.5]" />
                    </motion.div>
                    <span className="font-mono text-[9px] uppercase tracking-wider text-zinc-500 dark:text-zinc-500 group-hover:text-zinc-300 transition-colors duration-300">
                      GitHub Repository
                    </span>
                  </div>
                ) : (
                  <>
                    <SafeImage
                      src={project.image}
                      alt={getProjectLocalizedValue(project, "title", currentLang)}
                      style={{ scale: 1.05 }}
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.10] transition-all duration-[1.5s] ease-out grayscale-[80%] group-hover:grayscale-0 opacity-80 group-hover:opacity-100"
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      aspectRatio="4/3"
                      containerClassName="w-full h-full"
                      fallbackSrc="https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80"
                    />
                  </>
                )
              ) : (
                /* Sleek animated wireframe during virtualization */
                <div className={`w-full h-full animate-pulse ${isDarkMode ? "bg-zinc-900/30" : "bg-zinc-250/30"}`} />
              )}
              
              <div className="absolute inset-0 border border-black/10 dark:border-white/10 pointer-events-none" />

              <AnimatePresence>
                {isHovered && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.95 }}
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    className={`absolute bottom-4 right-4 z-20 flex items-center gap-2 px-3 py-1.5 rounded-none border-2 pointer-events-none font-mono text-[9px] md:text-[10px] uppercase tracking-widest font-bold ${
                      isDarkMode
                        ? "bg-[#141418] border-zinc-700 text-zinc-200 shadow-[2px_2px_0_0_#09090b]"
                        : "bg-[#f6f6f8] border-zinc-800 text-zinc-900 shadow-[2px_2px_0_0_#18181b]"
                    }`}
                  >
                    {(TRANSLATIONS[currentLang] || TRANSLATIONS.en).clickForDetails || "Click for full details"}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Content Container */}
            <div className="flex flex-col gap-4 px-1">
              <div>
                <div className="flex items-center gap-3 mb-2 md:mb-3">
                  <p
                    className={`text-[10px] md:text-xs font-mono uppercase tracking-widest ${
                      isDarkMode ? "text-zinc-500" : "text-zinc-400"
                    }`}
                  >
                    {getProjectLocalizedValue(project, "category", currentLang)}
                  </p>
                  <span
                    className={`h-px flex-1 ${isDarkMode ? "bg-zinc-800" : "bg-zinc-200"}`}
                  />
                </div>
                <h3
                  className={`text-2xl sm:text-3xl md:text-4xl font-light tracking-tighter transition-colors group-hover:text-zinc-500 ${
                    isDarkMode ? "text-zinc-100" : "text-zinc-900"
                  }`}
                >
                  {getProjectLocalizedValue(project, "title", currentLang)}
                </h3>
                {project.updatedAt && (
                  <div className="hidden md:flex items-center gap-1.5 mt-2 md:mt-3 font-mono text-[10px] uppercase tracking-wider">
                    <span className={`w-1.5 h-1.5 rounded-none ${isDarkMode ? "bg-zinc-600" : "bg-zinc-400"}`} />
                    <span className={isDarkMode ? "text-zinc-500" : "text-zinc-400"}>
                      {(TRANSLATIONS[currentLang] || TRANSLATIONS.en).lastUpdated || "Last Updated"}: {formatLastUpdated(project.updatedAt, currentLang)}
                    </span>
                  </div>
                )}
              </div>


            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

// Memoize to prevent any parent triggers from cascading unnecessary calculations downstream
const ProjectCard = React.memo(ProjectCardInner, (prevProps, nextProps) => {
  return (
    prevProps.project.id === nextProps.project.id &&
    prevProps.project.updatedAt === nextProps.project.updatedAt &&
    prevProps.project.stargazersCount === nextProps.project.stargazersCount &&
    prevProps.project.forksCount === nextProps.project.forksCount &&
    prevProps.project.watchersCount === nextProps.project.watchersCount &&
    prevProps.index === nextProps.index &&
    prevProps.isDarkMode === nextProps.isDarkMode &&
    prevProps.isVisible === nextProps.isVisible &&
    prevProps.currentLang === nextProps.currentLang &&
    prevProps.setSelectedProject === nextProps.setSelectedProject &&
    prevProps.setCurrentImageIndex === nextProps.setCurrentImageIndex
  );
});
ProjectCard.displayName = "ProjectCard";

// Minimalist, extremely high-performance static placeholder to prevent layout shifts while keeping DOM/JS overhead at zero offscreen
const PlaceholderProjectCard = ({
  project,
  index,
  isDarkMode,
  currentLang = "en",
}: {
  project: Project;
  index: number;
  isDarkMode: boolean;
  currentLang?: string;
}) => {
  return (
    <div className={`w-full relative pl-0 md:pl-8 ${index % 2 === 1 ? "md:mt-32" : ""}`}>
      {/* Scroll progress marker line placeholder */}
      <div className="hidden md:block absolute left-0 top-2 bottom-2 w-[2px] rounded-none bg-zinc-250 dark:bg-zinc-850/40" />
      
      <div className="flex flex-col gap-4 md:gap-8">
        {/* Image Container Placeholder */}
        <div
          className={`aspect-[4/3] rounded-none overflow-hidden relative ${
            isDarkMode ? "bg-zinc-900/30 border-2 border-zinc-800/50" : "bg-zinc-100/30 border-2 border-zinc-300/60"
          }`}
        >
          <div className="w-full h-full" />
        </div>

        {/* Content Container Placeholder */}
        <div className="flex flex-col gap-4 px-1">
          <div>
            <div className="flex items-center gap-3 mb-2 md:mb-3">
              <p className={`text-[10px] md:text-xs font-mono uppercase tracking-widest ${isDarkMode ? "text-zinc-550" : "text-zinc-400"}`}>
                {getProjectLocalizedValue(project, "category", currentLang)}
              </p>
              <span className={`h-px flex-1 ${isDarkMode ? "bg-zinc-805" : "bg-zinc-205"}`} />
            </div>
            <h3 className={`text-2xl sm:text-3xl md:text-4xl font-light tracking-tighter ${isDarkMode ? "text-zinc-400" : "text-zinc-500"}`}>
              {getProjectLocalizedValue(project, "title", currentLang)}
            </h3>
            {project.updatedAt && (
              <div className="hidden md:flex items-center gap-1.5 mt-2 md:mt-3 font-mono text-[10px] opacity-0 select-none">
                <span className="w-1.5 h-1.5 rounded-none" />
                <span>LAST UPDATED placeholder</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// High-Performance Virtualization Wrapper implementing IntersectionObserver windowing
const VirtualProjectCard = ({
  project,
  index,
  isDarkMode,
  setSelectedProject,
  setCurrentImageIndex,
  currentLang,
}: ProjectCardProps) => {
  const [isVisible, setIsVisible] = useState(false);
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      {
        rootMargin: "100px 0px 100px 0px", // Prefetch 100px above/below viewport for smooth entry while aggressively unmounting offscreen cards
        threshold: 0.01,
      }
    );

    const el = elementRef.current;
    if (el) {
      observer.observe(el);
    }

    return () => {
      if (el) {
        observer.unobserve(el);
      }
    };
  }, []);

  return (
    <div ref={elementRef} className="w-full relative">
      {isVisible ? (
        <ProjectCard
          project={project}
          index={index}
          isDarkMode={isDarkMode}
          setSelectedProject={setSelectedProject}
          setCurrentImageIndex={setCurrentImageIndex}
          isVisible={true}
          currentLang={currentLang}
        />
      ) : (
        <PlaceholderProjectCard
          project={project}
          index={index}
          isDarkMode={isDarkMode}
          currentLang={currentLang}
        />
      )}
    </div>
  );
};

const ABOUT_INTRO_TRANSLATIONS: Record<string, {
  aboutHeadline1: string;
  aboutHeadlineItalic1: string;
  aboutHeadline2: string;
  aboutHeadlineItalic2: string;
  aboutHeadline3: string;
  aboutBio: string;
}> = {
  en: {
    aboutHeadline1: "Crafting delightful digital spaces with ",
    aboutHeadlineItalic1: "beautiful designs",
    aboutHeadline2: " and playful code. I build interfaces that feel effortless to ",
    aboutHeadlineItalic2: "experience.",
    aboutHeadline3: " ",
    aboutBio: "I'm Rafael Abad, a fresh graduate exploring the sweet spot between frontend design and interactive development. While I don't quite consider myself a full-stack developer just yet, my passion lies in creating visual layouts, polished typography, and smooth transitions that make digital spaces a pleasure to explore."
  }
};

const TRANSLATIONS: Record<string, Record<string, string>> = {
  en: {
    home: "home",
    about: "about",
    works: "works",
    experiences: "experiences",
    letsTalk: "Contact",
    heroLine1: "I build digital experiences that combine",
    heroLine2: "aesthetic purity",
    heroLine3: "with rigorous functional engineering.",
    heroDesc: "Focused on the intersections of motion design, typographic systems, and advanced interaction models to craft products that do more than just solve problems—they leave a lasting impression. I am passionate about creating interfaces that bring joy to the end-users.",
    testimonialsTitle: "Testimonials",
    status: "Status",
    acceptingProjects: "Accepting Projects",
    close: "Close",
    letsBuild: "Let's build",
    together: "together.",
    skipFormalities: "Skip the formalities.",
    tellMeWhat: "Tell me what you're building, what's broken, or what you want to achieve.",
    directConnection: "Direct Connection",
    copied: "Copied",
    inquirySuccess: "Inquiry draft created! Check your email.",
    readyToPaste: "Ready to paste",
    fullName: "Full Name",
    emailAddress: "Email Address",
    projectDetails: "Project Details",
    sendInquiry: "Send Inquiry",
    placeholderName: "John Doe",
    placeholderEmail: "hello@example.com",
    placeholderProject: "Tell me about your project...",
    viewFullCV: "View Resume",
    availableForWork: "AVAILABLE FOR NEW OPPORTUNITIES",
    allRightsReserved: "Rafael Abad. All Rights Reserved.",
    languageChangedTo: "Language changed to ",
    quickLinks: "Quick Links / Categories",
    cvTitle: "Curriculum Vitae",
    downloadPdf: "Download PDF",
    seniorProductDesigner: "Senior Product Designer",
    globalRemote: "Global Remote",
    portfolioResumeSub: "Specializing in the intersection of motion design, typographic systems, and advanced interaction models to craft digital products that leave a lasting impression.",
    professionalExperience: "IT Academic Curriculum",
    education: "Education",
    achievements: "Certifications",
    achievementsDesc: "Professional industry credentials validating masteries in systems, clouds, and routing defenses.",
    designAndHuman: "B.S. in Information Technology",
    academyOfArt: "Bachelor of Science in Information Technology",
    ach1: "TESDA CSS NC II & Cisco Networking Academy — Credentialed in PC maintenance, network configurations, Cisco Packet Tracer diagnostics, and cyber security operations.",
    ach2: "Database Systems & Design — Robust knowledge of PostgreSQL schemas, complex relational networks, and security-hardened systems administration.",
    cvFooterText: "Created for Academic & Technical Excellence",
    backToWorks: "Back to Works",
    clickForDetails: "Click for full details",
    technologiesUsed: "Technologies Used",
    projectLinks: "Project Links",
    liveWebsite: "Live Website",
    readCaseStudy: "Read Case Study",
    previousWork: "Previous Work",
    nextWork: "Next Work",
    selected: "Selected",
    worksTitle: "Works",
    professional: "Academic",
    timeline: "Timeline",
    timelineDesc: "A chronological overview of my structural study paths, combining system engineering with cloud and database deployments.",
    exp1_year: "2022 — 2026",
    exp1_role: "B.S. in Information Technology",
    exp1_company: "Holy Trinity College of General Santos City",
    exp1_desc: "Successfully graduated with a Bachelor of Science in Information Technology. Focused on enterprise software systems, data network design, advanced computer programming, and full-stack system architecture. Acquired core competencies in designing, developing, deploying, and maintaining secure database models and robust interactive terminal applications.",
    exp2_year: "486 Hours",
    exp2_role: "IT / Systems Development Intern",
    exp2_company: "LGU-Gensan (City Mayor's Office - ICTD)",
    exp2_desc: "Completed a comprehensive 486-hour internship within the Information and Communications Technology Division (ICTD). Contributed to localized systems development, network troubleshooting, and database maintenance to streamline public service applications and municipal IT operations.",
    exp3_year: "",
    exp3_role: "",
    exp3_company: "",
    exp3_desc: "",
    themeLabel: "Theme",
    cyan: "Cyan",
    emerald: "Emerald",
    daisy: "Daisy",
    violet: "Violet",
    rose: "Rose",
    silver: "Silver",
    rainbow: "Spectrum (RGB)",
    lastUpdated: "Last Updated",
    navMenu: "Navigation Menu",
    homeMenuDesc: "Start & Cosmic Space",
    aboutMenuDesc: "Biography & Core Principles",
    worksMenuDesc: "Curated Design Cases",
    experiencesMenuDesc: "Career & Milestones",
    featured: "Featured",
    allProjects: "All Projects",
    syncing: "Syncing...",
    syncProjects: "Sync Projects",
    curatedShowcasesActive: "Curated Showcases Active",
    synchronizedWithGithub: "synchronized with github",
    repos: "repos",
    professionalTitle: "Professional",
    proj1_title: "Cemcdo Tourism",
    proj1_category: "Blade Repo",
    proj1_desc: "An immersive digital tourism portal and localized guide system designed to highlight cultural heritage, local attractions, and travel points of interest. Formulated with fluid scroll micro-animations, multi-category search indices, and modern UX flows that drive community and local business engagements.",
    proj2_title: "GenSantos Portal",
    proj2_category: "Municipal Portal",
    proj2_desc: "A comprehensive municipal web platform and public information hub built for the city of General Santos. Integrates regional services, community registrations, and civic newsboards using an eye-safe, high-contrast dashboard system built for speed and seamless interactions.",
    proj3_title: "ABTC Capstone",
    proj3_category: "Full-Stack Dashboard System",
    proj3_desc: "Our premier engineering capstone and control system built to manage complex diagnostics, academic evaluations, and secure data pipelines. Designed with rich canvas trackers, micro-charts and interactive stats layouts to convert legacy spreadsheets into a unified workspace.",
    proj4_title: "Portfolio",
    proj4_category: "Interactive Portfolio Experience",
    proj4_desc: "A crafted interactive developer portfolio combining aesthetic purity with rigorous functional engineering. Features real-time theme customization, advanced language selection, smooth fluid layout transitions, and high-performance interactive graphic showcases.",
    errNameRequired: "I'll need your name to know who I'm talking to.",
    errNameShort: "That's a bit short for a name, isn't it?",
    errEmailRequired: "Please provide an email so I can get back to you.",
    errEmailInvalid: "This doesn't look like a valid email address.",
    errMessageRequired: "The message field is empty. What's on your mind?",
    errMessageShort: "Could you provide a bit more detail? (Min. 10 chars)",
    emailCopied: "Email copied!",
    mailSubject: "New Inquiry from",
    cookiePolicyTitle: "Cookie Policy",
    cookiePolicyDesc: "This site uses local storage (cookies) to remember your preferences and ensure a seamless, high-quality experience.",
    cookieAccept: "Accept",
    cookieRefuse: "Refuse",
    attachVinyl: "Attach vinyl disc to play",
    newJeansSong: "NewJeans is 5",
  },
};


const FOOTER_THEMES = [
  { id: "cyan", rgb: [6, 182, 212] as [number, number, number], hex: "#06b6d4" },
  { id: "emerald", rgb: [16, 185, 129] as [number, number, number], hex: "#10b981" },
  { id: "daisy", rgb: [250, 204, 21] as [number, number, number], hex: "#facc15" },
  { id: "violet", rgb: [168, 85, 247] as [number, number, number], hex: "#a855f7" },
  { id: "rose", rgb: [236, 72, 153] as [number, number, number], hex: "#ec4899" },
  { id: "silver", rgb: [148, 163, 184] as [number, number, number], hex: "#94a3b8" }
];

const BLOOD_MOON_THEME = {
  id: "blood-moon",
  rgb: [220, 38, 38] as [number, number, number],
  hex: "#dc2626",
};

const getProjectLocalizedValue = (
  project: any,
  property: "title" | "category" | "description",
  currentLang: string,
) => {
  if (!project) return "";
  const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
  if (project.id >= 1 && project.id <= 4) {
    if (property === "title") {
      return dict[`proj${project.id}_title`] || project.title;
    }
    if (property === "category") {
      return dict[`proj${project.id}_category`] || project.category;
    }
    if (property === "description") {
      return dict[`proj${project.id}_desc`] || project.description;
    }
  }
  return project[property] || "";
};

export default function App() {
  const [isMobilePortraitOpen, setIsMobilePortraitOpen] = useState(false);
  const [isPortraitHovered, setIsPortraitHovered] = useState(false);

  // Programmatically clear old asset caches on update
  useEffect(() => {
    const CURRENT_VERSION = "2.1";
    try {
      const storedVersion = localStorage.getItem("app_version");
      if (storedVersion !== CURRENT_VERSION) {
        localStorage.setItem("app_version", CURRENT_VERSION);
        if ("caches" in window) {
          caches.keys().then((names) => {
            names.forEach((name) => {
              caches.delete(name);
            });
          });
        }
        window.location.reload();
      }
    } catch (e) {
      console.warn("Failed to process cache busting:", e);
    }
  }, []);

  const BLOOD_MOON_RARE_CHANCE = 0.08;

  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem("isDarkMode");
    return saved !== null ? JSON.parse(saved) : true;
  });

  const [alwaysBloodMoon, setAlwaysBloodMoon] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem("alwaysBloodMoon");
      return saved !== null ? Boolean(JSON.parse(saved)) : false;
    } catch {
      return false;
    }
  });

  const [isRareBloodMoon, setIsRareBloodMoon] = useState<boolean>(
    () => Math.random() < BLOOD_MOON_RARE_CHANCE
  );

  useEffect(() => {
    try {
      localStorage.setItem("alwaysBloodMoon", JSON.stringify(alwaysBloodMoon));
    } catch {
      // Ignored
    }
  }, [alwaysBloodMoon]);

  const toggleAlwaysBloodMoon = useCallback(() => {
    setAlwaysBloodMoon((prev) => !prev);
  }, []);

  useEffect(() => {
    localStorage.setItem("isDarkMode", JSON.stringify(isDarkMode));
    document.documentElement.classList.toggle("dark", isDarkMode);
  }, [isDarkMode]);

  const [footerThemeId, setFooterThemeId] = useState<string>(() => {
    try {
      return localStorage.getItem("footerThemeId") || "cyan";
    } catch {
      return "cyan";
    }
  });
  const [hoveredThemeId, setHoveredThemeId] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem("footerThemeId", footerThemeId);
    } catch {
      // Ignored
    }
  }, [footerThemeId]);

  const isBloodMoonActive = isDarkMode && (alwaysBloodMoon || isRareBloodMoon);
  const baseTheme = FOOTER_THEMES.find(t => t.id === footerThemeId) || FOOTER_THEMES[0];
  const activeTheme = isBloodMoonActive ? BLOOD_MOON_THEME : baseTheme;

  // Theme styling effect that writes directly to document root CSS properties
  useEffect(() => {
    document.documentElement.style.setProperty("--theme-color-rgb", `${activeTheme.rgb[0]},${activeTheme.rgb[1]},${activeTheme.rgb[2]}`);
    document.documentElement.style.setProperty("--theme-color-hex", activeTheme.hex);
    document.documentElement.setAttribute("data-blood-moon", isBloodMoonActive ? "true" : "false");
  }, [activeTheme, isBloodMoonActive]);

  const [isHoveringFooterEmail, setIsHoveringFooterEmail] = useState(false);

  const [themeCurtainPhase, setThemeCurtainPhase] = useState<"idle" | "incoming" | "revealing">("idle");
  const [themeCurtainColorMode, setThemeCurtainColorMode] = useState<"dark" | "light">("dark");
  const [themeRippleOrigin, setThemeRippleOrigin] = useState<{ x: number; y: number }>({ x: window.innerWidth - 80, y: 80 });

  const toggleTheme = (e?: React.MouseEvent) => {
    if (themeCurtainPhase !== "idle" || scrollCurtainPhase !== "idle" || contactCurtainPhase !== "idle") return;

    if (e && e.clientX && e.clientY) {
      setThemeRippleOrigin({ x: e.clientX, y: e.clientY });
    } else {
      setThemeRippleOrigin({ x: window.innerWidth / 2, y: window.innerHeight / 2 });
    }

    const targetTheme = isDarkMode ? "light" : "dark";
    setThemeCurtainColorMode(targetTheme);
    setThemeCurtainPhase("incoming");

    setTimeout(() => {
      const nextIsDark = !isDarkMode;
      setIsDarkMode(nextIsDark);
      setIsRareBloodMoon(nextIsDark ? Math.random() < BLOOD_MOON_RARE_CHANCE : false);
      setThemeCurtainPhase("revealing");

      setTimeout(() => {
        setThemeCurtainPhase("idle");
      }, 900);
    }, 450);
  };

  const renderThemeSwatches = (isMobile: boolean) => {
    return (
      <div 
        className={`mt-4 md:mt-6 flex flex-col gap-2 relative footer-theme-selector ${isMobile ? "flex md:hidden" : "hidden md:flex"}`}
      >
        <div className={`flex ${isMobile ? "flex-col items-start gap-4" : "flex-row items-center gap-3"} mt-1 pointer-events-auto`}>
          {FOOTER_THEMES.map((theme) => {
            const isSelected = theme.id === footerThemeId;
            const targetColor = theme.hex;

            return (
              <button
                aria-label={`Select ${theme.id} theme`}
                onMouseEnter={isMobile ? undefined : () => setHoveredThemeId(theme.id)}
                onMouseLeave={isMobile ? undefined : () => setHoveredThemeId(null)}
                key={theme.id}
                type="button"
                onClick={() => {
                  setFooterThemeId(theme.id);
                }}
                className="relative flex items-center justify-center w-6 h-6 focus:outline-none cursor-pointer group"
                title={TRANSLATIONS[currentLang][theme.id]}
              >
                {/* Active Outer Accent Pixel Square Frame */}
                {isSelected && (
                  <motion.span
                    layoutId={isMobile ? "activeThemeRingMobile" : "activeThemeRingDesktop"}
                    className="absolute inset-0 rounded-none border-2"
                    style={{ 
                      borderColor: targetColor,
                      boxShadow: `0 0 8px ${targetColor}55`
                    }}
                    transition={{ type: "spring", stiffness: 350, damping: 25 }}
                  />
                )}
                
                {/* Color Swatch Pixel Square with micro-interactions */}
                <motion.span 
                  className={`w-3 h-3 rounded-none border border-black/40 transition-shadow duration-300 ${isDarkMode ? "group-hover:shadow-[0_0_8px_rgba(255,255,255,0.45)]" : "group-hover:shadow-[0_0_8px_rgba(0,0,0,0.2)]"}`}
                  style={{ 
                    backgroundColor: theme.hex,
                  }}
                  whileHover={{ scale: 1.25 }}
                  whileTap={{ scale: 0.9 }}
                />
              </button>
            );
          })}
        </div>
        
      </div>
    );
  };

  const [currentPath, setCurrentPath] = useState(() => window.location.pathname);

  // Canonical mapping of clean path segment to section ID
  const SECTION_ID_MAP = useMemo<Record<string, string>>(() => ({
    "home": "home",
    "about": "about",
    "experiences": "about",
    "experience": "about",
    "works": "works",
    "work": "works",
    "contact": "contact"
  }), []);

  // Helper to resolve clean section name from a path, correctly stripping leading/trailing slashes
  const getSectionFromPath = useCallback((path: string): string | null => {
    try {
      let cleaned = decodeURIComponent(path).trim().toLowerCase();
      cleaned = cleaned.replace(/^\/+/, "").replace(/\/+$/, "");
      if (cleaned === "") return "home";
      return SECTION_ID_MAP[cleaned] || null;
    } catch {
      let cleaned = path.trim().toLowerCase();
      cleaned = cleaned.replace(/^\/+/, "").replace(/\/+$/, "");
      if (cleaned === "") return "home";
      return SECTION_ID_MAP[cleaned] || null;
    }
  }, [SECTION_ID_MAP]);

  const [isVinylDragging, setIsVinylDragging] = useState<boolean>(false);
  const [isMusicPlayerDocked, setIsMusicPlayerDocked] = useState<boolean>(() => {
    try {
      const consent = localStorage.getItem("cookieConsent");
      const storage = consent === "true" ? localStorage : sessionStorage;
      const val = storage.getItem("musicPlayerDocked");
      if (val !== null) return val === "true";
      return true;
    } catch {
      return true;
    }
  });

  const [isVinylAttached, setIsVinylAttached] = useState<boolean>(() => {
    try {
      const consent = localStorage.getItem("cookieConsent");
      const storage = consent === "true" ? localStorage : sessionStorage;
      const val = storage.getItem("vinylAttached");
      if (val !== null) return val === "true";
      return false;
    } catch {
      return false;
    }
  });

  const [isMusicPlaying, setIsMusicPlaying] = useState<boolean>(isVinylAttached);

  const setVinylAttachedPersisted = (attached: boolean) => {
    isVinylAttachedRef.current = attached;
    setIsVinylAttached(attached);
    
    // Sync music player play/pause state
    if (musicPlayerRef.current) {
      if (attached && isMusicPlayerDockedRef.current) {
        musicPlayerRef.current.setIsPlaying(true);
      } else {
        musicPlayerRef.current.setIsPlaying(false);
      }
    }

    try {
      const consent = localStorage.getItem("cookieConsent");
      const storage = consent === "true" ? localStorage : sessionStorage;
      if (attached) {
        storage.setItem("vinylAttached", "true");
      } else {
        storage.removeItem("vinylAttached");
      }
    } catch {
      // safe fallback
    }
  };

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    let canonical = document.getElementById("canonical-url") as HTMLLinkElement;
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.id = "canonical-url";
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    // Clean current path from trailing slashes if nested to maintain standard SEO conventions
    const formattedPath = currentPath === "/" ? "" : currentPath.endsWith("/") ? currentPath.slice(0, -1) : currentPath;
    canonical.setAttribute("href", `https://rafaelworks.vercel.app${formattedPath || "/"}`);
  }, [currentPath]);

  const LANGUAGES = [
    { code: "en", name: "English", enName: "English", initial: "EN" },
  ];
  
  const [currentLang] = useState("en");

  const [isCompactMenuOpen, setIsCompactMenuOpen] = useState(false);
  const [isCurvedMenuOpen, setIsCurvedMenuOpen] = useState(false);
  const [menuButtonHasHighZ, setMenuButtonHasHighZ] = useState(false);

  useEffect(() => {
    let timer: NodeJS.Timeout | undefined;
    if (isCurvedMenuOpen) {
      setMenuButtonHasHighZ(true);
    } else {
      timer = setTimeout(() => {
        setMenuButtonHasHighZ(false);
      }, 800);
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [isCurvedMenuOpen]);
  const handleLangChange = () => {};

  const [isScrolled, setIsScrolled] = useState(false);
  const [isFooterLanded, setIsFooterLanded] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [showCookieConsent, setShowCookieConsent] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isProjectModalActive, setIsProjectModalActive] = useState(false);
  const projectModalRef = useRef<HTMLDivElement | null>(null);
  const projectRightContentRef = useRef<HTMLDivElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const isFirstRouteRef = useRef(true);

  // Subtle haptic feedback whenever the active section changes
  const prevActiveSectionRef = useRef("home");
  useEffect(() => {
    if (activeSection !== prevActiveSectionRef.current) {
      if (typeof navigator !== "undefined" && navigator.vibrate) {
        try {
          // 8ms is extremely subtle and pleasant, giving a heavy section snap physical feeling
          navigator.vibrate(8);
        } catch (err) {
          console.warn("Haptic feedback not supported or blocked: ", err);
        }
      }
      prevActiveSectionRef.current = activeSection;
    }
  }, [activeSection]);



  const [featuredProjects, setFeaturedProjects] = useState<Project[]>(PROJECTS);
  const [projects, setProjects] = useState<Project[]>(PROJECTS);
  const [showcaseMode, setShowcaseMode] = useState<"featured" | "github">(() => {
    try {
      return (localStorage.getItem("portfolio_showcase_mode") as any) || "featured";
    } catch {
      return "featured";
    }
  });
  const [githubUsername, setGithubUsername] = useState("saaikii");
  const [isFetchingGitHub, setIsFetchingGitHub] = useState(false);
  const [githubError, setGithubError] = useState<string | null>(null);
  const [isGitHubPlaceholder, setIsGitHubPlaceholder] = useState(false);

  // Arcade Game Over Modal state (90s inactivity or 3 consecutive failed actions)
  const INACTIVITY_GAME_OVER_MS = 90_000;
  const MAX_FAILED_STREAK = 3;
  const [isGameOverOpen, setIsGameOverOpen] = useState(false);
  const [gameOverReason, setGameOverReason] = useState<GameOverReason>("inactivity");
  const [gameOverDetail, setGameOverDetail] = useState("");
  const [failedActionStreak, setFailedActionStreak] = useState(0);
  const failedStreakRef = useRef(0);

  const resetFailedStreak = useCallback(() => {
    failedStreakRef.current = 0;
    setFailedActionStreak(0);
  }, []);

  const recordFailedAction = useCallback(
    (detailMsg: string) => {
      if (isGameOverOpen) return;
      const nextStreak = failedStreakRef.current + 1;
      failedStreakRef.current = nextStreak;
      setFailedActionStreak(nextStreak);
      if (nextStreak >= MAX_FAILED_STREAK) {
        setGameOverReason("failures");
        setGameOverDetail(detailMsg);
        setIsGameOverOpen(true);
      }
    },
    [isGameOverOpen]
  );

  // Eradicate any old legacy local storage cached usernames (typos or falbacks) on mount
  useEffect(() => {
    try {
      localStorage.removeItem("portfolio_github_username");
    } catch (e) {}
  }, []);

  const fetchGitHubProjects = async (
    usernameToFetch: string,
    options: { userInitiated?: boolean } = {}
  ) => {
    const target = usernameToFetch.trim();
    const timestamp = Date.now();
    const queryUrl = target 
      ? `/api/github-projects?username=${encodeURIComponent(target)}&_t=${timestamp}` 
      : `/api/github-projects?_t=${timestamp}`;

    setIsFetchingGitHub(true);
    setGithubError(null);
    setIsGitHubPlaceholder(false);
    try {
      const res = await fetch(queryUrl);
      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        throw new Error(`The server returned an unexpected response (Status: ${res.status}). The application might be compiling or restarting.`);
      }
      
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `Failed to fetch (Status: ${res.status})`);
      }
      if (!data.projects || data.projects.length === 0) {
        throw new Error("No repositories found.");
      }

      // Sync fetched GitHub repos to hydrate featured projects real dates and stats
      let enrichedGithubProjects = data.projects || [];
      if (data.projects && data.projects.length > 0) {
        setFeaturedProjects((prevFeatured) => {
          return prevFeatured.map((featured) => {
            const match = data.projects.find((repo: any) => isProjectMatch(featured, repo));
            if (match) {
              console.log(`[GitHub Sync] Found matching live repo for "${featured.title}" (${match.fullName}). Updating date to: ${match.updatedAt}`);
              return {
                ...featured,
                updatedAt: match.updatedAt || featured.updatedAt,
                stargazersCount: match.stargazersCount !== undefined ? match.stargazersCount : featured.stargazersCount,
                forksCount: match.forksCount !== undefined ? match.forksCount : featured.forksCount,
                watchersCount: match.watchersCount !== undefined ? match.watchersCount : featured.watchersCount,
                languageStats: match.languageStats && Object.keys(match.languageStats).length > 0 ? match.languageStats : featured.languageStats,
              };
            }
            return featured;
          });
        });

        // Enrich the GitHub projects list with local curated information (images, categories, descriptions) for consistency
        enrichedGithubProjects = data.projects.map((repo: any) => {
          const matchedCurated = PROJECTS.find((curated) => isProjectMatch(curated, repo));
          if (matchedCurated) {
            return {
              ...repo,
              title: matchedCurated.title,
              category: matchedCurated.category,
              image: matchedCurated.image,
              images: matchedCurated.images,
              description: matchedCurated.description,
              technologies: matchedCurated.technologies || repo.technologies,
              tags: matchedCurated.tags || repo.tags,
              liveDemoUrl: matchedCurated.liveDemoUrl || repo.liveDemoUrl,
            };
          }
          return {
            ...repo,
            image: "", // Clear Unsplash fallback images for generic GitHub repositories
            images: [],
          };
        });
      }

      if (showcaseMode === "github") {
        setProjects(enrichedGithubProjects);
      }
      
      setIsGitHubPlaceholder(!!data.isPlaceholder);
      
      const resolvedUser = data.username || target;
      if (resolvedUser) {
        setGithubUsername(resolvedUser);
      }
      if (options.userInitiated) {
        resetFailedStreak();
      }
    } catch (err: any) {
      console.error("Error fetching repos:", err);
      setGithubError(err.message || "Failed to load GitHub repositories.");
      setGithubUsername("saaikii");
      setIsGitHubPlaceholder(false);
      if (options.userInitiated) {
        recordFailedAction("GitHub showcase sync failed three times in a row.");
      }
    } finally {
      setIsFetchingGitHub(false);
    }
  };

  useEffect(() => {
    try {
      localStorage.setItem("portfolio_showcase_mode", showcaseMode);
    } catch (e) {
      // safe fallback
    }
    const activeUser = (!githubUsername || githubUsername === "alyanarafael") ? "saaikii" : githubUsername;
    fetchGitHubProjects(activeUser);
  }, [showcaseMode]);

  useEffect(() => {
    if (showcaseMode === "featured") {
      setProjects(featuredProjects);
    }
  }, [featuredProjects, showcaseMode]);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    if (selectedProject) {
      setCurrentImageIndex(0);
      
      const resetScroll = () => {
        if (projectModalRef.current) {
          projectModalRef.current.scrollTop = 0;
        }
        if (projectRightContentRef.current) {
          projectRightContentRef.current.scrollTop = 0;
        }
      };
      
      resetScroll();
      
      const intervals = [0, 10, 30, 50, 100, 150, 200, 300, 400, 600, 800, 1000];
      const timers = intervals.map(delay => setTimeout(resetScroll, delay));
      
      return () => {
        timers.forEach(clearTimeout);
      };
    }
  }, [selectedProject]);
  const thumbnailContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (thumbnailContainerRef.current) {
      const activeElement = thumbnailContainerRef.current.children[currentImageIndex] as HTMLElement;
      if (activeElement) {
        activeElement.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
          inline: "center",
        });
      }
    }
  }, [currentImageIndex]);

  const mediaItems = useMemo(() => {
    if (!selectedProject) return [];
    const items: { type: "image"; url: string }[] = [];
    if (selectedProject.images && selectedProject.images.length > 0) {
      selectedProject.images.forEach((img) => {
        items.push({ type: "image", url: img });
      });
    } else if (selectedProject.image) {
      items.push({ type: "image", url: selectedProject.image });
    }
    return items;
  }, [selectedProject]);

  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;

    const dx = touchEndX - touchStartX.current;
    const dy = touchEndY - touchStartY.current;

    // Minimum distance threshold of 50px
    // Must be primarily a horizontal swipe to ignore general scrolling up/down
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      if (dx > 0) {
        handlePrevProject();
      } else {
        handleNextProject();
      }
    }

    touchStartX.current = null;
    touchStartY.current = null;
  };

  const handlePrevProject = () => {
    if (!selectedProject) return;
    const currentIndex = projects.findIndex((p) => p.id === selectedProject.id);
    if (currentIndex !== -1) {
      const prevIndex =
        currentIndex === 0 ? projects.length - 1 : currentIndex - 1;
      setCurrentImageIndex(0);
      setSelectedProject(projects[prevIndex]);
    }
  };

  const handleNextProject = () => {
    if (!selectedProject) return;
    const currentIndex = projects.findIndex((p) => p.id === selectedProject.id);
    if (currentIndex !== -1) {
      const nextIndex =
        currentIndex === projects.length - 1 ? 0 : currentIndex + 1;
      setCurrentImageIndex(0);
      setSelectedProject(projects[nextIndex]);
    }
  };
  const isAudit = isCrawlerOrAuditBot();
  const [isAppLoading, setIsAppLoading] = useState(false);
  const [scrollCurtainPhase, setScrollCurtainPhase] = useState<"idle" | "incoming" | "revealing">("idle");
  const [progress, setProgress] = useState(100);
  const [isResumeOpen, setIsResumeOpen] = useState(false);

  const [startMainAnimations, setStartMainAnimations] = useState(true);
  const [isMobileDevice, setIsMobileDevice] = useState(false);
  const [isHeroAnimating, setIsHeroAnimating] = useState(true);

  const handleHeroAnimComplete = useCallback(() => {
    setIsHeroAnimating(false);
  }, []);

  const isAnyModalOpenRef = useRef(false);

  useEffect(() => {
    // Only preload assets after the initial loader completes, keeping the opening experience silky smooth
    if (isAppLoading) return;
    const cancelPreload = startSequentialPreload();
    return () => cancelPreload();
  }, [isAppLoading]);

  useEffect(() => {
    // Check local storage for consent
    const consent = localStorage.getItem("cookieConsent");
    if (!consent && !isAppLoading) {
      // Delay slightly after loading so it doesn't appear immediately
      const timer = setTimeout(() => setShowCookieConsent(true), 1500);
      return () => clearTimeout(timer);
    }
  }, [isAppLoading]);

  useEffect(() => {
    const handleResize = () => {
      setIsMobileDevice(window.innerWidth < 768 || "ontouchstart" in window);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    // Only trigger main animations if loader is done or skipped
    if (!isAppLoading && !startMainAnimations) {
      setStartMainAnimations(true);
    }
  }, [isAppLoading, startMainAnimations]);

  const lastRoutedPathRef = useRef("");
  const isScrollingToTopRef = useRef(false);

  useEffect(() => {
    if (progress < 100) return;

    // Resolve clean section from current path
    const section = getSectionFromPath(currentPath);

    if (section === null) {
      // Non-existent path -> Fallback/redirect to "/"
      window.history.replaceState(null, "", "/");
      setCurrentPath("/");
      return;
    }

    // Determine the clean canonical path for the recognized section
    const canonicalPath = section === "home" ? "/" : `/${section}`;

    // Update the browser URL to the canonical format if it differs
    if (window.location.pathname !== canonicalPath) {
      window.history.replaceState(null, "", canonicalPath);
      if (currentPath !== canonicalPath) {
        setCurrentPath(canonicalPath);
        return; // Allow the state change to trigger on the next effect execution
      }
    }

    if (lastRoutedPathRef.current === canonicalPath) return;
    lastRoutedPathRef.current = canonicalPath;

    // Use a small timeout to guarantee the DOM elements are fully mounted and sized
    // when moving from /resume (404) or initial load to a section.
    const timer = setTimeout(() => {
      const isFirst = isFirstRouteRef.current;
      if (isFirst) {
        isFirstRouteRef.current = false;
      }

      if (section === "home") {
        if (window.scrollY > 50) {
          // Always play the elegant curtain reveal transition when returning to home from another section
          performScroll("home", true);
        } else {
          isFirstRouteRef.current = false;
        }
      } else if (section === "about") {
        performScroll("about", isFirst);
      } else if (section === "experiences") {
        performScroll("about", isFirst);
      } else if (section === "works") {
        performScroll("works", isFirst);
      } else if (section === "contact") {
        handleContactAction();
      }
    }, 120);

    return () => clearTimeout(timer);
  }, [currentPath, progress, getSectionFromPath]);



  // Loader progress is driven reactively by Tiles loader now

  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [isContactSubmitting, setIsContactSubmitting] = useState(false);
  const [contactSubmitSuccess, setContactSubmitSuccess] = useState(false);
  const [contactSubmitError, setContactSubmitError] = useState("");
  const [successCountdown, setSuccessCountdown] = useState(4);
  const [contactFormShake, setContactFormShake] = useState(false);

  isAnyModalOpenRef.current =
    isProjectModalActive || isResumeOpen || isContactModalOpen || isGameOverOpen || isAppLoading;

  // Extended inactivity monitor (90s with zero pointer, touch, scroll, or key activity)
  useEffect(() => {
    if (isAppLoading || isHeroAnimating || isGameOverOpen || isAudit) return;

    let idleTimer: number | null = null;

    const armTimer = () => {
      if (idleTimer !== null) window.clearTimeout(idleTimer);
      if (typeof document !== "undefined" && document.hidden) return;
      idleTimer = window.setTimeout(() => {
        setGameOverReason("inactivity");
        setGameOverDetail("No player activity was detected for 90 seconds.");
        setIsGameOverOpen(true);
      }, INACTIVITY_GAME_OVER_MS);
    };

    const handleActivity = () => {
      armTimer();
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (idleTimer !== null) {
          window.clearTimeout(idleTimer);
          idleTimer = null;
        }
      } else {
        armTimer();
      }
    };

    armTimer();
    const events: (keyof WindowEventMap)[] = [
      "mousemove",
      "mousedown",
      "pointerdown",
      "keydown",
      "wheel",
      "touchstart",
      "scroll",
    ];
    events.forEach((ev) => window.addEventListener(ev, handleActivity, { passive: true }));
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      if (idleTimer !== null) window.clearTimeout(idleTimer);
      events.forEach((ev) => window.removeEventListener(ev, handleActivity));
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [isAppLoading, isHeroAnimating, isGameOverOpen, isAudit]);

  const handleGameOverContinue = useCallback(() => {
    setIsGameOverOpen(false);
    resetFailedStreak();
  }, [resetFailedStreak]);

  const handleGameOverRestart = useCallback(() => {
    setIsGameOverOpen(false);
    resetFailedStreak();
    setSelectedProject(null);
    setIsResumeOpen(false);
    setIsContactModalOpen(false);
    setContactSubmitError("");
    setContactFormErrors({});
    window.setTimeout(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
      lenisRef.current?.scrollTo(0);
    }, 60);
  }, [resetFailedStreak]);

  useEffect(() => {
    if (!contactSubmitSuccess) return;
    setSuccessCountdown(4);
    
    const interval = setInterval(() => {
      setSuccessCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setContactSubmitSuccess(false);
          return 4;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [contactSubmitSuccess]);
  const [contactFormErrors, setContactFormErrors] = useState<{
    name?: string;
    email?: string;
    message?: string;
  }>({});
  const [contactFormTouched, setContactFormTouched] = useState<{
    name?: boolean;
    email?: boolean;
    message?: boolean;
  }>({});
  const [contactFormData, setContactFormData] = useState(() => {
    try {
      const saved = localStorage.getItem("portfolio_contact_draft");
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          name: parsed.name || "",
          email: parsed.email || "",
          message: parsed.message || "",
          websiteUrl: "",
        };
      }
    } catch (e) {
      console.error("Failed to load contact draft", e);
    }
    return {
      name: "",
      email: "",
      message: "",
      websiteUrl: "",
    };
  });
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const renderFieldStatusIcon = (fieldName: "name" | "email" | "message") => {
    const isTouched = contactFormTouched[fieldName];
    const error = contactFormErrors[fieldName];
    const value = contactFormData[fieldName];
    const hasValue = typeof value === "string" && value.trim() !== "";

    if (!isTouched) return null;

    return (
      <AnimatePresence mode="wait">
        {error ? (
          <motion.div
            key="error"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute right-3.5 top-[18px] sm:top-[20px] text-rose-500 flex items-center justify-center pointer-events-none z-10"
          >
            <AlertCircle size={16} />
          </motion.div>
        ) : hasValue ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute right-3.5 top-[18px] sm:top-[20px] flex items-center justify-center pointer-events-none z-10"
            style={{ color: "var(--theme-color-hex, " + activeTheme.hex + ")" }}
          >
            <Check size={16} className="stroke-[3]" />
          </motion.div>
        ) : null}
      </AnimatePresence>
    );
  };
  const [isEmailCopied, setIsEmailCopied] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const toastTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const contactNameInputRef = useRef<HTMLInputElement>(null);

  const scrollPositionRef = useRef<number>(0);

  useEffect(() => {
    if (isContactModalOpen) {
      const timer = setTimeout(() => {
        if (contactNameInputRef.current) {
          contactNameInputRef.current.focus({ preventScroll: true });
        }
      }, 850);
      return () => clearTimeout(timer);
    }
  }, [isContactModalOpen]);

  useEffect(() => {
    return () => {
      if (toastTimeoutRef.current) {
        clearTimeout(toastTimeoutRef.current);
      }
    };
  }, []);

  // Autosave contact form draft to localStorage
  useEffect(() => {
    try {
      const draft = {
        name: contactFormData.name,
        email: contactFormData.email,
        message: contactFormData.message,
      };
      if (draft.name || draft.email || draft.message) {
        localStorage.setItem("portfolio_contact_draft", JSON.stringify(draft));
      } else {
        localStorage.removeItem("portfolio_contact_draft");
      }
    } catch (e) {
      console.error("Failed to save draft", e);
    }
  }, [contactFormData.name, contactFormData.email, contactFormData.message]);

  const handleClearDraft = () => {
    setContactFormData({ name: "", email: "", message: "", websiteUrl: "" });
    setContactFormErrors({});
    setContactFormTouched({});
    try {
      localStorage.removeItem("portfolio_contact_draft");
    } catch (e) {
      console.error("Failed to clear contact draft", e);
    }
  };

  const [contactCurtainPhase, setContactCurtainPhase] = useState<"idle" | "incoming" | "revealing">("idle");
  const [contactCurtainColorMode, setContactCurtainColorMode] = useState<"dark" | "light">("dark");

  const handleContactAction = () => {
    if (contactCurtainPhase !== "idle" || themeCurtainPhase !== "idle" || scrollCurtainPhase !== "idle") return;

    setContactFormErrors({});
    setContactFormTouched({});
    
    // Load from localStorage if present
    try {
      const saved = localStorage.getItem("portfolio_contact_draft");
      if (saved) {
        const parsed = JSON.parse(saved);
        setContactFormData({
          name: parsed.name || "",
          email: parsed.email || "",
          message: parsed.message || "",
          websiteUrl: "",
        });
      } else {
        setContactFormData({ name: "", email: "", message: "", websiteUrl: "" });
      }
    } catch (e) {
      setContactFormData({ name: "", email: "", message: "", websiteUrl: "" });
    }

    setIsContactSubmitting(false);
    setContactSubmitSuccess(false);
    setContactSubmitError("");

    const targetMode = isDarkMode ? "dark" : "light";
    setContactCurtainColorMode(targetMode);
    setContactCurtainPhase("incoming");

    setTimeout(() => {
      setIsContactModalOpen(true);
      setContactCurtainPhase("revealing");

      setTimeout(() => {
        setContactCurtainPhase("idle");
      }, 1250);
    }, 650);
  };

  const handleContactClose = () => {
    if (contactCurtainPhase !== "idle" || themeCurtainPhase !== "idle" || scrollCurtainPhase !== "idle") return;

    setContactSubmitSuccess(false);
    setContactSubmitError("");
    resetFailedStreak();

    const targetMode = isDarkMode ? "dark" : "light";
    setContactCurtainColorMode(targetMode);
    setContactCurtainPhase("incoming");

    setTimeout(() => {
      setIsContactModalOpen(false);
      setContactCurtainPhase("revealing");

      setTimeout(() => {
        setContactCurtainPhase("idle");
      }, 1250);
    }, 650);
  };

  const validateField = (name: string, value: string) => {
    const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
    let error = "";
    if (name === "name") {
      if (!value.trim())
        error = dict.errNameRequired || "I'll need your name to know who I'm talking to.";
      else if (value.trim().length < 2)
        error = dict.errNameShort || "That's a bit short for a name, isn't it?";
    } else if (name === "email") {
      if (!value.trim())
        error = dict.errEmailRequired || "Please provide an email so I can get back to you.";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
        error = dict.errEmailInvalid || "This doesn't look like a valid email address.";
    } else if (name === "message") {
      if (!value.trim())
        error = dict.errMessageRequired || "The message field is empty. What's on your mind?";
      else if (value.trim().length < 10)
        error = dict.errMessageShort || "Could you provide a bit more detail? (Min. 10 chars)";
    }

    setContactFormErrors((prev) => ({ ...prev, [name]: error }));
    return error === "";
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setContactFormData((prev) => ({ ...prev, [name]: value }));
    if (contactFormTouched[name as keyof typeof contactFormTouched]) {
      validateField(name, value);
    }
  };

  const handleBlur = (
    e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setContactFormTouched((prev) => ({ ...prev, [name]: true }));
    validateField(name, value);
  };

  const copyEmail = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText("abadrafael13@gmail.com").catch((err) => {
        console.error("Failed to copy email: ", err);
      });
    }
    setIsEmailCopied(true);
    
    if (toastTimeoutRef.current) {
      clearTimeout(toastTimeoutRef.current);
    }
    setShowToast(true);
    
    toastTimeoutRef.current = setTimeout(() => {
      setIsEmailCopied(false);
      setShowToast(false);
    }, 2500);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Mark all as touched
    setContactFormTouched({
      name: true,
      email: true,
      message: true
    });

    const isNameValid = validateField("name", contactFormData.name);
    const isEmailValid = validateField("email", contactFormData.email);
    const isMessageValid = validateField("message", contactFormData.message);

    if (!isNameValid || !isEmailValid || !isMessageValid) {
      setContactFormShake(true);
      setTimeout(() => setContactFormShake(false), 500);
      recordFailedAction("Three consecutive invalid contact form submissions.");
      return;
    }

    setIsContactSubmitting(true);
    setContactSubmitSuccess(false);
    setContactSubmitError("");

    try {
      const clientDate = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      const clientTime = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', timeZoneName: 'short' });

      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          ...contactFormData,
          clientDate,
          clientTime
        })
      });

      const result = await response.json();

      if (response.ok && result.success) {
        resetFailedStreak();
        setContactSubmitSuccess(true);
        setContactFormData({ name: "", email: "", message: "", websiteUrl: "" });
        setContactFormTouched({});
      } else {
        setContactSubmitError(result.error || "Failed to send message. Please try again later.");
        recordFailedAction("Three consecutive message transmission errors.");
      }
    } catch (error) {
      console.error("Failed to submit contact form:", error);
      setContactSubmitError("An error occurred. Please try again later.");
      recordFailedAction("Three consecutive message transmission errors.");
    } finally {
      setIsContactSubmitting(false);
    }
  };

  useEffect(() => {
    const isMobile = typeof window !== "undefined" && (
      window.innerWidth < 768 ||
      "ontouchstart" in window ||
      (navigator && navigator.maxTouchPoints > 0)
    );

    const lenis = new Lenis({
      duration: isMobile ? 0.8 : 1.6, // Nimble 0.8s on mobile to remove heavy drag; luxurious 1.6s on desktop
      easing: isMobile
        ? (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) // Fast, natural exponential ease-out for mobile
        : (t) => 1 - Math.pow(1 - t, 5), // Quintic ease-out for desktop
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      syncTouch: false, // Allows mobile touch gestures to remain native, light & effortless
      wheelMultiplier: 1.0,
      touchMultiplier: isMobile ? 1.8 : 1.0, // High-sensitivity light response on mobile
    });
    lenisRef.current = lenis;

    // Track state to trigger boundary thump cleanly using Lenis scroll event
    let wasAtTop = true;
    let wasAtBottom = false;

    lenis.on("scroll", (e: any) => {
      const isAtTop = e.scroll <= 0;
      const isAtBottom = e.scroll >= e.limit - 2; // slight offset tolerance for reliability

      if (isAtTop && !wasAtTop) {
        if (typeof navigator !== "undefined" && navigator.vibrate) {
          try {
            navigator.vibrate(15); // satisfying heavy limit thump when landing at top
          } catch {}
        }
      } else if (isAtBottom && !wasAtBottom) {
        if (typeof navigator !== "undefined" && navigator.vibrate) {
          try {
            navigator.vibrate([15, 35, 12]); // dual physical landing compression feedback at bottom limit
          } catch {}
        }
      }
      wasAtTop = isAtTop;
      wasAtBottom = isAtBottom;
    });

    let rafId: number;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    // Prevent browser from restoring scroll position on reload
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    return () => {
      lenis.destroy();
      lenisRef.current = null;
      cancelAnimationFrame(rafId);
    };
  }, []);



  useEffect(() => {
    // Prevent browser from restoring scroll position on reload
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    // Remove hash from URL if present to prevent browser from jumping to it
    if (window.location.hash) {
      window.history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search,
      );
    }

    // Force scroll to top instantly (overriding CSS smooth scroll if necessary)
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });

    // A slight delay ensures it runs after initial render and layout
    setTimeout(() => {
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: "instant" as ScrollBehavior,
      });
    }, 50);

    let isTicking = false;

    const handleScroll = () => {
      if (isAnyModalOpenRef.current) return;
      if (!isTicking) {
        window.requestAnimationFrame(() => {
          const nextScrolled = window.scrollY > 150;
          setIsScrolled((prev) => (prev !== nextScrolled ? nextScrolled : prev));

          const scrollY = window.scrollY || window.pageYOffset;
          const vh = window.innerHeight || 800;

          // Performance fast path: when scrolling within hero section, skip layout thrashing getBoundingClientRect calls
          if (scrollY < vh * 0.85) {
            setActiveSection((prev) => (prev !== "home" ? "home" : prev));
            setIsFooterLanded((prev) => (prev !== false ? false : prev));
            const worksFadeEl = document.getElementById("works-fade-container");
            if (worksFadeEl && worksFadeEl.style.opacity !== "1") {
              worksFadeEl.style.opacity = "1";
              worksFadeEl.style.transform = "translateY(0px)";
              worksFadeEl.style.pointerEvents = "auto";
            }
            isTicking = false;
            return;
          }

          // Track active section efficiently
          // Reverse order ensures deeper sections (like nested or overlapping ones) get priority
          const sections = ["works", "about", "home"];
          const thresholdY = vh * 0.3; // 30% from the viewport top represents when we have truly entered and landed on a section
          const viewportCenterX = window.innerWidth / 2;

          for (const sectionId of sections) {
            const element = document.getElementById(sectionId);
            if (!element) continue;

            // Handle special horizontal scroll section checking accurately based on physical scroll position
            if (sectionId === "about") {
              const aboutContainer = document.getElementById("about-wrapper");
              if (aboutContainer) {
                const rect = aboutContainer.getBoundingClientRect();
                // Check if the overall horizontal section is in view
                if (
                  rect.top <= thresholdY &&
                  rect.bottom >= thresholdY
                ) {
                  if (sectionId === "about") {
                    setActiveSection((prev) => (prev !== sectionId ? sectionId : prev));
                    break;
                  }
                }
                continue;
              }
            }

            const rect = element.getBoundingClientRect();

            // 2D bounding box check handles both vertical sections and horizontal sliders correctly
            const isVerticallyInView =
              rect.top <= thresholdY && rect.bottom >= thresholdY;
            const isHorizontallyInView =
              rect.left <= viewportCenterX && rect.right >= viewportCenterX;

            if (isVerticallyInView && isHorizontallyInView) {
              setActiveSection((prev) => (prev !== sectionId ? sectionId : prev));
              break;
            }
          }

          // Edge case: check if we've completely bottomed out the page
          const scrolledToBottom =
            window.innerHeight + window.scrollY >=
            (document.documentElement.scrollHeight || document.body.offsetHeight) - 30;

          if (scrolledToBottom) {
            setActiveSection((prev) => (prev !== "works" ? "works" : prev));
          }

          // Check if footer is in view or landed (reuse footerRect to eliminate redundant layout reflow)
          const footerEl = footerRef.current;
          if (footerEl) {
            const footerRect = footerEl.getBoundingClientRect();
            const landed = footerRect.top <= window.innerHeight * 0.90 || scrolledToBottom;
            setIsFooterLanded((prev) => (prev !== landed ? landed : prev));

            const windowHeight = window.innerHeight || 800;
            // Fades out from when footer is 95% down the screen, reaching 0 when footer is 35% down
            const startFade = windowHeight * 0.95;
            const endFade = windowHeight * 0.35;
            let opacity = 1;
            if (footerRect.top < startFade) {
              const progress = (footerRect.top - endFade) / (startFade - endFade);
              opacity = Math.max(0, Math.min(1, progress));
            }
            const roundedOpacity = Math.round(opacity * 100) / 100;
            const worksFadeEl = document.getElementById("works-fade-container");
            if (worksFadeEl) {
              worksFadeEl.style.opacity = roundedOpacity.toString();
              worksFadeEl.style.transform = `translateY(${(1 - roundedOpacity) * -20}px)`;
              worksFadeEl.style.pointerEvents = roundedOpacity === 0 ? "none" : "auto";
            }
          } else {
            setIsFooterLanded((prev) => (prev !== false ? false : prev));
            const worksFadeEl = document.getElementById("works-fade-container");
            if (worksFadeEl) {
              worksFadeEl.style.opacity = "1";
              worksFadeEl.style.transform = "translateY(0px)";
              worksFadeEl.style.pointerEvents = "auto";
            }
          }

          isTicking = false;
        });
        isTicking = true;
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);
  const nameRef = useRef<HTMLHeadingElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const vinylRef = useRef<HTMLDivElement>(null);

  const musicPlayerRef = useRef<any>(null);
  const physicsObjectsRef = useRef<{
    photoBody: any;
    vinylBody: any;
    mouseConstraint: any;
  } | null>(null);

  const isMusicPlayerDockedRef = useRef(false);
  const isVinylAttachedRef = useRef(false);
  const lastAttachedRef = useRef(false);
  const vinylAttachProgressRef = useRef(1.0);

  const isVinylEjectingRef = useRef(false);
  const isVinylAttachingRef = useRef(false);
  const vinylAttachingProgressRef = useRef(0.0);
  const vinylEjectProgressRef = useRef(0.0);
  const vinylAttachStartPosRef = useRef({ x: 0, y: 0 });

  const heroContainerRef = useRef<HTMLDivElement>(null);
  const aboutScrollRef = useRef<HTMLElement>(null);
  const skillsRef = useRef<HTMLDivElement>(null);
  const worksRef = useRef<HTMLElement>(null);
  const footerRef = useRef<HTMLElement>(null);
  const isHeroInView = useInView(heroContainerRef, { margin: "80px 0px" });
  const isAboutInView = useInView(aboutScrollRef, { margin: "120px 0px" });
  const isSkillsInView = useInView(skillsRef, { margin: "120px 0px" });
  const isWorksInView = useInView(worksRef, { margin: "80px 0px" });
  const isFooterNearView = useInView(footerRef, { margin: "500px 0px" });
  const isFooterInView = useInView(footerRef, { amount: 0.22 });
  const [hasFooterMounted, setHasFooterMounted] = useState(false);
  const [footerBloodReady, setFooterBloodReady] = useState(false);
  const [hasPlayedBloodTransition, setHasPlayedBloodTransition] = useState(false);
  const curvedMenuClosedAtRef = useRef(0);
  const prevCurvedMenuOpenRef = useRef(isCurvedMenuOpen);

  useEffect(() => {
    if (isFooterNearView) {
      setHasFooterMounted(true);
    }
  }, [isFooterNearView]);

  useEffect(() => {
    if (prevCurvedMenuOpenRef.current && !isCurvedMenuOpen) {
      curvedMenuClosedAtRef.current = performance.now();
    }
    prevCurvedMenuOpenRef.current = isCurvedMenuOpen;
  }, [isCurvedMenuOpen]);

  useEffect(() => {
    if (!isDarkMode) {
      if (footerBloodReady) setFooterBloodReady(false);
      if (hasPlayedBloodTransition) setHasPlayedBloodTransition(false);
      return;
    }
    if (!isBloodMoonActive) {
      if (!footerBloodReady) return;
      if (!isFooterInView || isCurvedMenuOpen || isCompactMenuOpen) return;

      const elapsedSinceMenuClosed = performance.now() - curvedMenuClosedAtRef.current;
      const delayMs = elapsedSinceMenuClosed < 480 ? Math.max(160, 480 - elapsedSinceMenuClosed) : 140;
      const timer = window.setTimeout(() => {
        setFooterBloodReady(false);
        setHasPlayedBloodTransition(false);
      }, delayMs);
      return () => window.clearTimeout(timer);
    }
    if (hasPlayedBloodTransition) {
      setFooterBloodReady(true);
      return;
    }
    if (footerBloodReady) return;
    if (!isFooterInView || isCurvedMenuOpen || isCompactMenuOpen) return;

    const elapsedSinceMenuClosed = performance.now() - curvedMenuClosedAtRef.current;
    const delayMs = elapsedSinceMenuClosed < 480 ? Math.max(180, 480 - elapsedSinceMenuClosed) : 140;
    const timer = window.setTimeout(() => {
      setFooterBloodReady(true);
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [isDarkMode, isBloodMoonActive, hasPlayedBloodTransition, footerBloodReady, isFooterInView, isCurvedMenuOpen, isCompactMenuOpen]);

  const heroScroll = useScroll({
    target: heroContainerRef,
    offset: ["start start", "end end"],
  }).scrollYProgress;

  const { scrollYProgress: worksScrollProgress } = useScroll({
    target: worksRef,
    offset: ["start start", "end end"],
  });

  const [isHeroInteractiveVisible, setIsHeroInteractiveVisible] = useState(true);
  const [isHeroOverlayVisible, setIsHeroOverlayVisible] = useState(true);
  const [hasAboutEnteredView, setHasAboutEnteredView] = useState(false);

  // Timelines manual toggle state
  // (Auto-opening on scroll removed for clean manual control)

  // Performance optimization: disable WebGL and physics simulation when not needed
  const isSimulationActiveRef = useRef(true);
  const engineRef = useRef<Matter.Engine | null>(null);
  const runnerRef = useRef<Matter.Runner | null>(null);

  useEffect(() => {
    const checkSimulationState = () => {
      const latest = heroScroll.get() || 0;
      const nextInteractive = latest < 0.12 && isHeroInView;
      setIsHeroInteractiveVisible((prev) => (prev !== nextInteractive ? nextInteractive : prev));

      const nextOverlay = latest < 0.99 && isHeroInView;
      setIsHeroOverlayVisible((prev) => (prev !== nextOverlay ? nextOverlay : prev));

      const isActive =
        latest <= 0.14 && !isMobileDevice && isHeroInView && !isCurvedMenuOpen && !isGameOverOpen;

      if (isActive !== isSimulationActiveRef.current) {
        isSimulationActiveRef.current = isActive;

        if (engineRef.current && engineRef.current.timing) {
          engineRef.current.timing.timeScale = isActive ? 1 : 0;
        }

        if (runnerRef.current && engineRef.current) {
          if (isActive) {
            Matter.Runner.run(runnerRef.current, engineRef.current);
          } else {
            Matter.Runner.stop(runnerRef.current);
          }
        }

        if (isActive) {
          // If we activate simulation, ensure the elements are visible since initialization might have been skipped
          if (photoRef.current) photoRef.current.style.opacity = "1";
          if (vinylRef.current) vinylRef.current.style.opacity = "1";
        } else {
          if (photoRef.current) photoRef.current.style.opacity = "0";
          if (vinylRef.current) vinylRef.current.style.opacity = "0";
        }
      }
    };

    checkSimulationState();
    const unsub = heroScroll.on("change", checkSimulationState);
    return () => unsub();
  }, [isMobileDevice, isHeroInView, heroScroll, isCurvedMenuOpen, isGameOverOpen]);

  const aboutScrollProgress = useMotionValue(0);
  const aboutEntranceProgress = useMotionValue(0);

  useEffect(() => {
    const syncAboutEntered = (latest: number) => {
      const next = latest > 0.001;
      setHasAboutEnteredView((prev) => (prev !== next ? next : prev));
    };
    syncAboutEntered(aboutEntranceProgress.get() || 0);
    return aboutEntranceProgress.on("change", syncAboutEntered);
  }, [aboutEntranceProgress]);

  const isHomeAlive = isHeroInView && isHeroOverlayVisible;
  const isAboutAlive = isAboutInView && hasAboutEnteredView;
  const isWorksAlive = isWorksInView;

  const scale = useTransform(
    heroScroll,
    [0, 0.25, 0.5, 0.75, 1],
    isMobileDevice ? [1, 1.8, 3.2, 12, 12] : [1, 2.2, 6, 30, 30]
  );

  const heroScrollOpacity = useTransform(
    heroScroll,
    [0, 0.25, 0.5, 0.75, 1],
    [1, 1, 0.5, 0, 0]
  );

  const homeOverlayOpacity = useTransform(
    heroScroll,
    [0, 0.25, 0.5, 0.75, 1],
    [0, 0, 0.7, 0.7, 0]
  );
  const physicsOpacity = useTransform(heroScroll, [0, 0.1], [1, 0]);
  const physicsDisplay = useTransform(heroScroll, (val) => val >= 0.1 ? "none" : "block");

  useEffect(() => {
    let cachedTop = 0;
    let cachedHeight = 0;
    let hasMeasured = false;

    const measure = () => {
      const element = aboutScrollRef.current;
      if (!element) return;
      const rect = element.getBoundingClientRect();
      const scrollTop = window.scrollY || window.pageYOffset;
      cachedTop = rect.top + scrollTop;
      cachedHeight = rect.height;
      hasMeasured = true;
    };

    let isTicking = false;

    const handleScroll = () => {
      if (!isTicking) {
        window.requestAnimationFrame(() => {
          if (!hasMeasured || cachedHeight === 0) measure();
          const scrollTop = window.scrollY || window.pageYOffset;
          const viewportHeight = window.innerHeight;

          // 1. Calculate aboutEntranceProgress (offset: ["start end", "start start"])
          const startEntrance = cachedTop - viewportHeight;
          const endEntrance = cachedTop;
          const entranceRange = endEntrance - startEntrance;
          let entranceVal = 0;
          if (entranceRange > 0) {
            entranceVal = Math.max(0, Math.min(1, (scrollTop - startEntrance) / entranceRange));
          } else {
            entranceVal = scrollTop >= endEntrance ? 1 : 0;
          }
          if (aboutEntranceProgress.get() !== entranceVal) {
            aboutEntranceProgress.set(entranceVal);
          }

          // 2. Calculate aboutScrollProgress (offset: ["start start", "end end"])
          const startScroll = cachedTop;
          const endScroll = cachedTop + cachedHeight - viewportHeight;
          const scrollRange = endScroll - startScroll;
          let scrollVal = 0;
          if (scrollRange > 0) {
            scrollVal = Math.max(0, Math.min(1, (scrollTop - startScroll) / scrollRange));
          } else {
            scrollVal = scrollTop >= endScroll ? 1 : 0;
          }
          if (aboutScrollProgress.get() !== scrollVal) {
            aboutScrollProgress.set(scrollVal);
          }
          isTicking = false;
        });
        isTicking = true;
      }
    };

    const handleResize = () => {
      hasMeasured = false;
      measure();
      handleScroll();
    };

    // Initial measurement
    measure();
    handleScroll();

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
    };
  }, [aboutEntranceProgress, aboutScrollProgress]);

  // Twin-stage scroll value mappings for About phase (word quote vs profile card)
  const firstQuoteOpacity = useTransform(
    aboutScrollProgress,
    [0, 0.04, 0.42, 0.48],
    [0, 1, 1, 0]
  );
  const firstQuoteScale = useTransform(
    aboutScrollProgress,
    [0, 0.04, 0.42, 0.48],
    [0.96, 1.0, 1.0, 0.96]
  );
  const firstQuoteY = useTransform(
    aboutScrollProgress,
    [0, 0.04, 0.42, 0.48],
    [20, 0, 0, -20]
  );

  // Staggered text component transforms for an elegant unified entry
  const introHeadlineOpacity = useTransform(
    aboutScrollProgress,
    [0.48, 0.56, 1.0, 1.0],
    [0, 1, 1, 1]
  );
  const introHeadlineY = useTransform(
    aboutScrollProgress,
    [0.48, 0.56, 1.0, 1.0],
    [25, 0, 0, 0]
  );

  const introBioOpacity = useTransform(
    aboutScrollProgress,
    [0.51, 0.59, 1.0, 1.0],
    [0, 1, 1, 1]
  );
  const introBioY = useTransform(
    aboutScrollProgress,
    [0.51, 0.59, 1.0, 1.0],
    [30, 0, 0, 0]
  );

  const profileColumnOpacity = useTransform(
    aboutScrollProgress,
    [0.48, 0.58, 1.0, 1.0],
    [0, 1, 1, 1]
  );
  const profileColumnY = useTransform(
    aboutScrollProgress,
    [0.48, 0.58, 1.0, 1.0],
    [20, 0, 0, 0]
  );

  const firstQuoteDisplay = useTransform(aboutScrollProgress, (val) => val < 0.48 ? "flex" : "none");
  const secondPartDisplay = useTransform(aboutScrollProgress, (val) => val >= 0.48 ? "flex" : "none");

  const firstQuotePointerEvents = useTransform(aboutScrollProgress, (val) => (val >= 0.04 && val < 0.48) ? "auto" : "none");
  const secondPartPointerEvents = useTransform(aboutScrollProgress, (val) => val >= 0.48 ? "auto" : "none");
  const aboutWrapperPointerEvents = useTransform(aboutScrollProgress, (val) => val < 0.04 ? "none" : "auto");

  const profileImageScale = useTransform(
    aboutScrollProgress,
    [0.48, 0.64],
    [1.18, 1.00]
  );

  const profileImageTranslateX = useTransform(
    aboutScrollProgress,
    [0.48, 0.64],
    [40, 0]
  );

  const heroDisplay = useTransform(aboutEntranceProgress, (val) => val >= 0.99 ? "none" : "block");
  const aboutDisplay = useTransform(aboutEntranceProgress, (val) => val > 0 ? "block" : "none");

  const isDragging = useRef(false);
  const dragStartPos = useRef({ x: 0, y: 0 });
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  useEffect(() => {
    if (isMobileNavOpen) {
      const handleScrollClose = () => {
        setIsMobileNavOpen(false);
      };
      
      // Delay so it doesn't immediately trigger if clicking open causes layout shifts
      const timer = setTimeout(() => {
        window.addEventListener("scroll", handleScrollClose, { passive: true });
      }, 50);
      
      return () => {
        clearTimeout(timer);
        window.removeEventListener("scroll", handleScrollClose);
      };
    }
  }, [isMobileNavOpen]);

  useEffect(() => {
    if (isCompactMenuOpen) {
      const handleScrollCloseCompact = () => {
        setIsCompactMenuOpen(false);
      };

      const handleClickOutside = (event: MouseEvent) => {
        const menuElement = document.getElementById("compact-mega-menu");
        const triggerButton = document.getElementById("compact-menu-trigger");
        
        const target = event.target as Node;
        
        // Prevent closing if the clicked element has been unmounted or detached during React updates
        if (target && !target.isConnected) {
          return;
        }

        // Prevent closing if the click is inside the menu or trigger using .closest for resilience
        if (target instanceof Element) {
          if (target.closest("#compact-mega-menu") || target.closest("#compact-menu-trigger")) {
            return;
          }
        }

        if (
          menuElement &&
          !menuElement.contains(target) &&
          triggerButton &&
          !triggerButton.contains(target)
        ) {
          setIsCompactMenuOpen(false);
        }
      };
      
      const timer = setTimeout(() => {
        window.addEventListener("scroll", handleScrollCloseCompact, { passive: true });
        document.addEventListener("click", handleClickOutside);
      }, 50);
      
      return () => {
        clearTimeout(timer);
        window.removeEventListener("scroll", handleScrollCloseCompact);
        document.removeEventListener("click", handleClickOutside);
      };
    }
  }, [isCompactMenuOpen]);

  // Helper to check if music player is docked in persistent/session storage
  const isMusicPlayerDockedPersisted = (): boolean => {
    try {
      const consent = localStorage.getItem("cookieConsent");
      const storage = consent === "true" ? localStorage : sessionStorage;
      const val = storage.getItem("musicPlayerDocked");
      if (val !== null) return val === "true";
      return true;
    } catch (e) {
      return true;
    }
  };

  const isVinylAttachedPersisted = (): boolean => {
    try {
      const consent = localStorage.getItem("cookieConsent");
      const storage = consent === "true" ? localStorage : sessionStorage;
      const val = storage.getItem("vinylAttached");
      if (val !== null) return val === "true";
      return false;
    } catch {
      return false;
    }
  };

  // Helper to save music player docked state in persistent/session storage
  const setMusicPlayerDockedPersisted = (isDocked: boolean) => {
    isMusicPlayerDockedRef.current = isDocked;
    setIsMusicPlayerDocked(isDocked);
    try {
      const consent = localStorage.getItem("cookieConsent");
      if (consent === "true") {
        if (isDocked) {
          localStorage.setItem("musicPlayerDocked", "true");
        } else {
          localStorage.removeItem("musicPlayerDocked");
        }
      } else {
        if (isDocked) {
          sessionStorage.setItem("musicPlayerDocked", "true");
        } else {
          sessionStorage.removeItem("musicPlayerDocked");
        }
      }
    } catch (e) {
      // safe fallback
    }
  };


  useEffect(() => {
    if (!startMainAnimations || !sceneRef.current || !nameRef.current) return;

    const Engine = Matter.Engine,
      Runner = Matter.Runner,
      Bodies = Matter.Bodies,
      Composite = Matter.Composite,
      Mouse = Matter.Mouse,
      MouseConstraint = Matter.MouseConstraint,
      Events = Matter.Events;

    const engine = Engine.create({
      enableSleeping: true,
    });
    engineRef.current = engine;

    const initialSceneRect = sceneRef.current.getBoundingClientRect();

    const isMobile = window.innerWidth < 768;
    const initiallyDocked = isMusicPlayerDockedPersisted() && !isMobile;
    const initiallyVinylAttached = isVinylAttachedPersisted() && initiallyDocked;

    isMusicPlayerDockedRef.current = initiallyDocked;
    isVinylAttachedRef.current = initiallyVinylAttached;
    lastAttachedRef.current = initiallyVinylAttached;
    vinylAttachProgressRef.current = 1.0;

    let cachedDockPos = { dockX: 0, dockY: 0 };
    const updateCachedDockPos = () => {
      const dockStation = document.getElementById("dock-station");
      if (dockStation && sceneRef.current) {
        const dockRect = dockStation.getBoundingClientRect();
        const sRect = sceneRef.current.getBoundingClientRect();
        cachedDockPos = {
          dockX: dockRect.left - sRect.left + dockRect.width / 2,
          dockY: dockRect.top - sRect.top + dockRect.height / 2,
        };
      }
    };
    updateCachedDockPos();

    const bodies = {
      photo: Bodies.rectangle(
        -550,
        -550,
        isMobile ? 300 : 384,
        isMobile ? 140 : 180,
        {
          restitution: 0.6,
          friction: 0.5,
          angle: initiallyDocked ? 0 : (Math.random() - 0.5) * 0.5,
          isStatic: false,
        },
      ),
      vinyl: Bodies.circle(
        -550,
        -550,
        isMobile ? 64 : 80,
        {
          restitution: 0.7,
          friction: 0.3,
          frictionAir: 0.012,
          angle: (Math.random() - 0.5) * 1.5,
          isStatic: false,
        },
      ),
    };

    // Randomize positions evenly across the screen and show bodies
    // Delayed slightly so that they appear precisely as the entrance animation fires
    setTimeout(() => {
      const dockStation = document.getElementById("dock-station");
      const isCurrentlyDocked = isMusicPlayerDockedPersisted() && !isMobile && dockStation;

      Object.entries(bodies).forEach(([key, body]) => {
        if (key === "photo" && isCurrentlyDocked) {
          const dockRect = dockStation.getBoundingClientRect();
          const dockX = dockRect.left - initialSceneRect.left + dockRect.width / 2;
          const dockY = dockRect.top - initialSceneRect.top + dockRect.height / 2;
          Matter.Body.setPosition(body, {
            x: dockX,
            y: dockY,
          });
          Matter.Body.setVelocity(body, { x: 0, y: 0 });
          Matter.Body.setAngle(body, 0);
          Matter.Body.setAngularVelocity(body, 0);

          dockStation.classList.remove(
            "border-dashed",
            "border-zinc-500",
            "opacity-50"
          );

          if (musicPlayerRef.current) {
            musicPlayerRef.current.setIsPlaying(initiallyVinylAttached);
            musicPlayerRef.current.setIsDocked(true);
          }
        } else if (key === "vinyl") {
          if (isCurrentlyDocked && initiallyVinylAttached) {
            const dockRect = dockStation.getBoundingClientRect();
            const dockX = dockRect.left - initialSceneRect.left + dockRect.width / 2;
            const dockY = dockRect.top - initialSceneRect.top + dockRect.height / 2;
            const offsetPlayer = isMobile ? 110 : 140;
            Matter.Body.setPosition(body, {
              x: dockX - offsetPlayer,
              y: dockY,
            });
            Matter.Body.setVelocity(body, { x: 0, y: 0 });
            Matter.Body.setAngle(body, 0);
            Matter.Body.setAngularVelocity(body, 0);
          } else {
            // Position vinyl on the ground outside to the left of the music player to match Haerin's placement exactly
            const currentSceneHeight = sceneRef.current ? sceneRef.current.getBoundingClientRect().height : initialSceneRect.height;
            const floorTop = currentSceneHeight - 30;
            const dockRect = dockStation ? dockStation.getBoundingClientRect() : null;
            const dockX = dockRect ? dockRect.left - initialSceneRect.left + dockRect.width / 2 : initialSceneRect.width - 265;
            const playerW = isMobile ? 300 : 384;
            const playerLeft = isMobile ? initialSceneRect.width * 0.5 - playerW / 2 : dockX - playerW / 2;
            const vinylW = isMobile ? 128 : 160;
            const vinylRadius = isMobile ? 64 : 80;

            const vinylX = isMobile
              ? initialSceneRect.width * 0.5
              : playerLeft - vinylW - 40 + vinylRadius;
            const vinylY = floorTop - vinylRadius;

            Matter.Body.setPosition(body, {
              x: vinylX,
              y: vinylY,
            });
            Matter.Body.setVelocity(body, { x: 0, y: 0 });
            Matter.Body.setAngle(body, 0);
            Matter.Body.setAngularVelocity(body, 0);
          }
        } else {
          const properX = key === "photo"
            ? (isMobile ? initialSceneRect.width * 0.5 : initialSceneRect.width * 0.22)
            : (isMobile ? initialSceneRect.width * 0.5 : initialSceneRect.width * 0.78);
          const properY = key === "photo"
            ? (isMobile ? 130 : initialSceneRect.height * 0.26)
            : (isMobile ? 270 : initialSceneRect.height * 0.76);
          Matter.Body.setPosition(body, {
            x: properX,
            y: properY,
          });
          Matter.Body.setVelocity(body, { x: 0, y: 0 });
          Matter.Body.setAngle(body, 0);
          Matter.Body.setAngularVelocity(body, 0);
        }
      });

      if (photoRef.current) {
        photoRef.current.style.opacity = "1";
      }
      if (vinylRef.current) {
        if (isCurrentlyDocked && initiallyVinylAttached) {
          const offset = isMobile ? 64 : 80;
          vinylRef.current.style.transform = `translate3d(${bodies.vinyl.position.x - offset}px, ${bodies.vinyl.position.y - offset}px, 0px)`;
        }
        vinylRef.current.style.opacity = "1";
      }

      // Make elements visible only if simulation is active
      if (!isSimulationActiveRef.current) return;
    }, 100);

    const leftWall = Bodies.rectangle(
      -25,
      initialSceneRect.height / 2,
      50,
      initialSceneRect.height * 2,
      { isStatic: true, render: { visible: false } },
    );
    const rightWall = Bodies.rectangle(
      initialSceneRect.width + 25,
      initialSceneRect.height / 2,
      50,
      initialSceneRect.height * 2,
      { isStatic: true, render: { visible: false } },
    );

    Composite.add(engine.world, [
      leftWall,
      rightWall,
      ...Object.values(bodies),
    ]);

    const mouse = Mouse.create(sceneRef.current);
    // Ensure mouse offset is correct for the scene container (1:1 with CSS pixels)
    mouse.pixelRatio = 1;

    // Allow page scrolling by removing matter.js scroll capture
    mouse.element.removeEventListener("mousewheel", (mouse as any).mousewheel);
    mouse.element.removeEventListener(
      "DOMMouseScroll",
      (mouse as any).mousewheel,
    );
    mouse.element.removeEventListener("wheel", (mouse as any).mousewheel);

    // Crucial to prevent matter.js from hijacking touch scroll!
    mouse.element.removeEventListener("touchstart", (mouse as any).mousedown);
    mouse.element.removeEventListener("touchmove", (mouse as any).mousemove);
    mouse.element.removeEventListener("touchend", (mouse as any).mouseup);

    const mouseConstraint = MouseConstraint.create(engine, {
      mouse: mouse,
      constraint: { stiffness: 0.95, render: { visible: false } },
    });
    Composite.add(engine.world, mouseConstraint);

    physicsObjectsRef.current = {
      photoBody: bodies.photo,
      vinylBody: bodies.vinyl,
      mouseConstraint: mouseConstraint,
    };



    Events.on(mouseConstraint, "startdrag", (event: any) => {
      dragStartPos.current = { x: mouse.position.x, y: mouse.position.y };
      isDragging.current = true;

      if (event.body === bodies.photo) {
        const isMobileNow = window.innerWidth < 768;
        const dockStation = document.getElementById("dock-station");
        if (dockStation) {
          dockStation.classList.add("border-dashed", "border-zinc-500", "opacity-50");
          if (musicPlayerRef.current) {
            musicPlayerRef.current.setIsPlaying(false);
            musicPlayerRef.current.setIsDocked(false);
          }
        }
        setMusicPlayerDockedPersisted(false);
        setVinylAttachedPersisted(false);
        if (!isMobileNow && dockStation) {
          dockStation.classList.add("dock-station-indicated");
        }
      }

      if (event.body === bodies.vinyl) {
        setIsVinylDragging(true);
      }
    });

    Events.on(mouseConstraint, "enddrag", (event: any) => {
      const dx = mouse.position.x - dragStartPos.current.x;
      const dy = mouse.position.y - dragStartPos.current.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (event.body === bodies.photo) {
        const isMobileNow = window.innerWidth < 768;
        const dockStation = document.getElementById("dock-station");
        if (dockStation) {
          dockStation.classList.remove("dock-station-indicated", "dock-station-hovered");
        }
        if (!isMobileNow && dockStation && sceneRef.current) {
          const dockRect = dockStation.getBoundingClientRect();
          const sceneRect = sceneRef.current.getBoundingClientRect();
          const dockX = dockRect.left - sceneRect.left + dockRect.width / 2;
          const dockY = dockRect.top - sceneRect.top + dockRect.height / 2;
          const bodyX = event.body.position.x;
          const bodyY = event.body.position.y;

          if (Math.abs(bodyX - dockX) < 150 && Math.abs(bodyY - dockY) < 150) {
            Matter.Body.setPosition(event.body, {
              x: dockX,
              y: dockY,
            });
            Matter.Body.setVelocity(event.body, { x: 0, y: 0 });
            Matter.Body.setAngle(event.body, 0);
            Matter.Body.setAngularVelocity(event.body, 0);

            if (musicPlayerRef.current) {
              musicPlayerRef.current.setIsPlaying(isVinylAttachedRef.current);
              musicPlayerRef.current.setIsDocked(true);
            }

            dockStation.classList.remove(
              "border-dashed",
              "border-zinc-500",
              "opacity-50"
            );

            setMusicPlayerDockedPersisted(true);
          }
        }
      }

      if (event.body === bodies.vinyl) {
        setIsVinylDragging(false);
        const isMobileNow = window.innerWidth < 768;
        const isMusicPlayerDocked = isMusicPlayerDockedRef.current && !isMobileNow;
        
        if (distance < 7) {
          // Click detected! Trigger high-fidelity fluid custom CSS-like kinetic slide transitions
          if (isVinylAttachedRef.current && isMusicPlayerDocked) {
            isVinylEjectingRef.current = true;
            isVinylAttachingRef.current = false;
            vinylEjectProgressRef.current = 0.0;
          } else if (isMusicPlayerDocked && !isVinylAttachedRef.current) {
            isVinylAttachingRef.current = true;
            isVinylEjectingRef.current = false;
            vinylAttachingProgressRef.current = 0.0;
            vinylAttachStartPosRef.current = { x: bodies.vinyl.position.x, y: bodies.vinyl.position.y };
          }
        } else {
          // Standard physical dragging attachment check
          const dockStation = document.getElementById("dock-station");
          if (isMusicPlayerDocked && dockStation && sceneRef.current) {
            const dockRect = dockStation.getBoundingClientRect();
            const sceneRect = sceneRef.current.getBoundingClientRect();
            const dockX = dockRect.left - sceneRect.left + dockRect.width / 2;
            const dockY = dockRect.top - sceneRect.top + dockRect.height / 2;

            const bodyX = event.body.position.x;
            const bodyY = event.body.position.y;

            // Target offset aligns vinyl center with the left edge of the music player for exactly 50% exposure
            const offsetPlayer = isMobileNow ? 150 : 192;
            const targetX = dockX - offsetPlayer;
            const targetY = dockY;

            const distToAttach = Math.sqrt(Math.pow(bodyX - targetX, 2) + Math.pow(bodyY - targetY, 2));

            if (distToAttach < 150 || (Math.abs(bodyX - dockX) < 220 && Math.abs(bodyY - dockY) < 130)) {
              Matter.Body.setPosition(event.body, { x: targetX, y: targetY });
              Matter.Body.setVelocity(event.body, { x: 0, y: 0 });
              Matter.Body.setAngle(event.body, 0);
              Matter.Body.setAngularVelocity(event.body, 0);

              setVinylAttachedPersisted(true);
            }
          }
        }
      }

      if (distance < 5) {
        // Just a click, do not block
        isDragging.current = false;
      } else {
        // Actual drag, block the link click momentarily
        setTimeout(() => {
          isDragging.current = false;
        }, 50);
      }
    });

    Events.on(engine, "afterUpdate", () => {
      // Performance lock: DO NOT run expensive DOM style updates if the user has scrolled past the hero
      if (!isSimulationActiveRef.current) return;

      const body = bodies.photo;

      // Pin to dock if docked and not dragging
      const isMobileNow = window.innerWidth < 768;
      const isCurrentlyDocked = isMusicPlayerDockedRef.current && !isMobileNow;

      if (isCurrentlyDocked && mouseConstraint.body !== body) {
        const { dockX, dockY } = cachedDockPos;
        if (dockX > 0 && dockY > 0) {
          Matter.Body.setPosition(body, { x: dockX, y: dockY });
          Matter.Body.setVelocity(body, { x: 0, y: 0 });
          Matter.Body.setAngle(body, 0);
          Matter.Body.setAngularVelocity(body, 0);
        }
      }

      // Cancel any automated transitions if the user is actively holding/dragging the vinyl disc
      if (mouseConstraint.body === bodies.vinyl) {
        isVinylEjectingRef.current = false;
        isVinylAttachingRef.current = false;
      }

      // Detach when the user dragging the vinyl moves beyond a small threshold to prevent physical snapping/fights
      if (mouseConstraint.body === bodies.vinyl && isVinylAttachedRef.current) {
        const dx = mouse.position.x - dragStartPos.current.x;
        const dy = mouse.position.y - dragStartPos.current.y;
        const dragDist = Math.sqrt(dx * dx + dy * dy);
        if (dragDist > 8) {
          setVinylAttachedPersisted(false);
          isVinylEjectingRef.current = false;
          isVinylAttachingRef.current = false;
        }
      }

      // Pin vinyl to the left side of music player if music player is docked & vinyl is attached or transit animation is playing
      const isVinylCurrentlyAttached = isVinylAttachedRef.current && isCurrentlyDocked;
      const offsetPlayer = isMobileNow ? 150 : 192;

      if (isVinylEjectingRef.current && mouseConstraint.body !== bodies.vinyl) {
        // Smoothly slide out from the player sleeve (from offsetPlayer to offsetPlayer * 1.6) and then release
        if (vinylEjectProgressRef.current < 1.0) {
          vinylEjectProgressRef.current = Math.min(1.0, vinylEjectProgressRef.current + 0.05);
        }

        const t = vinylEjectProgressRef.current;
        const ease = t * t; // quadratic ease-in for acceleration
        const currentOffset = offsetPlayer + (offsetPlayer * 1.6 - offsetPlayer) * ease;

        Matter.Body.setPosition(bodies.vinyl, {
          x: bodies.photo.position.x - currentOffset,
          y: bodies.photo.position.y
        });
        Matter.Body.setVelocity(bodies.vinyl, { x: 0, y: 0 });
        Matter.Body.setAngle(bodies.vinyl, 0);
        Matter.Body.setAngularVelocity(bodies.vinyl, 0);

        if (vinylEjectProgressRef.current >= 1.0) {
          isVinylEjectingRef.current = false;
          setVinylAttachedPersisted(false);
          // Gently eject it out to the sandbox with a dynamic outward velocity so it rolls away nicely
          Matter.Body.setVelocity(bodies.vinyl, { x: -6, y: -1 });
          Matter.Body.setAngularVelocity(bodies.vinyl, -0.15);
        }
      } else if (isVinylAttachingRef.current && mouseConstraint.body !== bodies.vinyl) {
        // Smoothly slide from its current hand-released position straight to the attached playing position
        if (vinylAttachingProgressRef.current < 1.0) {
          vinylAttachingProgressRef.current = Math.min(1.0, vinylAttachingProgressRef.current + 0.06);
        }

        const t = vinylAttachingProgressRef.current;
        const ease = 1 - Math.pow(1 - t, 3.5); // cubic ease-out
        const targetX = bodies.photo.position.x - offsetPlayer;
        const targetY = bodies.photo.position.y;

        const currentX = vinylAttachStartPosRef.current.x + (targetX - vinylAttachStartPosRef.current.x) * ease;
        const currentY = vinylAttachStartPosRef.current.y + (targetY - vinylAttachStartPosRef.current.y) * ease;

        Matter.Body.setPosition(bodies.vinyl, { x: currentX, y: currentY });
        Matter.Body.setVelocity(bodies.vinyl, { x: 0, y: 0 });
        Matter.Body.setAngle(bodies.vinyl, 0);
        Matter.Body.setAngularVelocity(bodies.vinyl, 0);

        if (vinylAttachingProgressRef.current >= 1.0) {
          isVinylAttachingRef.current = false;
          setVinylAttachedPersisted(true);
        }
      } else if (isVinylCurrentlyAttached && mouseConstraint.body !== bodies.vinyl) {
        // Standard attached pinning with clean slide-in animation
        isVinylEjectingRef.current = false;
        isVinylAttachingRef.current = false;
        
        if (!lastAttachedRef.current) {
          lastAttachedRef.current = true;
          vinylAttachProgressRef.current = 0.0;
        }

        if (vinylAttachProgressRef.current < 1.0) {
          vinylAttachProgressRef.current = Math.min(1.0, vinylAttachProgressRef.current + 0.045);
        }

        // Custom ease-out curve for natural physical slide inertia
        const t = vinylAttachProgressRef.current;
        const ease = 1 - Math.pow(1 - t, 3.5);

        // Slide smoothly from the inside of the music player (0 offset) to the fully pulled out position (offsetPlayer)
        const currentOffset = offsetPlayer * ease;

        Matter.Body.setPosition(bodies.vinyl, {
          x: bodies.photo.position.x - currentOffset,
          y: bodies.photo.position.y
        });
        Matter.Body.setVelocity(bodies.vinyl, { x: 0, y: 0 });
        Matter.Body.setAngle(bodies.vinyl, 0);
        Matter.Body.setAngularVelocity(bodies.vinyl, 0);
      } else {
        lastAttachedRef.current = false;
        vinylAttachProgressRef.current = 1.0;
      }

      // Only update DOM transforms if positions or angles actually changed (prevents DOM dirtying on sleeping bodies)
      const px = Math.round((body.position.x - (isMobileNow ? 150 : 192)) * 10) / 10;
      const py = Math.round((body.position.y - (isMobileNow ? 70 : 90)) * 10) / 10;
      const pa = Math.round(body.angle * 1000) / 1000;
      if (photoRef.current) {
        photoRef.current.style.transform = `translate3d(${px}px, ${py}px, 0px) rotate(${pa}rad)`;
      }

      const offset = isMobileNow ? 64 : 80;
      const vx = Math.round((bodies.vinyl.position.x - offset) * 10) / 10;
      const vy = Math.round((bodies.vinyl.position.y - offset) * 10) / 10;
      const va = Math.round(bodies.vinyl.angle * 1000) / 1000;
      const isBeneath = isVinylCurrentlyAttached || isVinylEjectingRef.current;
      if (vinylRef.current) {
        vinylRef.current.style.transform = `translate3d(${vx}px, ${vy}px, 0px) rotate(${va}rad)`;
        vinylRef.current.style.zIndex = isBeneath ? "30" : "45";
      }

      // Check if we are actively dragging the photo body
      if (!isMobileNow && mouseConstraint.body === body) {
        const dockStation = document.getElementById("dock-station");
        if (dockStation) {
          const { dockX, dockY } = cachedDockPos;
          const bodyX = body.position.x;
          const bodyY = body.position.y;

          if (dockX > 0 && dockY > 0 && Math.abs(bodyX - dockX) < 150 && Math.abs(bodyY - dockY) < 150) {
            if (!dockStation.classList.contains("dock-station-hovered")) {
              dockStation.classList.add("dock-station-hovered");
            }
          } else {
            if (dockStation.classList.contains("dock-station-hovered")) {
              dockStation.classList.remove("dock-station-hovered");
            }
          }
        }
      }
    });

    // Resize handler
    const handleResize = () => {
      if (!sceneRef.current) return;
      updateCachedDockPos();
      const rect = sceneRef.current.getBoundingClientRect();
      Matter.Body.setPosition(leftWall, { x: -25, y: rect.height / 2 });
      Matter.Body.setPosition(rightWall, {
        x: rect.width + 25,
        y: rect.height / 2,
      });

      // Keep docked player aligned on resize
      const isMobileNow = window.innerWidth < 768;
      const dockStation = document.getElementById("dock-station");
      if (isMusicPlayerDockedPersisted() && !isMobileNow && dockStation) {
        const { dockX, dockY } = cachedDockPos;
        if (dockX > 0 && dockY > 0) {
          Matter.Body.setPosition(bodies.photo, { x: dockX, y: dockY });
          Matter.Body.setVelocity(bodies.photo, { x: 0, y: 0 });
          Matter.Body.setAngle(bodies.photo, 0);
          Matter.Body.setAngularVelocity(bodies.photo, 0);
        }
      }
    };

    window.addEventListener("resize", handleResize);

    // Start the physics runner immediately.
    // They are already delayed by startMainAnimations sync!
    if (!sceneRef.current) return;
    const finalSceneRect = sceneRef.current.getBoundingClientRect();

    // Create a flat floor at the bottom of the scene
    const floor = Bodies.rectangle(
      finalSceneRect.width / 2,
      finalSceneRect.height + 20,
      finalSceneRect.width * 2,
      100,
      {
        isStatic: true,
        restitution: 0.6,
        friction: 0.5,
        render: { visible: false },
      },
    );

    // Add floor constraint
    Composite.add(engine.world, floor);

    const handleResizeFloor = () => {
      if (!sceneRef.current) return;
      const rect = sceneRef.current.getBoundingClientRect();
      Matter.Body.setPosition(floor, {
        x: rect.width / 2,
        y: rect.height + 20,
      });
    };
    window.addEventListener("resize", handleResizeFloor);

    const runner = Runner.create();
    runnerRef.current = runner;
    const runnerTimer = setTimeout(() => {
      if (isSimulationActiveRef.current) {
        Runner.run(runner, engine);
      }
    }, 2400);

    return () => {
      clearTimeout(runnerTimer);
      Runner.stop(runner);
      runnerRef.current = null;
      Matter.Engine.clear(engine);
      engineRef.current = null;
      physicsObjectsRef.current = null;
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("resize", handleResizeFloor);
    };
  }, [startMainAnimations]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isGameOverOpen) {
        setSelectedProject(null);
        setIsResumeOpen(false);

        setIsContactModalOpen(false);
      }
    };

    const isAnyModalOpen =
      !!selectedProject || isResumeOpen || isContactModalOpen || isGameOverOpen;
    const shouldLockScroll = isAnyModalOpen || isAppLoading || isHeroAnimating;

    if (shouldLockScroll) {
      if (document.body.style.position !== "fixed" && !isAppLoading && !isHeroAnimating) {
        const currentScrollY = window.scrollY;
        scrollPositionRef.current = currentScrollY;
        document.body.style.overflow = "hidden";
        document.body.style.position = "fixed";
        document.body.style.top = `-${currentScrollY}px`;
        document.body.style.width = "100%";
        document.documentElement.style.overflow = "hidden";
      } else if (isAppLoading || isHeroAnimating) {
        document.body.style.overflow = "hidden";
      }
      lenisRef.current?.stop();
    } else {
      if (document.body.style.position === "fixed") {
        document.body.style.position = "";
        document.body.style.top = "";
        document.body.style.width = "";
        document.body.style.overflow = "";
        document.documentElement.style.overflow = "";
        
        // Force reflow so the browser recalculates the true document height before we scroll.
        // This prevents the scroll from being clamped to 0 (which causes an unwanted jump to the home section).
        void document.body.offsetHeight;
        
        const savedScrollY = scrollPositionRef.current;
        window.scrollTo(0, savedScrollY);
        lenisRef.current?.scrollTo(savedScrollY, { immediate: true });
      } else {
        document.body.style.overflow = "unset";
        document.documentElement.style.overflow = "unset";
      }
      lenisRef.current?.start();
    }

    if (isAnyModalOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }

    // Completely block all touch, wheel, and keyboard scrolling while the app is preloading or hero assembly is animating
    const preventDefault = (e: Event) => {
      e.preventDefault();
    };

    const preventScrollKeys = (e: KeyboardEvent) => {
      const keys = ["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "PageUp", "PageDown", "End", "Home"];
      if (keys.includes(e.code) || e.keyCode === 32 || (e.keyCode >= 33 && e.keyCode <= 40)) {
        e.preventDefault();
      }
    };

    if (isAppLoading || isHeroAnimating) {
      // Force page back to top immediately during preloading or hero assembly
      if (window.scrollY > 0) {
        window.scrollTo(0, 0);
        lenisRef.current?.scrollTo(0, { immediate: true });
      }

      window.addEventListener("wheel", preventDefault, { passive: false });
      window.addEventListener("touchmove", preventDefault, { passive: false });
      window.addEventListener("keydown", preventScrollKeys, { passive: false });
    }

    return () => {
      if (document.body.style.position === "fixed") {
        document.body.style.position = "";
        document.body.style.top = "";
        document.body.style.width = "";
        document.body.style.overflow = "";
        document.documentElement.style.overflow = "";
        
        // Force reflow
        void document.body.offsetHeight;
        
        const savedScrollY = scrollPositionRef.current;
        window.scrollTo(0, savedScrollY);
        lenisRef.current?.scrollTo(savedScrollY, { immediate: true });
      } else {
        document.body.style.overflow = "unset";
        document.documentElement.style.overflow = "unset";
      }
      lenisRef.current?.start();
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("wheel", preventDefault);
      window.removeEventListener("touchmove", preventDefault);
      window.removeEventListener("keydown", preventScrollKeys);
    };
  }, [selectedProject, isResumeOpen, isContactModalOpen, isGameOverOpen, isAppLoading, isHeroAnimating]);

  useEffect(() => {
    if (selectedProject) {
      setIsProjectModalActive(true);
    }
  }, [selectedProject]);

  const scrollToSection = (
    e: React.MouseEvent<HTMLAnchorElement> | React.MouseEvent<HTMLButtonElement> | null,
    id: string,
  ) => {
    if (e) e.preventDefault();
    setIsMobileNavOpen(false);

    const targetPath = id === "home" ? "/" : `/${id}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, "", targetPath);
      setCurrentPath(targetPath);
    } else {
      if (id === "contact") {
        handleContactAction();
      } else {
        if (id === "home" && window.scrollY > 50) {
          performScroll("home", true);
        } else {
          performScroll(id);
        }
      }
    }
  };

  const performScroll = (id: string, instant = false) => {
    // Only block if we are in the middle of a curtain phase transition or contact animation
    if (contactCurtainPhase !== "idle" || scrollCurtainPhase !== "idle") return;

    // 1. Calculate target scroll Y
    let targetScrollY = 0;
    if (id === "about") {
      const aboutEl = document.getElementById("about-wrapper");
      if (aboutEl) {
        // Push the viewport down slightly (approx 38% of viewport height) so the main quote's intro
        // is already beautifully revealed and legible instead of landing on a blank screen.
        targetScrollY = aboutEl.getBoundingClientRect().top + window.scrollY + window.innerHeight * 0.38;
      }
    } else if (id !== "home") {
      const element = document.getElementById(id);
      if (element) {
        targetScrollY = element.getBoundingClientRect().top + window.scrollY;
      }
    }

    if (instant) {
      if (scrollCurtainPhase !== "idle") return;
      isScrollingToTopRef.current = true;
      setScrollCurtainPhase("incoming");

      // The incoming curtain animation takes: duration (0.6s) + max delay (4 * 0.05 = 0.2s) = 0.8s
      setTimeout(() => {
        try {
          // Perform the instant jump (covered cleanly by curtains)
          window.scrollTo({ top: targetScrollY, left: 0, behavior: "instant" as ScrollBehavior });
          lenisRef.current?.scrollTo(targetScrollY, { immediate: true });

          // Clear mobile nav if open
          setIsMobileNavOpen(false);

          // Reset physics bodies if we scrolled back to home/hero
          if (id === "home" && physicsObjectsRef.current) {
            const { photoBody, vinylBody } = physicsObjectsRef.current;
            const rect = sceneRef.current?.getBoundingClientRect() || { width: window.innerWidth, height: window.innerHeight };
            const isMobile = window.innerWidth < 768;
            const dockStation = document.getElementById("dock-station");
            const isCurrentlyDocked = isMusicPlayerDockedPersisted() && !isMobile && dockStation;

            if (!isCurrentlyDocked) {
              if (photoBody) {
                const properX = isMobile ? rect.width * 0.5 : rect.width * 0.22;
                const properY = isMobile ? 130 : rect.height * 0.26;
                Matter.Body.setPosition(photoBody, { x: properX, y: properY });
                Matter.Body.setVelocity(photoBody, { x: 0, y: 0 });
                Matter.Body.setAngle(photoBody, 0);
                Matter.Body.setAngularVelocity(photoBody, 0);
              }
              if (vinylBody) {
                const properX = isMobile ? rect.width * 0.5 : rect.width * 0.78;
                const properY = isMobile ? 270 : rect.height * 0.76;
                Matter.Body.setPosition(vinylBody, { x: properX, y: properY });
                Matter.Body.setVelocity(vinylBody, { x: 0, y: 0 });
                Matter.Body.setAngle(vinylBody, 0);
                Matter.Body.setAngularVelocity(vinylBody, 0);
              }
            }
          }
        } catch (err) {
          console.error("Error during transition scroll/physics reset:", err);
        } finally {
          // Trigger revealing phase (which starts sliding up the columns)
          setScrollCurtainPhase("revealing");

          // Revealing animation takes: duration (0.85s) + max delay (4 * 0.08 = 0.32s) = 1.17s
          setTimeout(() => {
            setScrollCurtainPhase("idle");
            isScrollingToTopRef.current = false;
          }, 1250);
        }
      }, 800);
    } else {
      // Lenis Smooth Scroll Mode
      isScrollingToTopRef.current = true;

      // Reset physics bodies if we scrolled back to home/hero
      if (id === "home" && physicsObjectsRef.current) {
        try {
          const { photoBody, vinylBody } = physicsObjectsRef.current;
          const rect = sceneRef.current?.getBoundingClientRect() || { width: window.innerWidth, height: window.innerHeight };
          const isMobile = window.innerWidth < 768;
          const dockStation = document.getElementById("dock-station");
          const isCurrentlyDocked = isMusicPlayerDockedPersisted() && !isMobile && dockStation;

          if (!isCurrentlyDocked) {
            if (photoBody) {
              const properX = isMobile ? rect.width * 0.5 : rect.width * 0.22;
              const properY = isMobile ? 130 : rect.height * 0.26;
              Matter.Body.setPosition(photoBody, { x: properX, y: properY });
              Matter.Body.setVelocity(photoBody, { x: 0, y: 0 });
              Matter.Body.setAngle(photoBody, 0);
              Matter.Body.setAngularVelocity(photoBody, 0);
            }
            if (vinylBody) {
              const properX = isMobile ? rect.width * 0.5 : rect.width * 0.78;
              const properY = isMobile ? 270 : rect.height * 0.76;
              Matter.Body.setPosition(vinylBody, { x: properX, y: properY });
              Matter.Body.setVelocity(vinylBody, { x: 0, y: 0 });
              Matter.Body.setAngle(vinylBody, 0);
              Matter.Body.setAngularVelocity(vinylBody, 0);
            }
          }
        } catch (e) {
          console.error("Error resetting physics in smooth scroll: ", e);
        }
      }

      // Clear mobile nav if open
      setIsMobileNavOpen(false);

      if (lenisRef.current) {
        // Trigger extremely subtle snap click when initiating a section scroll transition
        if (typeof navigator !== "undefined" && navigator.vibrate) {
          try {
            navigator.vibrate(5);
          } catch {}
        }

        lenisRef.current.scrollTo(targetScrollY, {
          duration: 1.8,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // easeOutExpo
          onComplete: () => {
            isScrollingToTopRef.current = false;
            // Trigger a physical landing sensation when successfully snapping exactly to the section
            if (typeof navigator !== "undefined" && navigator.vibrate) {
              try {
                navigator.vibrate(12);
              } catch {}
            }
          }
        });

        // Safety timeout to prevent lockups if Lenis scroll is interrupted by manual user inputs or gestures
        setTimeout(() => {
          isScrollingToTopRef.current = false;
        }, 2000);
      } else {
        window.scrollTo({ top: targetScrollY, left: 0, behavior: "smooth" });
        setTimeout(() => {
          isScrollingToTopRef.current = false;
        }, 1000);
      }
    }
  };

  const scrollToTop = () => {
    if (isScrollingToTopRef.current || scrollCurtainPhase !== "idle") return;

    if (window.location.pathname !== "/") {
      window.history.pushState(null, "", "/");
      setCurrentPath("/");
    } else {
      performScroll("home", true);
    }
  };

  // Back to top button triggers can still call scrollToTop, but we removed the automatic scrolling-down-again trigger to prevent unintended curtain jumps.

  return (
    <div
      className={`relative min-h-screen font-sans transition-colors duration-200 overflow-x-clip ${isDarkMode ? "bg-zinc-950 text-zinc-100" : "bg-zinc-50 text-zinc-900"}`}
    >
      <Analytics />
      <PixelCursor accentHex={activeTheme.hex} />
      {/* Pixelated Scroll-to-Home Curtain Overlay */}
      <PixelTransitionOverlay
        phase={scrollCurtainPhase}
        variant="curtain"
        mode={isDarkMode ? "dark" : "light"}
        accentHex={activeTheme.hex}
        incomingDurationMs={720}
        revealingDurationMs={1100}
      />

      {/* Pixelated Contact Curtain Overlay */}
      <PixelTransitionOverlay
        phase={contactCurtainPhase}
        variant="curtain"
        mode={contactCurtainColorMode}
        accentHex={activeTheme.hex}
        incomingDurationMs={600}
        revealingDurationMs={1100}
      />

      {/* Pixelated Dark / Light Mode Radial Dither Transition Overlay */}
      <PixelTransitionOverlay
        phase={themeCurtainPhase}
        variant="ripple"
        mode={themeCurtainColorMode}
        accentHex={activeTheme.hex}
        origin={themeRippleOrigin}
        incomingDurationMs={410}
        revealingDurationMs={800}
      />


      {/* Desktop Vertical Scroll Progress Bar (aligned to left, similar to photo) */}
      {!isAppLoading && !isCurvedMenuOpen && (
        <Suspense fallback={null}>
          <VerticalScrollProgress
            activeSection={activeSection}
            isDarkMode={isDarkMode}
            activeThemeHex={activeTheme.hex}
            isFooterLanded={isFooterLanded}
            scrollToSection={scrollToSection}
            heroScroll={heroScroll}
            aboutScroll={aboutScrollProgress}
            worksScroll={worksScrollProgress}
            experiencesScroll={worksScrollProgress}
          />
        </Suspense>
      )}






                    {/* --- REDESIGNED MINIMALIST NAVIGATION HEADER & MENU (21st.dev Curved Menu Inspired) --- */}
      <div
        id="hero-nav-button"
        className={`fixed top-6 right-6 md:top-8 md:right-8 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          menuButtonHasHighZ ? "z-[120]" : "z-50"
        } ${isFooterLanded ? "opacity-0 pointer-events-none invisible" : "opacity-100 pointer-events-auto visible"}`}
      >
        {/* Pixel-stepped retro UI navigation trigger */}
        <div className={isFooterLanded ? "pointer-events-none" : "pointer-events-auto"}>
          {(() => {
            const isButtonLight = isCurvedMenuOpen ? !isDarkMode : isDarkMode;
            return (
              <motion.button
                onClick={() => setIsCurvedMenuOpen(!isCurvedMenuOpen)}
                whileHover={{ y: -2 }}
                whileTap={{ x: 1, y: 1 }}
                transition={{ duration: 0.12, ease: (t) => Math.min(1, Math.floor(t * 3) / 3) }}
                initial={{ scale: 1 }}
                className={`w-[48px] h-[48px] md:w-[52px] md:h-[52px] flex justify-center items-center relative rounded-none border-2 cursor-pointer group transition-colors duration-150 ${
                  isBloodMoonActive
                    ? isButtonLight
                      ? "bg-[#1b0509] border-red-600/90 text-red-50"
                      : "bg-[#fff5f5] border-red-700 text-red-950"
                    : isButtonLight
                      ? "bg-[#141418] border-zinc-700 text-white"
                      : "bg-[#f6f6f8] border-zinc-800 text-zinc-900"
                }`}
                style={{
                  boxShadow: isBloodMoonActive
                    ? isButtonLight
                      ? "inset 2px 2px 0 0 #450a0a, inset -2px -2px 0 0 #09090b, 3px 3px 0 0 #7f1d1d"
                      : "inset 2px 2px 0 0 #ffffff, inset -2px -2px 0 0 #fecaca, 3px 3px 0 0 #7f1d1d"
                    : isButtonLight
                      ? "inset 2px 2px 0 0 #27272a, inset -2px -2px 0 0 #09090b, 3px 3px 0 0 #09090b"
                      : "inset 2px 2px 0 0 #ffffff, inset -2px -2px 0 0 #d4d4d8, 3px 3px 0 0 #18181b",
                }}
                aria-label={isCurvedMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              >
                {/* Floating Pixel Hover Tooltip */}
                {!isCurvedMenuOpen && (
                  <div className="absolute right-full mr-3 top-1/2 -translate-y-1/2 pointer-events-none opacity-0 group-hover:opacity-100 group-hover:translate-x-0 translate-x-1.5 transition-all duration-150 ease-linear whitespace-nowrap z-20">
                    <span
                      className={`inline-block px-2 py-1 rounded-none border-2 text-[10px] font-mono font-bold tracking-wider uppercase ${
                        isBloodMoonActive
                          ? isButtonLight
                            ? "bg-[#1b0509] border-red-600 text-red-100 shadow-[2px_2px_0_0_#7f1d1d]"
                            : "bg-[#fff5f5] border-red-700 text-red-950 shadow-[2px_2px_0_0_#7f1d1d]"
                          : isButtonLight
                            ? "bg-[#141418] border-zinc-700 text-white shadow-[2px_2px_0_0_#09090b]"
                            : "bg-[#f6f6f8] border-zinc-800 text-zinc-900 shadow-[2px_2px_0_0_#18181b]"
                      }`}
                    >
                      {TRANSLATIONS[currentLang]?.navMenu || "Navigation Menu"}
                    </span>
                  </div>
                )}

                {/* Crisp 16-bit Animated Pixel Art Trigger Icon */}
                <PixelMenuTriggerIcon isOpen={isCurvedMenuOpen} />
              </motion.button>
            );
          })()}
        </div>
      </div>

      {/* Slide-out Curved Menu Sidebar */}
      <AnimatePresence>
        {isCurvedMenuOpen && (
          <Suspense fallback={null} key="curved-menu-suspense">
            <CurvedMenu
              key="curved-menu-sidebar"
              isOpen={isCurvedMenuOpen}
              onClose={() => setIsCurvedMenuOpen(false)}
              activeSection={activeSection}
              scrollToSection={scrollToSection}
              currentLang={currentLang}
              isDarkMode={isDarkMode}
              toggleTheme={toggleTheme}
              alwaysBloodMoon={alwaysBloodMoon}
              onToggleAlwaysBloodMoon={toggleAlwaysBloodMoon}
              isBloodMoonActive={isBloodMoonActive}
              LANGUAGES={LANGUAGES}
              handleLangChange={handleLangChange}
              TRANSLATIONS={TRANSLATIONS}
              handleContactAction={handleContactAction}
            />
          </Suspense>
        )}
      </AnimatePresence>

      <main className="relative z-10 w-full">
            <section
              ref={heroContainerRef}
              id="home"
              className="h-[180vh] relative z-20"
            >
          <div 
            style={{ display: isHomeAlive ? undefined : "none" }}
            className="sticky top-0 h-screen w-full flex flex-col items-center justify-center overflow-hidden bg-transparent pointer-events-none isolate"
          >
            {/* Real-time Collaborative Multi-Cursor Multiplier Effect on Hero Elements */}
            <CollaborativeHeroCursors
              onComplete={handleHeroAnimComplete}
              isVinylAttached={isVinylAttached}
              paused={!isHomeAlive || isCurvedMenuOpen || isGameOverOpen}
            />

            <motion.div
              style={{
                backgroundColor: isDarkMode ? "#09090b" : "#fafafa",
                opacity: homeOverlayOpacity,
              }}
              className="absolute inset-0 z-10 pointer-events-none transition-colors duration-500"
            ></motion.div>
            <div
              ref={sceneRef}
              className="absolute inset-0 z-30 w-full h-screen pointer-events-auto"
            >
              <motion.div
                style={{ opacity: physicsOpacity, display: physicsDisplay }}
                className="absolute inset-0 z-30 w-full h-screen pointer-events-auto"
              >
                <div
                  ref={photoRef}
                  id="hero-music-player"
                  className={`hidden md:block absolute top-0 left-0 w-[300px] md:w-[384px] h-[140px] md:h-[180px] cursor-grab active:cursor-grabbing z-40 select-none pointer-events-auto will-change-transform`}
                  style={{
                    transition:
                      "background-color 0.5s, border-color 0.5s, color 0.5s",
                  }}
                >
                  <Suspense fallback={null}>
                    <MusicPlayerProfile
                      ref={musicPlayerRef}
                      image={njIcon}
                      isDarkMode={isDarkMode}
                      isBloodMoonActive={isBloodMoonActive}
                      isVinylAttached={isVinylAttached}
                      currentLang={currentLang}
                      translations={TRANSLATIONS[currentLang]}
                      isHeroAnimating={isHeroAnimating}
                      onPlayingChange={setIsMusicPlaying}
                      paused={!isHeroInteractiveVisible || isCurvedMenuOpen || isGameOverOpen}
                    />
                  </Suspense>
                  <AnimatePresence>
                    {isHeroInteractiveVisible && isMusicPlayerDocked && isVinylDragging && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.85 }}
                        className="absolute top-[6px] md:top-[10px] left-[-64px] md:left-[-80px] w-32 md:w-40 h-32 md:h-40 rounded-none pointer-events-none z-[-1] flex items-center justify-center"
                      >
                        {/* Pixelated multi-color dither aura mapping to the 5 hearts */}
                        <div
                          className="absolute inset-x-[-10px] inset-y-[-10px] rounded-none opacity-25 animate-pulse"
                          style={{
                            backgroundImage:
                              "linear-gradient(135deg, #3b82f6 0%, #ec4899 25%, #eab308 50%, #22c55e 75%, #a855f7 100%)",
                            maskImage:
                              "radial-gradient(circle, rgba(0,0,0,0.9) 25%, transparent 72%)",
                          }}
                        />

                        {/* Stepped outer pixel square frame */}
                        <div className="absolute inset-1 rounded-none border-2 border-dashed border-zinc-500/45 animate-[spin_10s_linear_infinite]" />

                        {/* Stepped pixel SVG orbit frame (crispEdges) */}
                        <svg
                          className="absolute w-full h-full animate-[spin_4s_linear_infinite]"
                          viewBox="0 0 32 32"
                          shapeRendering="crispEdges"
                        >
                          <defs>
                            <linearGradient id="heartGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                              <stop offset="0%" stopColor="#3b82f6" />
                              <stop offset="25%" stopColor="#ec4899" />
                              <stop offset="50%" stopColor="#eab308" />
                              <stop offset="75%" stopColor="#22c55e" />
                              <stop offset="100%" stopColor="#a855f7" />
                            </linearGradient>
                          </defs>
                          <rect
                            x="2"
                            y="2"
                            width="28"
                            height="28"
                            fill="none"
                            stroke="url(#heartGradient)"
                            strokeWidth="1.5"
                            strokeDasharray="3 2"
                            className="opacity-90"
                          />
                        </svg>

                        {/* Center target indicator alignment pixel */}
                        <div className="w-5 h-5 rounded-none bg-zinc-950/90 border-2 border-zinc-700/80 shadow-[2px_2px_0_0_#09090b] flex items-center justify-center">
                          <div className="w-2 h-2 rounded-none bg-pink-500 animate-ping" />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                <div
                  id="dock-station"
                  className={`hidden md:flex absolute bottom-20 right-20 w-[370px] h-[170px] border-2 border-dashed border-zinc-500 rounded-none items-center justify-center opacity-50`}
                >
                </div>
                <div
                  ref={vinylRef}
                  id="hero-vinyl-disc"
                  className={`hidden md:block absolute top-0 left-0 w-32 md:w-40 h-32 md:h-40 cursor-grab active:cursor-grabbing select-none pointer-events-auto will-change-transform ${isVinylAttached ? "z-30" : "z-45"}`}
                >
                  <Suspense fallback={null}>
                    <VinylRecord
                      isDarkMode={isDarkMode}
                      isAttached={isVinylAttached && !isCurvedMenuOpen}
                      paused={!isHeroInteractiveVisible || isCurvedMenuOpen || isGameOverOpen}
                    />
                  </Suspense>
                </div>
              </motion.div>
            </div>

            {/* Interactive 16-bit NewJeans PPG Companions — fly across the hero sky and sync-dance to the vinyl */}
            <motion.div
              style={{ opacity: physicsOpacity, display: physicsDisplay }}
              className="absolute inset-0 z-[36] md:z-[33] w-full h-screen pointer-events-none"
            >
              <HeroNewJeansSprites
                visible={!isHeroAnimating && !isAppLoading}
                isDarkMode={isDarkMode}
                isDancing={isVinylAttached && isMusicPlaying}
                paused={!isHeroInteractiveVisible || isCurvedMenuOpen || isGameOverOpen}
              />
            </motion.div>

            <div className="relative z-[35] md:z-20 flex flex-col items-center justify-center w-full select-none pointer-events-none -mt-[2vw] md:-mt-[2.5vw] overflow-visible">
              <motion.h1
                ref={nameRef}
                style={{
                  scale,
                  opacity: heroScrollOpacity,
                  display: heroDisplay,
                  transformOrigin: "220% center",
                }}
                className={`relative text-[32vw] sm:text-[26vw] md:text-[24vw] font-display font-normal italic tracking-tight leading-[1.18] whitespace-nowrap pointer-events-none flex items-center justify-center overflow-visible px-[0.25em] py-[0.1em] ${isDarkMode ? "text-zinc-200" : "text-zinc-950"}`}
              >
                <span className="relative inline-flex items-center justify-center overflow-visible">
                  <span
                    id="hero-part-rafael"
                    className="relative inline-block italic font-display font-normal overflow-visible pl-[0.08em] -ml-[0.08em] pr-[0.22em] -mr-[0.22em] py-[0.08em]"
                  >
                    rafael
                  </span>

                  {/* abad is positioned cleanly adjacent to rafael with generous italic overhang clearance */}
                  <span
                    id="hero-part-abad"
                    className={`absolute left-full top-0 ml-[calc(5vw-0.08em)] sm:ml-[calc(4.5vw-0.08em)] md:ml-[calc(4vw-0.08em)] font-display italic font-normal whitespace-nowrap overflow-visible pl-[0.08em] pr-[0.22em] py-[0.08em] ${isDarkMode ? "text-zinc-200" : "text-zinc-950"}`}
                  >
                    abad
                  </span>
                </span>
              </motion.h1>
            </div>
          </div>
        </section>
        {/* Topographic Contour Background Wrapper: active after hero up to experiences */}
        <div className="relative w-full">

          <motion.section
            id="about-wrapper"
            ref={aboutScrollRef}
            style={{ pointerEvents: aboutWrapperPointerEvents as any }}
            className="relative z-20 h-[540vh] sm:h-[360vh] md:h-[360vh] lg:h-[380vh] bg-transparent mt-[-100vh]"
          >
          <div 
            style={{ display: isAboutAlive ? undefined : "none" }}
            className="sticky top-0 h-screen w-full flex items-center overflow-x-clip overflow-y-visible"
          >
            {/* slide 1: About */}
            <div
              id="about"
              className="w-full h-screen flex items-center justify-center px-6 md:px-12 lg:px-24"
            >
              <motion.div
                style={{
                  display: aboutDisplay,
                  willChange: "transform, opacity",
                }}
                className="w-full h-full max-w-[1560px] mx-auto relative z-10"
              >
                {/* Stage 1: Dynamic word reveal quote */}
                <motion.div
                  style={{
                    pointerEvents: firstQuotePointerEvents as any,
                    display: firstQuoteDisplay as any,
                    opacity: firstQuoteOpacity,
                    scale: firstQuoteScale,
                    y: firstQuoteY,
                    willChange: "transform, opacity",
                  }}
                  className="absolute inset-0 w-full h-full flex items-center justify-center flex-col"
                >
                  {(() => {
                    const isCjk = currentLang === "ja" || currentLang === "zh";

                    const segment1 = TRANSLATIONS[currentLang].heroLine1 || "";
                    const segment2 = TRANSLATIONS[currentLang].heroLine2 || "";
                    const segment3 = TRANSLATIONS[currentLang].heroLine3 || "";

                    const words1 = isCjk ? segment1.split("") : segment1.split(" ");
                    const words2 = isCjk ? segment2.split("") : segment2.split(" ");
                    const words3 = isCjk ? segment3.split("") : segment3.split(" ");

                    const totalWords = words1.length + words2.length + words3.length;
                    let globalIndex = 0;

                    const renderWord = (word: string, isItalic: boolean, sectionKey: string, localIndex: number) => {
                      const idx = globalIndex;
                      globalIndex++;

                      // Calculate word-reveal ranges to happen completely inside [0.02, 0.28]
                      const startOffset = 0.02;
                      const endOffset = 0.28;
                      const totalDuration = endOffset - startOffset;
                      
                      // Each word has its own dedicated step size so they reveal sequentially one after another
                      const segmentSize = totalDuration / Math.max(1, totalWords);
                      // Introduce a slight overlap multiplier (1.4x) to keep the transition fluid and organic
                      const wordDuration = segmentSize * 1.4;

                      const wordStart = startOffset + idx * segmentSize;
                      const wordEnd = wordStart + wordDuration;

                      return (
                        <Word
                          key={`${sectionKey}-${localIndex}`}
                          progress={aboutScrollProgress}
                          range={[wordStart, wordEnd]}
                          isItalic={isItalic}
                          isDarkMode={isDarkMode}
                          cursorIndex={idx}
                        >
                          {word}
                        </Word>
                      );
                    };

                    return (
                      <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-[4.2rem] font-light leading-[1.25] tracking-tight text-center select-none max-w-5xl mx-auto">
                        {words1.map((word, i) => (
                          <React.Fragment key={`s1-${i}`}>
                            {renderWord(word, false, "s1", i)}
                            {!isCjk && " "}
                          </React.Fragment>
                        ))}
                        {words2.map((word, i) => (
                          <React.Fragment key={`s2-${i}`}>
                            {renderWord(word, true, "s2", i)}
                            {!isCjk && " "}
                          </React.Fragment>
                        ))}
                        {words3.map((word, i) => (
                          <React.Fragment key={`s3-${i}`}>
                            {renderWord(word, false, "s3", i)}
                            {(!isCjk && i < words3.length - 1) && " "}
                          </React.Fragment>
                        ))}
                      </h2>
                    );
                  })()}
                </motion.div>

                {/* Stage 2: Interactive Carousel Slider in About Section */}
                <motion.div
                  style={{
                    pointerEvents: secondPartPointerEvents as any,
                    display: secondPartDisplay as any,
                  }}
                  className="absolute inset-0 w-full h-full flex items-center justify-center outline-none select-none z-20"
                >
                  <AboutCarousel
                    isDarkMode={isDarkMode}
                    isBloodMoonActive={isBloodMoonActive}
                    isVisible={isAboutAlive && !isCurvedMenuOpen && !isGameOverOpen}
                    activeTheme={activeTheme}
                    currentLang={currentLang}
                    translations={TRANSLATIONS}
                    aboutIntroTranslations={ABOUT_INTRO_TRANSLATIONS}
                    experiences={EXPERIENCES}
                    certificationsList={CERTIFICATIONS_LIST}
                    onOpenResume={() => setIsResumeOpen(true)}
                    aboutScrollProgress={aboutScrollProgress}
                    introHeadlineOpacity={introHeadlineOpacity}
                    introHeadlineY={introHeadlineY}
                    introBioOpacity={introBioOpacity}
                    introBioY={introBioY}
                    profileColumnOpacity={profileColumnOpacity}
                    profileColumnY={profileColumnY}
                    profileImageScale={profileImageScale}
                    profileImageTranslateX={profileImageTranslateX}
                    imgDark={imgDark}
                    isMobileDevice={isMobileDevice}
                    isMobilePortraitOpen={isMobilePortraitOpen}
                    setIsMobilePortraitOpen={setIsMobilePortraitOpen}
                    isPortraitHovered={isPortraitHovered}
                    setIsPortraitHovered={setIsPortraitHovered}
                    WordComponent={Word}
                  />
                </motion.div>
              </motion.div>
            </div>
          </div>
        </motion.section>

        {/* Sticky Stickers Section */}
        <div
          ref={skillsRef}
          style={{ visibility: isSkillsInView ? "visible" : "hidden" }}
          className="relative z-10 w-full h-[220vh] -mb-[120vh]"
        >
          <div
            style={{ display: isSkillsInView ? undefined : "none" }}
            className="sticky top-0 h-screen w-full flex items-center justify-center overflow-hidden pointer-events-auto"
          >
            <Suspense fallback={null}>
              <Marquee isDarkMode={isDarkMode} />
            </Suspense>
          </div>
        </div>

        <section
          id="works"
          ref={worksRef}
          style={{ visibility: isWorksAlive ? "visible" : "hidden" }}
          className="relative z-20 px-0 pt-4 md:pt-8 pb-0 pointer-events-auto w-full"
        >
          <motion.div
            className={`w-full flex flex-col rounded-none pt-6 sm:pt-8 md:pt-12 pb-8 sm:pb-12 border-t-2 ${
              isDarkMode 
                ? "bg-[#09090b] border-zinc-800 text-zinc-100" 
                : "bg-[#fafafa] border-zinc-300 text-zinc-900"
            } transition-colors duration-500`}
          >
            <div
              id="works-fade-container"
              style={{
                transition: "opacity 0.25s cubic-bezier(0.16, 1, 0.3, 1), transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
                willChange: "transform, opacity"
              }}
              className="w-full flex flex-col"
            >
              <div className="w-full max-w-[1600px] mx-auto px-6 md:px-12 lg:px-24 flex flex-col">
            <div className="flex flex-col xl:flex-row xl:items-end justify-between mb-8 sm:mb-10 md:mb-14 lg:mb-20 gap-4 md:gap-8">
              <ViewportCollabDrag
                revealId="works-section-title"
                memberIndex={0}
                fromOffset={{ x: -38, y: -12 }}
                cursorFlyFrom={{ x: 20, y: -18 }}
                duration={0.78}
                rootMargin="0px 0px -10% 0px"
                badgePosition="top-right"
                outlineInsetClass="-inset-x-3 -inset-y-1.5"
                className="w-fit max-w-full"
              >
                <h2
                  className={`text-4xl md:text-5xl lg:text-[4.5rem] leading-[1.05] font-normal tracking-tight ${
                    isDarkMode ? "text-zinc-100" : "text-zinc-900"
                  }`}
                >
                  {TRANSLATIONS[currentLang].selected || "Selected"}{" "}
                  <br className="hidden md:block" />
                  <em className="font-display italic">{TRANSLATIONS[currentLang].worksTitle || "Works"}</em>
                </h2>
              </ViewportCollabDrag>

              <ViewportCollabDrag
                revealId="works-mode-controls"
                memberIndex={1}
                fromOffset={{ x: 34, y: -10 }}
                cursorFlyFrom={{ x: -18, y: -18 }}
                delay={0.06}
                duration={0.76}
                rootMargin="0px 0px -10% 0px"
                badgePosition="top-left"
                outlineInsetClass="-inset-1.5"
                className="flex flex-col items-start xl:items-end gap-3 w-full xl:w-auto"
              >
                <div className={`flex gap-1 p-1 rounded-none border-2 w-fit transition-all duration-300 ${
                  isBloodMoonActive
                    ? "bg-[#180508] border-red-700/85 shadow-[3px_3px_0_0_#450a0a]"
                    : isDarkMode 
                      ? "bg-[#141418] border-zinc-700 shadow-[3px_3px_0_0_#09090b]" 
                      : "bg-[#f6f6f8] border-zinc-800 shadow-[3px_3px_0_0_#18181b]"
                }`}>
                  <button
                    type="button"
                    onClick={() => setShowcaseMode("featured")}
                    className={`flex items-center justify-center gap-2 py-1.5 px-4 rounded-none text-xs font-mono uppercase tracking-wider transition-all duration-200 whitespace-nowrap cursor-pointer ${
                      showcaseMode === "featured"
                        ? isBloodMoonActive
                          ? "bg-red-600 text-white font-bold"
                          : isDarkMode
                            ? "bg-zinc-100 text-zinc-950 font-bold"
                            : "bg-zinc-900 text-white font-bold"
                        : isBloodMoonActive
                          ? "text-red-200/75 hover:text-white hover:bg-red-950/60"
                          : isDarkMode
                            ? "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/40"
                            : "text-zinc-600 hover:text-zinc-950 hover:bg-zinc-200/60"
                    }`}
                  >
                    <AppWindow size={12} />
                    <span>{TRANSLATIONS[currentLang].featured || "Featured"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowcaseMode("github")}
                    className={`flex items-center justify-center gap-2 py-1.5 px-4 rounded-none text-xs font-mono uppercase tracking-wider transition-all duration-200 whitespace-nowrap cursor-pointer ${
                      showcaseMode === "github"
                        ? isBloodMoonActive
                          ? "bg-red-600 text-white font-bold"
                          : isDarkMode
                            ? "bg-zinc-100 text-zinc-950 font-bold"
                            : "bg-zinc-900 text-white font-bold"
                        : isBloodMoonActive
                          ? "text-red-200/75 hover:text-white hover:bg-red-950/60"
                          : isDarkMode
                            ? "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/40"
                            : "text-zinc-600 hover:text-zinc-950 hover:bg-zinc-200/60"
                    }`}
                  >
                    <Github size={12} />
                    <span>{TRANSLATIONS[currentLang].allProjects || "All Projects"}</span>
                  </button>
                </div>

                <AnimatePresence>
                  {showcaseMode === "github" && (
                    <motion.div
                      initial={{ opacity: 0, height: 0, y: -5 }}
                      animate={{ opacity: 1, height: "auto", y: 0 }}
                      exit={{ opacity: 0, height: 0, y: -5 }}
                      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden w-full"
                    >
                      <div className="flex flex-col xl:items-end gap-3 pt-1">
                        <div className="flex flex-wrap items-center gap-3 xl:justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              if (githubUsername) {
                                fetchGitHubProjects(githubUsername, { userInitiated: true });
                              }
                            }}
                            disabled={isFetchingGitHub}
                            className={`flex items-center gap-2 py-1.5 px-4 rounded-none font-mono text-[10px] uppercase tracking-widest font-bold transition-all duration-200 disabled:opacity-50 border-2 hover:-translate-y-[1px] active:translate-x-[1px] active:translate-y-[1px] cursor-pointer ${
                              isBloodMoonActive
                                ? "bg-[#1b0509] border-red-600 text-red-100 hover:bg-red-950 shadow-[2px_2px_0_0_#7f1d1d]"
                                : isDarkMode
                                  ? "bg-[#141418] border-zinc-700 text-zinc-100 hover:bg-zinc-800 shadow-[2px_2px_0_0_#09090b]"
                                  : "bg-[#f6f6f8] border-zinc-800 text-zinc-900 hover:bg-zinc-100 shadow-[2px_2px_0_0_#18181b]"
                            }`}
                          >
                            <RefreshCw size={10} className={isFetchingGitHub ? "animate-spin" : ""} />
                            <span>
                              {isFetchingGitHub 
                                ? (TRANSLATIONS[currentLang].syncing || "Syncing...") 
                                : (TRANSLATIONS[currentLang].syncProjects || "Sync Projects")}
                            </span>
                          </button>

                          {githubError && (
                            <div className="text-[10px] font-mono text-red-500 flex items-center gap-1.5 leading-none">
                              <span className="w-1.5 h-1.5 rounded-none bg-red-500" />
                              <span>{githubError}</span>
                            </div>
                          )}
                        </div>

                        {!githubError && !isFetchingGitHub && projects.length > 0 && (
                          <div className="flex items-center gap-2 text-[10px] font-mono lowercase xl:justify-end">
                            {isGitHubPlaceholder ? (
                              <div className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-none bg-amber-500 animate-pulse" />
                                <span className="text-amber-500 font-semibold uppercase tracking-wider text-[9px]">
                                  {TRANSLATIONS[currentLang].curatedShowcasesActive || "Curated Showcases Active"}
                                </span>
                              </div>
                            ) : (
                              <>
                                <span className="w-1.5 h-1.5 rounded-none bg-emerald-500 animate-pulse" />
                                <span className={isDarkMode ? "text-zinc-500" : "text-zinc-500"}>
                                  {(TRANSLATIONS[currentLang].synchronizedWithGithub || "synchronized with github")} @{githubUsername} ({projects.length} {TRANSLATIONS[currentLang].repos || "repos"})
                                </span>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </ViewportCollabDrag>
            </div>

            <div className="w-full">
              {isMobileDevice ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 sm:gap-12 w-full mt-4 pb-12">
                  {projects.map((proj, idx) => (
                    <VirtualProjectCard
                      key={proj.id}
                      project={proj}
                      index={idx}
                      isDarkMode={isDarkMode}
                      setSelectedProject={setSelectedProject}
                      setCurrentImageIndex={setCurrentImageIndex}
                      currentLang={currentLang}
                    />
                  ))}
                </div>
              ) : (
                <HoverImageReveal
                  items={(() => {
                    const itemsData: any = {
                      itemCount: projects.length,
                    };
                    projects.forEach((proj, idx) => {
                      const imageSrc = proj.image || "";
                      itemsData[`item${idx + 1}`] = {
                        text: getProjectLocalizedValue(proj, "title", currentLang).toUpperCase(),
                        image: imageSrc ? { src: imageSrc } : undefined,
                      };
                    });
                    return itemsData;
                  })()}
                  align="left"
                  textColor={isDarkMode ? "#ffffff" : "#18181b"}
                  dimColor={isDarkMode ? "rgba(255,255,255,0.25)" : "rgba(24,24,27,0.25)"}
                  activeThemeHex={activeTheme.hex}
                  backgroundColor="transparent"
                  imageWidth={400}
                  imageHeight={300}
                  rounded={0}
                  offsetX={200}
                  rowGap={28}
                  font={{
                    fontFamily: "var(--font-sans)",
                    fontWeight: "400",
                    fontSize: "clamp(1.75rem, 7.5vw, 8rem)",
                    lineHeight: "1.1em",
                    letterSpacing: "-0.02em"
                  }}
                  onItemClick={(idx) => {
                    const project = projects[idx];
                    if (project) {
                      setSelectedProject(project);
                      setCurrentImageIndex(0);
                    }
                  }}
                />
              )}
              </div>
            </div>
          </div>
        </motion.div>
      </section>
        </div>
      </main>

      <motion.footer
        ref={footerRef}
        className={`relative z-30 overflow-hidden border-t ${
          isDarkMode
            ? "border-[#09090b] bg-black text-zinc-100"
            : "border-sky-200/80 bg-[#38BDF8] text-zinc-900"
        } w-full min-h-screen md:h-screen flex flex-col justify-start px-6 md:px-12 lg:px-24 pt-8 sm:pt-10 md:pt-12 pb-10 md:pb-16 transition-colors duration-500`}
      >
        {/* Full-bleed Originkit Pixel Art Night / Day Background */}
        <div
          className={`absolute inset-0 z-0 pointer-events-auto overflow-hidden transition-colors duration-500 ${
            isDarkMode ? "bg-black" : "bg-[#38BDF8]"
          }`}
        >
          {hasFooterMounted && (
            <Suspense fallback={null}>
              <PixelArtNight
                mode={isDarkMode ? "night" : "day"}
                variant={footerBloodReady ? "blood" : "normal"}
                size={isMobileDevice ? 84 : 116}
                skipBloodTransition={hasPlayedBloodTransition}
                onBloodTransitionComplete={() => setHasPlayedBloodTransition(true)}
                style={{ minWidth: 0, minHeight: 0, width: "100%", height: "100%" }}
              />
            </Suspense>
          )}
        </div>

        {/* Subtle top gradient scrim so footer navigation remains razor-sharp over sky */}
        <div
          className={`absolute top-0 left-0 right-0 h-44 bg-gradient-to-b pointer-events-none z-[1] transition-colors duration-500 ${
            isDarkMode
              ? "from-black/60 via-black/25 to-transparent"
              : "from-[#BAE6FD]/65 via-[#BAE6FD]/20 to-transparent"
          }`}
        />

        {/* Top Drawer Header & Grid Area */}
        <div className="relative z-10 w-full flex flex-col pointer-events-none">
          {/* Top Grid Area with Multi-Column Links */}
          <div className="w-full flex flex-row justify-between flex-wrap gap-y-10 md:grid md:grid-cols-3 md:gap-y-0 md:gap-x-12 text-sm md:text-base font-mono pointer-events-none">
          {/* Column 1 & 2 Wrapper */}
          <div className="flex flex-col gap-8 md:contents">
            {/* Column 1: Personal Coordinates */}
            <ViewportCollabDrag
              revealId="footer-coords"
              memberIndex={2}
              fromOffset={{ x: -32, y: 14 }}
              cursorFlyFrom={{ x: 18, y: -16 }}
              delay={0.04}
              duration={0.76}
              rootMargin="0px 0px -6% 0px"
              badgePosition="top-right"
              outlineInsetClass="-inset-2"
              className="md:col-span-1 flex flex-col gap-3 relative z-20 w-fit max-w-full"
            >
              <div className="flex flex-col gap-1 md:gap-1.5 items-start text-left">
                <a 
                  href="mailto:abadrafael13@gmail.com" 
                  onClick={(e) => {
                    e.preventDefault();
                    copyEmail();
                  }}
                  onMouseEnter={() => setIsHoveringFooterEmail(true)}
                  onMouseLeave={() => setIsHoveringFooterEmail(false)}
                  title="Click to copy email"
                  className={`tracking-tight font-sans text-base sm:text-base md:text-lg lg:text-xl lowercase cursor-pointer pointer-events-auto font-normal transition-colors duration-300 ${
                    isDarkMode ? "text-white" : "text-zinc-950"
                  }`}
                  style={{
                    color: isHoveringFooterEmail
                      ? "var(--theme-color-hex, " + activeTheme.hex + ")"
                      : isDarkMode
                        ? "#ffffff"
                        : "#09090b",
                  }}
                >
                  abadrafael13@gmail.com
                </a>
                <span
                  className={`text-[10px] sm:text-xs md:text-sm tracking-widest uppercase font-normal transition-colors duration-300 ${
                    isDarkMode ? "text-zinc-300/80" : "text-zinc-900/75"
                  }`}
                >
                  © 2026
                </span>
              </div>
            </ViewportCollabDrag>

            {/* Column 2: Social Connectivity */}
            <ViewportCollabDrag
              revealId="footer-socials"
              memberIndex={3}
              fromOffset={{ x: 0, y: 18 }}
              cursorFlyFrom={{ x: 16, y: -16 }}
              delay={0.09}
              duration={0.76}
              rootMargin="0px 0px -6% 0px"
              badgePosition="top-right"
              outlineInsetClass="-inset-2"
              className="md:col-span-1 flex flex-col gap-2 items-start md:items-center justify-start relative z-20 md:justify-self-center w-fit"
            >
              <div className="flex flex-row gap-3 sm:gap-4 items-center justify-start md:justify-center pointer-events-auto pt-0.5 md:pt-1">
                <a
                  href="https://www.linkedin.com/in/rafael-abad-1ba458417"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`transition-transform duration-100 pointer-events-auto flex items-center justify-center p-1 rounded-none hover:-translate-y-[2px] active:translate-x-[1px] active:translate-y-[1px] ${
                    isBloodMoonActive
                      ? "text-red-200/85 hover:text-red-400"
                      : isDarkMode
                        ? "text-zinc-300 hover:text-white"
                        : "text-zinc-900/85 hover:text-black"
                  }`}
                  title="LinkedIn"
                  aria-label="LinkedIn"
                >
                  <PixelLinkedInIcon className="w-[20px] h-[20px] sm:w-[24px] sm:h-[24px]" />
                </a>
                <a
                  href="https://github.com/saaikii"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`transition-transform duration-100 pointer-events-auto flex items-center justify-center p-1 rounded-none hover:-translate-y-[2px] active:translate-x-[1px] active:translate-y-[1px] ${
                    isBloodMoonActive
                      ? "text-red-200/85 hover:text-red-400"
                      : isDarkMode
                        ? "text-zinc-300 hover:text-white"
                        : "text-zinc-900/85 hover:text-black"
                  }`}
                  title="Github"
                  aria-label="GitHub"
                >
                  <PixelGitHubIcon className="w-[20px] h-[20px] sm:w-[24px] sm:h-[24px]" />
                </a>
                <a
                  href="https://www.facebook.com/saikiiiiii/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`transition-transform duration-100 pointer-events-auto flex items-center justify-center p-1 rounded-none hover:-translate-y-[2px] active:translate-x-[1px] active:translate-y-[1px] ${
                    isBloodMoonActive
                      ? "text-red-200/85 hover:text-red-400"
                      : isDarkMode
                        ? "text-zinc-300 hover:text-white"
                        : "text-zinc-900/85 hover:text-black"
                  }`}
                  title="Facebook"
                  aria-label="Facebook"
                >
                  <PixelFacebookIcon className="w-[20px] h-[20px] sm:w-[24px] sm:h-[24px]" />
                </a>
                <a
                  href="https://x.com/saitokki13"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`transition-transform duration-100 pointer-events-auto flex items-center justify-center p-1 rounded-none hover:-translate-y-[2px] active:translate-x-[1px] active:translate-y-[1px] ${
                    isBloodMoonActive
                      ? "text-red-200/85 hover:text-red-400"
                      : isDarkMode
                        ? "text-zinc-300 hover:text-white"
                        : "text-zinc-900/85 hover:text-black"
                  }`}
                  title="Twitter / X"
                  aria-label="Twitter / X"
                >
                  <PixelXIcon className="w-[20px] h-[20px] sm:w-[24px] sm:h-[24px]" />
                </a>
              </div>
            </ViewportCollabDrag>
          </div>

          {/* Column 3: Site Navigation */}
          <ViewportCollabDrag
            revealId="footer-nav"
            memberIndex={4}
            fromOffset={{ x: 32, y: 14 }}
            cursorFlyFrom={{ x: -18, y: -16 }}
            delay={0.14}
            duration={0.76}
            rootMargin="0px 0px -6% 0px"
            badgePosition="top-left"
            outlineInsetClass="-inset-2"
            className="md:col-span-1 flex flex-col items-end justify-start relative z-20 justify-self-end w-fit"
          >
            <div className="flex flex-col gap-1 md:gap-1.5 items-end text-right pointer-events-auto">
              <a
                href="#home"
                onClick={(e) => scrollToSection(e, "home")}
                className={`group flex items-center justify-end font-normal transition-colors duration-300 tracking-wider text-base sm:text-base md:text-lg lg:text-xl uppercase text-right ${
                  isBloodMoonActive
                    ? "text-red-50 hover:text-red-400"
                    : isDarkMode
                      ? "text-white hover:text-zinc-300"
                      : "text-zinc-950 hover:text-zinc-700"
                }`}
              >
                {TRANSLATIONS[currentLang].home?.toUpperCase() || "HOME"}
                <ArrowUpRight
                  size={14}
                  className="ml-1 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-0.5 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </a>
              <a
                href="#about"
                onClick={(e) => scrollToSection(e, "about")}
                className={`group flex items-center justify-end font-normal transition-colors duration-300 tracking-wider text-base sm:text-base md:text-lg lg:text-xl uppercase text-right ${
                  isBloodMoonActive
                    ? "text-red-50 hover:text-red-400"
                    : isDarkMode
                      ? "text-white hover:text-zinc-300"
                      : "text-zinc-950 hover:text-zinc-700"
                }`}
              >
                {TRANSLATIONS[currentLang].about?.toUpperCase() || "ABOUT"}
                <ArrowUpRight
                  size={14}
                  className="ml-1 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-0.5 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </a>
              <a
                href="#works"
                onClick={(e) => scrollToSection(e, "works")}
                className={`group flex items-center justify-end font-normal transition-colors duration-300 tracking-wider text-base sm:text-base md:text-lg lg:text-xl uppercase text-right ${
                  isBloodMoonActive
                    ? "text-red-50 hover:text-red-400"
                    : isDarkMode
                      ? "text-white hover:text-zinc-300"
                      : "text-zinc-950 hover:text-zinc-700"
                }`}
              >
                {TRANSLATIONS[currentLang].works?.toUpperCase() || "WORKS"}
                <ArrowUpRight
                  size={14}
                  className="ml-1 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-0.5 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </a>
              <button
                onClick={handleContactAction}
                className={`group flex items-center justify-end font-normal transition-colors duration-300 tracking-wider text-base sm:text-base md:text-lg lg:text-xl uppercase cursor-pointer text-right ${
                  isBloodMoonActive
                    ? "text-red-50 hover:text-red-400"
                    : isDarkMode
                      ? "text-white hover:text-zinc-300"
                      : "text-zinc-950 hover:text-zinc-700"
                }`}
              >
                {TRANSLATIONS[currentLang].letsTalk?.toUpperCase() || "CONTACT"}
                <ArrowUpRight
                  size={14}
                  className="ml-1 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-0.5 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </button>
            </div>
          </ViewportCollabDrag>
        </div>
        </div>
      </motion.footer>

      <AnimatePresence onExitComplete={() => setIsProjectModalActive(false)}>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            style={{ willChange: "opacity", backfaceVisibility: "hidden", transform: "translateZ(0)" }}
            className={`fixed inset-0 z-[100] w-full h-[100dvh] overflow-hidden overscroll-none select-none bg-transparent ${isDarkMode ? "text-zinc-100" : "text-zinc-900"}`}
          >
            {/* Viewport-Fixed Back/Close Controls */}
            <div className="fixed top-4 left-4 sm:top-6 sm:left-6 md:top-8 md:left-8 z-[120] pointer-events-auto">
              <button
                type="button"
                aria-label="Close project details"
                onClick={() => setSelectedProject(null)}
                className={`flex items-center gap-2 sm:gap-3 p-3 sm:px-5 sm:py-3 rounded-none transition-all duration-200 hover:-translate-y-[1px] active:translate-x-[1px] active:translate-y-[1px] group border-2 cursor-pointer ${
                  isBloodMoonActive
                    ? "bg-[#1b0509] border-red-600 hover:bg-red-950 text-red-50 shadow-[3px_3px_0_0_#7f1d1d]"
                    : isDarkMode
                      ? "bg-[#141418] border-zinc-700 hover:bg-zinc-800 text-white shadow-[3px_3px_0_0_#000]"
                      : "bg-[#f6f6f8] border-zinc-800 hover:bg-zinc-100 text-black shadow-[3px_3px_0_0_#18181b]"
                }`}
              >
                <ArrowLeft
                  size={16}
                  className="group-hover:-translate-x-1 transition-transform"
                />
                <span className="hidden sm:inline-block font-mono text-[9px] sm:text-[10px] uppercase tracking-widest font-bold pt-[1px]">
                  {TRANSLATIONS[currentLang].backToWorks || "Back to Works"}
                </span>
              </button>
            </div>

            {/* Background container */}
            <motion.div
              layoutId={`project-bg-${selectedProject.id}`}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className={`absolute inset-0 w-full h-full pointer-events-none ${isDarkMode ? "bg-[#09090b]" : "bg-[#f8f9fa]"}`}
              style={{ zIndex: 0 }}
            />

            {/* Scrollable container grid */}
            <div
              ref={projectModalRef}
              className="w-full h-full overflow-y-auto md:overflow-hidden overscroll-contain grid grid-cols-1 md:grid-cols-2 relative z-10"
              data-lenis-prevent
            >
              {/* Left Content / Image Viewer */}
              <motion.div
                layoutId={`project-image-${selectedProject.id}`}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                style={{ willChange: "transform" }}
                className={`w-full h-[50vh] md:h-full sticky top-0 md:relative md:top-auto z-40 md:z-10 group ${isDarkMode ? "bg-[#09090b]" : "bg-[#f8f9fa]"} overflow-hidden flex flex-col justify-end md:justify-center p-6 sm:p-12 border-b border-neutral-200/50 dark:border-zinc-800/80 shadow-md md:shadow-none`}
              >
              <PixelCornerBrackets
                isDarkMode={isDarkMode}
                accentHex={activeTheme.hex}
                size="lg"
                interactive={false}
                active={true}
                insetClass="inset-2.5 sm:inset-4"
                zIndexClass="z-30"
              />

              <AnimatePresence mode="wait">
                <motion.div
                  key={`${selectedProject.id}-${currentImageIndex}`}
                  initial={{ opacity: 0, scale: 1.05 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className={`absolute inset-0 w-full h-full ${mediaItems.length > 1 ? "cursor-pointer" : ""}`}
                  onClick={(e) => {
                    if (mediaItems.length > 1) {
                      e.stopPropagation();
                      setCurrentImageIndex((prev) =>
                        prev === mediaItems.length - 1 ? 0 : prev + 1,
                      );
                    }
                  }}
                >
                  {mediaItems.length === 0 ? (
                    <div className="flex flex-col items-center justify-center gap-4 w-full h-full p-8 text-center bg-zinc-950/20 dark:bg-zinc-950/45">
                      <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.15, duration: 0.5, ease: "easeOut" }}
                        className="p-6 rounded-none bg-zinc-850/20 border-2 border-zinc-700/40 text-zinc-400 dark:text-zinc-500 shadow-[4px_4px_0_0_#09090b]"
                      >
                        <Github size={50} className="stroke-[1.2]" />
                      </motion.div>
                      <motion.p
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.25, duration: 0.4 }}
                        className="text-xs font-mono uppercase tracking-widest text-zinc-400 dark:text-zinc-300 max-w-xs"
                      >
                        GitHub Open Source Repository
                      </motion.p>
                      <motion.p
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.35, duration: 0.4 }}
                        className="text-[11px] text-zinc-500 dark:text-zinc-400 max-w-sm font-sans"
                      >
                        This project is served directly from our live source repositories on GitHub. Explore code pipelines, dependency declarations, and branch structures in the project details.
                      </motion.p>
                    </div>
                  ) : (
                    <SafeImage
                      src={mediaItems[currentImageIndex]?.url}
                      alt={`${selectedProject.title} preview ${currentImageIndex + 1}`}
                      className="w-full h-full object-contain animate-none"
                      containerClassName="w-full h-full"
                      aspectRatio="none"
                      forceLoad={true}
                    />
                  )}
                  <div className="absolute inset-0 bg-black/10 transition-colors duration-300 hover:bg-black/0 pointer-events-none" />
                </motion.div>
              </AnimatePresence>

              {/* Visible Next / Prev Navigation Arrows for Image Gallery */}
              {mediaItems.length > 1 && (
                <>
                  <button
                    aria-label="Previous Slide"
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      setCurrentImageIndex((prev) =>
                        prev === 0 ? mediaItems.length - 1 : prev - 1
                      );
                    }}
                    className="absolute left-4 top-1/2 -translate-y-1/2 z-50 flex items-center justify-center w-11 h-11 rounded-none border-2 shadow-[3px_3px_0_0_#09090b] transition-all duration-200 bg-black/80 hover:bg-black hover:-translate-y-[calc(50%+1px)] active:translate-y-[calc(50%-1px)] text-white border-zinc-600 pointer-events-auto cursor-pointer"
                    title="Previous Slide"
                  >
                    <ChevronLeft size={24} />
                  </button>

                  <button
                    aria-label="Next Slide"
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      setCurrentImageIndex((prev) =>
                        prev === mediaItems.length - 1 ? 0 : prev + 1
                      );
                    }}
                    className="absolute right-4 top-1/2 -translate-y-1/2 z-50 flex items-center justify-center w-11 h-11 rounded-none border-2 shadow-[3px_3px_0_0_#09090b] transition-all duration-200 bg-black/80 hover:bg-black hover:-translate-y-[calc(50%+1px)] active:translate-y-[calc(50%-1px)] text-white border-zinc-600 pointer-events-auto cursor-pointer"
                    title="Next Slide"
                  >
                    <ChevronRight size={24} />
                  </button>
                </>
              )}

              {mediaItems.length > 1 && (
                <div className="absolute bottom-2 sm:bottom-4 md:bottom-8 left-0 right-0 z-40 flex justify-center px-2 sm:px-4 md:px-12 w-full pointer-events-none">
                  <div
                    ref={thumbnailContainerRef}
                    className="flex gap-1.5 sm:gap-2 p-1.5 sm:p-2 rounded-none bg-zinc-950/95 border-2 border-zinc-700 w-fit max-w-[90vw] sm:max-w-[80vw] md:max-w-2xl overflow-x-auto snap-x pointer-events-auto shadow-[4px_4px_0_0_#000000] scroll-smooth"
                    style={{ scrollbarWidth: "none" }}
                  >
                    {mediaItems.map((media, idx) => (
                      <button
                        aria-label={`View thumbnail ${idx + 1}`}
                        key={`${selectedProject.id}-thumb-${idx}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setCurrentImageIndex(idx);
                        }}
                        className={`relative shrink-0 w-12 h-9 sm:w-16 sm:h-12 md:w-20 md:h-14 lg:w-24 lg:h-16 rounded-none overflow-hidden transition-all duration-300 snap-center cursor-pointer ${idx === currentImageIndex ? "ring-2 ring-white opacity-100 scale-95" : "opacity-40 hover:opacity-100 scale-100 hover:scale-95"}`}
                      >
                        <SafeImage
                          src={media.url}
                          alt={`${selectedProject.title} thumbnail ${idx + 1}`}
                          className="absolute inset-0 w-full h-full object-cover animate-none"
                          containerClassName="w-full h-full"
                          aspectRatio="none"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>

            {/* Right Content */}
            <div
              ref={projectRightContentRef}
              className={`w-full md:h-full md:overflow-y-auto overflow-visible no-scrollbar relative z-10 flex flex-col md:justify-center justify-start px-6 sm:px-10 py-12 md:px-16 lg:px-24 xl:px-32 overscroll-contain ${isDarkMode ? "bg-[#09090b]" : "bg-[#f8f9fa]"}`}
              data-lenis-prevent
            >
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: 0.2,
                  duration: 0.8,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="mb-8 flex items-center gap-4"
              >
                <div
                  className={`h-px w-8 ${isDarkMode ? "bg-zinc-700" : "bg-zinc-300"}`}
                />
                <span
                  className={`font-mono text-[10px] uppercase tracking-widest font-semibold ${isDarkMode ? "text-zinc-400" : "text-zinc-500"}`}
                >
                  {getProjectLocalizedValue(selectedProject, "category", currentLang)}
                </span>
              </motion.div>

              <motion.h3
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: 0.3,
                  duration: 0.8,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-light tracking-tighter mb-6 md:mb-8 leading-[1.1]"
              >
                {getProjectLocalizedValue(selectedProject, "title", currentLang)}
              </motion.h3>

              {selectedProject.updatedAt && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: 0.33,
                    duration: 0.8,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="hidden md:flex items-center gap-1.5 -mt-3 md:-mt-4 mb-8 md:mb-10 font-mono text-[10px] md:text-xs uppercase tracking-wider"
                >
                  <span className={`w-1.5 h-1.5 rounded-none ${isDarkMode ? "bg-zinc-650" : "bg-zinc-450"}`} />
                  <span className={isDarkMode ? "text-zinc-500" : "text-zinc-450"}>
                    {(TRANSLATIONS[currentLang] || TRANSLATIONS.en).lastUpdated || "Last Updated"}: {formatLastUpdated(selectedProject.updatedAt, currentLang)}
                  </span>
                </motion.div>
              )}



              <motion.p
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: 0.4,
                  duration: 0.8,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={`text-lg md:text-xl leading-relaxed mb-16 font-light max-w-2xl ${isDarkMode ? "text-zinc-400" : "text-zinc-500"}`}
              >
                {getProjectLocalizedValue(selectedProject, "description", currentLang)}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: 0.5,
                  duration: 0.8,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-12 sm:gap-16 items-start mb-16"
              >
                {/* Column 1: Links and Metrics */}
                <div className="flex flex-col gap-10">
                  <div>
                    <h4
                      className={`font-mono text-[10px] sm:text-[11px] mb-6 uppercase tracking-widest font-semibold ${isDarkMode ? "text-zinc-600" : "text-zinc-400"}`}
                    >
                      {TRANSLATIONS[currentLang].projectLinks || "Project Links"}
                    </h4>
                    {selectedProject.liveDemoUrl ? (
                      <div className="flex flex-col gap-4">
                        <a
                          href={selectedProject.liveDemoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`group flex items-center justify-between border-b pb-4 transition-colors ${isDarkMode ? "border-zinc-800 hover:border-zinc-300 text-zinc-300 hover:text-white" : "border-zinc-200 hover:border-zinc-900 text-zinc-600 hover:text-black"}`}
                        >
                          <span className="text-sm md:text-base font-medium">
                            {TRANSLATIONS[currentLang].liveWebsite || "Live Website"}
                          </span>
                          <ArrowUpRight
                            size={18}
                            className="transform group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform"
                          />
                        </a>
                      </div>
                    ) : (
                      <div className={`text-xs sm:text-sm border-b pb-4 leading-relaxed font-light ${isDarkMode ? "text-zinc-500 border-zinc-900" : "text-zinc-400 border-zinc-250"}`}>
                        {currentLang === "en" && "The project is not deployed online or publicly."}
                        {currentLang === "es" && "El proyecto no está alojado en línea o públicamente."}
                        {currentLang === "fr" && "Le projet n'est pas déployé en ligne ou publiquement."}
                        {currentLang === "de" && "Das Projekt ist nicht online oder öffentlich bereitgestellt."}
                        {currentLang === "ja" && "このプロジェクトはオンラインまたは一般に公開されていません。"}
                        {currentLang === "zh" && "该项目未在线或公开部署。"}
                        {!["en", "es", "fr", "de", "ja", "zh"].includes(currentLang) && "The project is not deployed online or publicly."}
                      </div>
                    )}
                  </div>
                </div>

                {/* Column 2: Languages */}
                <div className="flex flex-col gap-10">
                  {selectedProject.languageStats && Object.keys(selectedProject.languageStats).length > 0 && (
                    <div>
                      <h4
                        className={`font-mono text-[10px] sm:text-[11px] mb-6 uppercase tracking-widest font-semibold ${isDarkMode ? "text-zinc-600" : "text-zinc-400"}`}
                      >
                        Languages
                      </h4>
                      
                      {/* Segmented Pixel Horizontal Bar */}
                      <div className={`flex h-3 w-full overflow-hidden rounded-none border-2 mb-4 ${isDarkMode ? "bg-zinc-900 border-zinc-800" : "bg-zinc-200 border-zinc-400"}`}>
                        {getLanguagesForProject(selectedProject).map((lang, idx) => (
                          <motion.div
                            key={`${selectedProject.id}-${lang.name}`}
                            initial={{ width: 0 }}
                            animate={{ width: `${lang.percentage}%` }}
                            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: idx * 0.05 }}
                            style={{
                              backgroundColor: lang.color,
                            }}
                            className={`h-full rounded-none border-r last:border-r-0 ${isDarkMode ? "border-zinc-950" : "border-white"}`}
                            title={`${lang.name}: ${lang.percentage}%`}
                          />
                        ))}
                      </div>

                      {/* Languages Legend */}
                      <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                        {getLanguagesForProject(selectedProject).map((lang) => (
                          <div key={`${selectedProject.id}-${lang.name}`} className="flex items-center gap-2">
                            <span
                              className="w-2.5 h-2.5 rounded-none border border-black/30 inline-block shrink-0"
                              style={{ backgroundColor: lang.color }}
                            />
                            <span className="text-xs font-semibold flex items-center gap-2 leading-none">
                              <span className={isDarkMode ? "text-zinc-200" : "text-zinc-800"}>
                                {lang.name}
                              </span>
                              <span className={isDarkMode ? "text-zinc-500 font-normal" : "text-zinc-400 font-normal"}>
                                <AnimatedPercentage value={lang.percentage} />
                              </span>
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>

              {/* Next and Previous Project Navigation */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: 0.55,
                  duration: 0.8,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={`mt-10 pt-10 border-t ${
                  isDarkMode ? "border-zinc-800 bg-transparent" : "border-zinc-250"
                }`}
              >
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  {/* Previous Project Button */}
                  <button
                    onClick={handlePrevProject}
                    className={`group relative w-full sm:w-1/2 flex items-center justify-start gap-4 p-4 rounded-none border-2 text-left transition-all duration-200 hover:-translate-y-[1px] active:translate-x-[1px] active:translate-y-[1px] cursor-pointer ${
                      isBloodMoonActive
                        ? "bg-[#160508] border-red-700/85 hover:bg-red-950/60 text-red-100 shadow-[3px_3px_0_0_#450a0a]"
                        : isDarkMode
                          ? "bg-[#141418] border-zinc-700 hover:bg-zinc-900 text-zinc-300 shadow-[3px_3px_0_0_#000]"
                          : "bg-[#f6f6f8] border-zinc-800 hover:bg-zinc-100 text-zinc-700 shadow-[3px_3px_0_0_#18181b]"
                    }`}
                  >
                    <PixelCornerBrackets
                      isDarkMode={isDarkMode}
                      accentHex={activeTheme.hex}
                      size="sm"
                      interactive={true}
                      insetClass="inset-1.5"
                      zIndexClass="z-20"
                    />
                    <div
                      className={`flex items-center justify-center w-8 h-8 rounded-none border-2 transition-transform duration-300 group-hover:-translate-x-1 shrink-0 ${
                        isBloodMoonActive
                          ? "border-red-700/80 bg-[#0d0204] text-red-400 group-hover:text-red-200"
                          : isDarkMode
                            ? "border-zinc-700 bg-zinc-950 text-zinc-400 group-hover:text-zinc-100"
                            : "border-zinc-800 bg-white text-zinc-600 group-hover:text-zinc-950"
                      }`}
                    >
                      <ArrowLeft size={14} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div
                        className={`text-[9px] font-mono uppercase tracking-[0.15em] font-medium ${
                          isBloodMoonActive ? "text-red-300/70" : isDarkMode ? "text-zinc-500" : "text-zinc-400"
                        }`}
                      >
                        {TRANSLATIONS[currentLang].previousWork || "Previous Work"}
                      </div>
                      <div
                        className={`text-xs sm:text-sm font-semibold tracking-tight truncate ${
                          isBloodMoonActive
                            ? "text-red-100 group-hover:text-white"
                            : isDarkMode
                              ? "text-zinc-300 group-hover:text-zinc-100"
                              : "text-zinc-800 group-hover:text-zinc-950"
                        }`}
                      >
                        {
                          (() => {
                            const idx = projects.findIndex((p) => p.id === selectedProject.id);
                            const prevItem = projects[idx === 0 ? projects.length - 1 : idx - 1];
                            return prevItem ? prevItem.title : "";
                          })()
                        }
                      </div>
                    </div>
                  </button>

                  {/* Next Project Button */}
                  <button
                    onClick={handleNextProject}
                    className={`group relative w-full sm:w-1/2 flex items-center justify-end gap-4 p-4 rounded-none border-2 text-right transition-all duration-200 hover:-translate-y-[1px] active:translate-x-[1px] active:translate-y-[1px] cursor-pointer ${
                      isBloodMoonActive
                        ? "bg-[#160508] border-red-700/85 hover:bg-red-950/60 text-red-100 shadow-[3px_3px_0_0_#450a0a]"
                        : isDarkMode
                          ? "bg-[#141418] border-zinc-700 hover:bg-zinc-900 text-zinc-300 shadow-[3px_3px_0_0_#000]"
                          : "bg-[#f6f6f8] border-zinc-800 hover:bg-zinc-100 text-zinc-700 shadow-[3px_3px_0_0_#18181b]"
                    }`}
                  >
                    <PixelCornerBrackets
                      isDarkMode={isDarkMode}
                      accentHex={activeTheme.hex}
                      size="sm"
                      interactive={true}
                      insetClass="inset-1.5"
                      zIndexClass="z-20"
                    />
                    <div className="min-w-0 flex-1 order-1 sm:order-none text-left sm:text-right">
                      <div
                        className={`text-[9px] font-mono uppercase tracking-[0.15em] font-medium ${
                          isBloodMoonActive ? "text-red-300/70" : isDarkMode ? "text-zinc-500" : "text-zinc-400"
                        }`}
                      >
                        {TRANSLATIONS[currentLang].nextWork || "Next Work"}
                      </div>
                      <div
                        className={`text-xs sm:text-sm font-semibold tracking-tight truncate ${
                          isBloodMoonActive
                            ? "text-red-100 group-hover:text-white"
                            : isDarkMode
                              ? "text-zinc-300 group-hover:text-zinc-100"
                              : "text-zinc-800 group-hover:text-zinc-950"
                        }`}
                      >
                        {
                          (() => {
                            const idx = projects.findIndex((p) => p.id === selectedProject.id);
                            const nextItem = projects[idx === projects.length - 1 ? 0 : idx + 1];
                            return nextItem ? nextItem.title : "";
                          })()
                        }
                      </div>
                    </div>
                    <div
                      className={`flex items-center justify-center w-8 h-8 rounded-none border-2 transition-transform duration-300 group-hover:translate-x-1 shrink-0 ${
                        isBloodMoonActive
                          ? "border-red-700/80 bg-[#0d0204] text-red-400 group-hover:text-red-200"
                          : isDarkMode
                            ? "border-zinc-700 bg-zinc-950 text-zinc-400 group-hover:text-zinc-100"
                            : "border-zinc-800 bg-white text-zinc-600 group-hover:text-zinc-950"
                      }`}
                    >
                      <ArrowRight size={14} />
                    </div>
                  </button>
                </div>
              </motion.div>
            </div>
          </div>
        </motion.div>
      )}
      </AnimatePresence>

      <AnimatePresence>
        {isScrolled && !isFooterLanded && !isMobilePortraitOpen && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            onClick={scrollToTop}
            className={`fixed bottom-8 left-8 z-50 p-3 rounded-none border-2 transition-all duration-200 hover:-translate-y-[1px] active:translate-x-[1px] active:translate-y-[1px] cursor-pointer ${
              isBloodMoonActive
                ? "bg-[#1b0509] hover:bg-red-950 border-red-600 text-red-100 shadow-[3px_3px_0_0_#7f1d1d]"
                : isDarkMode
                  ? "bg-[#141418] hover:bg-zinc-800 border-zinc-700 text-white shadow-[3px_3px_0_0_#000]"
                  : "bg-[#f6f6f8] hover:bg-zinc-100 border-zinc-800 text-black shadow-[3px_3px_0_0_#18181b]"
            }`}
            aria-label="Scroll to top"
          >
            <ArrowUp size={22} />
          </motion.button>
        )}
      </AnimatePresence>

      <Suspense fallback={null}>
        <ResumeModal
          isOpen={isResumeOpen}
          onClose={() => setIsResumeOpen(false)}
          isDarkMode={isDarkMode}
          isBloodMoonActive={isBloodMoonActive}
          accentHex={activeTheme.hex}
          experiences={EXPERIENCES.map((exp) => ({
            ...exp,
            year: TRANSLATIONS[currentLang][`exp${exp.id}_year`] || exp.year,
            role: TRANSLATIONS[currentLang][`exp${exp.id}_role`] || exp.role,
            company: TRANSLATIONS[currentLang][`exp${exp.id}_company`] || exp.company,
            description: TRANSLATIONS[currentLang][`exp${exp.id}_desc`] || exp.description,
          }))}
          certifications={CERTIFICATIONS_LIST[currentLang] || CERTIFICATIONS_LIST.en}
          profileImageUrl={imgDark}
          translations={TRANSLATIONS[currentLang]}
        />
      </Suspense>

      {/* Contact Modal (Brutalist Takeover) */}
      <AnimatePresence>
        {isContactModalOpen && (
          <motion.div
            key="contact-modal"
            initial={{ clipPath: "inset(100% 0% 0% 0%)", opacity: 0 }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
            exit={{ clipPath: "inset(100% 0% 0% 0%)", opacity: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            data-lenis-prevent
            className={`fixed inset-0 z-[100] flex flex-col p-5 xs:p-6 sm:p-12 lg:p-16 overflow-y-auto overscroll-contain ${isDarkMode ? "bg-zinc-950 text-white" : "bg-zinc-50 text-zinc-900"}`}
          >
            {/* Header / Close */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="relative z-10 flex justify-end items-center mb-8 sm:mb-16 shrink-0 w-full max-w-[1200px] mx-auto"
            >
              <button
                aria-label="Close contact form"
                onClick={handleContactClose}
                className={`flex items-center gap-2 group text-xs font-mono font-bold tracking-widest uppercase px-3 sm:px-4 py-2 border-2 rounded-none transition-all duration-200 hover:-translate-y-[1px] active:translate-x-[1px] active:translate-y-[1px] cursor-pointer ${
                  isBloodMoonActive
                    ? "border-red-600 hover:border-red-400 bg-[#1b0509] text-red-100 hover:text-white shadow-[2px_2px_0_0_#7f1d1d]"
                    : isDarkMode
                      ? "border-zinc-700 hover:border-zinc-500 bg-[#141418] text-zinc-200 hover:text-white shadow-[2px_2px_0_0_#000]"
                      : "border-zinc-800 hover:border-black bg-[#f6f6f8] text-zinc-700 hover:text-black shadow-[2px_2px_0_0_#18181b]"
                }`}
              >
                <span className="hidden xs:inline">{TRANSLATIONS[currentLang].close}</span>{" "}
                <X
                  size={14}
                  className="group-hover:rotate-90 transition-transform duration-300"
                />
              </button>
            </motion.div>

            {/* Content Body */}
            <div className="relative z-10 w-full max-w-[1200px] mx-auto flex-1 flex flex-col justify-start lg:justify-center py-4 sm:py-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-center">
                
                {/* Left Column: Info & Copy Email */}
                <div className="lg:col-span-5 flex flex-col items-center lg:items-start text-center lg:text-left gap-5 sm:gap-8">
                  {/* Social Links on Contact Form */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6, duration: 0.8 }}
                    className="flex gap-3 justify-center lg:justify-start"
                  >
                    <a
                      href="https://x.com/saitokki13"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`w-10 h-10 flex items-center justify-center rounded-none border-2 transition-all duration-200 hover:-translate-y-[1px] active:translate-x-[1px] active:translate-y-[1px] ${
                        isBloodMoonActive
                          ? "border-red-700/85 text-red-200/80 hover:text-red-400 bg-[#180508] shadow-[2px_2px_0_0_#450a0a]"
                          : isDarkMode
                            ? "border-zinc-700 text-zinc-400 hover:text-white bg-[#141418] shadow-[2px_2px_0_0_#000]"
                            : "border-zinc-800 text-zinc-600 hover:text-black bg-[#f6f6f8] shadow-[2px_2px_0_0_#18181b]"
                      }`}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="w-4.5 h-4.5 fill-current"
                      >
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 22.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                      </svg>
                    </a>
                    <a
                      href="https://www.facebook.com/saikiiiiii/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`w-10 h-10 flex items-center justify-center rounded-none border-2 transition-all duration-200 hover:-translate-y-[1px] active:translate-x-[1px] active:translate-y-[1px] ${
                        isBloodMoonActive
                          ? "border-red-700/85 text-red-200/80 hover:text-red-400 bg-[#180508] shadow-[2px_2px_0_0_#450a0a]"
                          : isDarkMode
                            ? "border-zinc-700 text-zinc-400 hover:text-[#1877F2] bg-[#141418] shadow-[2px_2px_0_0_#000]"
                            : "border-zinc-800 text-zinc-600 hover:text-[#1877F2] bg-[#f6f6f8] shadow-[2px_2px_0_0_#18181b]"
                      }`}
                    >
                      <Facebook
                        size={16}
                        fill="currentColor"
                        strokeWidth={0}
                      />
                    </a>
                    <a
                      href="https://www.linkedin.com/in/rafael-abad-1ba458417"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`w-10 h-10 flex items-center justify-center rounded-none border-2 transition-all duration-200 hover:-translate-y-[1px] active:translate-x-[1px] active:translate-y-[1px] ${
                        isBloodMoonActive
                          ? "border-red-700/85 text-red-200/80 hover:text-red-400 bg-[#180508] shadow-[2px_2px_0_0_#450a0a]"
                          : isDarkMode
                            ? "border-zinc-700 text-zinc-400 hover:text-[#0A66C2] bg-[#141418] shadow-[2px_2px_0_0_#000]"
                            : "border-zinc-800 text-zinc-600 hover:text-[#0A66C2] bg-[#f6f6f8] shadow-[2px_2px_0_0_#18181b]"
                      }`}
                      title="LinkedIn"
                    >
                      <Linkedin size={16} />
                    </a>
                    <a
                      href="https://github.com/saaikii"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`w-10 h-10 flex items-center justify-center rounded-none border-2 transition-all duration-200 hover:-translate-y-[1px] active:translate-x-[1px] active:translate-y-[1px] ${
                        isBloodMoonActive
                          ? "border-red-700/85 text-red-200/80 hover:text-red-400 bg-[#180508] shadow-[2px_2px_0_0_#450a0a]"
                          : isDarkMode
                            ? "border-zinc-700 text-zinc-400 hover:text-white bg-[#141418] shadow-[2px_2px_0_0_#000]"
                            : "border-zinc-800 text-zinc-600 hover:text-black bg-[#f6f6f8] shadow-[2px_2px_0_0_#18181b]"
                      }`}
                    >
                      <Github size={16} />
                    </a>
                  </motion.div>

                  <motion.h2
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      delay: 0.4,
                      duration: 0.8,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="text-3xl xs:text-4xl sm:text-5xl lg:text-[4.2rem] font-normal tracking-tight leading-[1.0] lg:leading-[0.95]"
                  >
                    {TRANSLATIONS[currentLang].letsBuild} <br />{" "}
                    <em className="font-display italic transition-colors duration-300">
                      {TRANSLATIONS[currentLang].together}
                    </em>
                  </motion.h2>

                  <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5, duration: 0.8 }}
                    className={`text-xs xs:text-sm sm:text-base md:text-lg font-light max-w-md leading-relaxed ${isDarkMode ? "text-zinc-400" : "text-zinc-500"}`}
                  >
                    {TRANSLATIONS[currentLang].skipFormalities}
                    <br />
                    {TRANSLATIONS[currentLang].tellMeWhat}
                  </motion.p>

                  {/* Clickable, copyable developer email */}
                  <motion.button
                    type="button"
                    onClick={copyEmail}
                    initial={{ opacity: 1, y: 0 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.55, duration: 0.8 }}
                    className={`group relative overflow-hidden flex items-center justify-between w-full max-w-sm px-4 sm:px-5 py-4 sm:py-5 mt-1 rounded-none border-2 text-left transition-all duration-200 hover:-translate-y-[1px] active:translate-x-[1px] active:translate-y-[1px] cursor-pointer ${
                      isBloodMoonActive
                        ? "bg-[#180508] border-red-700/85 hover:bg-[#24070c] shadow-[3px_3px_0_0_#450a0a]"
                        : isDarkMode
                          ? "bg-[#141418] border-zinc-700 hover:bg-zinc-900 shadow-[3px_3px_0_0_#000]"
                          : "bg-[#f6f6f8] border-zinc-800 hover:bg-zinc-100 shadow-[3px_3px_0_0_#18181b]"
                    }`}
                  >
                    <PixelCornerBrackets
                      isDarkMode={isDarkMode}
                      accentHex={activeTheme.hex}
                      size="sm"
                      interactive={true}
                      active={isEmailCopied}
                      insetClass="inset-1.5"
                      zIndexClass="z-20"
                    />
                    <div className="relative z-10 flex flex-col gap-1 w-full pr-8">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[9px] uppercase tracking-[0.2em] opacity-50">
                          {TRANSLATIONS[currentLang].emailAddress || "Email Address"}
                        </span>
                        {isEmailCopied && (
                          <motion.span
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className={`font-mono text-[8px] uppercase tracking-widest px-1.5 py-0.5 rounded-none ${
                              isDarkMode ? "bg-white text-black" : "bg-black text-white"
                            }`}
                          >
                            {TRANSLATIONS[currentLang].copied}
                          </motion.span>
                        )}
                      </div>
                      <div className="relative h-6 mt-0.5 overflow-hidden">
                        <AnimatePresence mode="wait">
                          {!isEmailCopied ? (
                            <span
                              className="absolute text-[11px] xs:text-xs sm:text-sm md:text-base font-mono tracking-tight font-medium"
                            >
                              abadrafael13@gmail.com
                            </span>
                          ) : (
                            <motion.span
                              key="copied-text"
                              initial={{ y: 20, opacity: 0 }}
                              animate={{ y: 0, opacity: 1 }}
                              exit={{ y: -20, opacity: 0 }}
                              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                              className="absolute text-[11px] xs:text-xs sm:text-sm md:text-base font-mono uppercase tracking-widest font-semibold flex items-center gap-1.5"
                            >
                              <span>{TRANSLATIONS[currentLang].readyToPaste}</span>
                              <motion.span 
                                animate={{ opacity: [0.4, 1, 0.4] }} 
                                transition={{ repeat: Infinity, duration: 1.2 }}
                                className="inline-block w-1.5 h-1.5 rounded-none bg-current" 
                              />
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>

                    {/* Square Pixel Copy Icon Button */}
                    <div className="relative z-10 flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-none transition-all duration-300 group-hover:scale-105">
                      <div className={`absolute inset-0 rounded-none border-2 transition-all duration-300 ${isDarkMode ? "bg-zinc-900 border-zinc-700 group-hover:bg-zinc-800" : "bg-white border-zinc-800 group-hover:bg-zinc-100"}`} />
                      <div className="relative overflow-hidden w-4 h-4">
                        <AnimatePresence mode="wait">
                          {!isEmailCopied ? (
                            <motion.div
                              key="icon-copy"
                              initial={{ y: 15, opacity: 0 }}
                              animate={{ y: 0, opacity: 1 }}
                              exit={{ y: -15, opacity: 0 }}
                              transition={{ duration: 0.25 }}
                              className="absolute inset-0 flex items-center justify-center text-zinc-400 group-hover:text-zinc-100"
                            >
                              <Copy size={13} />
                            </motion.div>
                          ) : (
                            <motion.div
                              key="icon-check"
                              initial={{ y: 15, opacity: 0 }}
                              animate={{ y: 0, opacity: 1 }}
                              exit={{ y: -15, opacity: 0 }}
                              transition={{ duration: 0.25 }}
                              className="absolute inset-0 flex items-center justify-center text-emerald-400"
                            >
                              <Check size={13} />
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </motion.button>
                </div>

                {/* Right Column: Interactive Form */}
                <div className="lg:col-span-7 w-full max-w-xl mx-auto lg:max-w-none">
                  <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5, duration: 0.8 }}
                    className={`relative p-5 xs:p-6 sm:p-10 rounded-none border-2 ${
                      isDarkMode 
                        ? "bg-[#141418] border-zinc-700 shadow-[6px_6px_0_0_#000000]" 
                        : "bg-[#f6f6f8] border-zinc-800 shadow-[6px_6px_0_0_#18181b]"
                    }`}
                  >
                    <PixelCornerBrackets
                      isDarkMode={isDarkMode}
                      accentHex={activeTheme.hex}
                      size="lg"
                      interactive={true}
                      active={!!focusedField || contactSubmitSuccess}
                      insetClass="inset-2"
                      zIndexClass="z-20"
                    />
                    {contactSubmitSuccess && (
                      <Suspense fallback={null}>
                        <Confetti />
                      </Suspense>
                    )}
                    {contactSubmitSuccess ? (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex flex-col items-center text-center py-6 sm:py-8 gap-4"
                      >
                        <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-none flex items-center justify-center border-2 shadow-[3px_3px_0_0_#09090b] ${
                          isDarkMode 
                            ? "border-emerald-500/60 text-emerald-400 bg-emerald-950/30" 
                            : "border-emerald-600 text-emerald-600 bg-emerald-50"
                        }`}>
                          <Check size={28} />
                        </div>
                        <h3 className="text-lg sm:text-2xl font-light tracking-tight mt-2">
                          Message Sent!
                        </h3>
                        <p className={`text-xs sm:text-sm font-light max-w-sm ${isDarkMode ? "text-zinc-400" : "text-zinc-500"}`}>
                          Thank you for reaching out. I have received your message and will get back to you as soon as possible.
                        </p>
                        <p className={`text-[11px] font-mono tracking-wider ${isDarkMode ? "text-emerald-500/80" : "text-emerald-600/80"} mt-1`}>
                          Auto-returning to form in {successCountdown}s...
                        </p>
                        <button
                          type="button"
                          onClick={() => setContactSubmitSuccess(false)}
                          className={`mt-3 sm:mt-4 text-xs font-mono tracking-widest uppercase font-bold px-5 py-2 sm:px-6 sm:py-2.5 border-2 rounded-none transition-all duration-200 hover:-translate-y-[1px] active:translate-x-[1px] active:translate-y-[1px] cursor-pointer ${
                            isBloodMoonActive
                              ? "border-red-600 bg-[#1b0509] hover:bg-red-950 text-red-100 shadow-[2px_2px_0_0_#7f1d1d]"
                              : isDarkMode
                                ? "border-zinc-700 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 shadow-[2px_2px_0_0_#000]"
                                : "border-zinc-800 bg-white hover:bg-zinc-100 text-zinc-800 shadow-[2px_2px_0_0_#18181b]"
                          }`}
                        >
                          Send another message now
                        </button>
                      </motion.div>
                    ) : (
                      <motion.form
                        onSubmit={handleFormSubmit}
                        className="flex flex-col gap-4 sm:gap-6"
                        animate={contactFormShake ? { x: [-8, 8, -6, 6, -4, 4, -2, 2, 0] } : {}}
                        transition={{ duration: 0.4 }}
                      >
                        {failedActionStreak > 0 && failedActionStreak < MAX_FAILED_STREAK && (
                          <div
                            className={`flex items-center justify-between gap-3 text-xs font-mono tracking-wider ${
                              isDarkMode ? "text-rose-400" : "text-rose-600"
                            }`}
                          >
                            <span>
                              Validation attempts remaining: {MAX_FAILED_STREAK - failedActionStreak} / {MAX_FAILED_STREAK}
                            </span>
                            <span aria-hidden="true" className="tabular-nums">
                              {"♥ ".repeat(MAX_FAILED_STREAK - failedActionStreak)}
                              {"♡ ".repeat(failedActionStreak)}
                            </span>
                          </div>
                        )}

                        {contactSubmitError && (
                          <div className={`p-4 rounded-none border-2 text-xs sm:text-sm font-light ${
                            isDarkMode 
                              ? "bg-rose-950/30 border-rose-500/50 text-rose-400" 
                              : "bg-rose-50 border-rose-500 text-rose-600"
                          }`}>
                            {contactSubmitError}
                          </div>
                        )}

                        {/* Name Field */}
                        <div className="relative flex flex-col">
                          <input
                            ref={contactNameInputRef}
                            id="contact-name"
                            type="text"
                            name="name"
                            value={contactFormData.name}
                            onChange={handleInputChange}
                            onFocus={() => setFocusedField("name")}
                            onBlur={(e) => {
                              handleBlur(e);
                              setFocusedField(null);
                            }}
                            disabled={isContactSubmitting}
                            placeholder={focusedField === "name" ? (TRANSLATIONS[currentLang].placeholderName || "John Doe") : ""}
                            className={`w-full pl-4 pr-11 sm:pl-4.5 sm:pr-12 pt-6 pb-2 rounded-none border-2 text-[16px] md:text-sm font-light focus:outline-none transition-all duration-200 ${
                              contactFormErrors.name
                                ? "border-rose-500 bg-rose-500/5"
                                : isDarkMode
                                  ? "bg-zinc-950/70 border-zinc-700"
                                  : "bg-white border-zinc-400"
                            }`}
                            style={focusedField === "name" && !contactFormErrors.name ? { 
                              borderColor: "var(--theme-color-hex, " + activeTheme.hex + ")", 
                              boxShadow: `2px 2px 0 0 var(--theme-color-hex, ${activeTheme.hex})` 
                            } : {}}
                          />
                          <label 
                            htmlFor="contact-name" 
                            className={`absolute left-4 font-mono uppercase tracking-[0.15em] font-medium pointer-events-none transition-all duration-300 ${
                              focusedField === "name" || contactFormData.name 
                                ? "top-1.5 text-[9px] opacity-70" 
                                : "top-3.5 sm:top-4 text-[11px] sm:text-xs opacity-50"
                            }`}
                            style={focusedField === "name" && !contactFormErrors.name ? { color: "var(--theme-color-hex, " + activeTheme.hex + ")" } : {}}
                          >
                            {TRANSLATIONS[currentLang].fullName || "Full Name"}
                          </label>
                          {renderFieldStatusIcon("name")}
                          {contactFormErrors.name && (
                            <span className="text-[11px] sm:text-xs text-rose-500 font-light mt-0.5">
                              {contactFormErrors.name}
                            </span>
                          )}
                        </div>

                        {/* Email Field */}
                        <div className="relative flex flex-col">
                          <input
                            id="contact-email"
                            type="email"
                            name="email"
                            value={contactFormData.email}
                            onChange={handleInputChange}
                            onFocus={() => setFocusedField("email")}
                            onBlur={(e) => {
                              handleBlur(e);
                              setFocusedField(null);
                            }}
                            disabled={isContactSubmitting}
                            placeholder={focusedField === "email" ? (TRANSLATIONS[currentLang].placeholderEmail || "hello@example.com") : ""}
                            className={`w-full pl-4 pr-11 sm:pl-4.5 sm:pr-12 pt-6 pb-2 rounded-none border-2 text-[16px] md:text-sm font-light focus:outline-none transition-all duration-200 ${
                              contactFormErrors.email
                                ? "border-rose-500 bg-rose-500/5"
                                : isDarkMode
                                  ? "bg-zinc-950/70 border-zinc-700"
                                  : "bg-white border-zinc-400"
                            }`}
                            style={focusedField === "email" && !contactFormErrors.email ? { 
                              borderColor: "var(--theme-color-hex, " + activeTheme.hex + ")", 
                              boxShadow: `2px 2px 0 0 var(--theme-color-hex, ${activeTheme.hex})` 
                            } : {}}
                          />
                          <label 
                            htmlFor="contact-email" 
                            className={`absolute left-4 font-mono uppercase tracking-[0.15em] font-medium pointer-events-none transition-all duration-300 ${
                              focusedField === "email" || contactFormData.email 
                                ? "top-1.5 text-[9px] opacity-70" 
                                : "top-3.5 sm:top-4 text-[11px] sm:text-xs opacity-50"
                            }`}
                            style={focusedField === "email" && !contactFormErrors.email ? { color: "var(--theme-color-hex, " + activeTheme.hex + ")" } : {}}
                          >
                            {TRANSLATIONS[currentLang].emailAddress || "Email Address"}
                          </label>
                          {renderFieldStatusIcon("email")}
                          {contactFormErrors.email && (
                            <span className="text-[11px] sm:text-xs text-rose-500 font-light mt-0.5">
                              {contactFormErrors.email}
                            </span>
                          )}
                        </div>

                        {/* Message Field */}
                        <div className="relative flex flex-col">
                          <textarea
                            id="contact-message"
                            name="message"
                            rows={4}
                            value={contactFormData.message}
                            onChange={handleInputChange}
                            onFocus={() => setFocusedField("message")}
                            onBlur={(e) => {
                              handleBlur(e);
                              setFocusedField(null);
                            }}
                            disabled={isContactSubmitting}
                            placeholder={focusedField === "message" ? (TRANSLATIONS[currentLang].placeholderProject || "Tell me about your project, idea, or role...") : ""}
                            className={`w-full pl-4 pr-11 sm:pl-4.5 sm:pr-12 pt-6 pb-2 rounded-none border-2 text-[16px] md:text-sm font-light focus:outline-none resize-none transition-all duration-200 ${
                              contactFormErrors.message
                                ? "border-rose-500 bg-rose-500/5"
                                : isDarkMode
                                  ? "bg-zinc-950/70 border-zinc-700"
                                  : "bg-white border-zinc-400"
                            }`}
                            style={focusedField === "message" && !contactFormErrors.message ? { 
                              borderColor: "var(--theme-color-hex, " + activeTheme.hex + ")", 
                              boxShadow: `2px 2px 0 0 var(--theme-color-hex, ${activeTheme.hex})` 
                            } : {}}
                          />
                          <label 
                            htmlFor="contact-message" 
                            className={`absolute left-4 font-mono uppercase tracking-[0.15em] font-medium pointer-events-none transition-all duration-300 ${
                              focusedField === "message" || contactFormData.message 
                                ? "top-1.5 text-[9px] opacity-70" 
                                : "top-3.5 sm:top-4 text-[11px] sm:text-xs opacity-50"
                            }`}
                            style={focusedField === "message" && !contactFormErrors.message ? { color: "var(--theme-color-hex, " + activeTheme.hex + ")" } : {}}
                          >
                            {TRANSLATIONS[currentLang].projectDetails || "Message"}
                          </label>
                          {renderFieldStatusIcon("message")}
                          {contactFormErrors.message && (
                            <span className="text-[11px] sm:text-xs text-rose-500 font-light mt-0.5">
                              {contactFormErrors.message}
                            </span>
                          )}
                        </div>

                        {/* Honeypot Field for Spam Protection */}
                        <div style={{ display: "none" }} aria-hidden="true">
                          <input
                            type="text"
                            name="websiteUrl"
                            value={contactFormData.websiteUrl || ""}
                            onChange={handleInputChange}
                            tabIndex={-1}
                            autoComplete="off"
                          />
                        </div>

                        {/* Submit Button & Clear Draft Action Group */}
                        <div className="flex gap-3 mt-1 w-full">
                          {/* Clear Draft Button */}
                          {(contactFormData.name || contactFormData.email || contactFormData.message) && (
                            <button
                              aria-label="Clear draft"
                              type="button"
                              onClick={handleClearDraft}
                              title="Clear draft"
                              className={`flex items-center justify-center gap-2 px-4 py-3.5 sm:py-4 rounded-none border-2 text-xs font-mono tracking-widest uppercase font-bold transition-all duration-200 hover:-translate-y-[1px] active:translate-x-[1px] active:translate-y-[1px] cursor-pointer shrink-0 ${
                                isBloodMoonActive
                                  ? "bg-[#1b0509] hover:bg-red-950 border-red-700 text-red-200 hover:text-white shadow-[2px_2px_0_0_#450a0a]"
                                  : isDarkMode
                                    ? "bg-zinc-900 hover:bg-zinc-800 border-zinc-700 text-zinc-300 hover:text-white shadow-[2px_2px_0_0_#000]"
                                    : "bg-zinc-100 hover:bg-zinc-200 border-zinc-800 text-zinc-700 hover:text-black shadow-[2px_2px_0_0_#18181b]"
                              }`}
                            >
                              <Trash2 size={13} />
                              <span className="hidden xs:inline">Clear</span>
                            </button>
                          )}

                          {/* Submit Button */}
                          <button
                            type="submit"
                            disabled={isContactSubmitting}
                            className={`group flex-1 relative overflow-hidden flex items-center justify-center gap-2 py-3.5 sm:py-4 rounded-none border-2 text-xs font-mono tracking-widest uppercase font-bold transition-all duration-200 hover:-translate-y-[1px] active:translate-x-[1px] active:translate-y-[1px] disabled:opacity-50 disabled:pointer-events-none cursor-pointer ${
                              isBloodMoonActive
                                ? "bg-red-600 border-red-950 text-white hover:bg-red-500 shadow-[3px_3px_0_0_#450a0a]"
                                : isDarkMode
                                  ? "bg-white border-zinc-950 text-black hover:bg-zinc-100 shadow-[3px_3px_0_0_#000]"
                                  : "bg-black border-zinc-950 text-white hover:bg-zinc-900 shadow-[3px_3px_0_0_#71717a]"
                            }`}
                          >
                            {isContactSubmitting ? (
                              <>
                                <span className="animate-spin inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-none" />
                                {TRANSLATIONS[currentLang].sending || "Sending..."}
                              </>
                            ) : (
                              <>
                                {TRANSLATIONS[currentLang].sendInquiry || "Send Message"}
                                <Send size={13} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-300" />
                              </>
                            )}
                          </button>
                        </div>
                      </motion.form>
                    )}
                  </motion.div>
                </div>

              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cookie Consent Banner */}
      <AnimatePresence>
        {showCookieConsent && (
          <div className="fixed bottom-4 sm:bottom-8 left-0 right-0 z-[110] flex justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className={`relative pointer-events-auto w-full max-w-[400px] p-6 sm:p-8 rounded-none border-2 ${
                isDarkMode
                  ? "bg-[#141418] border-zinc-700 text-zinc-100 shadow-[6px_6px_0_0_#000000]"
                  : "bg-[#f6f6f8] border-zinc-800 text-zinc-900 shadow-[6px_6px_0_0_#18181b]"
              }`}
            >
              <PixelCornerBrackets
                isDarkMode={isDarkMode}
                accentHex={activeTheme.hex}
                size="md"
                interactive={false}
                active={true}
                insetClass="inset-1.5"
                zIndexClass="z-20"
              />
              <div className="flex flex-col gap-4">
                <div className="flex justify-between items-start">
                  <h3 className="font-mono text-xs tracking-widest uppercase font-semibold flex items-center gap-2">
                    <BoxSelect
                      size={16}
                      className={isDarkMode ? "text-zinc-400" : "text-zinc-500"}
                    />
                    Cookie Policy
                  </h3>
                </div>
                <p
                  className={`text-sm tracking-tight font-light leading-relaxed ${isDarkMode ? "text-zinc-400" : "text-zinc-500"}`}
                >
                  This site uses local storage (cookies) to remember your
                  preferences and ensure a seamless, high-quality experience.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 mt-4">
                  <button
                    onClick={() => {
                      localStorage.setItem("cookieConsent", "true");
                      const currentDocked = sessionStorage.getItem("musicPlayerDocked");
                      if (currentDocked) {
                        localStorage.setItem("musicPlayerDocked", currentDocked);
                        sessionStorage.removeItem("musicPlayerDocked");
                      }
                      setShowCookieConsent(false);
                    }}
                    className={`flex-1 py-3 px-4 rounded-none border-2 text-xs font-mono tracking-widest uppercase font-bold transition-all hover:-translate-y-[1px] active:translate-x-[1px] active:translate-y-[1px] cursor-pointer ${
                      isBloodMoonActive
                        ? "bg-red-600 border-red-950 text-white hover:bg-red-500 shadow-[2px_2px_0_0_#450a0a]"
                        : isDarkMode
                          ? "bg-white border-zinc-950 text-black hover:bg-zinc-200 shadow-[2px_2px_0_0_#000]"
                          : "bg-black border-zinc-950 text-white hover:bg-zinc-800 shadow-[2px_2px_0_0_#71717a]"
                    }`}
                  >
                    Accept
                  </button>
                  <button
                    onClick={() => {
                      localStorage.setItem("cookieConsent", "refused");
                      localStorage.removeItem("globalClickCount");
                      localStorage.removeItem("musicPlayerDocked");
                      setShowCookieConsent(false);
                    }}
                    className={`flex-1 py-3 px-4 rounded-none border-2 text-xs font-mono tracking-widest uppercase font-bold transition-all hover:-translate-y-[1px] active:translate-x-[1px] active:translate-y-[1px] cursor-pointer ${
                      isBloodMoonActive
                        ? "border-red-700 hover:border-red-500 text-red-200 hover:text-white bg-[#1b0509] shadow-[2px_2px_0_0_#450a0a]"
                        : isDarkMode
                          ? "border-zinc-700 hover:border-zinc-500 text-zinc-300 hover:text-white bg-zinc-900 shadow-[2px_2px_0_0_#000]"
                          : "border-zinc-800 hover:border-black text-zinc-700 hover:text-black bg-white shadow-[2px_2px_0_0_#18181b]"
                    }`}
                  >
                    Refuse
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>



      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className={`fixed bottom-6 m-auto left-0 right-0 w-max max-w-xs z-[60] flex items-center gap-3 px-5 py-3 rounded-none border-2 shadow-[4px_4px_0_0_#09090b] font-mono ${
              isDarkMode 
                ? "bg-[#141418] text-white" 
                : "bg-[#f6f6f8] text-black"
            }`}
            style={{ borderColor: `rgba(var(--theme-color-rgb, ${activeTheme.rgb.join(",")}), 0.85)` }}
          >
            <span className={`flex flex-shrink-0 items-center justify-center w-6 h-6 rounded-none border border-black/30 text-white`}
              style={{ backgroundColor: "var(--theme-color-hex, " + activeTheme.hex + ")" }}
            >
              <Check size={12} className="stroke-[3]" />
            </span>
            <span className="text-sm font-medium tracking-tight">
              Email {TRANSLATIONS[currentLang].copied || "Copied"}!
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <GameOverModal
        isOpen={isGameOverOpen}
        reason={gameOverReason}
        detail={gameOverDetail}
        failedAttempts={Math.max(1, failedActionStreak)}
        idleSeconds={Math.round(INACTIVITY_GAME_OVER_MS / 1000)}
        activeSection={activeSection}
        accentHex={activeTheme.hex}
        onContinue={handleGameOverContinue}
        onRestartFromTop={handleGameOverRestart}
      />
    </div>
  );
}
