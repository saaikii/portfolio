/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  ArrowDown,
  ArrowUp,
  Mail,
  Facebook,
  Github,
  Twitter,
  Linkedin,
  Youtube,
  Sun,
  Moon,
  X,
  Figma,
  Code,
  Smartphone,
  PenTool,
  Layout,
  Layers,
  MonitorSmartphone,
  ExternalLink,
  FileText,
  Palette,
  Type,
  Box,
  ArrowUpRight,
  Copy,
  Check,
  AppWindow,
  Cpu,
  Wind,
  Activity,
  Zap,
  BoxSelect,
  Loader2,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ArrowLeft,
  ArrowRight,
  Play,
  Pause,
  Volume1,
  Volume2,
  VolumeX,
  PictureInPicture,
  Maximize,
  Minimize,
  Languages,
  MousePointer,
  GitFork,
  Star,
  RefreshCw,
  Trash2,
  RotateCcw,
} from "lucide-react";
import React, { useEffect, useRef, useState, useMemo } from "react";
import Matter from "matter-js";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useSpring,
  useMotionValue,
  useMotionValueEvent,
  useInView,
  useMotionTemplate,
} from "motion/react";
import MouseTrail from "./components/MouseTrail";
import TerminalLoader from "./components/TerminalLoader";
import { Tooltip } from "./components/Tooltip";
import { FluidCanvas } from "react-webgl-fluid-canvas";
import {
  ExperienceAccordionItem,
  type Experience,
} from "./components/ExperienceAccordionItem";
import {
  CertificationAccordionItem,
  type Certification,
} from "./components/CertificationAccordionItem";
import Lenis from "lenis";
import { SafeImage } from "./components/SafeImage";
import { ResumeModal } from "./components/ResumeModal";
import { MusicPlayerProfile } from "./components/MusicPlayerProfile";
import { InteractiveAsciiArt } from "./components/InteractiveAsciiArt";
import { Marquee } from "./components/Marquee";
import { NotFound } from "./components/NotFound";
import { VinylRecord } from "./components/VinylRecord";
import { Analytics } from "@vercel/analytics/react";

import imgDark from "./assets/profile.jpg";
import figmaLogo from "./assets/figma.png";
import reactLogo from "./assets/react.png";
import tsLogo from "./assets/typescript.png";
import framerLogo from "./assets/framer.png";
import adobeLogo from "./assets/adobe.png";
import splineLogo from "./assets/spline.png";
import geminiLogo from "./assets/gemini.png";

const FluidToggleIcon = ({ enabled, className = "" }: { enabled: boolean; className?: string }) => {
  return (
    <div className={`relative flex items-center justify-center overflow-visible ${className}`}>
      {/* The Mouse Pointer Icon */}
      <motion.div
        animate={{
          x: enabled ? -1 : 0,
          y: enabled ? -1 : 0,
          rotate: enabled ? 0 : -25,
          scale: enabled ? 1 : 0.85
        }}
        transition={{ type: "spring", stiffness: 450, damping: 15 }}
        className="relative flex items-center justify-center overflow-visible w-full h-full"
      >
        <MousePointer className={`w-full h-full flex-shrink-0 ${enabled ? "rainbow-active-icon" : "opacity-45"}`} />
      </motion.div>

      {/* diagonal cross line overlay when disabled */}
      <AnimatePresence>
        {!enabled && (
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            exit={{ scaleX: 0 }}
            transition={{ duration: 0.15 }}
            className="absolute h-[1.5px] bg-zinc-400 dark:bg-zinc-500 rotate-45 transform origin-center rounded-full"
            style={{ width: "140%", top: "45%", left: "-20%" }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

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
  video?: string;
  videos?: string[];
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

const Skeleton = ({ className }: { className?: string }) => (
  <div className={`animate-pulse bg-zinc-800 rounded ${className}`} />
);

const getTechIcon = (name: string, isDarkMode: boolean, customIcon?: React.ReactNode): React.ReactNode => {
  if (customIcon) return customIcon;
  
  const lowercase = name.toLowerCase().trim();
  
  if (lowercase === "react" || lowercase === "reactjs" || lowercase === "react.js") {
    return <img src={reactLogo} alt="React" className="w-4 h-4 object-contain" />;
  }
  if (lowercase === "typescript" || lowercase === "ts") {
    return <img src={tsLogo} alt="TypeScript" className="w-4 h-4 object-contain" />;
  }
  if (lowercase === "figma") {
    return <img src={figmaLogo} alt="Figma" className="w-4 h-4 object-contain" />;
  }
  if (lowercase === "framer" || lowercase === "framer motion" || lowercase === "framer-motion" || lowercase === "motion") {
    return <img src={framerLogo} alt="Framer" className="w-4 h-4 object-contain" />;
  }
  if (lowercase === "gemini" || lowercase === "gemini api" || lowercase === "ai" || lowercase === "google genai") {
    return <img src={geminiLogo} alt="Gemini" className="w-4 h-4 object-contain" />;
  }
  if (lowercase === "adobe" || lowercase === "photoshop" || lowercase === "illustrator") {
    return <img src={adobeLogo} alt="Adobe" className="w-4 h-4 object-contain" />;
  }
  if (lowercase === "spline" || lowercase === "spline 3d" || lowercase === "3d") {
    return <img src={splineLogo} alt="Spline" className="w-4 h-4 object-contain" />;
  }

  if (lowercase.includes("python") || lowercase.includes("django") || lowercase.includes("flask") || lowercase.includes("go") || lowercase.includes("rust") || lowercase.includes("ruby") || lowercase === "c++" || lowercase === "c#" || lowercase === "java" || lowercase === "cpu") {
    return <Cpu size={14} />;
  }
  if (lowercase.includes("css") || lowercase.includes("html") || lowercase.includes("tailwind") || lowercase.includes("bootstrap") || lowercase === "layout") {
    return <Layout size={14} />;
  }
  if (lowercase.includes("javascript") || lowercase.includes("node") || lowercase.includes("js") || lowercase.includes("express") || lowercase.includes("nest")) {
    return <Code size={14} />;
  }
  if (lowercase.includes("database") || lowercase.includes("sql") || lowercase.includes("mongo") || lowercase.includes("postgres") || lowercase.includes("db") || lowercase.includes("prisma") || lowercase.includes("supabase") || lowercase.includes("firebase")) {
    return <Layers size={14} />;
  }
  if (lowercase.includes("vulkan") || lowercase.includes("webgl") || lowercase.includes("three")) {
    return <Box size={14} />;
  }
  if (lowercase.includes("stripe") || lowercase.includes("payment") || lowercase.includes("android") || lowercase.includes("ios") || lowercase.includes("mobile")) {
    return <Smartphone size={14} />;
  }
  if (lowercase.includes("design") || lowercase.includes("sketch") || lowercase.includes("canva") || lowercase.includes("vector") || lowercase.includes("tool") || lowercase === "photoshop") {
    return <PenTool size={14} />;
  }
  
  return <Code size={14} />;
};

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

const Word = ({
  children,
  progress,
  range,
  isItalic,
  isDarkMode,
}: {
  children: string;
  progress: any;
  range: [number, number];
  isItalic?: boolean;
  isDarkMode: boolean;
  key?: string;
}) => {
  const opacity = useTransform(progress, (latest: number) => {
    if (latest <= range[0]) return 0;
    if (latest >= range[1]) return 1;
    return (latest - range[0]) / (range[1] - range[0]);
  });

  const x = useTransform(progress, (latest: number) => {
    if (latest <= range[0]) return -30;
    if (latest >= range[1]) return 0;
    const pct = (latest - range[0]) / (range[1] - range[0]);
    return -30 * (1 - pct);
  });

  const filter = useTransform(progress, (latest: number) => {
    if (latest <= range[0]) return "blur(12px)";
    if (latest >= range[1]) return "blur(0px)";
    const pct = (latest - range[0]) / (range[1] - range[0]);
    const currentBlur = 12 * (1 - pct);
    return `blur(${currentBlur.toFixed(2)}px)`;
  });

  return (
    <motion.span
      style={{ opacity, x, filter, willChange: "transform, opacity, filter" }}
      className={`inline-block transition-colors duration-300 ${
        isItalic
          ? "font-display italic text-zinc-500 font-normal pr-1"
          : isDarkMode
            ? "text-zinc-100 font-light"
            : "text-zinc-900 font-light"
      }`}
    >
      {children}
    </motion.span>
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

  let percentageSum = 0;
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
    if (githubRepo.fullName && fUrl.toLowerCase().includes(githubRepo.fullName.toLowerCase())) {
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
    image: "https://images.unsplash.com/photo-1542831371-29b0f74f9713?auto=format&fit=crop&w=1200&q=80",
    images: [
      "https://images.unsplash.com/photo-1542831371-29b0f74f9713?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1200&q=80",
    ],
    description:
      "An immersive digital tourism portal and localized guide system designed to highlight cultural heritage, local attractions, and travel points of interest. Formulated with fluid scroll micro-animations, multi-category search indices, and modern UX flows that drive community and local business engagements.",
    tags: ["Blade"],
    liveDemoUrl: "https://github.com/saaikii/CEMCDO-tourism",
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
    image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80",
    images: [
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1541462608141-2ff01dd914e0?auto=format&fit=crop&w=1200&q=80",
    ],
    description:
      "A comprehensive municipal web platform and public information hub built for the city of General Santos. Integrates regional services, community registrations, and civic newsboards using an eye-safe, high-contrast dashboard system built for speed and seamless interactions.",
    technologies: [
      {
        name: "Figma",
        icon: (
          <img src={figmaLogo} alt="Figma" className="w-4 h-4 object-contain" />
        ),
      },
      {
        name: "React",
        icon: (
          <img src={reactLogo} alt="React" className="w-4 h-4 object-contain" />
        ),
      },
      { name: "Tailwind CSS", icon: <Layout size={16} /> },
    ],
    tags: ["City Portal", "Civic Tech", "UX/UI", "Community"],
    liveDemoUrl: "https://example.com/demo",
    languageStats: { "TypeScript": 142104, "CSS": 58210, "HTML": 12104 },
    updatedAt: "2024-11-20T09:15:00Z"
  },
  {
    id: 3,
    title: "ABTC Capstone",
    year: "2024",
    category: "Full-Stack Dashboard System",
    image: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1200&q=80",
    images: [
      "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?auto=format&fit=crop&w=1200&q=80",
    ],
    description:
      "Our premier engineering capstone and control system built to manage complex diagnostics, academic evaluations, and secure data pipelines. Designed with rich canvas trackers, micro-charts and interactive stats layouts to convert legacy spreadsheets into a unified workspace.",
    technologies: [
      {
        name: "React",
        icon: (
          <img src={reactLogo} alt="React" className="w-4 h-4 object-contain" />
        ),
      },
      {
        name: "TypeScript",
        icon: (
          <img
            src={tsLogo}
            alt="TypeScript"
            className="w-4 h-4 object-contain"
          />
        ),
      },
      { name: "D3.js", icon: <Layers size={16} /> },
    ],
    tags: ["Capstone", "Diagnostics", "Charts", "Management"],
    caseStudyUrl: "https://example.com/case-study",
    languageStats: { "TypeScript": 210452, "HTML": 10521 },
    updatedAt: "2024-08-04T16:45:10Z"
  },
  {
    id: 4,
    title: "Fashion Store",
    year: "2025",
    category: "Luxury E-Commerce Experience",
    image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80",
    images: [
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=80"
    ],
    description:
      "An upscale fashion retail application engineered to serve as an immersive digital runway. Merges elegant minimalist layouts, product display interactions, stripe integrations, and fluid micro-transitions to present curated garment lines flawlessly.",
    technologies: [
      {
        name: "Framer",
        icon: (
          <img
            src={framerLogo}
            alt="Framer"
            className="w-4 h-4 object-contain"
          />
        ),
      },
      {
        name: "React",
        icon: (
          <img src={reactLogo} alt="React" className="w-4 h-4 object-contain" />
        ),
      },
      { name: "Stripe", icon: <Smartphone size={16} /> },
    ],
    tags: ["E-commerce", "High Fashion", "Visual Design", "Checkout"],
    languageStats: { "TypeScript": 154020, "CSS": 34912, "HTML": 10521 },
    updatedAt: "2025-01-22T10:10:00Z"
  },
];

const EXPERIENCES: Experience[] = [
  {
    id: 1,
    year: "2020 — 2024",
    role: "B.S. in Information Technology",
    company: "Holy Trinity College of General Santos City",
    description:
      "Successfully graduated with a Bachelor of Science in Information Technology. Focused on enterprise software systems, data network design, advanced computer programming, and full-stack system architecture. Acquired core competencies in designing, developing, deploying, and maintaining secure database models and robust interactive terminal applications.",
    skills: [],
  },
];

const CERTIFICATIONS_LIST: Record<string, Certification[]> = {
  en: [
    {
      id: "01",
      code: "TESDA-CSS",
      title: "TESDA CSS (Computer System Servicing) NC II",
      issuer: "TESDA",
      desc: "National certificate validating core competencies in setting up computer networks, configuring servers, and maintaining systems hardware."
    },
    {
      id: "02",
      code: "CCNA",
      title: "Cisco Certified Network Associate",
      issuer: "Cisco Systems",
      desc: "Hands-on capabilities in switching architectures, IP routers, subnet subnetting strategies, and secure network infrastructure routing."
    },
    {
      id: "03",
      code: "AWS-CP",
      title: "AWS Certified Practitioner",
      issuer: "Amazon Web Services",
      desc: "Validated understanding of the global AWS Cloud framework, default cloud security compliance, IAM accounts, and elastic infrastructure."
    },
    {
      id: "04",
      code: "Google-IT",
      title: "Google IT Support Professional",
      issuer: "Google",
      desc: "Foundation in Linux command line workflows, advanced systems repair, directory administration, and scalable network diagnostics."
    }
  ],
  es: [
    {
      id: "01",
      code: "TESDA-CSS",
      title: "TESDA CSS (Servicio de Sistemas Informáticos) NC II",
      issuer: "TESDA",
      desc: "Certificado nacional que valida competencias clave en configuración de redes, servidores informáticos y mantenimiento de hardware de sistemas."
    },
    {
      id: "02",
      code: "CCNA",
      title: "Cisco Certified Network Associate",
      issuer: "Cisco Systems",
      desc: "Capacidades prácticas en infraestructuras de enrutamiento y conmutación Cisco, redes LAN/WAN y subredes IP."
    },
    {
      id: "03",
      code: "AWS-CP",
      title: "AWS Certified Practitioner",
      issuer: "Amazon Web Services",
      desc: "Comprensión de la infraestructura global de la nube de AWS, políticas de seguridad federada, IAM y servicios elásticos."
    },
    {
      id: "04",
      code: "Google-IT",
      title: "Google IT Support Professional",
      issuer: "Google",
      desc: "Fundamentos sólidos en la terminal de Linux, reparación del hardware/software, redes y soporte técnico empresarial."
    }
  ],
  fr: [
    {
      id: "01",
      code: "TESDA-CSS",
      title: "TESDA CSS (Maintenance des Systèmes Informatiques) NC II",
      issuer: "TESDA",
      desc: "Certificat national validant les compétences dans la configuration de réseaux informatiques, les serveurs et la maintenance matérielle."
    },
    {
      id: "02",
      code: "CCNA",
      title: "Cisco Certified Network Associate",
      issuer: "Cisco Systems",
      desc: "Maîtrise de l'administration réseau, configuration des protocoles de routage IP Cisco et structuration des sous-réseaux."
    },
    {
      id: "03",
      code: "AWS-CP",
      title: "AWS Certified Practitioner",
      issuer: "Amazon Web Services",
      desc: "Validation des connaissances du Cloud AWS, de la sécurité par politique IAM, du stockage et des bases de données."
    },
    {
      id: "04",
      code: "Google-IT",
      title: "Google IT Support Professional",
      issuer: "Google",
      desc: "Compétences professionnelles sur le shell Linux, l'administration système et la maintenance informatique avancée."
    }
  ],
  de: [
    {
      id: "01",
      code: "TESDA-CSS",
      title: "TESDA CSS (Computersystem-Wartung & Support) NC II",
      issuer: "TESDA",
      desc: "Nationales Zertifikat zur Validierung von Kompetenzen bei der Einrichtung von Computernetzwerken, Servern und Hardware-Wartung."
    },
    {
      id: "02",
      code: "CCNA",
      title: "Cisco Certified Network Associate",
      issuer: "Cisco Systems",
      desc: "Ziele in Switching-Systemen, Routing-Protokollen, IP-Subnetzstrukturen und modernen Transportprotokollen."
    },
    {
      id: "03",
      code: "AWS-CP",
      title: "AWS Certified Practitioner",
      issuer: "Amazon Web Services",
      desc: "Kenntnisse der globalen AWS-Cloud-Infrastruktur, Sicherheitsstandards, IAM-Ressourcenverwaltung und Cloud-Dienste."
    },
    {
      id: "04",
      code: "Google-IT",
      title: "Google IT Support Professional",
      issuer: "Google",
      desc: "Fähigkeiten in Linux-Befehlszeilen, Systemadministration, lokaler Hardwarekonfiguration und IT-Troubleshooting."
    }
  ],
  ja: [
    {
      id: "01",
      code: "TESDA-CSS",
      title: "TESDA CSS コンピュータシステム整備士国家資格 NC II",
      issuer: "TESDA",
      desc: "ＰＣネットワーク、サーバー構成、およびシステムハードウェアの高度なトラブルシューティングと保守を証明するフィリピン国家資格。"
    },
    {
      id: "02",
      code: "CCNA",
      title: "Cisco Certified Network Associate",
      issuer: "Cisco Systems",
      desc: "ルーターおよびレイヤー2/3スイッチ設計、VLANルーティング、IPアドレッシング、トラブルシューティングを証明。"
    },
    {
      id: "03",
      code: "AWS-CP",
      title: "AWS Certified Practitioner",
      issuer: "Amazon Web Services",
      desc: "AWS クラウドプラットフォーム、データセキュリティ基本原則、ロール設計（IAM）、および主要リソース概念の証明。"
    },
    {
      id: "04",
      code: "Google-IT",
      title: "Google IT Support Professional",
      issuer: "Google",
      desc: "Linuxコマンドライン操作、システム管理自動化、トラブルシュート、および network インフラの基本的整備力。"
    }
  ],
  zh: [
    {
      id: "01",
      code: "TESDA-CSS",
      title: "TESDA CSS 计算机系统技术服务国家二级证书 NC II",
      issuer: "TESDA",
      desc: "国家级专业证书，验证在计算机网络组建、服务器部署和硬件系统维护方面的核心技术能力。"
    },
    {
      id: "02",
      code: "CCNA",
      title: "Cisco Certified Network Associate",
      issuer: "Cisco Systems",
      desc: "验证在 IP 路由协议、子网配置、Cisco 网元交换和分层企业级网络基础设施维护中的核心技能。"
    },
    {
      id: "03",
      code: "AWS-CP",
      title: "AWS Certified Practitioner",
      issuer: "Amazon Web Services",
      desc: "验证对 AWS 安全运营策略、责任共担模型、多维虚拟专公有网络环境建设及安全维护相关的核心技能。"
    },
    {
      id: "04",
      code: "Google-IT",
      title: "Google IT Support Professional",
      issuer: "Google",
      desc: "掌握在 Linux CLI 环境管理、多租户网络寻址维护、主流客户端架构调试以及系统生命周期中的技术技能。"
    }
  ]
};

interface Testimonial {
  id: number;
  quote: string;
  author: string;
  title: string;
  company: string;
}

const TESTIMONIALS: Testimonial[] = [
  {
    id: 1,
    quote:
      "Working with Rafael was a masterclass in design thinking. He doesn't just build pixels; he builds emotional connections. Our conversion rates spiked significantly after the redesign.",
    author: "Elena Rodriguez",
    title: "Head of Product",
    company: "SaaSify",
  },
  {
    id: 2,
    quote:
      "One of the most talented creative engineers I've ever had the pleasure of collaborating with. His ability to bridge the gap between design and high-performance code is truly rare.",
    author: "Marcus Chen",
    title: "CTO",
    company: "FinStream",
  },
  {
    id: 3,
    quote:
      "Rafael has an uncanny ability to simplify the complex. He stripped away the noise of our legacy platform and delivered a design system that is both beautiful and incredibly scalable.",
    author: "Sarah Jenkins",
    title: "Design Director",
    company: "Nexus Labs",
  },
];

const HoppingText = ({ text }: { text: string }) => (
  <span>
    {text.split("").map((char, i) => (
      <motion.span
        key={i}
        animate={{ y: [0, -5, 0] }}
        transition={{
          duration: 0.5,
          repeat: Infinity,
          delay: i * 0.1,
          repeatDelay: 2,
        }}
        className="inline-block"
      >
        {char}
      </motion.span>
    ))}
  </span>
);

interface ScrollSegmentProps {
  key?: any;
  index: number;
  activeIndex: number;
  sectionProgress: any;
  isDarkMode: boolean;
  sectionId: string;
  currentLang: string;
  onClick: () => void;
}

const ScrollSegment = ({
  index,
  activeIndex,
  sectionProgress,
  isDarkMode,
  sectionId,
  currentLang,
  onClick,
}: ScrollSegmentProps) => {
  const [isHovered, setIsHovered] = useState(false);

  const scale = useTransform(sectionProgress, (val: number) => {
    if (activeIndex > index) return 1;
    if (activeIndex < index) return 0;
    return typeof val === "number" ? val : 0;
  });

  const translatedName =
    (TRANSLATIONS[currentLang] || TRANSLATIONS.en)[sectionId] || sectionId;

  return (
    <div
      id={`scroll-segment-hitbox-${index}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onClick}
      className="relative h-full flex-1 flex items-center justify-end group pointer-events-auto cursor-pointer px-4 -mx-4 transition-all duration-300"
    >
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, x: -8, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -8, scale: 0.95 }}
            transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className={`absolute right-7 px-2.5 py-1 rounded-sm text-[9px] font-mono uppercase tracking-widest pointer-events-none shadow-md border backdrop-blur-md select-none whitespace-nowrap ${
              isDarkMode
                ? "bg-zinc-950/90 border-zinc-800 text-zinc-100"
                : "bg-white/90 border-zinc-200 text-zinc-900"
            }`}
          >
            {translatedName}
          </motion.div>
        )}
      </AnimatePresence>

      <div
        className={`w-[3px] md:w-[4px] h-full rounded-full relative overflow-hidden transition-all duration-300 origin-center ${
          isDarkMode ? "bg-white/10" : "bg-black/10"
        } ${
          isHovered
            ? "scale-x-[2] md:scale-x-[2.2] scale-y-[1.03]"
            : ""
        }`}
      >
        <motion.div
          className={`absolute inset-x-0 top-0 bottom-0 origin-top ${
            isDarkMode ? "bg-white" : "bg-black"
          }`}
          style={{ scaleY: scale }}
        />
      </div>
    </div>
  );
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

interface GlitchTitleProps {
  title: string;
  isHovered: boolean;
  isDarkMode: boolean;
}

const GlitchTitle = React.memo(({ title, isHovered, isDarkMode }: GlitchTitleProps) => {
  const [displayText, setDisplayText] = useState(title);
  const GLITCH_CHARS = "X01/*!_@#$&+?[]{}%=";

  useEffect(() => {
    if (isHovered) {
      let iteration = 0;
      let frameId: number;
      let tick = 0;

      const scramble = () => {
        tick++;
        // Throttle updates: only calculate and set text every 2 frames
        if (tick % 2 === 0) {
          setDisplayText(
            title
              .split("")
              .map((char, index) => {
                if (char === " ") return " ";
                if (index < iteration) {
                  return title[index];
                }
                return GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)];
              })
              .join("")
          );
          // Speed up the iteration completion to end faster, reducing state recalculation periods
          iteration += 0.85;
        }

        if (iteration < title.length) {
          frameId = requestAnimationFrame(scramble);
        } else {
          setDisplayText(title);
        }
      };

      frameId = requestAnimationFrame(scramble);
      return () => cancelAnimationFrame(frameId);
    } else {
      setDisplayText(title);
    }
  }, [isHovered, title]);

  return (
    <div className="relative inline-block overflow-visible select-none">
      <motion.span
        animate={isHovered ? {
          x: [0, -0.5, 0.5, -0.2, 0.2, 0],
          skewX: [0, -0.5, 0.5, 0]
        } : {}}
        transition={{ duration: 0.25, ease: "easeInOut" }}
        className="relative z-10 block"
        style={{
          fontFamily: "inherit",
          fontSize: "inherit",
          lineHeight: "inherit",
          willChange: "transform"
        }}
      >
        {displayText}
      </motion.span>
    </div>
  );
});
GlitchTitle.displayName = "GlitchTitle";

const ProjectCardInner = ({
  project,
  index,
  isDarkMode,
  setSelectedProject,
  setCurrentImageIndex,
  isVisible = true,
  currentLang = "en",
}: ProjectCardProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 90%", "end 10%"],
  });
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div id={`project-card-${project.id}`} ref={containerRef} className="w-full relative">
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
          layoutId={`project-${project.id}`}
          className={`group cursor-pointer w-full relative pl-6 md:pl-8 ${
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
          {/* Scroll progress marker line along the left edge */}
          <div className="absolute left-0 top-2 bottom-2 w-[1.5px] rounded-full overflow-hidden bg-zinc-200/50 dark:bg-zinc-800/30">
            <motion.div
              style={{ scaleY: scrollYProgress, originY: 0 }}
              className="w-full h-full bg-zinc-950 dark:bg-zinc-100"
            />
          </div>

          <div className="flex flex-col gap-4 md:gap-8">
            {/* Image Container */}
            <div
              className={`aspect-[4/3] rounded-sm overflow-hidden relative transition-all duration-700 ${
                isDarkMode ? "bg-zinc-900 border-zinc-800" : "bg-zinc-100 border-zinc-200"
              }`}
            >
              {isVisible ? (
                <>
                  <SafeImage
                    src={project.image}
                    alt={getProjectLocalizedValue(project, "title", currentLang)}
                    style={{ scale: 1.05 }}
                    className={`absolute inset-0 w-full h-full object-cover group-hover:scale-[1.10] transition-transform duration-[1.5s] ease-out mix-blend-luminosity hover:mix-blend-normal opacity-80 group-hover:opacity-100 ${(project.video || project.videos?.length) ? "group-hover:opacity-0" : ""}`}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    aspectRatio="4/3"
                    containerClassName="w-full h-full"
                    fallbackSrc="https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80"
                  />
                  
                  {isHovered && (project.video || (project.videos && project.videos.length > 0)) && (
                    <video
                      src={project.videos?.[0] || project.video}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="absolute inset-0 w-full h-full object-cover opacity-100 scale-105 hover:scale-100 transition-all duration-700 pointer-events-none"
                    />
                  )}
                </>
              ) : (
                /* Sleek animated wireframe during virtualization */
                <div className={`w-full h-full animate-pulse ${isDarkMode ? "bg-zinc-900/30" : "bg-zinc-250/30"}`} />
              )}
              
              <div className="absolute inset-0 border border-black/10 dark:border-white/10 pointer-events-none" />
            </div>

            {/* Content Container */}
            <div className="flex flex-col gap-4 px-1">
              <div>
                <div className="flex items-center gap-3 mb-2 md:mb-3">
                  <span
                    className={`font-mono text-[10px] md:text-xs uppercase tracking-widest ${
                      isDarkMode ? "text-zinc-500" : "text-zinc-400"
                    }`}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span
                    className={`h-px flex-1 ${isDarkMode ? "bg-zinc-800" : "bg-zinc-200"}`}
                  />
                  <p
                    className={`text-[10px] md:text-xs font-mono uppercase tracking-widest ${
                      isDarkMode ? "text-zinc-500" : "text-zinc-400"
                    }`}
                  >
                    {getProjectLocalizedValue(project, "category", currentLang)}
                  </p>
                </div>
                <h3
                  className={`text-2xl sm:text-3xl md:text-4xl font-light tracking-tighter transition-colors group-hover:text-zinc-500 ${
                    isDarkMode ? "text-zinc-100" : "text-zinc-900"
                  }`}
                >
                  <GlitchTitle title={getProjectLocalizedValue(project, "title", currentLang)} isHovered={isHovered} isDarkMode={isDarkMode} />
                </h3>
                {project.updatedAt && (
                  <div className="flex items-center gap-1.5 mt-2 md:mt-3 font-mono text-[10px] uppercase tracking-wider">
                    <span className={`w-1 h-1 rounded-full ${isDarkMode ? "bg-zinc-600" : "bg-zinc-400"}`} />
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
    <div className={`w-full relative pl-6 md:pl-8 ${index % 2 === 1 ? "md:mt-32" : ""}`}>
      {/* Scroll progress marker line placeholder */}
      <div className="absolute left-0 top-2 bottom-2 w-[1.5px] rounded-full bg-zinc-250 dark:bg-zinc-850/40" />
      
      <div className="flex flex-col gap-4 md:gap-8">
        {/* Image Container Placeholder */}
        <div
          className={`aspect-[4/3] rounded-sm overflow-hidden relative ${
            isDarkMode ? "bg-zinc-900/30 border border-zinc-800/50" : "bg-zinc-100/30 border border-zinc-200/50"
          }`}
        >
          <div className="w-full h-full" />
        </div>

        {/* Content Container Placeholder */}
        <div className="flex flex-col gap-4 px-1">
          <div>
            <div className="flex items-center gap-3 mb-2 md:mb-3">
              <span className={`font-mono text-[10px] md:text-xs uppercase tracking-widest ${isDarkMode ? "text-zinc-550" : "text-zinc-400"}`}>
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className={`h-px flex-1 ${isDarkMode ? "bg-zinc-805" : "bg-zinc-205"}`} />
              <p className={`text-[10px] md:text-xs font-mono uppercase tracking-widest ${isDarkMode ? "text-zinc-550" : "text-zinc-400"}`}>
                {getProjectLocalizedValue(project, "category", currentLang)}
              </p>
            </div>
            <h3 className={`text-2xl sm:text-3xl md:text-4xl font-light tracking-tighter ${isDarkMode ? "text-zinc-400" : "text-zinc-500"}`}>
              {getProjectLocalizedValue(project, "title", currentLang)}
            </h3>
            {project.updatedAt && (
              <div className="flex items-center gap-1.5 mt-2 md:mt-3 font-mono text-[10px] opacity-0 select-none">
                <span className="w-1 h-1 rounded-full" />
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
        rootMargin: "350px 0px 350px 0px", // Prefetch 350px above/below viewport to ensure smooth visual entry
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

const formatVideoTime = (timeInSeconds: number) => {
  if (isNaN(timeInSeconds)) return "00:00";
  const mins = Math.floor(timeInSeconds / 60);
  const secs = Math.floor(timeInSeconds % 60);
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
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
    aboutHeadlineItalic2: "experience",
    aboutHeadline3: ".",
    aboutBio: "I'm Rafael, a fresh graduate exploring the sweet spot between frontend design and interactive development. While I don't quite consider myself a full-stack developer just yet, my passion lies in creating visual layouts, polished typography, and smooth transitions that make digital spaces a pleasure to explore."
  },
  es: {
    aboutHeadline1: "Como ",
    aboutHeadlineItalic1: "desarrollador creativo",
    aboutHeadline2: ", diseño experiencias web a medida, combinando precisión técnica y ",
    aboutHeadlineItalic2: "emoción",
    aboutHeadline3: ".",
    aboutBio: "Mi nombre es Rafael. Creador apasionado y graduado en Tecnología de la Información, construyo experiencias digitales memorables, buscando siempre la simbiosis entre arte e información."
  },
  fr: {
    aboutHeadline1: "En tant que ",
    aboutHeadlineItalic1: "développeur créatif",
    aboutHeadline2: ", je conçois des expériences web sur mesure, alliant précision technique et ",
    aboutHeadlineItalic2: "émotion",
    aboutHeadline3: ".",
    aboutBio: "Je m'appelle Rafael. Créateur passionné et diplômé en technologies de l'information, je construis des expériences numériques mémorables, cherchant toujours la symbiose entre l'art et l'information."
  },
  de: {
    aboutHeadline1: "Als ",
    aboutHeadlineItalic1: "kreativer Entwickler",
    aboutHeadline2: ", entwickle ich maßgeschneiderte Web-Erlebnisse und verbinde technische Präzision mit ",
    aboutHeadlineItalic2: "Emotion",
    aboutHeadline3: ".",
    aboutBio: "Mein Name ist Rafael. Als leidenschaftlicher Entwickler und Absolvent der Informationstechnologie baue ich einprägsame digitale Erlebnisse – immer auf der Suche nach der Symbiose aus Kunst und Information."
  },
  ja: {
    aboutHeadline1: "",
    aboutHeadlineItalic1: "クリエイティブ・デベロッパー",
    aboutHeadline2: "として、技術的な正確さと",
    aboutHeadlineItalic2: "感情",
    aboutHeadline3: "を融合させ、オーダーメイドのウェブ体験を構築します。",
    aboutBio: "ラファエルと申します。情熱的なクリエーターであり情報技術の卒業生です。常に芸術と情報の共生を追求しながら、記憶に残るデジタル体験を構築しています。"
  },
  zh: {
    aboutHeadline1: "作为一名",
    aboutHeadlineItalic1: "创意开发者",
    aboutHeadline2: "，我打造定制的网络体验，将技术精度与",
    aboutHeadlineItalic2: "情感",
    aboutHeadline3: "相融合。",
    aboutBio: "我的名字是 Rafael。作为一名充满热情的创作者和信息技术毕业生，我构建令人难忘的数字体验，始终追求艺术与信息的完美结合。"
  }
};

const TRANSLATIONS: Record<string, Record<string, string>> = {
  en: {
    home: "home",
    about: "about",
    works: "works",
    experiences: "experiences",
    letsTalk: "Let's Talk",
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
    viewFullCV: "View Full CV",
    availableForWork: "AVAILABLE FOR NEW OPPORTUNITIES",
    allRightsReserved: "Rafael. All Rights Reserved.",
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
    ach1: "TESDA CSS (Computer System Servicing) NC II & Cisco Certified Network Associate (CCNA) — Credentialed in network configuration, server setup, advanced system maintenance, and routing protocols.",
    ach2: "AWS Certified Cloud Practitioner & Google IT Support — Validated in core AWS cloud infrastructures, PostgreSQL/SQL schemas, and system administration services.",
    cvFooterText: "Created for Academic & Technical Excellence",
    backToWorks: "Back to Works",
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
    exp1_year: "2020 — 2024",
    exp1_role: "B.S. in Information Technology",
    exp1_company: "Holy Trinity College of General Santos City",
    exp1_desc: "Successfully graduated with a Bachelor of Science in Information Technology. Focused on enterprise software systems, data network design, advanced computer programming, and full-stack system architecture. Acquired core competencies in designing, developing, deploying, and maintaining secure database models and robust interactive terminal applications.",
    exp2_year: "",
    exp2_role: "",
    exp2_company: "",
    exp2_desc: "",
    exp3_year: "",
    exp3_role: "",
    exp3_company: "",
    exp3_desc: "",
    chatPlaceholder: "Ask me something...",
    chatSuggestion1: "About Rafael",
    chatSuggestion2: "Past Projects",
    chatSuggestion3: "Technical Skills",
    chatWelcome: "Hi! I'm Rafael's virtual assistant. Ask me anything about my projects or backend credentials!",
    chatReplyAbout: "Rafael holds a Bachelor of Science in Information Technology. She is a design-focused frontend developer passionate about crafting beautiful user interfaces, responsive layouts, and delightful web interactions. View more in the About section!",
    chatReplyProjects: "Rafael has worked on highly polished interactive systems, 3D web visualizations, and elegant database interfaces. You can view all featured designs and case studies in the Projects section!",
    chatReplySkills: "Rafael is highly proficient in PostgreSQL/SQL, terminal bash scripting, containerized virtual environments, CCNA, and AWS services. You can view her academic timeline directly in the Education section!",
    chatReplyFallback: "I am a helpful assistant for Rafael's portfolio, but I can only answer questions using the built-in shortcuts. Please click one of the suggestion tags below (About Rafael, Past Projects, or Technical Skills) to find more info, or navigate directly using the menu!",
    themeLabel: "Theme",
    cyan: "Cyan",
    emerald: "Emerald",
    amber: "Amber",
    violet: "Violet",
    rose: "Rose",
    silver: "Silver",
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
    proj4_title: "Fashion Store",
    proj4_category: "Luxury E-Commerce Experience",
    proj4_desc: "An upscale fashion retail application engineered to serve as an immersive digital runway. Merges elegant minimalist layouts, product display interactions, stripe integrations, and fluid micro-transitions to present curated garment lines flawlessly.",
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
  es: {
    home: "inicio",
    about: "sobre mí",
    works: "trabajos",
    experiences: "experiencias",
    letsTalk: "Hablemos",
    heroLine1: "Construyo experiencias digitales que combinan",
    heroLine2: "pureza estética",
    heroLine3: "con rigurosa ingeniería funcional.",
    heroDesc: "Centrado en las intersecciones del diseño de movimiento, sistemas tipográficos y modelos de interacción avanzados para crear productos que hacen más que solo resolver problemas: dejan una impresión duradera. Me apasiona crear interfaces que brinden alegría a los usuarios finales.",
    testimonialsTitle: "Testimonios",
    status: "Estado",
    acceptingProjects: "Aceptando proyectos",
    close: "Cerrar",
    letsBuild: "Construyamos",
    together: "juntos.",
    skipFormalities: "Evita las formalidades.",
    tellMeWhat: "Dime qué estás construyendo, qué está roto o qué quieres lograr.",
    directConnection: "Conexión directa",
    copied: "Copiado",
    inquirySuccess: "¡Borrador creado! Revisa tu correo.",
    readyToPaste: "Listo para pegar",
    fullName: "Nombre completo",
    emailAddress: "Dirección de correo electrónico",
    projectDetails: "Detalles del proyecto",
    sendInquiry: "Enviar consulta",
    placeholderName: "Juan Pérez",
    placeholderEmail: "hola@ejemplo.com",
    placeholderProject: "Cuéntame sobre tu proyecto...",
    viewFullCV: "Ver CV Completo",
    availableForWork: "DISPONIBLE PARA NUEVAS OPORTUNIDADES",
    allRightsReserved: "Rafael. Todos los derechos reservados.",
    languageChangedTo: "Idioma cambiado a ",
    quickLinks: "Enlaces Rápidos / Categorías",
    cvTitle: "Curriculum Vitae",
    downloadPdf: "Descargar PDF",
    seniorProductDesigner: "Diseñador de producto sénior",
    globalRemote: "Remoto global",
    portfolioResumeSub: "Especializado en la intersección del diseño de movimiento, sistemas tipográficos y modelos de interacción avanzados para crear productos digitales que dejen una impresión duradera.",
    professionalExperience: "Experiencia profesional",
    education: "Educación",
    achievements: "Certificaciones",
    achievementsDesc: "Credenciales de la industria profesional que validan maestría en sistemas, nubes y defensas.",
    designAndHuman: "Graduada de TI",
    academyOfArt: "Grado en Tecnología de la Información",
    ach1: "TESDA CSS (Servicio de Sistemas Informáticos) NC II y Cisco Certified Network Associate (CCNA) — Credenciales en soporte de sistemas, configuración de servidores, enrutamiento y mantenimiento de hardware.",
    ach2: "AWS Certified Cloud Practitioner y Google IT Support — Validadas en infraestructura de nube AWS, bases de datos PostgreSQL y administración de sistemas.",
    cvFooterText: "Creado para la excelencia académica y técnica",
    backToWorks: "Volver a trabajos",
    technologiesUsed: "Tecnologías utilizadas",
    projectLinks: "Enlaces del proyecto",
    liveWebsite: "Sitio web en vivo",
    readCaseStudy: "Leer caso de estudio",
    previousWork: "Trabajo anterior",
    nextWork: "Siguiente trabajo",
    selected: "Seleccionados",
    worksTitle: "trabajos",
    professional: "Académica",
    timeline: "Trayectoria",
    timelineDesc: "Un resumen cronológico de mis etapas de estudio, combinando ingeniería de sistemas con despliegues en la nube y bases de datos.",
    exp1_year: "2020 — 2024",
    exp1_role: "Grado en Tecnología de la Información",
    exp1_company: "Holy Trinity College of General Santos City",
    exp1_desc: "Graduada con éxito con el título de Licenciada en Tecnología de la Información. Centrada en sistemas de software empresarial, diseño de redes de datos, programación informática avanzada y arquitectura de sistemas full-stack.",
    exp2_year: "",
    exp2_role: "",
    exp2_company: "",
    exp2_desc: "",
    exp3_year: "",
    exp3_role: "",
    exp3_company: "",
    exp3_desc: "",
    chatPlaceholder: "Pregúntame algo...",
    chatSuggestion1: "Sobre Rafael",
    chatSuggestion2: "Proyectos anteriores",
    chatSuggestion3: "Habilidades técnicas",
    chatWelcome: "¡Hola! Soy el asistente virtual de Rafael. ¡Pregúntame sobre mis proyectos, estudios o certificaciones!",
    chatReplyAbout: "Rafael tiene un Grado en Tecnología de la Información. Tiene capacidades en redes empresariales de gran escala, administración de servidores de misión crítica y bases de datos relacionales. ¡Saber más en la sección Sobre mí!",
    chatReplyProjects: "Rafael ha colaborado en sistemas interactivos de alto nivel, visualizaciones 3D y bases de datos óptimas. ¡Mira más en Trabajos!",
    chatReplySkills: "Rafael domina SQL/Postgres, scripting para terminal de comando bash, entornos virtuales seguros, redes Cisco (CCNA) y Amazon Web Services. ¡Ver más abajo!",
    chatReplyFallback: "Soy un asistente útil para el portfolio de Rafael, pero solo puedo responder preguntas mediante los atajos integrados. Por favor, haz clic en una de las sugerencias (Sobre Rafael, Proyectos anteriores, o Habilidades técnicas) para obtener más información, o navega directamente usando el menú.",
    themeLabel: "Tema",
    cyan: "Cian",
    emerald: "Esmeralda",
    amber: "Ámbar",
    violet: "Violeta",
    rose: "Rosa",
    silver: "Plata",
    lastUpdated: "Última actualización",
    navMenu: "Menú de navegación",
    homeMenuDesc: "Inicio y Espacio Cósmico",
    aboutMenuDesc: "Biografía y principios fundamentales",
    worksMenuDesc: "Casos de diseño curados",
    experiencesMenuDesc: "Trayectoria y hitos profesionales",
    featured: "Destacados",
    allProjects: "Todos los proyectos",
    syncing: "Sincronizando...",
    syncProjects: "Sincronizar proyectos",
    curatedShowcasesActive: "Exhibiciones curadas activas",
    synchronizedWithGithub: "sincronizado con github",
    repos: "repositorios",
    professionalTitle: "Profesional",
    proj1_title: "Cemcdo Turismo",
    proj1_category: "Repositorio Blade",
    proj1_desc: "Un portal de turismo digital inmersivo y sistema de guía localizado diseñado para destacar el patrimonio cultural, atracciones locales y puntos de interés de viaje. Formulado con microanimaciones fluidas de desplazamiento, índices de búsqueda de múltiples categorías y flujos modernos de UX que impulsan el compromiso de la comunidad y los negocios locales.",
    proj2_title: "Portal GenSantos",
    proj2_category: "Portal Municipal",
    proj2_desc: "Una plataforma web municipal integral y centro de información pública construido para la ciudad de General Santos. Integra servicios regionales, registros comunitarios y periódicos cívicos de noticias utilizando un sistema de panel de alto contraste seguro para la vista, diseñado para interacciones rápidas y perfectas.",
    proj3_title: "Capstone ABTC",
    proj3_category: "Sistema de Control de Base de Datos",
    proj3_desc: "Nuestro principal capstone de ingeniería y sistema de control construido para gestionar diagnósticos complejos, evaluaciones académicas y tuberías de datos seguras. Diseñado con rastreadores de lienzo enriquecidos, micrográficos y diseños de estadísticas interactivas para convertir hojas de cálculo heredadas en un espacio de trabajo unificado.",
    proj4_title: "Tienda de Moda",
    proj4_category: "Experiencia de Comercio Electrónico de Lujo",
    proj4_desc: "Una aplicación de venta de moda de alta gama diseñada para servir como una pasarela digital inmersiva. Fusiona diseños minimalistas elegantes, interacciones de exhibición de productos, integraciones de Stripe y microtransiciones fluidas para presentar líneas de prendas seleccionadas a la perfección.",
    errNameRequired: "Necesitaré tu nombre para saber con quién estoy hablando.",
    errNameShort: "Eso es un poco corto para un nombre, ¿verdad?",
    errEmailRequired: "Por favor, proporcione un correo electrónico para que pueda comunicarme con usted.",
    errEmailInvalid: "Esto no parece una dirección de correo electrónico válida.",
    errMessageRequired: "El campo del mensaje está vacío. ¿Qué tienes en mente?",
    errMessageShort: "¿Podrías dar un poco más de detalle? (Mín. 10 caracteres)",
    emailCopied: "¡Correo electrónico copiado!",
    mailSubject: "Nueva consulta de",
    cookiePolicyTitle: "Política de cookies",
    cookiePolicyDesc: "Este sitio utiliza almacenamiento local (cookies) para recordar sus preferencias y garantizar una experiencia perfecta y de alta calidad.",
    cookieAccept: "Aceptar",
    cookieRefuse: "Rechazar",
    attachVinyl: "Acopla el disco de vinilo para reproducir",
    newJeansSong: "NewJeans es de 5 miembros",
  },
  fr: {
    home: "accueil",
    about: "à propos",
    works: "projets",
    experiences: "expériences",
    letsTalk: "Discutons",
    heroLine1: "Je crée des expériences numériques qui allient",
    heroLine2: "purete esthetique",
    heroLine3: "et ingénierie fonctionnelle rigoureuse.",
    heroDesc: "Concentré sur les intersections du motion design, des systèmes typographiques et des modèles d'interaction avancés pour concevoir des produits qui font plus que simplement résoudre des problèmes : ils laissent une impression durable. Je suis passionné par la création d'interfaces qui apportent de la joie aux utilisateurs finaux.",
    testimonialsTitle: "Témoignages",
    status: "Statut",
    acceptingProjects: "Accepte des projets",
    close: "Fermer",
    letsBuild: "Construisons",
    together: "ensemble.",
    skipFormalities: "Évitez les formalités.",
    tellMeWhat: "Dites-moi ce que vous construisez, ce qui est cassé ou ce que vous souhaitez accomplir.",
    directConnection: "Connexion directe",
    copied: "Copié",
    inquirySuccess: "Brouillon créé ! Consultez votre e-mail.",
    readyToPaste: "Prêt à coller",
    fullName: "Nom complet",
    emailAddress: "Adresse e-mail",
    projectDetails: "Détails du projet",
    sendInquiry: "Envoyer la demande",
    placeholderName: "Jean Dupont",
    placeholderEmail: "bonjour@exemple.com",
    placeholderProject: "Parlez-moi de votre projet...",
    viewFullCV: "Voir le CV Complet",
    availableForWork: "DISPONIBLE POUR DE NOUVELLES OPPORTUNITÉS",
    allRightsReserved: "Rafael. Tous droits réservés.",
    languageChangedTo: "Langue changée en ",
    quickLinks: "Liens Rapides / Catégories",
    cvTitle: "Curriculum Vitae",
    downloadPdf: "Télécharger le PDF",
    seniorProductDesigner: "Designer de produit senior",
    globalRemote: "Télétravail global",
    portfolioResumeSub: "Spécialisé à l'intersection du design de mouvement, des systèmes typographiques et des modèles d'interaction avancés pour créer des produits numériques qui laissent une impression durable.",
    professionalExperience: "Expérience professionnelle",
    education: "Éducation",
    achievements: "Distinctions",
    achievementsDesc: "Titres professionnels du secteur validant la maîtrise des systèmes, des clouds et des défenses de routage.",
    designAndHuman: "B.S. en Informatique et Réseaux",
    academyOfArt: "Holy Trinity College de General Santos City",
    ach1: "TESDA CSS (Maintenance des Systèmes Informatiques) NC II & Cisco Certified Network Associate (CCNA) — Certifié en maintenance de matériel informatique, configuration de serveurs et protocoles de routage.",
    ach2: "AWS Certified Cloud Practitioner & Google IT Support — Compétences validées dans l'infrastructure cloud AWS, les schémas de bases de données PostgreSQL/SQL et l'administration système.",
    cvFooterText: "Créé pour l'excellence académique et technique",
    backToWorks: "Retour aux projets",
    technologiesUsed: "Technologies utilisées",
    projectLinks: "Liens du projet",
    liveWebsite: "Site internet",
    readCaseStudy: "Lire l'étude de cas",
    previousWork: "Projet précédent",
    nextWork: "Projet suivant",
    selected: "Sélection",
    worksTitle: "de projets",
    professional: "Parcours",
    timeline: "professionnel",
    timelineDesc: "Un aperçu chronologique de mes rôles structurels, alliant réflexion produit approfondie et exécution de haut niveau.",
    exp1_year: "2020 — 2024",
    exp1_role: "Bachelor en Technologie de l'Information",
    exp1_company: "Holy Trinity College of General Santos City",
    exp1_desc: "Diplômée avec succès d'un diplôme de Bachelor en technologie de l'information. Axée sur les logiciels d'entreprise, les réseaux informatiques et de bases de données, et l'ingénierie logicielle d'architecture complète.",
    exp2_year: "",
    exp2_role: "",
    exp2_company: "",
    exp2_desc: "",
    exp3_year: "",
    exp3_role: "",
    exp3_company: "",
    exp3_desc: "",
    chatPlaceholder: "Demandez-moi quelque chose...",
    chatSuggestion1: "À propos de Rafael",
    chatSuggestion2: "Projets passés",
    chatSuggestion3: "Compétences techniques",
    chatWelcome: "Bonjour ! Je suis l'assistant virtuel de Rafael. Posez-moi vos questions sur mes projets ou mon parcours !",
    chatReplyAbout: "Rafael est un Designer de produit senior qui conçoit des produits de haute performance et des expériences interactives mémorables. Il est spécialisé dans l'alliance du design au pixel près, de l'animation interactive et du développement. Pour en savoir plus, consultez la section À propos !",
    chatReplyProjects: "Rafael a développé des systèmes interactifs soignés, des visualisations web 3D et des interfaces utilisateur élégantes. Vous pouvez explorer ses travaux phares et études de cas dans la section Projets !",
    chatReplySkills: "Rafael maîtrise parfaitement le prototypage interactif sur Figma, React, TypeScript, Tailwind CSS, Framer Motion, Spline 3D ainsi que la suite Adobe Creative. Explorez son défilement de compétences et sa stack principale dans la section Expériences !",
    chatReplyFallback: "Je suis un assistant utile pour le portfolio de Rafael, mais je peux uniquement répondre avec les raccourcis configurés. Cliquez sur l'une des suggestions ci-dessous (À propos de Rafael, Projets passés, ou Compétences techniques) ou utilisez directement le menu de navigation !",
    themeLabel: "Thème",
    cyan: "Cyan",
    emerald: "Émeraude",
    amber: "Ambre",
    violet: "Violet",
    rose: "Rose",
    silver: "Argent",
    lastUpdated: "Mis à jour",
    navMenu: "Menu de navigation",
    homeMenuDesc: "Accueil & Espace Cosmique",
    aboutMenuDesc: "Biographie & Principes Fondamentaux",
    worksMenuDesc: "Projets & Études de Cas",
    experiencesMenuDesc: "Carrière & Jalons",
    featured: "En vedette",
    allProjects: "Tous les projets",
    syncing: "Synchronisation...",
    syncProjects: "Synchroniser les projets",
    curatedShowcasesActive: "Projets Sélectionnés Actifs",
    synchronizedWithGithub: "synchronisé avec github",
    repos: "dépôts",
    professionalTitle: "Professionnel",
    proj1_title: "Cemcdo Tourisme",
    proj1_category: "Dépôt Blade",
    proj1_desc: "Un portail de tourisme numérique immersif et un système de guide localisé conçu pour mettre en valeur le patrimoine culturel, les attractions locales et les points d'intérêt pour les voyages. Formulé avec des micro-animations de défilement fluides, des index de recherche multi-catégories et des flux UX modernes qui stimulent l'engagement de la communauté et des entreprises locales.",
    proj2_title: "Portail GenSantos",
    proj2_category: "Portail Municipal",
    proj2_desc: "Une plateforme web municipale complète et un centre d'information publique construits pour la ville de General Santos. Intègre les services régionaux, les inscriptions communautaires et les panneaux d'affichage civiques à l'aide d'un système de tableau de bord moderne et à contraste élevé conçu pour la rapidité et des interactions fluides.",
    proj3_title: "ABTC Capstone",
    proj3_category: "Système de Panneau Complet",
    proj3_desc: "Notre projet d'ingénierie phare et système de contrôle conçu pour gérer des diagnostics complexes, des évaluations académiques et des pipelines de données sécurisés. Conçu avec des traceurs de canevas riches, des micro-graphiques et des mises en page statistiques interactives pour convertir les feuilles de calcul traditionnelles en un espace de travail unifié.",
    proj4_title: "Boutique de Mode",
    proj4_category: "Expérience d'E-Commerce de Luxe",
    proj4_desc: "Une application de vente de mode haut de gamme conçue pour s'apparenter à un défilé numérique immersif. Associe des mises en page minimalistes et élégantes, des interactions d'affichage des produits, des intégrations Stripe et des micro-transitions fluides pour présenter à la perfection des collections de vêtements sélectionnées.",
    errNameRequired: "J'aurai besoin de votre nom pour savoir à qui je m'adresse.",
    errNameShort: "C'est un peu court pour un nom, n'est-ce pas ?",
    errEmailRequired: "Veuillez fournir une adresse e-mail afin que je puisse vous recontacter.",
    errEmailInvalid: "Cela ne ressemble pas à une adresse e-mail valide.",
    errMessageRequired: "Le champ du message est vide. Qu'avez-vous en tête ?",
    errMessageShort: "Pourriez-vous donner un peu plus de détails ? (Min. 10 caractères)",
    emailCopied: "E-mail copié !",
    mailSubject: "Nouvelle demande de",
    cookiePolicyTitle: "Politique de cookies",
    cookiePolicyDesc: "Ce site utilise le stockage local (cookies) pour mémoriser vos préférences et garantir une expérience fluide et de haute qualité.",
    cookieAccept: "Accepter",
    cookieRefuse: "Refuser",
    attachVinyl: "Attachez le disque vinyle pour jouer",
    newJeansSong: "NewJeans est composé de 5 membres",
  },
  de: {
    home: "start",
    about: "uber",
    works: "arbeiten",
    experiences: "erfahrungen",
    letsTalk: "Lass uns reden",
    heroLine1: "Ich entwickle digitale Erlebnisse, die",
    heroLine2: "asthetische Reinheit",
    heroLine3: "mit strenger funktionaler Technik verbinden.",
    heroDesc: "Fokussiert auf die Schnittmengen von Motion Design, typografischen Systemen und fortschrittlichen Interaktionsmodellen, um Produkte zu entwickeln, die mehr tun, als nur Probleme zu lösen – sie hinterlassen einen bleibenden Eindruck. Ich widme mich mit Leidenschaft der Erstellung von Benutzeroberflächen, die den Endbenutzern Freude bereiten.",
    testimonialsTitle: "Erfahrungsberichte",
    status: "Status",
    acceptingProjects: "Projekte werden angenommen",
    close: "Schließen",
    letsBuild: "Lass uns bauen",
    together: "Zusammen.",
    skipFormalities: "Überspringe die Formalitäten.",
    tellMeWhat: "Erzähl mir, was du baust, was kaputt ist oder was du erreichen möchtest.",
    directConnection: "Direkte Verbindung",
    copied: "Kopiert",
    inquirySuccess: "Entwurf erstellt! Überprüfen Sie Ihre E-Mail.",
    readyToPaste: "Bereit zum Einfügen",
    fullName: "Volls. Name",
    emailAddress: "E-Mail-Adresse",
    projectDetails: "Projektdetails",
    sendInquiry: "Anfrage senden",
    placeholderName: "Max Mustermann",
    placeholderEmail: "hallo@beispiel.com",
    placeholderProject: "Erzählen Sie mir von Ihrem Projekt...",
    viewFullCV: "Vollständigen Lebenslauf ansehen",
    availableForWork: "VERFÜGBAR FÜR NEUE MÖGLICHKEITEN",
    allRightsReserved: "Rafael. Alle Rechte vorbehalten.",
    languageChangedTo: "Sprache geändert zu ",
    quickLinks: "Schnelllinks / Kategorien",
    cvTitle: "Curriculum Vitae",
    downloadPdf: "PDF herunterladen",
    seniorProductDesigner: "Senior Product Designer",
    globalRemote: "Global Remote",
    portfolioResumeSub: "Spezialisiert auf die Schnittstelle von Motion Design, typografischen Systemen und fortschrittlichen Interaktionsmodellen, um digitale Produkte zu entwickeln, die einen bleibenden Eindruck hinterlassen.",
    professionalExperience: "Berufserfahrung",
    education: "Ausbildung",
    achievements: "Erfolge",
    achievementsDesc: "Professionelle Branchennachweise zur Validierung von Kenntnissen in Systemen, Clouds und Routing-Abwehr.",
    designAndHuman: "B.S. in Informationstechnologie",
    academyOfArt: "Holy Trinity College of General Santos City",
    ach1: "TESDA CSS (Computersystem-Wartung & Support) NC II & Cisco Certified Network Associate (CCNA) — Zertifiziert in PC-Wartung, Computernetzwerken, Serververwaltung und Routing-Protokollen.",
    ach2: "AWS Certified Cloud Practitioner & Google IT Support — Validierte Kompetenzen in AWS-Cloud-Infrastruktur, PostgreSQL/SQL-Schemas und Systemadministration.",
    cvFooterText: "Erstellt für akademische und technische Exzellenz",
    backToWorks: "Zurück zu Arbeiten",
    technologiesUsed: "Verwendete Technologien",
    projectLinks: "Projekt-Links",
    liveWebsite: "Live-Website",
    readCaseStudy: "Fallstudie lesen",
    previousWork: "Vorherige Arbeit",
    nextWork: "Nächste Arbeit",
    selected: "Ausgewählte",
    worksTitle: "Arbeiten",
    professional: "Werdegang",
    timeline: "Beruflicher",
    timelineDesc: "Ein chronologischer Überblick über meine strukturellen Aufgaben, der tiefes Produktdenken mit handwerklicher Präzision verbindet.",
    exp1_year: "2020 — 2024",
    exp1_role: "B.S. in Informationstechnologie",
    exp1_company: "Holy Trinity College of General Santos City",
    exp1_desc: "Erfolgreicher Abschluss des Studiums der Informationstechnologie. Zu den Schwerpunkten gehörten Unternehmenssoftwaresysteme, Datennetzwerkdesign, fortgeschrittene Programmierung und Full-Stack-Systemarchitektur.",
    exp2_year: "",
    exp2_role: "",
    exp2_company: "",
    exp2_desc: "",
    exp3_year: "",
    exp3_role: "",
    exp3_company: "",
    exp3_desc: "",
    chatPlaceholder: "Frage mich etwas...",
    chatSuggestion1: "Über Rafael",
    chatSuggestion2: "Vergangene Projekte",
    chatSuggestion3: "Technische Skills",
    chatWelcome: "Hi! Ich bin Rafaels virtueller Assistent. Frag mich alles über meine Projekte oder meinen Hintergrund!",
    chatReplyAbout: "Rafael ist ein Senior Product Designer, der hochperformante digitale Produkte und unvergessliche interaktive Erlebnisse entwirft. Er ist darauf spezialisiert, die Lücke zwischen pixelgenauem visuellem Design, interaktiver Bewegung und technischer Umsetzung zu schließen. Erfahren Sie mehr über ihn im Bereich Über !",
    chatReplyProjects: "Rafael hat an hochentwickelten interaktiven Systemen, 3D-Webvisualisierungen und eleganten Benutzeroberflächen gearbeitet. Sie können alle vorgestellten Projekte und Fallstudien im Bereich Arbeiten einsehen!",
    chatReplySkills: "Rafael verfügt über fundierte Kenntnisse im interaktiven Prototyping mit Figma, React, TypeScript, Tailwind CSS, Framer Motion, Spline 3D und der Adobe Creative Suite. Sie können sein Skills-Marquee und seinen Core-Stack direkt im Bereich Erfahrungen sehen!",
    chatReplyFallback: "Ich bin ein nützlicher Assistent für Rafaels Portfolio, kann aber nur Fragen über die integrierten Shortcuts beantworten. Bitte klicke auf eines der vorgeschlagenen Tags unten (Über Rafael, Vergangene Projekte oder Technische Skills) oder nutze das Menü zur direkten Navigation!",
    themeLabel: "Farbe",
    cyan: "Türkis",
    emerald: "Smaragd",
    amber: "Bernstein",
    violet: "Violett",
    rose: "Rosa",
    silver: "Silber",
    lastUpdated: "Zuletzt aktualisiert",
    navMenu: "Navigationsmenü",
    homeMenuDesc: "Start- & Kometenbereich",
    aboutMenuDesc: "Biografie & Kernprinzipien",
    worksMenuDesc: "Ausgewählte Designfälle",
    experiencesMenuDesc: "Karriere & Meilensteine",
    featured: "Ausgewählt",
    allProjects: "Alle Projekte",
    syncing: "Synchronisieren...",
    syncProjects: "Projekte synchronisieren",
    curatedShowcasesActive: "Ausgewählte Showcases aktiv",
    synchronizedWithGithub: "synchronisiert mit github",
    repos: "Repositories",
    professionalTitle: "Beruflich",
    proj1_title: "Cemcdo Tourismus",
    proj1_category: "Blade Repo",
    proj1_desc: "Ein immersives digitales Tourismusportal und ein lokalisiertes Führersystem, das darauf ausgelegt ist, das kulturelle Erbe, lokale Attraktionen und Reisepunkte hervorzuheben. Formuliert mit flüssigen Scroll-Mikroanimationen, Multi-Kategorie-Suchindizes und modernen UX-Abläufen, die das Engagement von Community und lokalen Unternehmen fördern.",
    proj2_title: "GenSantos Portal",
    proj2_category: "Kommunalportal",
    proj2_desc: "Eine umfassende städtische Webplattform und ein öffentliches Informationszentrum für die Stadt General Santos. Integriert regionale Dienste, Community-Registrierungen und bürgerschaftliche Newstafeln über ein augenfreundliches, kontrastreiches Dashboard-System, das auf Schnelligkeit und reibungslose Interaktionen ausgelegt ist.",
    proj3_title: "ABTC Capstone",
    proj3_category: "Full-Stack Dashboard-System",
    proj3_desc: "Unser erstklassiges Engineering-Capstone- und Kontrollsystem zur Verwaltung komplexer Diagnosen, akademischer Bewertungen und sicherer Datenpipelines. Entwickelt mit reichhaltigen Canvas-Trackern, Mikro-Charts und interaktiven Statistik-Layouts, um alte Tabellenkalkulationen in einen einheitlichen Arbeitsplatz zu verwandeln.",
    proj4_title: "Modegeschäft",
    proj4_category: "Luxus E-Commerce Erlebnis",
    proj4_desc: "Eine gehobene Mode-Einzelhandelsanwendung, die als immersiver digitaler Laufsteg konzipiert ist. Verbindet elegante, minimalistische Layouts, Interaktionen zur Produktpräsentation, Stripe-Integrationen und flüssige Mikro-Übergänge, um ausgewählte Bekleidungslinien makellos zu präsentieren.",
    errNameRequired: "Ich brauche Ihren Namen, um zu wissen, mit wem ich spreche.",
    errNameShort: "Das ist ein bisschen kurz für einen Namen, oder?",
    errEmailRequired: "Bitte geben Sie eine E-Mail-Adresse an, damit ich mich bei Ihnen melden kann.",
    errEmailInvalid: "Dies scheint keine gültige E-Mail-Adresse zu sein.",
    errMessageRequired: "Das Nachrichtenfeld ist leer. Was beschäftigt Sie?",
    errMessageShort: "Könnten Sie etwas mehr Details angeben? (Mindst. 10 Zeichen)",
    emailCopied: "E-Mail-Adresse kopiert!",
    mailSubject: "Neue Anfrage von",
    cookiePolicyTitle: "Cookie-Richtlinie",
    cookiePolicyDesc: "Diese Website verwendet lokalen Speicher (Cookies), um Ihre Einstellungen zu speichern und eine reibungslose, qualitativ hochwertige Nutzung zu gewährleisten.",
    cookieAccept: "Akzeptieren",
    cookieRefuse: "Ablehnen",
    attachVinyl: "Schließe die Schallplatte an, um abzuspielen",
    newJeansSong: "NewJeans besteht aus 5 Mitgliedern",
  },
  ja: {
    home: "ホーム",
    about: "概要",
    works: "実績",
    experiences: "経験",
    letsTalk: "話しましょう",
    heroLine1: "私は、構築するデジタル体験に",
    heroLine2: "美的な純粋さ",
    heroLine3: "と厳密な機能的エンジニアリングを組み合わせます。",
    heroDesc: "モーションデザイン、タイポグラフィ、高度なインタラクションモデルを組み合わせ、単なる問題解決にとどまらず、長く印象に残る製品を生み出すことに注力しています。エンドユーザーに喜びをもたらすインターフェースを作ることに情熱を注いでいます。",
    testimonialsTitle: "お客様の声",
    status: "ステータス",
    acceptingProjects: "プロジェクト受付中",
    close: "閉じる",
    letsBuild: "共創",
    together: "しよう.",
    skipFormalities: "形式的な言葉は抜きにして、",
    tellMeWhat: "あなたが作っているもの、今壊れているもの、または達成したいことについて教えてください。",
    directConnection: "直接のご連絡",
    copied: "コピーしました",
    inquirySuccess: "下書きが作成されました！メールアプリをご確認ください。",
    readyToPaste: "貼り付け可能",
    fullName: "氏名",
    emailAddress: "メールアドレス",
    projectDetails: "プロジェクトの詳細",
    sendInquiry: "お問い合わせを送信",
    placeholderName: "山田 太郎",
    placeholderEmail: "hello@example.com",
    placeholderProject: "プロジェクトについて教えてください...",
    viewFullCV: "履歴書を見る",
    availableForWork: "新しい仕事の機会を探しています",
    allRightsReserved: "Rafael. 無断複写・転載を禁じます。",
    languageChangedTo: "言語が変更されました：",
    quickLinks: "クイックリンク / カテゴリー",
    cvTitle: "履歴書",
    downloadPdf: "PDFをダウンロード",
    seniorProductDesigner: "シニアプロダクトデザイナー",
    globalRemote: "グローバルリモート",
    portfolioResumeSub: "モーションデザイン、タイポグラフィ、高度なインタラクションモデルの融合を専門とし、心に残るデジタルプロダクトを生み出します。",
    professionalExperience: "職歴",
    education: "学歴",
    achievements: "実績",
    achievementsDesc: "システム、クラウド、およびルーティング防衛における専門知識を証明する業界資格。",
    designAndHuman: "情報技術学士 (B.S. in Information Technology)",
    academyOfArt: "ホーリー・トリニティ・カレッジ (Holy Trinity College of General Santos City)",
    ach1: "TESDA CSS (コンピュータシステム整備士) NC II および Cisco Certified Network Associate (CCNA) 認定 — PC組み立て、OSおよびサーバー構成、ネットワーク整備、およびルーティングプロトコルの専門スキル。",
    ach2: "AWS Certified Cloud Practitioner および Google IT Support 認定 — AWSクラウドインフラストラクチャ、PostgreSQL/SQLデータベース設計、およびシステム管理スキルへの適合。",
    cvFooterText: "学術的および技術的卓越性のために構築",
    backToWorks: "実績一覧に戻る",
    technologiesUsed: "使用テクノロジ",
    projectLinks: "プロジェクトリンク",
    liveWebsite: "ライブウェブサイト",
    readCaseStudy: "ケーススタディを読む",
    previousWork: "前の実績",
    nextWork: "次の実績",
    selected: "厳選された",
    worksTitle: "実績",
    professional: "経歴の",
    timeline: "タイムライン",
    timelineDesc: "実直なプロダクト思考と優れた実装力を組み合わせた、職歴のタイムラインです。",
    exp1_year: "2020 — 2024",
    exp1_role: "情報技術学士（B.S. in IT）",
    exp1_company: "Holy Trinity College of General Santos City",
    exp1_desc: "情報技術の学士課程を優秀な成績で卒業。企業向けソフトウェアシステム、データネットワーク構築、高度なプログラミング、およびフルスタック型システムアーキテクチャの設計開発に精通しています。",
    exp2_year: "",
    exp2_role: "",
    exp2_company: "",
    exp2_desc: "",
    exp3_year: "",
    exp3_role: "",
    exp3_company: "",
    exp3_desc: "",
    chatPlaceholder: "質問を入力してください...",
    chatSuggestion1: "ラファエルについて",
    chatSuggestion2: "過去の実績",
    chatSuggestion3: "取得技術",
    chatWelcome: "こんにちは！ラファエルのバーチャルアシスタントです。プロジェクトや職歴履歴について何でも聞いてください！",
    chatReplyAbout: "ラファエルは、優れたパフォーマンスを発揮するデジタルプロダクトと心に残るインタラクティブな体験を構築するシニアプロダクトデザイナーです。ピクセルパーフェクトなビジュアル、動きを意識したインタラクション、そして技術的な実装の３つをつなぐ領域です。詳細は概要セクションをご覧ください。",
    chatReplyProjects: "洗練されたインタラクティブシステム、3Dウェブビジュアライゼーション、およびエレガントなユーザーインターフェースの実績があります。厳選されたデザインとケーススタディは実績セクションからご覧いただけます。",
    chatReplySkills: "Figmaの双方向プロトタイピング、React、TypeScript、Tailwind CSS、Framer Motion、Spline 3D、Adobe Creative Suiteを高度に使いこなします。経験セクションにて、取得技術などのマーキーがご覧いただけます。",
    chatReplyFallback: "ポートフォリオのアシスタントですが、現在はプリセットの選択肢のみ回答可能です。ラファエルについて、過去の実績、取得技術のいずれかを選択するか、メニューから遷移してください！",
    themeLabel: "テーマ",
    cyan: "シアン",
    emerald: "エメラルド",
    amber: "アンバー",
    violet: "バイオレット",
    rose: "ローズ",
    silver: "シルバー",
    lastUpdated: "最終更新日",
    navMenu: "ナビゲーションメニュー",
    homeMenuDesc: "スタート＆コズミックスペース",
    aboutMenuDesc: "経歴とコア原則",
    worksMenuDesc: "厳選されたデザインケース",
    experiencesMenuDesc: "キャリアとマイルストーン",
    featured: "主要実績",
    allProjects: "すべてのプロジェクト",
    syncing: "同期中...",
    syncProjects: "プロジェクト同期",
    curatedShowcasesActive: "厳選された実績を有効化中",
    synchronizedWithGithub: "githubと同期済み",
    repos: "リポジトリ",
    professionalTitle: "プロ向け",
    proj1_title: "Cemcdo観光",
    proj1_category: "Bladeレポ",
    proj1_desc: "文化遺産、地元の観光名所、旅行の注目スポットを紹介するために設計された、没入型のデジタル観光ポータルおよび地域密着型のガイドシステムです。流れるようなスクロールのマイクロアニメーション、複数カテゴリーの検索インデックス、そしてコミュニティや地元企業の関与を促進するモダンなUXフローを備えています。",
    proj2_title: "GenSantosポータル",
    proj2_category: "自治体ポータル",
    proj2_desc: "ジェネラル・サントス市のために構築された、総合的な市営ウェブプラットフォームおよび公的情報ハブです。速度とシームレスな対話を重視して設計された、目に優しい高コントラストのダッシュボードシステムを使用して、地域のサービス、地域コミュニティの登録、市民向け掲示板を統合しています。",
    proj3_title: "ABTC総合研究",
    proj3_category: "フルスタックダッシュボードシステム",
    proj3_desc: "複雑な診断、学術評価、および安全な数据パイプラインを管理するために設計された、独自の最高峰エンジニアリング制御システムです。リッチなキャンバストラッカー、マイクロチャート、インタラクティブな統計レイアウトを使用して、旧来のスプレッドシートを統合された機能的なワークスペースに変換します。",
    proj4_title: "ファッションストア",
    proj4_category: "ラグジュアリーEC体験",
    proj4_desc: "没入型のデジタルランウェイとして楽しむことができる、高感度なファッション小売アプリケーションです。エレガントでミニマルなレイアウト、製品ディスプレイのインタラクション、Stripe決済統合、流動的なマイクロトランジションを融合し、厳選されたアパレル製品を美しく提示します。",
    errNameRequired: "お名前をお伺いしてもよろしいでしょうか。",
    errNameShort: "名前としては少々短いですね。",
    errEmailRequired: "折り返しのご連絡のため、メールアドレスをご入力ください。",
    errEmailInvalid: "有効なメールアドレスではないようです。",
    errMessageRequired: "メッセージフィールドが空欄です。ご用件を教えてください。",
    errMessageShort: "メッセージフィールドが少々短いようです。（10文字以上必要）",
    emailCopied: "メールアドレスをコピーしました！",
    mailSubject: "新規お問い合わせ：",
    cookiePolicyTitle: "クッキーポリシー",
    cookiePolicyDesc: "当サイトでは、お客様の好みを記憶し、シームレスで高品質な体験を提供するためにローカルストレージ（クッキー）を使用しています。",
    cookieAccept: "同意する",
    cookieRefuse: "拒否する",
    attachVinyl: "再生するにはレコードをセットしてください",
    newJeansSong: "NewJeansは永遠の5人",
  },
  zh: {
    home: "首页",
    about: "关于",
    works: "作品",
    experiences: "经验",
    letsTalk: "联系我",
    heroLine1: "我构建融合",
    heroLine2: "美学纯粹",
    heroLine3: "与严谨功能工程的数字体验。",
    heroDesc: "专注于动态设计、排版系统和高级交互模式的交集，打造不仅仅是解决问题的产品，还能留下持久印象。我对创造为最终用户带来快乐的界面充满热情。",
    testimonialsTitle: "客户评价",
    status: "状态",
    acceptingProjects: "接受项目中",
    close: "关闭",
    letsBuild: "让我们",
    together: "共同构建.",
    skipFormalities: "跳过繁文缛节。",
    tellMeWhat: "告诉我你正在构建什么，什么是坏的，或者你想实现什么。",
    directConnection: "直接联系",
    copied: "已复制",
    inquirySuccess: "询价草稿已创建！请检查您的邮箱。",
    readyToPaste: "准备粘贴",
    fullName: "全名",
    emailAddress: "电子邮件",
    projectDetails: "项目详情",
    sendInquiry: "发送询价",
    placeholderName: "张三",
    placeholderEmail: "hello@example.com",
    placeholderProject: "告诉我关于你的项目...",
    viewFullCV: "查看完整简历",
    availableForWork: "接受新的工作机会",
    allRightsReserved: "Rafael. 保留所有权利。",
    languageChangedTo: "语言已更改为：",
    quickLinks: "快速链接 / 类别",
    cvTitle: "简历",
    downloadPdf: "下载 PDF",
    seniorProductDesigner: "高级产品设计师",
    globalRemote: "全球远程",
    portfolioResumeSub: "专注于动态设计、排版系统和高级交互模式的交集，打造留下持久印象的数字产品。",
    professionalExperience: "专业经验",
    education: "教育经历",
    achievements: "主要成就",
    achievementsDesc: "验证在系统、云和路由防御领域专业掌握程度的行业专业凭证。",
    designAndHuman: "信息技术理学学士",
    academyOfArt: "桑托斯将军城圣三一学院 (Holy Trinity College of General Santos City)",
    ach1: "TESDA CSS (计算机系统技术服务) NC II 与 Cisco Certified Network Associate (CCNA) 认证 — 具备计算机组装、操作系统与服务器配置、网络维护以及路由协议等专业的实践技能凭证。",
    ach2: "AWS Certified Cloud Practitioner 与 Google IT Support 认证 — 验证在 AWS 云计算基础设施、PostgreSQL/SQL 数据库架构以及系统管理服务方面的核心能力。",
    cvFooterText: "为学术与技术卓越而打造",
    backToWorks: "返回作品",
    technologiesUsed: "使用的技术",
    projectLinks: "项目链接",
    liveWebsite: "线上网站",
    readCaseStudy: "阅读案例研究",
    previousWork: "上一个作品",
    nextWork: "下一个作品",
    selected: "精选",
    worksTitle: "作品",
    professional: "专业",
    timeline: "时间线",
    timelineDesc: "我的职业角色的编年史概述，结合了深刻的产品思维和高水准的执行力。",
    exp1_year: "2020 — 2024",
    exp1_role: "信息技术学士学位",
    exp1_company: "Holy Trinity College of General Santos City",
    exp1_desc: "成功毕业并获得信息技术学士学位。主要研究方向包括企业软件系统、数据网络设计、高级计算机编程和全链条系统架构。",
    exp2_year: "",
    exp2_role: "",
    exp2_company: "",
    exp2_desc: "",
    exp3_year: "",
    exp3_role: "",
    exp3_company: "",
    exp3_desc: "",
    chatPlaceholder: "向我提问...",
    chatSuggestion1: "关于拉菲尔",
    chatSuggestion2: "过往项目",
    chatSuggestion3: "技术技能",
    chatWelcome: "嗨！我是拉菲尔的虚拟助手。向我提问关于我的项目或背景的任何问题！",
    chatReplyAbout: "拉菲尔是一位高级产品设计师，致力于打造高性能数字产品和令人难忘的包装。他专注于缩小像素级视觉设计、交互式动画和技术实现之间的差距。在关于部分了解更多关于他的信息！",
    chatReplyProjects: "拉菲尔曾参与高度精细的交互系统、3D 网页可视化和优雅的用户界面。您可以在作品部分查看所有特色设计和案例研究！",
    chatReplySkills: "拉菲尔熟练掌握 Figma 交互式原型设计、React、TypeScript、Tailwind CSS、Framer Motion、Spline 3D 和 Adobe Creative Suite。您可以在经验部分下方直接查看他的技能卡和核心技术栈！",
    chatReplyFallback: "我是拉菲尔作品集的虚拟助手，但我只能使用内置选项解答问题。请点击下方的建议标签（关于拉菲尔，过往项目，或技术技能）以查找更多信息，或直接使用导航菜单！",
    themeLabel: "主题",
    cyan: "青色",
    emerald: "翡翠绿",
    amber: "琥珀黄",
    violet: "紫罗兰",
    rose: "玫瑰粉",
    silver: "银灰色",
    lastUpdated: "最后更新",
    navMenu: "导航菜单",
    homeMenuDesc: "开始与宇宙空间",
    aboutMenuDesc: "传记与核心原则",
    worksMenuDesc: "精选设计案例",
    experiencesMenuDesc: "职业生涯与里程碑",
    featured: "精选",
    allProjects: "所有项目",
    syncing: "同步中...",
    syncProjects: "同步项目",
    curatedShowcasesActive: "精选展位已激活",
    synchronizedWithGithub: "已与github同步",
    repos: "仓库",
    professionalTitle: "专业",
    proj1_title: "Cemcdo 旅游局",
    proj1_category: "Blade 源仓库",
    proj1_desc: "一个沉浸式数字化旅游门户和本地化指南系统，旨在展示文化遗产、当地景点和旅游热点。融合了流畅的滚动微动画、多类别搜索索引和现代 UX 流程，支持推动社区与本地商业的蓬勃参与。",
    proj2_title: "GenSantos 门户网站",
    proj2_category: "市政信息门户",
    proj2_desc: "为圣托斯将军城建设的综合市政网络平台和公共信息中心。它依托于专为高速度和无缝交互打造的护眼、高对比度仪表板系统，紧密整合了政务服务、社区注册和民生新风向看板。",
    proj3_title: "ABTC 毕业设计",
    proj3_category: "全栈控制台系统",
    proj3_desc: "我们首屈一指的工程学毕业设计及控制体系，旨在管理复杂的诊断、学术评估和安全的数据传输管道。通过采用丰富的画布追踪器、精妙微图表和互动性统计布局，利落地将老旧的电子表格转变为统一、高效的工作空间。",
    proj4_title: "时尚精品店",
    proj4_category: "奢侈品电商体验",
    proj4_desc: "一款定位高档的时尚零售应用，完美充当了沉浸式数字走秀台。该项目无缝结合了高雅的极简布局、商品展示交互、Stripe 支付网关集成与细致灵动的微缩过渡动画，尽显严选服装名品的非凡格调。",
    errNameRequired: "我需要您的名字，以便知道我在和谁谈话。",
    errNameShort: "对于一个名字来说，这有点太短了，不是吗？",
    errEmailRequired: "请提供您的电子邮箱，以便我与您取得联系。",
    errEmailInvalid: "这看起来不像是一个有效的电子邮箱地址。",
    errMessageRequired: "消息栏为空。您想谈些什么？",
    errMessageShort: "能否提供更多详细细节？（最少10个字符）",
    emailCopied: "电子邮箱已复制！",
    mailSubject: "来自...的新咨询",
    cookiePolicyTitle: "Cookie 政策",
    cookiePolicyDesc: "本网站使用本地存储（cookies）来记住您的偏好，以确保为您提供无缝、高品质的的体验。",
    cookieAccept: "接受",
    cookieRefuse: "拒绝",
    attachVinyl: "放入黑胶唱片以播放",
    newJeansSong: "NewJeans 永远是 5 人",
  }
};

const MEGA_MENU_ITEMS = [
  {
    id: "home",
    titleKey: "home",
    descKey: "homeMenuDesc",
    visual: (isDark: boolean) => (
      <div className={`relative w-full h-full overflow-hidden flex items-center justify-center rounded-xl bg-gradient-to-br ${
        isDark ? "from-indigo-950 via-zinc-900 to-slate-950" : "from-indigo-50/70 via-zinc-100 to-slate-100"
      }`}>
        <div className={`absolute w-12 h-12 rounded-full border border-dashed animate-spin ${isDark ? "border-white/15" : "border-black/5"}`} style={{ animationDuration: '24s' }} />
        <div className={`absolute w-7 h-7 rounded-full border border-dotted animate-spin ${isDark ? "border-white/20" : "border-black/10"}`} style={{ animationDuration: '14s', animationDirection: 'reverse' }} />
        <div className={`w-2 h-2 rounded-full ${isDark ? "bg-teal-400 shadow-[0_0_10px_rgba(45,212,191,0.6)]" : "bg-teal-500 shadow-[0_0_8px_rgba(20,184,166,0.3)]"}`} />
      </div>
    )
  },
  {
    id: "about",
    titleKey: "about",
    descKey: "aboutMenuDesc",
    visual: (isDark: boolean) => (
      <div className={`relative w-full h-full overflow-hidden p-2 flex flex-col justify-between rounded-xl bg-gradient-to-br ${
        isDark ? "from-zinc-900 to-stone-950" : "from-zinc-100 to-stone-200"
      }`}>
        <div className="flex gap-1 justify-start">
          <div className={`w-1 h-1 rounded-full ${isDark ? "bg-white/30" : "bg-black/20"}`} />
          <div className={`w-3.5 h-1 rounded-full ${isDark ? "bg-white/45" : "bg-black/30"}`} />
        </div>
        <div className={`font-display italic text-[14px] leading-none self-end ${isDark ? "text-zinc-650" : "text-zinc-400"}`}>
          R
        </div>
      </div>
    )
  },
  {
    id: "works",
    titleKey: "works",
    descKey: "worksMenuDesc",
    visual: (isDark: boolean) => (
      <div className={`relative w-full h-full overflow-hidden p-2 flex flex-col justify-between rounded-xl bg-gradient-to-br ${
        isDark ? "from-zinc-904 via-zinc-965 to-neutral-900" : "from-stone-100 via-neutral-100 to-slate-200"
      }`}>
        <div className="grid grid-cols-2 gap-1 h-full w-full">
          <div className={`rounded border p-1 flex items-center justify-center ${isDark ? "bg-zinc-800/60 border-white/5" : "bg-white border-black/5"}`}>
            <div className={`h-1 w-full rounded-full ${isDark ? "bg-white/15" : "bg-black/15"}`} />
          </div>
          <div className={`rounded border p-1 flex flex-col justify-between ${isDark ? "bg-zinc-900/60 border-white/5" : "bg-white border-black/5"}`}>
            <div className={`h-[3px] w-2 rounded-full ${isDark ? "bg-teal-500/50" : "bg-teal-400/50"}`} />
            <div className={`h-[3px] w-full rounded-full ${isDark ? "bg-white/10" : "bg-black/10"}`} />
          </div>
        </div>
      </div>
    )
  },
  {
    id: "experiences",
    titleKey: "experiences",
    descKey: "experiencesMenuDesc",
    visual: (isDark: boolean) => (
      <div className={`relative w-full h-full overflow-hidden p-2 flex flex-col justify-center gap-1.5 rounded-xl bg-gradient-to-br ${
        isDark ? "from-indigo-950/40 via-zinc-900 to-slate-900" : "from-indigo-50/75 via-zinc-100 to-slate-100"
      }`}>
        <div className="flex items-center gap-1 pb-0.5">
          <div className={`w-1.5 h-1.5 rounded-full ${isDark ? "bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.5)]" : "bg-emerald-600"}`} />
          <div className={`h-0.5 flex-1 rounded-full ${isDark ? "bg-white/15" : "bg-black/15"}`} />
        </div>
        <div className="flex items-center gap-1 pl-2.5">
          <div className={`w-1 h-1 rounded-full ${isDark ? "bg-zinc-700" : "bg-zinc-400"}`} />
          <div className={`h-0.5 flex-1 rounded-full ${isDark ? "bg-white/10" : "bg-black/10"}`} />
        </div>
      </div>
    )
  }
];

const FOOTER_THEMES = [
  { id: "cyan", rgb: [6, 182, 212] as [number, number, number], hex: "#06b6d4" },
  { id: "emerald", rgb: [16, 185, 129] as [number, number, number], hex: "#10b981" },
  { id: "amber", rgb: [245, 158, 11] as [number, number, number], hex: "#f59e0b" },
  { id: "violet", rgb: [168, 85, 247] as [number, number, number], hex: "#a855f7" },
  { id: "rose", rgb: [236, 72, 153] as [number, number, number], hex: "#ec4899" },
  { id: "silver", rgb: [148, 163, 184] as [number, number, number], hex: "#94a3b8" }
];

const SENDING_TRANSLATIONS: Record<string, string> = {
  en: "Sending...",
  es: "Enviando...",
  fr: "Envoi...",
  de: "Wird gesendet...",
  ja: "送信中...",
  zh: "发送中...",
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

  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem("isDarkMode");
    return saved !== null ? JSON.parse(saved) : true;
  });

  useEffect(() => {
    localStorage.setItem("isDarkMode", JSON.stringify(isDarkMode));
  }, [isDarkMode]);

  const [isFluidEnabled, setIsFluidEnabled] = useState(() => {
    try {
      const saved = localStorage.getItem("isFluidEnabled");
      return saved !== null ? JSON.parse(saved) : true;
    } catch {
      return true;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("isFluidEnabled", JSON.stringify(isFluidEnabled));
    } catch {
      // Ignored
    }
  }, [isFluidEnabled]);

  const [footerThemeId, setFooterThemeId] = useState<string>(() => {
    try {
      return localStorage.getItem("footerThemeId") || "cyan";
    } catch {
      return "cyan";
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("footerThemeId", footerThemeId);
    } catch {
      // Ignored
    }
  }, [footerThemeId]);

  const activeTheme = FOOTER_THEMES.find(t => t.id === footerThemeId) || FOOTER_THEMES[0];
  const [isHoveringFooterEmail, setIsHoveringFooterEmail] = useState(false);
  const [isFooterThemeDropdownOpen, setIsFooterThemeDropdownOpen] = useState(false);

  const [themeCurtainPhase, setThemeCurtainPhase] = useState<"idle" | "incoming" | "revealing">("idle");
  const [themeCurtainColorMode, setThemeCurtainColorMode] = useState<"dark" | "light">("dark");

  const toggleTheme = () => {
    if (themeCurtainPhase !== "idle" || scrollCurtainPhase !== "idle" || contactCurtainPhase !== "idle") return;

    const targetTheme = isDarkMode ? "light" : "dark";
    setThemeCurtainColorMode(targetTheme);
    setThemeCurtainPhase("incoming");

    setTimeout(() => {
      setIsDarkMode(!isDarkMode);
      setThemeCurtainPhase("revealing");

      setTimeout(() => {
        setThemeCurtainPhase("idle");
      }, 1250);
    }, 650);
  };

  const renderThemeSwatches = (isMobile: boolean) => {
    return (
      <div 
        className={`mt-4 md:mt-6 flex flex-col gap-2 relative footer-theme-selector ${isMobile ? "flex md:hidden" : "hidden md:flex"}`}
      >
        <div className="flex items-center gap-1.5 text-zinc-600 text-[10px] tracking-widest uppercase font-semibold select-none">
          <span>{TRANSLATIONS[currentLang].themeLabel}</span>
          <span className="text-zinc-700 font-normal">/</span>
          <motion.span 
            key={activeTheme.id}
            initial={{ opacity: 0, y: -2 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-zinc-400 font-medium"
          >
            {TRANSLATIONS[currentLang][activeTheme.id]}
          </motion.span>
        </div>

        <div className="flex flex-row gap-3 items-center mt-1 pointer-events-auto">
          {FOOTER_THEMES.map((theme) => {
            const isSelected = theme.id === footerThemeId;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => setFooterThemeId(theme.id)}
                className="relative flex items-center justify-center w-6 h-6 focus:outline-none cursor-pointer group"
                title={TRANSLATIONS[currentLang][theme.id]}
              >
                {/* Active Outer Accent Ring with bounce & glow effect */}
                {isSelected && (
                  <motion.span
                    layoutId={isMobile ? "activeThemeRingMobile" : "activeThemeRingDesktop"}
                    className="absolute inset-0 rounded-full border"
                    style={{ 
                      borderColor: theme.hex,
                      boxShadow: `0 0 10px ${theme.hex}60`
                    }}
                    transition={{ type: "spring", stiffness: 350, damping: 25 }}
                  />
                )}
                
                {/* Color Swatch Circle with micro-interactions */}
                <motion.span 
                  className={`w-3 h-3 rounded-full transition-shadow duration-300 ${isDarkMode ? "group-hover:shadow-[0_0_8px_rgba(255,255,255,0.45)]" : "group-hover:shadow-[0_0_8px_rgba(0,0,0,0.2)]"}`}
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

  const [isVinylDragging, setIsVinylDragging] = useState<boolean>(false);
  const [isMusicPlayerDocked, setIsMusicPlayerDocked] = useState<boolean>(() => {
    try {
      const consent = localStorage.getItem("cookieConsent");
      if (consent === "true") {
        return localStorage.getItem("musicPlayerDocked") === "true";
      }
      return sessionStorage.getItem("musicPlayerDocked") === "true";
    } catch {
      return false;
    }
  });

  const [isVinylAttached, setIsVinylAttached] = useState<boolean>(() => {
    try {
      const consent = localStorage.getItem("cookieConsent");
      if (consent === "true") {
        return localStorage.getItem("vinylAttached") === "true";
      }
      return sessionStorage.getItem("vinylAttached") === "true";
    } catch {
      return false;
    }
  });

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

  const LANGUAGES = [
    { code: "en", name: "English", enName: "English", initial: "EN" },
    { code: "es", name: "Español", enName: "Spanish", initial: "ES" },
    { code: "fr", name: "Français", enName: "French", initial: "FR" },
    { code: "de", name: "Deutsch", enName: "German", initial: "DE" },
    { code: "ja", name: "日本語", enName: "Japanese", initial: "JA" },
    { code: "zh", name: "中文", enName: "Chinese", initial: "ZH" },
  ];
  
  const [currentLang, setCurrentLang] = useState(() => {
    const saved = localStorage.getItem("currentLang");
    return saved !== null ? saved : LANGUAGES[0].code;
  });

  useEffect(() => {
    localStorage.setItem("currentLang", currentLang);
  }, [currentLang]);
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  const [isCompactMenuOpen, setIsCompactMenuOpen] = useState(false);
  const langToastTimer = useRef<NodeJS.Timeout | null>(null);
  const [langToast, setLangToast] = useState({ visible: false, name: "", initial: "" });

  const handleLangChange = (lang: { code: string; name: string; initial: string }) => {
    setCurrentLang(lang.code);
    setIsLangMenuOpen(false);
    setLangToast({ visible: true, name: lang.name, initial: lang.initial });
    
    if (langToastTimer.current) {
      clearTimeout(langToastTimer.current);
    }
    
    langToastTimer.current = setTimeout(() => {
      setLangToast(prev => ({ ...prev, visible: false }));
    }, 2500);
  };

  const [isScrolled, setIsScrolled] = useState(false);
  const [isFooterLanded, setIsFooterLanded] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [isPaused, setIsPaused] = useState(false);
  const [isContactAlert, setIsContactAlert] = useState(false);
  const [isHiVisible, setIsHiVisible] = useState(false);
  const [clickCount, setClickCount] = useState<number>(0);
  const [clickAnimation, setClickAnimation] = useState(false);
  const [showCookieConsent, setShowCookieConsent] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const projectModalRef = useRef<HTMLDivElement | null>(null);
  const projectRightContentRef = useRef<HTMLDivElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);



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
  const [githubHasToken, setGithubHasToken] = useState<boolean | null>(null);
  const [githubDebug, setGithubDebug] = useState<string | null>(null);

  // Eradicate any old legacy local storage cached usernames (typos or falbacks) on mount
  useEffect(() => {
    try {
      localStorage.removeItem("portfolio_github_username");
    } catch (e) {}
  }, []);

  const fetchGitHubProjects = async (usernameToFetch: string) => {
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
      }

      if (showcaseMode === "github") {
        setProjects(data.projects);
      }
      
      setIsGitHubPlaceholder(!!data.isPlaceholder);
      setGithubHasToken(data.hasToken !== undefined ? data.hasToken : null);
      setGithubDebug(data.debug || null);
      
      const resolvedUser = data.username || target;
      if (resolvedUser) {
        setGithubUsername(resolvedUser);
      }
    } catch (err: any) {
      console.error("Error fetching repos:", err);
      setGithubError(err.message || "Failed to load GitHub repositories.");
      setGithubUsername("saaikii");
      setIsGitHubPlaceholder(false);
      setGithubHasToken(null);
      setGithubDebug(null);
    } finally {
      setIsFetchingGitHub(false);
    }
  };

  const clearGitHubCache = () => {
    try {
      localStorage.removeItem("portfolio_github_username");
    } catch (e) {}
    setGithubUsername("saaikii");
    setGithubError(null);
    fetchGitHubProjects("saaikii");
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
  const [isVideoMuted, setIsVideoMuted] = useState(true);
  const [videoVolume, setVideoVolume] = useState(0.8);
  const [isPipActive, setIsPipActive] = useState(false);
  const [showControls, setShowControls] = useState(false);
  
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    const newVolume = parseFloat(e.target.value);
    setVideoVolume(newVolume);
    if (videoRef.current) {
      videoRef.current.volume = newVolume;
    }
    if (newVolume > 0 && isVideoMuted) {
      setIsVideoMuted(false);
    } else if (newVolume === 0 && !isVideoMuted) {
      setIsVideoMuted(true);
    }
  };

  const handleToggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setIsVideoMuted((prev) => {
      const newMuted = !prev;
      if (!newMuted && videoVolume === 0) {
        setVideoVolume(0.8);
      }
      return newMuted;
    });
  };

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = videoVolume;
      videoRef.current.muted = isVideoMuted;
    }
  }, [videoVolume, isVideoMuted, currentImageIndex, selectedProject]);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const videoContainerRef = useRef<HTMLDivElement | null>(null);
  const [isFullscreenActive, setIsFullscreenActive] = useState(false);

  useEffect(() => {
    const handleFullscreenChange = () => {
      if (document.fullscreenElement && document.fullscreenElement === videoContainerRef.current) {
        setIsFullscreenActive(true);
      } else {
        setIsFullscreenActive(false);
      }
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullscreenChange);
    document.addEventListener("mozfullscreenchange", handleFullscreenChange);
    document.addEventListener("MSFullscreenChange", handleFullscreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener("webkitfullscreenchange", handleFullscreenChange);
      document.removeEventListener("mozfullscreenchange", handleFullscreenChange);
      document.removeEventListener("MSFullscreenChange", handleFullscreenChange);
    };
  }, []);

  const [videoCurrentTime, setVideoCurrentTime] = useState(0);
  const [videoDuration, setVideoDuration] = useState(0);
  const [isVideoPlaying, setIsVideoPlaying] = useState(true);
  const [videoPlaybackSpeed, setVideoPlaybackSpeed] = useState(1);
  const [isHoveringSlider, setIsHoveringSlider] = useState(false);
  const [previewTime, setPreviewTime] = useState(0);
  const [previewPositionPercent, setPreviewPositionPercent] = useState(0);

  const videoProgressPercent = videoDuration ? (videoCurrentTime / videoDuration) * 100 : 0;
  const videoProgressColor = `hsl(${(195 + videoProgressPercent * 1.15) % 360}, 90%, 60%)`;

  useEffect(() => {
    setVideoCurrentTime(0);
    setVideoDuration(0);
    setIsVideoPlaying(false);
    
    if (videoRef.current) {
      try {
        videoRef.current.load();
        // Do not auto-play
      } catch (err) {
        console.log("Video load failed:", err);
      }
    }
  }, [selectedProject, currentImageIndex]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = videoPlaybackSpeed;
    }
  }, [selectedProject, currentImageIndex, videoPlaybackSpeed]);

  const togglePlayPause = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (!videoRef.current) return;
    if (isVideoPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play().catch((err) => console.log("Play failed:", err));
    }
  };

  const handleVideoClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    // On mobile, just show controls instead of pausing immediately
    if (window.innerWidth < 1024) {
      setShowControls(prev => {
        const next = !prev;
        if (controlsTimeoutRef.current) {
          clearTimeout(controlsTimeoutRef.current);
        }
        if (next) {
          controlsTimeoutRef.current = setTimeout(() => setShowControls(false), 3500);
        }
        return next;
      });
    } else {
      togglePlayPause(e);
    }
  };

  const handleSeekChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    const newTime = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = newTime;
      setVideoCurrentTime(newTime);
    }
  };

  const handlePlaybackSpeedChange = (speed: number) => {
    setVideoPlaybackSpeed(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
  };

  const toggleFullscreen = async (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const container = videoContainerRef.current;
    if (!container) return;

    try {
      if (!document.fullscreenElement) {
        if (container.requestFullscreen) {
          await container.requestFullscreen();
        } else if ((container as any).webkitRequestFullscreen) {
          await (container as any).webkitRequestFullscreen();
        } else if ((container as any).msRequestFullscreen) {
          await (container as any).msRequestFullscreen();
        }
      } else {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if ((document as any).webkitExitFullscreen) {
          await (document as any).webkitExitFullscreen();
        } else if ((document as any).msExitFullscreen) {
          await (document as any).msExitFullscreen();
        }
      }
    } catch (err) {
      console.error("Fullscreen toggle failed:", err);
    }
  };

  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;

    const handleEnterPiP = () => setIsPipActive(true);
    const handleLeavePiP = () => setIsPipActive(false);

    videoEl.addEventListener("enterpictureinpicture", handleEnterPiP);
    videoEl.addEventListener("leavepictureinpicture", handleLeavePiP);

    // Check if the current video corresponds to active PiP
    if (document.pictureInPictureElement === videoEl) {
      setIsPipActive(true);
    } else {
      setIsPipActive(false);
    }

    return () => {
      videoEl.removeEventListener("enterpictureinpicture", handleEnterPiP);
      videoEl.removeEventListener("leavepictureinpicture", handleLeavePiP);
    };
  }, [currentImageIndex, selectedProject]);

  const togglePictureInPicture = async (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (!videoRef.current) return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else if (document.pictureInPictureEnabled && videoRef.current.readyState >= 1) {
        await videoRef.current.requestPictureInPicture();
      } else if (document.pictureInPictureEnabled) {
        // Just in case it's not ready yet, we will try to load it first but PiP might be blocked without gesture
        videoRef.current.load();
        await videoRef.current.requestPictureInPicture();
      } else {
        console.warn("Picture-in-Picture is not supported or enabled on this browser.");
      }
    } catch (err) {
      console.error("Picture-in-Picture failed:", err);
      setIsPipActive(false);
    }
  };

  const mediaItems = useMemo(() => {
    if (!selectedProject) return [];
    const items: { type: "image" | "video"; url: string }[] = [];
    if (selectedProject.video) {
      items.push({ type: "video", url: selectedProject.video });
    }
    if (selectedProject.videos) {
      selectedProject.videos.forEach((v) => {
        if (!items.some((i) => i.url === v)) {
          items.push({ type: "video", url: v });
        }
      });
    }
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
  const [isImageLoading, setIsImageLoading] = useState(true);
  const [isDataLoading, setIsDataLoading] = useState(true);
  const [isAppLoading, setIsAppLoading] = useState(true);
  const [scrollCurtainPhase, setScrollCurtainPhase] = useState<"idle" | "incoming" | "revealing">("idle");
  const [isScrollToTopTransitioning, setIsScrollToTopTransitioning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isResumeOpen, setIsResumeOpen] = useState(false);
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [activeSkillCategory, setActiveSkillCategory] = useState(-1);
  const [startMainAnimations, setStartMainAnimations] = useState(false);
  const [isMobileDevice, setIsMobileDevice] = useState(false);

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
    // Initialize click count
    const consent = localStorage.getItem("cookieConsent");
    const currentCount =
      consent === "true"
        ? parseInt(localStorage.getItem("globalClickCount") || "0")
        : 0;
    setClickCount(currentCount);

    const handleGlobalClick = () => {
      setClickCount((prev) => {
        const next = prev + 1;
        if (localStorage.getItem("cookieConsent") === "true") {
          localStorage.setItem("globalClickCount", next.toString());
        }
        return next;
      });
      setClickAnimation(true);
      setTimeout(() => setClickAnimation(false), 300);
    };

    window.addEventListener("click", handleGlobalClick);
    return () => window.removeEventListener("click", handleGlobalClick);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      setIsMobileDevice(window.innerWidth < 768 || "ontouchstart" in window);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (progress >= 100 && !startMainAnimations) {
      const timer = setTimeout(() => {
        setStartMainAnimations(true);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [progress, startMainAnimations]);

  // Loader progress is driven reactively by TerminalLoader now

  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [isContactSubmitting, setIsContactSubmitting] = useState(false);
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
  const [contactFormData, setContactFormData] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [isEmailCopied, setIsEmailCopied] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const toastTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [showInquiryToast, setShowInquiryToast] = useState(false);
  const inquiryToastTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const sceneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setIsInitialLoad(false), 3000);
    return () => {
      clearTimeout(timer);
      if (toastTimeoutRef.current) {
        clearTimeout(toastTimeoutRef.current);
      }
      if (inquiryToastTimeoutRef.current) {
        clearTimeout(inquiryToastTimeoutRef.current);
      }
    };
  }, []);

  const [contactCurtainPhase, setContactCurtainPhase] = useState<"idle" | "incoming" | "revealing">("idle");
  const [contactCurtainColorMode, setContactCurtainColorMode] = useState<"dark" | "light">("dark");

  const handleContactAction = () => {
    if (contactCurtainPhase !== "idle" || themeCurtainPhase !== "idle" || scrollCurtainPhase !== "idle") return;

    setContactFormErrors({});
    setContactFormTouched({});
    setContactFormData({ name: "", email: "", message: "" });
    setIsContactSubmitting(false);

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
    let error = "";
    if (name === "name") {
      if (!value.trim())
        error = "I'll need your name to know who I'm talking to.";
      else if (value.trim().length < 2)
        error = "That's a bit short for a name, isn't it?";
    } else if (name === "email") {
      if (!value.trim())
        error = "Please provide an email so I can get back to you.";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
        error = "This doesn't look like a valid email address.";
    } else if (name === "message") {
      if (!value.trim())
        error = "The message field is empty. What's on your mind?";
      else if (value.trim().length < 10)
        error = "Could you provide a bit more detail? (Min. 10 chars)";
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
      navigator.clipboard.writeText("imadummy72@gmail.com").catch((err) => {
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

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // easeOutExpo
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.5,
    });
    lenisRef.current = lenis;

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
      if (!isTicking) {
        window.requestAnimationFrame(() => {
          const aboutEl = document.getElementById("about-wrapper");
          if (aboutEl) {
            const rect = aboutEl.getBoundingClientRect();
            const nextScrolled = rect.top <= 100;
            setIsScrolled((prev) => (prev !== nextScrolled ? nextScrolled : prev));
          } else {
            const nextScrolled = window.scrollY > 50;
            setIsScrolled((prev) => (prev !== nextScrolled ? nextScrolled : prev));
          }

          // Track active section efficiently
          // Reverse order ensures deeper sections (like nested or overlapping ones) get priority
          const sections = ["experiences", "works", "about", "home"];
          const thresholdY = window.innerHeight * 0.3; // 30% from the viewport top represents when we have truly entered and landed on a section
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
                  // Inside the container, are we in the first half or second half?
                  const progress =
                    -rect.top / (rect.height - window.innerHeight);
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
            setActiveSection((prev) => (prev !== "experiences" ? "experiences" : prev));
          }

          // Check if footer has truly landed in view (e.g. at least covers 85% of viewport height, or scrolled to bottom)
          if (footerRef.current) {
            const footerRect = footerRef.current.getBoundingClientRect();
            const landed = footerRect.top <= window.innerHeight * 0.15 || scrolledToBottom;
            setIsFooterLanded((prev) => (prev !== landed ? landed : prev));
          } else {
            setIsFooterLanded((prev) => (prev !== false ? false : prev));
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
  const experiencesRef = useRef<HTMLDivElement>(null);
  const worksRef = useRef<HTMLElement>(null);

  const heroScroll = useScroll({
    target: heroContainerRef,
    offset: ["start start", "end end"],
  }).scrollYProgress;

  const { scrollYProgress: experienceProgress } = useScroll({
    target: experiencesRef,
    offset: ["start start", "end end"],
  });

  const { scrollYProgress: worksScrollProgress } = useScroll({
    target: worksRef,
    offset: ["start start", "end end"],
  });

  const [openExperienceIndex, setOpenExperienceIndex] = useState<number | null>(
    null,
  );

  const [openCertificationIndex, setOpenCertificationIndex] = useState<number | null>(
    null,
  );

  // Automatically open timelines as you scroll through them
  useMotionValueEvent(experienceProgress, "change", (latest) => {
    // latest goes from 0.0 to 1.0 as the user scrolls through the section
    let nextExpIndex: number | null = null;
    let nextCertIndex: number | null = null;

    if (latest >= 0.05 && latest < 0.24) {
      nextExpIndex = 0;
    }

    if (latest >= 0.24 && latest < 0.43) {
      nextCertIndex = 0;
    } else if (latest >= 0.43 && latest < 0.62) {
      nextCertIndex = 1;
    } else if (latest >= 0.62 && latest < 0.81) {
      nextCertIndex = 2;
    } else if (latest >= 0.81) {
      nextCertIndex = 3;
    }

    setOpenExperienceIndex((prev) => (prev !== nextExpIndex ? nextExpIndex : prev));
    setOpenCertificationIndex((prev) => (prev !== nextCertIndex ? nextCertIndex : prev));
  });

  // Performance optimization: disable WebGL and physics simulation when not needed
  const [isSimulationActive, setIsSimulationActive] = useState(true);
  const isSimulationActiveRef = useRef(true);
  const engineRef = useRef<Matter.Engine | null>(null);

  useEffect(() => {
    const checkSimulationState = () => {
      const latest = heroScroll.get() || 0;
      const isActive =
        latest <= 0.15 && !isMobileDevice && activeSection === "home";

      if (isActive !== isSimulationActiveRef.current) {
        setIsSimulationActive(isActive);
        isSimulationActiveRef.current = isActive;

        if (engineRef.current && engineRef.current.timing) {
          engineRef.current.timing.timeScale = isActive ? 1 : 0;
        }

        if (isActive) {
          // If we activate simulation, ensure the elements are visible since initialization might have been skipped
          if (photoRef.current) photoRef.current.style.opacity = "1";
          if (vinylRef.current) vinylRef.current.style.opacity = "1";
        }
      }
    };

    checkSimulationState();
    const unsub = heroScroll.on("change", checkSimulationState);
    return () => unsub();
  }, [isMobileDevice, activeSection, heroScroll]);

  const scale = useTransform(heroScroll, (value) => {
    const input = [0, 0.4, 0.7, 0.85, 1];
    const output = isMobileDevice ? [1, 1.8, 3.2, 6, 10] : [1, 2.2, 6, 15, 30];
    
    for (let i = 0; i < input.length - 1; i++) {
      if (value >= input[i] && value <= input[i + 1]) {
        const t = (value - input[i]) / (input[i + 1] - input[i]);
        return output[i] + t * (output[i + 1] - output[i]);
      }
    }
    return value < input[0] ? output[0] : output[output.length - 1];
  });
  const heroScrollOpacity = useTransform(
    heroScroll,
    [0, 0.65, 0.95, 1],
    [1, 1, 0, 0],
  );
  const blur = useTransform(heroScroll, (value) => {
    const maxBlur = isMobileDevice ? 8 : 20;
    const input = [0, 0.6, 0.8, 1];
    const output = [0, 0, maxBlur * 0.4, maxBlur];
    
    let bVal = 0;
    for (let i = 0; i < input.length - 1; i++) {
       if (value >= input[i] && value <= input[i + 1]) {
        const t = (value - input[i]) / (input[i + 1] - input[i]);
        bVal = output[i] + t * (output[i + 1] - output[i]);
        break;
      }
    }
    if (value >= input[input.length - 1]) bVal = output[output.length - 1];
    return `blur(${bVal.toFixed(1)}px)`;
  });
  const homeBackdropBlur = useTransform(heroScroll, (value) => {
    const maxBackdropBlur = isMobileDevice ? 12 : 32;
    const input = [0, 0.4, 0.8, 0.95, 1];
    const output = [0, 0, maxBackdropBlur, maxBackdropBlur, 0];
    
    let bVal = 0;
    for (let i = 0; i < input.length - 1; i++) {
      if (value >= input[i] && value <= input[i + 1]) {
        const t = (value - input[i]) / (input[i + 1] - input[i]);
        bVal = output[i] + t * (output[i + 1] - output[i]);
        break;
      }
    }
    if (value >= input[input.length - 1]) bVal = output[output.length - 1];
    return `blur(${bVal.toFixed(1)}px)`;
  });
  const homeOverlayOpacity = useTransform(
    heroScroll,
    [0, 0.4, 0.8, 0.95, 1],
    [0, 0, 0.7, 0.7, 0]
  );
  const physicsOpacity = useTransform(heroScroll, [0, 0.15], [1, 0]);

  const aboutScrollRef = useRef<HTMLElement>(null);
  const aboutScrollProgress = useMotionValue(0);
  const aboutEntranceProgress = useMotionValue(0);

  useEffect(() => {
    const handleScroll = () => {
      const element = aboutScrollRef.current;
      if (!element) return;

      const rect = element.getBoundingClientRect();
      const scrollTop = window.scrollY || window.pageYOffset;
      const elementTop = rect.top + scrollTop;
      const elementHeight = rect.height;
      const viewportHeight = window.innerHeight;

      // 1. Calculate aboutEntranceProgress (offset: ["start end", "start start"])
      const startEntrance = elementTop - viewportHeight;
      const endEntrance = elementTop;
      const entranceRange = endEntrance - startEntrance;
      let entranceVal = 0;
      if (entranceRange > 0) {
        entranceVal = Math.max(0, Math.min(1, (scrollTop - startEntrance) / entranceRange));
      } else {
        entranceVal = scrollTop >= endEntrance ? 1 : 0;
      }
      aboutEntranceProgress.set(entranceVal);

      // 2. Calculate aboutScrollProgress (offset: ["start start", "end end"])
      const startScroll = elementTop;
      const endScroll = elementTop + elementHeight - viewportHeight;
      const scrollRange = endScroll - startScroll;
      let scrollVal = 0;
      if (scrollRange > 0) {
        scrollVal = Math.max(0, Math.min(1, (scrollTop - startScroll) / scrollRange));
      } else {
        scrollVal = scrollTop >= endScroll ? 1 : 0;
      }
      aboutScrollProgress.set(scrollVal);
    };

    // Initial check
    handleScroll();

    // Attach scroll and resize listeners for maximum viewport responsiveness and reliability
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });

    // Also run a couple of animation frame updates to guarantee layout sync on mount
    let rId: number;
    const runSync = () => {
      handleScroll();
      rId = requestAnimationFrame(runSync);
    };
    rId = requestAnimationFrame(runSync);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      cancelAnimationFrame(rId);
    };
  }, [aboutEntranceProgress, aboutScrollProgress]);

  // Use a spring to smooth out the scroll signal for high-perf buttery transitions
  const smoothedAboutProgress = useSpring(aboutScrollProgress, {
    stiffness: 200,
    damping: 25,
    restDelta: 0.0001,
  });

  // Mapped directly to aboutEntranceProgress so zoom-out happens precisely as the section enters the screen
  const aboutScale = useTransform(
    aboutEntranceProgress,
    [0, 0.8, 1],
    [2.2, 1.0, 1.0],
  );
  const aboutOpacity = useTransform(
    aboutEntranceProgress,
    [0, 0.15, 0.8, 1],
    [0, 0.2, 1, 1],
  );
  const aboutY = useTransform(
    aboutEntranceProgress,
    [0, 0.8, 1],
    [80, 0, 0],
  ); // Fluid settling motion Y

  // Secondary content delayed fade-in after the headline completes its zoom-out
  const contentOpacity = useTransform(
    aboutEntranceProgress,
    [0, 0.65, 0.95, 1],
    [0, 0, 1, 1],
  );
  const contentY = useTransform(
    aboutEntranceProgress,
    [0, 0.65, 0.95, 1],
    [30, 30, 0, 0],
  );

  // Twin-stage scroll value mappings for About phase (word quote vs profile card)
  const firstQuoteOpacity = useTransform(
    aboutScrollProgress,
    [0, 0.08, 0.48, 0.54],
    [0, 1, 1, 0]
  );
  const firstQuoteScale = useTransform(
    aboutScrollProgress,
    [0, 0.08, 0.48, 0.54],
    [0.96, 1.0, 1.0, 0.96]
  );
  const firstQuoteY = useTransform(
    aboutScrollProgress,
    [0, 0.08, 0.48, 0.54],
    [20, 0, 0, -20]
  );

  const secondPartOpacity = useTransform(
    aboutScrollProgress,
    [0.54, 0.62, 0.92, 0.98],
    [0, 1, 1, 0]
  );
  const secondPartScale = useTransform(
    aboutScrollProgress,
    [0.54, 0.62, 0.92, 0.98],
    [0.96, 1.0, 1.0, 0.96]
  );
  const secondPartY = useTransform(
    aboutScrollProgress,
    [0.54, 0.62, 0.92, 0.98],
    [30, 0, 0, -20]
  );

  // Staggered text component transforms for an elegant unified entry
  const introHeadlineOpacity = useTransform(
    aboutScrollProgress,
    [0.54, 0.61, 0.92, 0.98],
    [0, 1, 1, 0]
  );
  const introHeadlineY = useTransform(
    aboutScrollProgress,
    [0.54, 0.61, 0.92, 0.98],
    [25, 0, 0, -15]
  );

  const introHeadlineClipPath = useTransform(
    aboutScrollProgress,
    [0.54, 0.61],
    ["inset(0% 100% 0% 0%)", "inset(0% 0% 0% 0%)"]
  );
  const headlineCurtainLeft = useTransform(
    aboutScrollProgress,
    [0.54, 0.61],
    ["0%", "100%"]
  );
  const headlineCurtainOpacity = useTransform(
    aboutScrollProgress,
    [0.54, 0.55, 0.60, 0.61],
    [0, 1, 1, 0]
  );

  const introBioOpacity = useTransform(
    aboutScrollProgress,
    [0.57, 0.64, 0.92, 0.98],
    [0, 1, 1, 0]
  );
  const introBioY = useTransform(
    aboutScrollProgress,
    [0.57, 0.64, 0.92, 0.98],
    [30, 0, 0, -15]
  );

  const introBioClipPath = useTransform(
    aboutScrollProgress,
    [0.57, 0.64],
    ["inset(0% 100% 0% 0%)", "inset(0% 0% 0% 0%)"]
  );
  const bioCurtainLeft = useTransform(
    aboutScrollProgress,
    [0.57, 0.64],
    ["0%", "100%"]
  );
  const bioCurtainOpacity = useTransform(
    aboutScrollProgress,
    [0.57, 0.58, 0.63, 0.64],
    [0, 1, 1, 0]
  );

  const introInfoOpacity = useTransform(
    aboutScrollProgress,
    [0.60, 0.67, 0.92, 0.98],
    [0, 1, 1, 0]
  );
  const introInfoY = useTransform(
    aboutScrollProgress,
    [0.60, 0.67, 0.92, 0.98],
    [20, 0, 0, -10]
  );

  const profileColumnOpacity = useTransform(
    aboutScrollProgress,
    [0.54, 0.63, 0.92, 0.98],
    [0, 1, 1, 0]
  );
  const profileColumnY = useTransform(
    aboutScrollProgress,
    [0.54, 0.63, 0.92, 0.98],
    [20, 0, 0, -20]
  );

  const firstQuoteDisplay = useTransform(aboutScrollProgress, (val) => val < 0.54 ? "flex" : "none");
  const secondPartDisplay = useTransform(aboutScrollProgress, (val) => val >= 0.54 ? "flex" : "none");

  const firstQuotePointerEvents = useTransform(aboutScrollProgress, (val) => val < 0.54 ? "auto" : "none");
  const secondPartPointerEvents = useTransform(aboutScrollProgress, (val) => val >= 0.54 ? "auto" : "none");

  const profileImageClipPath = useTransform(
    aboutScrollProgress,
    [0.54, 0.68],
    ["inset(0% 100% 0% 0%)", "inset(0% 0% 0% 0%)"]
  );

  const profileImageScale = useTransform(
    aboutScrollProgress,
    [0.54, 0.68],
    [1.18, 1.00]
  );

  const profileImageTranslateX = useTransform(
    aboutScrollProgress,
    [0.54, 0.68],
    [40, 0]
  );

  // Interactive Portrait Parallax
  const portraitMouseX = useMotionValue(0);
  const portraitMouseY = useMotionValue(0);
  
  const portraitSpringX = useSpring(portraitMouseX, { stiffness: 100, damping: 20 });
  const portraitSpringY = useSpring(portraitMouseY, { stiffness: 100, damping: 20 });

  const portraitRotateX = useTransform(portraitSpringY, [-0.5, 0.5], ["5deg", "-5deg"]);
  const portraitRotateY = useTransform(portraitSpringX, [-0.5, 0.5], ["-5deg", "5deg"]);
  const portraitParallaxX = useTransform(portraitSpringX, [-0.5, 0.5], [-15, 15]);
  const portraitParallaxY = useTransform(portraitSpringY, [-0.5, 0.5], [-15, 15]);

  const handlePortraitMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    portraitMouseX.set(x / rect.width - 0.5);
    portraitMouseY.set(y / rect.height - 0.5);
  };

  const handlePortraitMouseLeave = () => {
    portraitMouseX.set(0);
    portraitMouseY.set(0);
  };

  const backlightOpacity = useTransform(
    aboutScrollProgress,
    [0.54, 0.68, 0.92, 0.98],
    [0, 1, 1, 0]
  );

  const wipeLineLeft = useTransform(
    aboutScrollProgress,
    [0.54, 0.68],
    ["0%", "100%"]
  );

  const wipeLineOpacity = useTransform(
    aboutScrollProgress,
    [0.54, 0.66, 0.68],
    [0, 1, 0]
  );

  const heroDisplay = useTransform(heroScroll, (val) => val >= 0.98 ? "none" : "block");
  const aboutDisplay = useTransform(aboutEntranceProgress, (val) => val > 0 ? "block" : "none");

  // Synchronized scroll-based interactions for About & Skills (simplified/removed testimonials listener)
  useMotionValueEvent(smoothedAboutProgress, "change", (latest) => {
    // Stage 1: About (0.1 to 0.9)
  });

  // Multi-stage pinning logic remains the same but uses the raw progress for the actual 'pin' to avoid lag

  const { scrollYProgress: globalScroll } = useScroll();
  const scaleX = useSpring(globalScroll, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  // --- Dynamic Footer 3D Hooks ---
  const footerRef = useRef<HTMLDivElement>(null);
  const isFooterInView = useInView(footerRef, { amount: 0.3 });
  const footerMouseX = useMotionValue(0.5);
  const footerMouseY = useMotionValue(0.5);
  const footerSmoothX = useSpring(footerMouseX, {
    damping: 40,
    stiffness: 150,
  });
  const footerSmoothY = useSpring(footerMouseY, {
    damping: 40,
    stiffness: 150,
  });

  // Map mouse positions to 3D rotations and translations
  const footerRotateY = useTransform(footerSmoothX, [0, 1], [-3, 3]);
  const footerRotateX = useTransform(footerSmoothY, [0, 1], [3, -3]);

  const footerLogoX = useTransform(footerSmoothX, [0, 1], ["-2%", "2%"]);
  const footerLogoY = useTransform(footerSmoothY, [0, 1], ["-2%", "2%"]);
  const footerLinksX = useTransform(footerSmoothX, [0, 1], ["2%", "-2%"]);
  const footerLinksY = useTransform(footerSmoothY, [0, 1], ["2%", "-2%"]);

  const handleFooterMouseMove = (e: React.MouseEvent) => {
    if (!isFooterInView || !footerRef.current) return;

    // Performance optimization: use requestAnimationFrame to throttle updates
    requestAnimationFrame(() => {
      if (!footerRef.current) return;
      const rect = footerRef.current.getBoundingClientRect();
      footerMouseX.set((e.clientX - rect.left) / rect.width);
      footerMouseY.set((e.clientY - rect.top) / rect.height);
    });
  };

  const handleFooterMouseLeave = () => {
    footerMouseX.set(0.5);
    footerMouseY.set(0.5);
  };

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

  const handleMouseDown = (e: React.MouseEvent) => {
    dragStartPos.current = { x: e.clientX, y: e.clientY };
  };

  const handleLinkClick = (e: React.MouseEvent) => {
    const dx = e.clientX - dragStartPos.current.x;
    const dy = e.clientY - dragStartPos.current.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > 5) {
      e.preventDefault();
    }
  };

  // Helper to check if music player is docked in persistent/session storage
  const isMusicPlayerDockedPersisted = (): boolean => {
    try {
      const consent = localStorage.getItem("cookieConsent");
      if (consent === "true") {
        return localStorage.getItem("musicPlayerDocked") === "true";
      }
      return sessionStorage.getItem("musicPlayerDocked") === "true";
    } catch (e) {
      return false;
    }
  };

  const isVinylAttachedPersisted = (): boolean => {
    try {
      const consent = localStorage.getItem("cookieConsent");
      if (consent === "true") {
        return localStorage.getItem("vinylAttached") === "true";
      }
      return sessionStorage.getItem("vinylAttached") === "true";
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

    const engine = Engine.create();
    engineRef.current = engine;

    const initialSceneRect = sceneRef.current.getBoundingClientRect();

    const isMobile = window.innerWidth < 768;
    const initiallyDocked = isMusicPlayerDockedPersisted() && !isMobile;
    const initiallyVinylAttached = isVinylAttachedPersisted() && initiallyDocked;

    isMusicPlayerDockedRef.current = initiallyDocked;
    isVinylAttachedRef.current = initiallyVinylAttached;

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
        } else {
          const startX = key === "photo" ? 0.35 : 0.65;
          Matter.Body.setPosition(body, {
            x:
              initialSceneRect.width *
              (startX + (Math.random() * 0.08 - 0.04)),
            y: key === "photo" ? (-150 - Math.random() * 200) : (-250 - Math.random() * 200),
          });
        }
      });

      // Make elements visible only if simulation is active
      if (!isSimulationActiveRef.current) return;

      if (photoRef.current) photoRef.current.style.opacity = "1";
      if (vinylRef.current) vinylRef.current.style.opacity = "1";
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
    // Ensure mouse offset is correct for the scene container
    mouse.pixelRatio = window.devicePixelRatio || 1;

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
      const dockStation = document.getElementById("dock-station");

      if (isCurrentlyDocked && mouseConstraint.body !== body && dockStation && sceneRef.current) {
        const dockRect = dockStation.getBoundingClientRect();
        const sceneRect = sceneRef.current.getBoundingClientRect();
        const dockX = dockRect.left - sceneRect.left + dockRect.width / 2;
        const dockY = dockRect.top - sceneRect.top + dockRect.height / 2;

        Matter.Body.setPosition(body, { x: dockX, y: dockY });
        Matter.Body.setVelocity(body, { x: 0, y: 0 });
        Matter.Body.setAngle(body, 0);
        Matter.Body.setAngularVelocity(body, 0);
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

      if (photoRef.current) {
        const offsetX = isMobileNow ? 150 : 192;
        const offsetY = isMobileNow ? 70 : 90;
        photoRef.current.style.transform = `translate3d(${body.position.x - offsetX}px, ${body.position.y - offsetY}px, 0px) rotate(${body.angle}rad)`;
      }

      if (vinylRef.current) {
        const offset = isMobileNow ? 64 : 80;
        vinylRef.current.style.transform = `translate3d(${bodies.vinyl.position.x - offset}px, ${bodies.vinyl.position.y - offset}px, 0px) rotate(${bodies.vinyl.angle}rad)`;
        const isBeneath = isVinylCurrentlyAttached || isVinylEjectingRef.current;
        vinylRef.current.style.zIndex = isBeneath ? "30" : "45";
      }

      // Check if we are actively dragging the photo body
      if (!isMobileNow && mouseConstraint.body === body) {
        if (dockStation && sceneRef.current) {
          const dockRect = dockStation.getBoundingClientRect();
          const sceneRect = sceneRef.current.getBoundingClientRect();
          const dockX = dockRect.left - sceneRect.left + dockRect.width / 2;
          const dockY = dockRect.top - sceneRect.top + dockRect.height / 2;
          const bodyX = body.position.x;
          const bodyY = body.position.y;

          if (Math.abs(bodyX - dockX) < 150 && Math.abs(bodyY - dockY) < 150) {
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
        const dockRect = dockStation.getBoundingClientRect();
        const dockX = dockRect.left - rect.left + dockRect.width / 2;
        const dockY = dockRect.top - rect.top + dockRect.height / 2;
        Matter.Body.setPosition(bodies.photo, { x: dockX, y: dockY });
        Matter.Body.setVelocity(bodies.photo, { x: 0, y: 0 });
        Matter.Body.setAngle(bodies.photo, 0);
        Matter.Body.setAngularVelocity(bodies.photo, 0);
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

    Runner.run(Runner.create(), engine);

    return () => {
      Matter.Engine.clear(engine);
      engineRef.current = null;
      physicsObjectsRef.current = null;
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("resize", handleResizeFloor);
    };
  }, [startMainAnimations]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedProject(null);
        setIsResumeOpen(false);
        setIsContactModalOpen(false);
      }
    };

    const isAnyModalOpen = selectedProject || isResumeOpen || isContactModalOpen;

    if (isAnyModalOpen) {
      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";
      lenisRef.current?.stop();
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "unset";
      document.documentElement.style.overflow = "unset";
      lenisRef.current?.start();
    }

    return () => {
      document.body.style.overflow = "unset";
      document.documentElement.style.overflow = "unset";
      lenisRef.current?.start();
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedProject, isResumeOpen, isContactModalOpen]);

  useEffect(() => {
    setIsImageLoading(true);
  }, [currentImageIndex]);

  useEffect(() => {
    if (selectedProject) {
      setIsImageLoading(true);
      setIsDataLoading(true);
      const timer = setTimeout(() => setIsDataLoading(false), 500);
      return () => clearTimeout(timer);
    }
  }, [selectedProject]);

  const scrollToSection = (
    e: React.MouseEvent<HTMLAnchorElement> | React.MouseEvent<HTMLButtonElement> | null,
    id: string,
  ) => {
    if (e) e.preventDefault();
    setIsMobileNavOpen(false);

    if (window.location.pathname !== "/") {
      window.history.pushState(null, "", "/");
      setCurrentPath("/");
      setTimeout(() => {
        performScroll(id);
      }, 100);
      return;
    }

    performScroll(id);
  };

  const performScroll = (id: string) => {
    if (isScrollingToTopRef.current || scrollCurtainPhase !== "idle" || contactCurtainPhase !== "idle") return;

    isScrollingToTopRef.current = true;
    if (id === "home") {
      setIsScrollToTopTransitioning(true);
    }
    setScrollCurtainPhase("incoming");

    // The incoming curtain animation takes: duration (0.6s) + max delay (4 * 0.05 = 0.2s) = 0.8s
    setTimeout(() => {
      // 1. Calculate target scroll Y
      let targetScrollY = 0;
      if (id === "about") {
        const aboutEl = document.getElementById("about-wrapper");
        if (aboutEl) {
          targetScrollY = aboutEl.getBoundingClientRect().top + window.scrollY;
        }
      } else if (id !== "home") {
        const element = document.getElementById(id);
        if (element) {
          targetScrollY = element.getBoundingClientRect().top + window.scrollY;
        }
      }

      // 2. Perform the instant jump (covered cleanly by curtains)
      window.scrollTo({ top: targetScrollY, left: 0, behavior: "instant" as ScrollBehavior });

      // 3. Clear mobile nav if open
      setIsMobileNavOpen(false);

      // 4. Reset physics bodies if we scrolled back to home/hero
      if (id === "home" && physicsObjectsRef.current) {
        const { photoBody, vinylBody } = physicsObjectsRef.current;
        const rect = sceneRef.current?.getBoundingClientRect() || { width: window.innerWidth, height: window.innerHeight };
        const isMobile = window.innerWidth < 768;
        const dockStation = document.getElementById("dock-station");
        const isCurrentlyDocked = isMusicPlayerDockedPersisted() && !isMobile && dockStation;

        if (!isCurrentlyDocked) {
          if (photoBody) {
            Matter.Body.setPosition(photoBody, {
              x: rect.width * (0.35 + (Math.random() * 0.08 - 0.04)),
              y: -150 - Math.random() * 200,
            });
            Matter.Body.setVelocity(photoBody, { x: 0, y: 0 });
            Matter.Body.setAngle(photoBody, (Math.random() - 0.5) * 0.5);
            Matter.Body.setAngularVelocity(photoBody, 0);
          }
          if (vinylBody) {
            Matter.Body.setPosition(vinylBody, {
              x: rect.width * (0.65 + (Math.random() * 0.08 - 0.04)),
              y: -250 - Math.random() * 200,
            });
            Matter.Body.setVelocity(vinylBody, { x: 0, y: 0 });
            Matter.Body.setAngle(vinylBody, (Math.random() - 0.5) * 1.5);
            Matter.Body.setAngularVelocity(vinylBody, 0);
          }
        }
      }

      // 5. Trigger revealing phase (which starts sliding up the columns)
      setScrollCurtainPhase("revealing");
      
      // 6. Trigger the text animations to slide in
      if (id === "home") {
        setIsScrollToTopTransitioning(false);
      }

      // Revealing animation takes: duration (0.85s) + max delay (4 * 0.08 = 0.32s) = 1.17s
      setTimeout(() => {
        setScrollCurtainPhase("idle");
        isScrollingToTopRef.current = false;
      }, 1250);
    }, 800);
  };

  const isScrollingToTopRef = useRef(false);

  const scrollToTop = () => {
    if (isScrollingToTopRef.current || scrollCurtainPhase !== "idle") return;

    if (window.location.pathname !== "/") {
      window.history.pushState(null, "", "/");
      setCurrentPath("/");
      setTimeout(() => {
        performScroll("home");
      }, 100);
      return;
    }

    performScroll("home");
  };

  // Back to top triggered by scrolling down at the end of the page
  useEffect(() => {
    let touchStartY = 0;

    const checkAndScrollToTop = (delta: number) => {
      // Tolerance of ~2 pixels for device scaling variations
      const isAtBottom =
        Math.ceil(window.innerHeight + window.scrollY) >=
        document.documentElement.scrollHeight - 2;
      if (isAtBottom && delta > 0 && !isScrollingToTopRef.current) {
        scrollToTop();
      }
    };

    const handleWheel = (e: WheelEvent) => {
      checkAndScrollToTop(e.deltaY);
    };

    const handleTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0].clientY;
    };

    const handleTouchMove = (e: TouchEvent) => {
      const touchEndY = e.touches[0].clientY;
      const delta = touchStartY - touchEndY; // Positive delta means scrolling down
      // Only trigger if a significant swipe has been made
      if (delta > 30) {
        checkAndScrollToTop(delta);
      }
    };

    window.addEventListener("wheel", handleWheel, { passive: true });
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });

    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
    };
  }, []);

  const activeDisplaySection = currentPath !== "/" ? "404" : activeSection;

  return (
    <div
      className={`relative min-h-screen font-sans transition-colors duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] overflow-x-clip ${isDarkMode ? "bg-zinc-950 text-zinc-100" : "bg-zinc-50 text-zinc-900"}`}
    >
      <Analytics />
      {/* Scroll to Top Curtain Overlay */}
      <AnimatePresence>
        {scrollCurtainPhase !== "idle" && (
          <div className="fixed inset-0 z-[110] font-sans overflow-hidden select-none pointer-events-none">
            <div className="absolute inset-0 flex pointer-events-none">
              {[...Array(5)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ y: "-100%" }}
                  animate={{
                    y: scrollCurtainPhase === "incoming" ? "0%" : "-100%",
                  }}
                  transition={{
                    duration: scrollCurtainPhase === "incoming" ? 0.6 : 0.85,
                    ease: [0.76, 0, 0.24, 1],
                    delay: scrollCurtainPhase === "incoming" ? (4 - i) * 0.05 : i * 0.08,
                  }}
                  style={{
                    left: `${i * 20}%`,
                    width: "20.2vw",
                    position: "absolute",
                    top: 0,
                    height: "100%",
                    borderLeft: isDarkMode 
                      ? "1px solid rgba(255,255,255,0.18)" 
                      : "1px solid rgba(0,0,0,0.15)",
                    borderRight: isDarkMode 
                      ? "1px solid rgba(255,255,255,0.18)" 
                      : "1px solid rgba(0,0,0,0.15)",
                    borderBottom: isDarkMode 
                      ? "1px solid rgba(255,255,255,0.18)" 
                      : "1px solid rgba(0,0,0,0.15)"
                  }}
                  className={`h-full ${isDarkMode ? "bg-zinc-950" : "bg-zinc-100"}`}
                />
              ))}
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* Theme Toggle Curtain Overlay */}
      <AnimatePresence>
        {themeCurtainPhase !== "idle" && (
          <div className="fixed inset-0 z-[110] font-sans overflow-hidden select-none pointer-events-none">
            <div className="absolute inset-0 flex pointer-events-none">
              {[...Array(5)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ y: "-100%" }}
                  animate={{
                    y: themeCurtainPhase === "incoming" ? "0%" : "-100%",
                  }}
                  transition={{
                    duration: themeCurtainPhase === "incoming" ? 0.6 : 0.85,
                    ease: [0.76, 0, 0.24, 1],
                    delay: themeCurtainPhase === "incoming" ? (4 - i) * 0.05 : i * 0.08,
                  }}
                  style={{
                    left: `${i * 20}%`,
                    width: "20.2vw",
                    position: "absolute",
                    top: 0,
                    height: "100%",
                    borderLeft: themeCurtainColorMode === "dark" 
                      ? "1px solid rgba(255,255,255,0.18)" 
                      : "1px solid rgba(0,0,0,0.15)",
                    borderRight: themeCurtainColorMode === "dark" 
                      ? "1px solid rgba(255,255,255,0.18)" 
                      : "1px solid rgba(0,0,0,0.15)",
                    borderBottom: themeCurtainColorMode === "dark" 
                      ? "1px solid rgba(255,255,255,0.18)" 
                      : "1px solid rgba(0,0,0,0.15)"
                  }}
                  className={`h-full ${themeCurtainColorMode === "dark" ? "bg-zinc-950" : "bg-zinc-100"}`}
                />
              ))}
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* Contact Curtain Overlay */}
      <AnimatePresence>
        {contactCurtainPhase !== "idle" && (
          <div className="fixed inset-0 z-[110] font-sans overflow-hidden select-none pointer-events-none">
            <div className="absolute inset-0 flex pointer-events-none">
              {[...Array(5)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ y: "-100%" }}
                  animate={{
                    y: contactCurtainPhase === "incoming" ? "0%" : "-100%",
                  }}
                  transition={{
                    duration: contactCurtainPhase === "incoming" ? 0.6 : 0.85,
                    ease: [0.76, 0, 0.24, 1],
                    delay: contactCurtainPhase === "incoming" ? (4 - i) * 0.05 : i * 0.08,
                  }}
                  style={{
                    left: `${i * 20}%`,
                    width: "20.2vw",
                    position: "absolute",
                    top: 0,
                    height: "100%",
                    borderLeft: contactCurtainColorMode === "dark" 
                      ? "1px solid rgba(255,255,255,0.18)" 
                      : "1px solid rgba(0,0,0,0.15)",
                    borderRight: contactCurtainColorMode === "dark" 
                      ? "1px solid rgba(255,255,255,0.18)" 
                      : "1px solid rgba(0,0,0,0.15)",
                    borderBottom: contactCurtainColorMode === "dark" 
                      ? "1px solid rgba(255,255,255,0.18)" 
                      : "1px solid rgba(0,0,0,0.15)"
                  }}
                  className={`h-full ${contactCurtainColorMode === "dark" ? "bg-zinc-950" : "bg-zinc-100"}`}
                />
              ))}
            </div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {isAppLoading && (
          <div className="fixed inset-0 z-[100] font-sans overflow-hidden select-none pointer-events-auto">
            {/* Overlapping Staggered Curtain Reveal Columns */}
            <div className="absolute inset-0 flex z-[1] pointer-events-none">
              {[...Array(5)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ y: 0 }}
                  animate={progress >= 100 ? { y: "-100%" } : { y: 0 }}
                  transition={{
                    duration: 0.85,
                    ease: [0.76, 0, 0.24, 1],
                    delay: i * 0.08
                  }}
                  style={{
                    left: `${i * 20}%`,
                    width: "20.2vw",
                    position: "absolute",
                    top: 0,
                    height: "100%",
                    borderLeft: isDarkMode 
                      ? "1px solid rgba(255,255,255,0.18)" 
                      : "1px solid rgba(0,0,0,0.15)",
                    borderRight: isDarkMode 
                      ? "1px solid rgba(255,255,255,0.18)" 
                      : "1px solid rgba(0,0,0,0.15)",
                    borderBottom: isDarkMode 
                      ? "1px solid rgba(255,255,255,0.18)" 
                      : "1px solid rgba(0,0,0,0.15)"
                  }}
                  className={`h-full ${isDarkMode ? "bg-zinc-950" : "bg-zinc-100"}`}
                  onAnimationComplete={() => {
                    if (progress >= 100 && i === 4) {
                      setIsAppLoading(false);
                    }
                  }}
                />
              ))}
            </div>

            {/* Foreground Terminal Boot Screen (Only visible until progress reaches 100) */}
            {progress < 100 && (
              <TerminalLoader 
                onComplete={() => setProgress(100)} 
                setProgress={setProgress} 
                themeHex={activeTheme.hex}
                isDarkMode={isDarkMode}
                currentLang={currentLang}
              />
            )}
          </div>
        )}
      </AnimatePresence>

      {/* WebGL Fluid Background - Hidden globally only when footer is displayed to conserve GPU, and disabled on mobile for performance/scroll fixes */}
      <div
        className={`fixed inset-0 z-0 pointer-events-none transition-opacity duration-1000 hidden md:block ${isFooterInView || activeSection !== "home" ? "opacity-0" : "opacity-100"}`}
      >
        {!isMobileDevice && activeSection === "home" && isFluidEnabled && (
          <FluidCanvas
            preset="hero"
            surfaceColor={
              isDarkMode ? { r: 9, g: 9, b: 11 } : { r: 250, g: 250, b: 250 }
            }
            options={{
              TRANSPARENT: true,
              BLOOM: false,
              COLORFUL: true,
              SPLAT_RADIUS: 0.4,
              DENSITY_DISSIPATION: 0.98,
              VELOCITY_DISSIPATION: 0.99,
            }}
            style={{ width: "100%", height: "100%" }}
          />
        )}
      </div>

      <AnimatePresence>
        {isMobileNavOpen && (
          <motion.div
            initial={{ opacity: 0, y: "-15%" }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } }}
            exit={{ opacity: 0, y: "-15%", transition: { duration: 0.3 } }}
            className={`fixed inset-0 z-[45] lg:hidden flex flex-col justify-start overflow-y-auto px-6 py-24 backdrop-blur-2xl ${isDarkMode ? "bg-zinc-950/90" : "bg-white/90"}`}
          >
            <nav className="flex flex-col gap-2 w-full max-w-sm mx-auto my-auto py-4">
              {["home", "about", "works", "experiences"].map((section, idx) => {
                const isActive = activeSection === section;
                return (
                  <motion.a
                    key={section}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20 }}
                    transition={{ delay: idx * 0.05 }}
                    href={`#${section}`}
                    onClick={(e) => scrollToSection(e, section)}
                    className={`group relative text-3xl sm:text-4xl font-light tracking-tight uppercase py-5 px-6 rounded-3xl flex items-center justify-between transition-all duration-500 overflow-hidden ${
                      isActive
                        ? isDarkMode
                          ? "bg-white text-black font-normal shadow-2xl shadow-black/50"
                          : "bg-black text-white font-normal shadow-xl shadow-black/10"
                        : isDarkMode
                          ? "text-zinc-400 hover:text-white hover:bg-zinc-900/50"
                          : "text-zinc-500 hover:text-black hover:bg-zinc-100/50"
                    }`}
                  >
                    <div className="flex items-baseline gap-4 relative z-10">
                      <span className={`font-mono text-sm sm:text-base font-semibold opacity-50 transition-opacity duration-300 group-hover:opacity-100`}>
                        0{idx + 1}
                      </span>
                      <span>{TRANSLATIONS[currentLang][section]}</span>
                    </div>
                    {isActive && (
                      <motion.div
                        layoutId="activeDotMobile"
                        className={`w-2.5 h-2.5 rounded-full relative z-10 ${isDarkMode ? "bg-black" : "bg-white"}`}
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                      />
                    )}
                  </motion.a>
                );
              })}

              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                transition={{ delay: 0.25 }}
                onClick={() => {
                  setIsMobileNavOpen(false);
                  handleContactAction();
                }}
                className={`mt-6 w-full flex items-center justify-between p-5 rounded-3xl font-mono text-[11px] font-bold tracking-widest uppercase transition-all duration-300 shadow active:scale-95 ${
                  isDarkMode
                    ? "bg-zinc-800 text-white hover:bg-zinc-700"
                    : "bg-zinc-150 text-black hover:bg-zinc-200"
                }`}
              >
                <span>{TRANSLATIONS[currentLang].letsTalk}</span>
                <span className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full border flex items-center justify-center ${isDarkMode ? "border-zinc-700 bg-zinc-900 text-white" : "border-zinc-300 bg-white text-black"}`}>
                  <ArrowUpRight size={14} className="opacity-90" />
                </span>
              </motion.button>

              {/* Quick Links Section */}
              <div className="mt-8 pt-6">
                <div className="grid grid-cols-2 gap-3">
                  {projects.slice(0, 4).map((proj, idx) => {
                    let categoryIcon = <Layers size={12} />;
                    if (proj.category.includes("Product")) categoryIcon = <Layout size={12} />;
                    if (proj.category.includes("UX/UI") || proj.category.includes("Repo")) categoryIcon = <MonitorSmartphone size={12} />;
                    if (proj.category.includes("Mobile")) categoryIcon = <Smartphone size={12} />;
                    if (proj.category.includes("Visual") || proj.category.includes("Graphics")) categoryIcon = <Palette size={12} />;

                    return (
                      <motion.button
                        key={proj.id}
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 15 }}
                        transition={{ delay: 0.3 + idx * 0.05 }}
                        onClick={(e) => {
                          scrollToSection(null, `project-card-${proj.id}`);
                        }}
                        className={`flex flex-col items-start p-4 rounded-3xl border border-transparent text-left transition-all duration-300 active:scale-98 group ${
                          isDarkMode
                            ? "hover:bg-zinc-900 hover:border-zinc-800/80 text-zinc-400 hover:text-white"
                            : "hover:bg-white hover:shadow-xl hover:shadow-black/5 text-zinc-500 hover:text-black hover:border-zinc-200/60"
                        }`}
                      >
                        <div className="flex items-center gap-1.5 mb-2 opacity-65">
                          {React.cloneElement(categoryIcon, { className: "opacity-60" })}
                          <span className="text-[9px] uppercase tracking-wider font-mono">
                            {proj.category}
                          </span>
                        </div>
                        <span className="text-xs font-medium tracking-tight line-clamp-1 transition-colors duration-350">
                          {proj.title}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {(() => {
        const sectionMapping: Record<string, number> = {
          "about": 0,
          "works": 1,
          "experiences": 2,
        };
        const activeIdx = sectionMapping[activeSection] !== undefined ? sectionMapping[activeSection] : -1;
        const isProgressVisible = activeSection !== "home" && !isFooterLanded;

        return (
          <div
            className={`fixed bottom-8 left-1/2 -translate-x-1/2 z-40 transition-all duration-300 flex items-center gap-2 ${
              isProgressVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10 pointer-events-none"
            }`}
          >
            {/* Dynamic Glow Light Bar Indicator with custom theme sync */}
            <div className={`p-1.5 rounded-full flex items-center gap-1.5 blur-[0.3px] border ${
              isDarkMode
                ? "bg-zinc-950/85 border-zinc-800/80 shadow-xl shadow-black/40 backdrop-blur-md"
                : "bg-white/85 border-zinc-200/80 shadow-xl shadow-black/5 backdrop-blur-md"
            }`}>
              {["about", "works", "experiences"].map((sec, idx) => {
                const isActive = activeSection === sec;
                return (
                  <button
                    key={sec}
                    onClick={(e) => scrollToSection(e, sec)}
                    className={`relative w-8 h-1.5 rounded-full focus:outline-none transition-all duration-300 overflow-hidden ${
                      isDarkMode
                        ? "bg-white/10 hover:bg-white/30"
                        : "bg-black/10 hover:bg-black/25"
                    }`}
                    title={`Go to ${sec}`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="activeBarGlow"
                        className="absolute inset-0 rounded-full"
                        style={{
                          backgroundColor: activeTheme.hex,
                          boxShadow: `0 0 10px ${activeTheme.hex}, 0 0 20px ${activeTheme.hex}`
                        }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })()}

      <div
        className={`fixed top-0 left-0 right-0 z-50 flex justify-center px-4 md:px-6 transition-[padding,opacity] duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${isScrolled ? "py-4 lg:py-6" : "py-6 lg:py-10"} ${isFooterLanded ? "opacity-0 pointer-events-none" : "opacity-100"}`}
      >
        <AnimatePresence mode="popLayout">
          {isScrolled ? (
            /* --- MINIMAL COMPACT PILL NAVIGATION (Waabi-inspired) --- */
            <motion.header
              key="compact-nav"
              initial={{ y: -100, opacity: 0, scale: 0.82 }}
              animate={{ 
                y: 0, 
                opacity: 1, 
                scale: 1,
              }}
              exit={{ y: -100, opacity: 0, scale: 0.82 }}
              transition={{
                type: "spring",
                stiffness: 420,
                damping: 18,
                mass: 0.7,
              }}
              className={`pointer-events-auto flex items-center py-2.5 pl-6 sm:pl-8 pr-2.5 rounded-full shadow-2xl backdrop-blur-xl border ${
                isDarkMode
                  ? "bg-white/95 border-zinc-200/60 text-zinc-950 shadow-white/5"
                  : "bg-zinc-950/95 border-zinc-800/60 text-zinc-100 shadow-black/40"
              }`}
            >
              <div className="flex items-center gap-4 sm:gap-6 md:gap-8">
                {/* Brand Logo wordmark */}
                <button 
                  onClick={(e) => {
                    scrollToSection(e, "home");
                    setIsCompactMenuOpen(false);
                  }}
                  className="flex items-center focus:outline-none select-none group/logo -translate-y-[1.5px]"
                >
                  <motion.span 
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ 
                      type: "tween", 
                      ease: [0.4, 0, 0.2, 1], 
                      duration: 0.3 
                    }}
                    className={`inline-block font-display italic text-2xl md:text-3xl tracking-tight transition-colors duration-300 ${
                      isDarkMode 
                        ? "text-zinc-950 group-hover/logo:text-black" 
                        : "text-zinc-100 group-hover/logo:text-white"
                    }`}
                  >
                    rafael
                  </motion.span>
                </button>

                {/* Current Active Section */}
                <div className="relative min-w-[70px] sm:min-w-[85px] h-5 flex items-center select-none overflow-visible">
                  <AnimatePresence mode="popLayout">
                    <motion.span
                      key={activeDisplaySection}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{
                        scale: { type: "spring", stiffness: 480, damping: 13, mass: 0.6 },
                        opacity: { duration: 0.16 }
                      }}
                      className={`absolute left-0 text-[10px] sm:text-[11px] uppercase tracking-[0.2em] font-mono font-bold text-left pr-1 ${
                        isDarkMode ? "text-zinc-500" : "text-zinc-400"
                      }`}
                    >
                      {TRANSLATIONS[currentLang][activeDisplaySection] || activeDisplaySection}
                    </motion.span>
                  </AnimatePresence>
                </div>

                {/* "=" Hamburger Trigger Button */}
                <button
                  id="compact-menu-trigger"
                  onClick={() => setIsCompactMenuOpen(!isCompactMenuOpen)}
                  className={`flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full transition-all duration-300 hover:scale-105 active:scale-95 ${
                    isDarkMode
                      ? "hover:bg-zinc-100 text-zinc-900"
                      : "hover:bg-zinc-800 text-zinc-100"
                  }`}
                  aria-label="Toggle navigation menu"
                >
                  {isCompactMenuOpen ? (
                    <X size={15} className="sm:w-4.5 sm:h-4.5" />
                  ) : (
                    <div className="flex flex-col gap-[3.5px] w-[12px] sm:w-[14px]">
                      <div className={`h-[1.5px] w-full rounded-full transition-all duration-300 ${isDarkMode ? "bg-zinc-900" : "bg-zinc-100"}`} />
                      <div className={`h-[1.5px] w-4/5 rounded-full transition-all duration-300 ${isDarkMode ? "bg-zinc-900" : "bg-zinc-100"}`} />
                    </div>
                  )}
                </button>
              </div>

              {/* --- MEGA MENU DROPDOWN PANEL --- */}
              <AnimatePresence>
                {isCompactMenuOpen && (
                  <>
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="fixed inset-0 z-40 bg-transparent cursor-pointer"
                      onClick={() => setIsCompactMenuOpen(false)}
                    />
                    <motion.div
                      id="compact-mega-menu"
                      initial={{ opacity: 0, scale: 0.96, y: 15 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96, y: 15 }}
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                      className={`absolute top-full left-1/2 -translate-x-1/2 mt-4 p-4 w-[290px] sm:w-[365px] md:w-[410px] rounded-[24px] border z-50 shadow-2xl ${
                        isDarkMode
                          ? "bg-white/95 border-zinc-200/60 shadow-white/5 backdrop-blur-xl text-zinc-950"
                          : "bg-zinc-950/95 border-zinc-800/60 shadow-black/40 backdrop-blur-xl text-zinc-100"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-3 px-1">
                        <span className={`text-[9px] uppercase tracking-widest font-mono font-bold opacity-45 ${isDarkMode ? "text-zinc-650" : "text-zinc-400"}`}>
                          {TRANSLATIONS[currentLang].navMenu || "Navigation Menu"}
                        </span>
                        <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${isDarkMode ? "bg-teal-500" : "bg-teal-400"}`} />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        {MEGA_MENU_ITEMS.map((item) => (
                          <button
                            key={item.id}
                            onClick={(e) => {
                              scrollToSection(e, item.id);
                              setIsCompactMenuOpen(false);
                            }}
                            className={`group w-full flex items-center gap-3 p-2 rounded-2xl text-left border border-transparent transition-all duration-300 ${
                              activeSection === item.id
                                ? isDarkMode
                                  ? "bg-zinc-50 border-zinc-200 text-black shadow-sm"
                                  : "bg-zinc-900 border-zinc-800 text-white"
                                : isDarkMode
                                  ? "text-zinc-550 hover:bg-zinc-50 hover:text-black"
                                  : "text-zinc-400 hover:bg-zinc-900/40 hover:text-zinc-200"
                            }`}
                          >
                            <div className="w-13 h-9 sm:w-15 sm:h-10 flex-shrink-0 transition-transform duration-500 group-hover:scale-105">
                              {item.visual(!isDarkMode)}
                            </div>

                            <div className="flex-1 min-w-0 flex flex-col justify-center">
                              <span className="font-semibold text-[14px] sm:text-[15px] tracking-tight flex items-center gap-1.5">
                                <span className="capitalize">{TRANSLATIONS[currentLang][item.titleKey] || item.titleKey}</span>
                                {activeSection === item.id && (
                                  <motion.span 
                                    layoutId="menuActiveDot" 
                                    className={`w-1 h-1 rounded-full ${isDarkMode ? "bg-black" : "bg-white"}`} 
                                  />
                                )}
                              </span>
                              <span className={`text-[10px] sm:text-[11px] font-normal tracking-wide transition-opacity opacity-60 font-sans line-clamp-1`}>
                                {TRANSLATIONS[currentLang][item.descKey] || item.descKey}
                              </span>
                            </div>

                            <ArrowUpRight 
                              size={12} 
                              className={`flex-shrink-0 opacity-0 -translate-x-1 group-hover:opacity-60 group-hover:translate-x-0 transition-all duration-300 ${
                                isDarkMode ? "text-black" : "text-white"
                              }`} 
                            />
                          </button>
                        ))}
                      </div>

                      <div className={`mt-4 pt-3 border-t flex items-center justify-between gap-2.5 ${
                        isDarkMode ? "border-zinc-200/80" : "border-zinc-800/80"
                      }`}>
                        <div className="flex flex-wrap items-center gap-1">
                          {LANGUAGES.map((lang) => (
                            <button
                              key={lang.code}
                              onClick={() => handleLangChange(lang)}
                              className={`px-1.5 py-0.5 sm:px-2 sm:py-0.5 rounded-md text-[9px] font-mono font-extrabold tracking-wider transition-all ${
                                currentLang === lang.code
                                  ? isDarkMode
                                    ? "bg-black text-white"
                                    : "bg-white text-black"
                                  : isDarkMode
                                    ? "bg-zinc-100 text-zinc-500 hover:text-zinc-950"
                                    : "bg-zinc-900 text-zinc-400 hover:text-zinc-200"
                              }`}
                            >
                              {lang.initial}
                            </button>
                          ))}
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => setIsFluidEnabled(!isFluidEnabled)}
                            className={`p-1.5 rounded-lg transition-all duration-300 hover:scale-105 active:scale-95 border relative ${
                              isFluidEnabled
                                ? "rainbow-active-button"
                                : isDarkMode
                                  ? "bg-zinc-50 border-zinc-200 text-zinc-400 hover:text-black"
                                  : "bg-zinc-900 border-zinc-800 text-zinc-500 hover:text-white"
                            }`}
                            title={isFluidEnabled ? "Disable liquid trail" : "Enable liquid trail"}
                            aria-label="Toggle fluid visual trail"
                          >
                            <FluidToggleIcon enabled={isFluidEnabled} className="w-3 h-3 text-current flex-shrink-0" />
                          </button>

                          <button
                            onClick={toggleTheme}
                            className={`p-1.5 rounded-lg transition-all duration-300 hover:scale-105 active:scale-95 border ${
                              isDarkMode
                                ? "bg-zinc-50 border-zinc-200 text-zinc-500 hover:text-black"
                                : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white"
                            }`}
                            aria-label="Toggle theme"
                          >
                            {isDarkMode ? <Moon size={11} className="flex-shrink-0" /> : <Sun size={11} className="flex-shrink-0" />}
                          </button>

                          <button
                            onClick={() => {
                              setIsCompactMenuOpen(false);
                              handleContactAction();
                            }}
                            className={`flex items-center gap-1 px-2.5 py-1.5 sm:px-3 rounded-full font-mono text-[8.5px] font-bold tracking-widest uppercase transition-all duration-300 hover:scale-105 active:scale-95 shadow-sm ${
                              isDarkMode
                                ? "bg-black text-white hover:bg-zinc-800 shadow-black/5"
                                : "bg-white text-black hover:bg-zinc-200 shadow-white/5"
                            }`}
                          >
                            <span>{TRANSLATIONS[currentLang].letsTalk}</span>
                            <ArrowUpRight size={10} className="opacity-75 flex-shrink-0" />
                          </button>

                        </div>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </motion.header>
          ) : (
            /* --- CLASSIC HERO HEADER (UNSCROLLED) --- */
            <motion.header
              key="classic-nav"
              initial={{ y: -15, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -15, opacity: 0 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="pointer-events-auto flex items-center w-full justify-end max-w-[1600px] mx-auto py-2 px-0 bg-transparent border-transparent"
            >
              {/* Brand Logo wordmark (Hidden on hero) */}
              <button 
                onClick={(e) => {
                  scrollToSection(e, "home");
                  setIsCompactMenuOpen(false);
                }}
                className="hidden focus:outline-none select-none group/logo"
              >
                <motion.span 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.98 }}
                  className={`font-display italic text-3xl sm:text-4xl tracking-tight transition-colors duration-300 ${
                    isDarkMode ? "text-white" : "text-zinc-950"
                  }`}
                >
                  rafael
                </motion.span>
              </button>

              {/* Right Actions */}
              <div
                className="transition-all duration-500 flex items-center justify-end gap-3 sm:gap-4 md:gap-6 pr-1"
              >
                <div className="flex items-center gap-1 sm:gap-2">
                  <div className="relative">
                    <button
                      onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
                      className={`relative flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full transition-all duration-300 hover:scale-110 ${
                        isDarkMode
                          ? "hover:bg-white/10 text-zinc-400"
                          : "hover:bg-black/5 text-zinc-500"
                      }`}
                      aria-label="Change language"
                    >
                      <Languages className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </button>

                    <AnimatePresence>
                      {isLangMenuOpen && (
                        <>
                          <div 
                            className="fixed inset-0 z-40" 
                            onClick={() => setIsLangMenuOpen(false)} 
                          />
                          <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                            transition={{ duration: 0.2 }}
                            className={`absolute right-0 top-full mt-2 p-2 w-[280px] sm:w-[320px] max-w-[calc(100vw-2rem)] rounded-2xl shadow-xl border z-50 overflow-hidden ${
                              isDarkMode
                                ? "bg-zinc-900 border-zinc-800 shadow-black/50"
                                : "bg-white border-zinc-200 shadow-black/10"
                            }`}
                          >
                            <div className="grid grid-cols-2 gap-1">
                              {LANGUAGES.map((lang) => (
                                <button
                                  key={lang.code}
                                  onClick={() => handleLangChange(lang)}
                                  className={`w-full group text-left px-2.5 py-2 rounded-xl text-sm font-medium transition-all flex items-center justify-between min-w-0 ${
                                    currentLang === lang.code
                                      ? isDarkMode
                                        ? "bg-zinc-800 text-white shadow-sm"
                                        : "bg-white border border-zinc-200 shadow-sm text-black"
                                      : isDarkMode
                                        ? "text-zinc-400 hover:bg-zinc-850 hover:text-zinc-200"
                                        : "text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900"
                                  }`}
                                >
                                  <span className="flex items-center gap-2 min-w-0">
                                    <span className={`flex flex-shrink-0 items-center justify-center w-7 h-7 rounded-lg font-mono text-[10px] font-bold ${
                                      currentLang === lang.code
                                        ? isDarkMode ? "bg-white text-black" : "bg-black text-white"
                                        : isDarkMode ? "bg-zinc-800 text-zinc-400 group-hover:text-zinc-200" : "bg-zinc-100 text-zinc-500 group-hover:text-zinc-700"
                                    }`}>
                                      {lang.initial}
                                    </span>
                                    <span className="flex flex-col min-w-0">
                                      <span className="font-semibold text-xs sm:text-sm truncate">{lang.name}</span>
                                      {lang.name !== lang.enName && (
                                        <span className="text-[9px] sm:text-[10px] opacity-60 font-normal leading-tight truncate">{lang.enName}</span>
                                      )}
                                    </span>
                                  </span>
                                  {currentLang === lang.code && (
                                    <motion.div layoutId="activeLang" className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ml-1 ${isDarkMode ? "bg-white" : "bg-black"}`} />
                                  )}
                                </button>
                              ))}
                            </div>
                          </motion.div>
                        </>
                      )}
                    </AnimatePresence>
                  </div>

                  <button
                    onClick={() => setIsFluidEnabled(!isFluidEnabled)}
                    className={`relative flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full transition-all duration-300 hover:scale-110 ${
                      isFluidEnabled
                        ? "rainbow-active-icon hover:bg-neutral-500/10"
                        : isDarkMode
                          ? "hover:bg-white/10 text-zinc-400 hover:text-white"
                          : "hover:bg-black/5 text-zinc-500 hover:text-black"
                    }`}
                    title={isFluidEnabled ? "Disable liquid trail" : "Enable liquid trail"}
                    aria-label="Toggle fluid visual trail"
                  >
                    <FluidToggleIcon enabled={isFluidEnabled} className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-current" />
                  </button>

                  <button
                    onClick={toggleTheme}
                    className={`relative flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full transition-all duration-300 hover:scale-110 ${
                      isDarkMode
                        ? "hover:bg-white/10 text-zinc-400"
                        : "hover:bg-black/5 text-zinc-500"
                    }`}
                    aria-label="Toggle dark mode"
                  >
                    <Sun
                      className={`absolute w-3.5 h-3.5 sm:w-4 sm:h-4 transition-all duration-500 ${isDarkMode ? "rotate-90 scale-0 opacity-0" : "rotate-0 scale-100 opacity-100"}`}
                    />
                    <Moon
                      className={`absolute w-3.5 h-3.5 sm:w-4 sm:h-4 transition-all duration-500 ${isDarkMode ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-0 opacity-0"}`}
                    />
                  </button>
                </div>

                <button
                  onClick={handleContactAction}
                  className={`flex items-center justify-center gap-2 px-4 py-1.5 sm:px-5 sm:py-2 md:px-5 md:py-2 rounded-full font-mono text-[9px] uppercase tracking-widest font-semibold transition-all duration-300 hover:scale-105 active:scale-95 shadow-sm ${
                    isDarkMode
                      ? "bg-white text-black hover:bg-zinc-200"
                      : "bg-black text-white hover:bg-zinc-800"
                  }`}
                >
                  <span className="inline">
                    {TRANSLATIONS[currentLang].letsTalk}
                  </span>
                  <ArrowUpRight size={13} className="opacity-70 flex-shrink-0" />
                </button>
              </div>
            </motion.header>
          )}
        </AnimatePresence>
        <div className="hidden">
          <div className="flex items-center gap-1.5">
            <button
                              onClick={() => setIsFluidEnabled(!isFluidEnabled)}
                              className={`p-1.5 rounded-lg transition-all duration-300 hover:scale-105 active:scale-95 border relative ${
                                isFluidEnabled
                                  ? "rainbow-active-button"
                                  : isDarkMode
                                    ? "bg-zinc-50 border-zinc-200 text-zinc-400 hover:text-black"
                                    : "bg-zinc-900 border-zinc-800 text-zinc-500 hover:text-white"
                              }`}
                              title={isFluidEnabled ? "Disable liquid trail" : "Enable liquid trail"}
                              aria-label="Toggle fluid visual trail"
                            >
                              <FluidToggleIcon enabled={isFluidEnabled} className="w-3 h-3 text-current flex-shrink-0" />
                            </button>

                            <button
                              onClick={toggleTheme}
                              className={`p-1.5 rounded-lg transition-all duration-300 hover:scale-105 active:scale-95 border ${
                                isDarkMode
                                  ? "bg-zinc-50 border-zinc-200 text-zinc-500 hover:text-black"
                                  : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white"
                              }`}
                              aria-label="Toggle theme"
                            >
                              {isDarkMode ? <Moon size={11} className="flex-shrink-0" /> : <Sun size={11} className="flex-shrink-0" />}
                            </button>

                            <button
                              onClick={() => {
                                setIsCompactMenuOpen(false);
                                handleContactAction();
                              }}
                              className={`flex items-center gap-1 px-2.5 py-1.5 sm:px-3 rounded-full font-mono text-[8.5px] font-bold tracking-widest uppercase transition-all duration-300 hover:scale-105 active:scale-95 shadow-sm ${
                                isDarkMode
                                  ? "bg-black text-white hover:bg-zinc-800 shadow-black/5"
                                  : "bg-white text-black hover:bg-zinc-200 shadow-white/5"
                              }`}
                            >
                              <span>{TRANSLATIONS[currentLang].letsTalk}</span>
                              <ArrowUpRight size={10} className="opacity-75 flex-shrink-0" />
                            </button>

                          </div>
                        </div>
                      </div>
                      <div className="hidden">
                <div className="flex items-center gap-1 sm:gap-2">
                  <div className="relative">
                    <button
                      onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
                      className={`relative flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full transition-all duration-300 hover:scale-110 ${
                        isDarkMode
                          ? "hover:bg-white/10 text-zinc-400"
                          : "hover:bg-black/5 text-zinc-500"
                      }`}
                      aria-label="Change language"
                    >
                      <Languages className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </button>



                </div>
              </div>
            </div>

      <main className="relative z-10 w-full">
        {currentPath !== "/" ? (
          <NotFound
            isDarkMode={isDarkMode}
            onReturn={() => scrollToTop()}
            lang={currentLang}
          />
        ) : (
          <>
            <section
              ref={heroContainerRef}
              id="home"
              className="h-[400vh] relative z-20"
            >
          <div className="sticky top-0 h-screen w-full flex flex-col items-center justify-center overflow-hidden bg-transparent pointer-events-none">
            <motion.div
              style={{
                backgroundColor: isDarkMode ? "#09090b" : "#fafafa",
                opacity: homeOverlayOpacity,
              }}
              className="absolute inset-0 z-[-1] pointer-events-none transition-all duration-75"
            ></motion.div>
            <div
              ref={sceneRef}
              className="absolute inset-0 z-0 w-full h-screen pointer-events-none"
            >
              <motion.div
                style={{ opacity: physicsOpacity }}
                className="absolute inset-0 z-0 w-full h-screen pointer-events-none"
              >
                <div
                  ref={photoRef}
                  className={`absolute top-0 left-0 w-[300px] md:w-[384px] h-[140px] md:h-[180px] cursor-grab active:cursor-grabbing z-40 select-none opacity-0 pointer-events-auto`}
                  style={{
                    transition:
                      "opacity 1s, background-color 0.5s, border-color 0.5s, color 0.5s",
                  }}
                >
                  <motion.div
                    initial={{ opacity: 0, scale: 0, y: 10 }}
                    animate={
                      isHiVisible
                        ? { opacity: 1, scale: 1, y: 0 }
                        : { opacity: 0, scale: 0, y: 10 }
                    }
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    className={`absolute -top-10 -right-8 md:-top-12 md:-right-12 px-3 py-1.5 md:px-4 md:py-2 rounded-xl md:rounded-2xl shadow-lg border text-xs md:text-sm font-semibold whitespace-nowrap ${isDarkMode ? "bg-zinc-800 border-zinc-700 text-white" : "bg-white border-zinc-200 text-black"}`}
                  >
                    Hi! 👋
                  </motion.div>
                  <MusicPlayerProfile
                    ref={musicPlayerRef}
                    image={imgDark}
                    isDarkMode={isDarkMode}
                    isVinylAttached={isVinylAttached}
                    currentLang={currentLang}
                    translations={TRANSLATIONS[currentLang]}
                  />
                  <AnimatePresence>
                    {isMusicPlayerDocked && isVinylDragging && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="absolute top-[6px] md:top-[10px] left-[-64px] md:left-[-80px] w-32 md:w-40 h-32 md:h-40 rounded-full pointer-events-none z-[-1] flex items-center justify-center"
                      >
                        {/* Glowing multi-color overlay background mapping to the 5 hearts */}
                        <div className="absolute inset-x-[-15px] inset-y-[-15px] rounded-full bg-gradient-to-r from-blue-500 via-pink-500 via-yellow-500 via-green-500 to-purple-500 opacity-20 blur-xl animate-pulse" />
                        
                        {/* Five color heart-themed orbit indicator rings */}
                        <div className="absolute inset-0 rounded-full border-2 border-dashed border-zinc-500/35 animate-[spin_10s_linear_infinite]" />
                        
                        {/* Animated gradient ring representing the dock alignment */}
                        <svg className="absolute w-full h-full animate-[spin_4s_linear_infinite]" viewBox="0 0 100 100">
                          <defs>
                            <linearGradient id="heartGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                              <stop offset="0%" stopColor="#3b82f6" />
                              <stop offset="25%" stopColor="#ec4899" />
                              <stop offset="50%" stopColor="#eab308" />
                              <stop offset="75%" stopColor="#22c55e" />
                              <stop offset="100%" stopColor="#a855f7" />
                            </linearGradient>
                          </defs>
                          <circle
                            cx="50"
                            cy="50"
                            r="46"
                            fill="none"
                            stroke="url(#heartGradient)"
                            strokeWidth="3.5"
                            strokeDasharray="8 6"
                            className="opacity-90"
                          />
                        </svg>
                        
                        {/* Center target indicator alignment dot */}
                        <div className="w-5 h-5 rounded-full bg-zinc-950/90 border border-zinc-700/60 shadow flex items-center justify-center">
                          <div className="w-1.5 h-1.5 rounded-full bg-pink-500 animate-ping" />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                <div
                  id="dock-station"
                  className={`hidden md:flex absolute bottom-20 right-20 w-[370px] h-[170px] border-2 border-dashed border-zinc-500 rounded-[24px] items-center justify-center opacity-50`}
                >
                </div>
                <div
                  ref={vinylRef}
                  className={`absolute top-0 left-0 w-32 md:w-40 h-32 md:h-40 cursor-grab active:cursor-grabbing select-none opacity-0 pointer-events-auto ${isVinylAttached ? "z-30" : "z-45"}`}
                  style={{
                    transition: "opacity 1s",
                  }}
                >
                  <VinylRecord isDarkMode={isDarkMode} isAttached={isVinylAttached} />
                </div>
              </motion.div>
            </div>

            <div className="relative flex flex-col items-start select-none pointer-events-none -mt-[2.5vw] md:-mt-[3vw]">
              <motion.div
                style={{
                  scale,
                  opacity: heroScrollOpacity,
                  display: heroDisplay,
                }}
                className={`font-display font-light italic leading-none text-[2.4vw] md:text-[2.8vw] tracking-tight pointer-events-none select-none mb-[-8vw] md:mb-[-11vw] ml-[2.8vw] md:ml-[3.2vw] ${
                  isDarkMode ? "text-zinc-500/90" : "text-zinc-400"
                }`}
                initial="hidden"
                animate={progress >= 100 && !isScrollToTopTransitioning ? "visible" : "hidden"}
                variants={{
                  visible: {
                    opacity: 0.8,
                    y: 0,
                    scale: 1,
                    transition: { duration: 1.2, delay: 0.1, ease: [0.16, 1, 0.3, 1] },
                  },
                  hidden: {
                    opacity: 0,
                    y: 30,
                    scale: 1.1,
                  },
                }}
              >
                hi I'm
              </motion.div>

              <motion.h1
                ref={nameRef}
                style={{
                  scale,
                  opacity: heroScrollOpacity,
                  display: heroDisplay,
                }}
                className="relative text-[28vw] md:text-[32vw] font-display font-light tracking-tighter leading-none italic scale-x-105 md:scale-x-110 origin-center whitespace-nowrap pointer-events-none z-[-1] px-[8vw] py-[4vw] -mx-[8vw] -my-[4vw]"
                initial="hidden"
                animate={progress >= 100 && !isScrollToTopTransitioning ? "visible" : "hidden"}
                variants={{
                  visible: {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    transition: { duration: 1.2, ease: [0.16, 1, 0.3, 1] },
                  },
                  hidden: {
                    opacity: 0,
                    y: 100,
                    scale: 1.15,
                  },
                }}
              >
                {"rafael".split("").map((char, index) => (
                  <motion.span
                    key={index}
                    className="inline-block cursor-pointer pointer-events-none"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{
                      rotateY: 360,
                      transition: { type: "spring", stiffness: 200, damping: 10 },
                    }}
                  >
                    {char}
                  </motion.span>
                ))}
              </motion.h1>
            </div>
          </div>
        </section>
        <section
          id="about-wrapper"
          ref={aboutScrollRef}
          className="relative z-20 h-[300vh]"
        >
          <div className="sticky top-0 h-screen w-full flex items-center overflow-hidden">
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

                      // Calculate word-reveal ranges to happen completely inside the first scroll threshold [0.02, 0.41]
                      const startOffset = 0.02;
                      const endOffset = 0.41;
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

                {/* Stage 2: Intro/Bio page with asymmetrical vertical custom leaf-like organic image and backlight */}
                <motion.div
                  style={{
                    pointerEvents: secondPartPointerEvents as any,
                    display: secondPartDisplay as any,
                  }}
                  className="absolute inset-0 w-full h-full flex flex-col md:flex-row items-center justify-center md:justify-between text-left gap-8 md:gap-8 outline-none select-none z-20"
                >
                  {/* Invisible tap-to-close overlay for mobile portrait drawers */}
                  {isMobilePortraitOpen && (
                    <div 
                      id="mobile-drawer-backdrop"
                      className="md:hidden fixed inset-0 bg-transparent z-40 cursor-pointer"
                      onClick={() => setIsMobilePortraitOpen(false)}
                    />
                  )}
                  {/* Left Column: Bio and Title */}
                  <div className="flex flex-col items-start gap-12 md:gap-20 w-full md:w-[50%] lg:w-[55%] relative pr-4 md:pr-12 z-50 pt-8 md:pt-0">
                    {(() => {
                      const activeLang = ABOUT_INTRO_TRANSLATIONS[currentLang] || ABOUT_INTRO_TRANSLATIONS.en;
                      const isCjk = currentLang === "ja" || currentLang === "zh";

                      const segment1 = activeLang.aboutHeadline1 || "";
                      const segment2 = activeLang.aboutHeadlineItalic1 || "";
                      const segment3 = activeLang.aboutHeadline2 || "";
                      const segment4 = activeLang.aboutHeadlineItalic2 || "";
                      const segment5 = activeLang.aboutHeadline3 || "";

                      const words1 = isCjk ? segment1.split("") : segment1.split(" ").filter(w => w !== "");
                      const words2 = isCjk ? segment2.split("") : segment2.split(" ").filter(w => w !== "");
                      const words3 = isCjk ? segment3.split("") : segment3.split(" ").filter(w => w !== "");
                      const words4 = isCjk ? segment4.split("") : segment4.split(" ").filter(w => w !== "");
                      const words5 = isCjk ? segment5.split("") : segment5.split(" ").filter(w => w !== "");

                      const bioTotalWords = words1.length + words2.length + words3.length + words4.length + words5.length;
                      let bioGlobalIndex = 0;

                      const renderBioWord = (word: string, isItalic: boolean, sectionKey: string, localIndex: number) => {
                        const idx = bioGlobalIndex;
                        bioGlobalIndex++;

                        // Calculate word-reveal ranges to happen completely inside the second scroll threshold [0.55, 0.81]
                        const startOffset = 0.55;
                        const endOffset = 0.81;
                        const totalDuration = endOffset - startOffset;
                        
                        // Each word has its own dedicated step size so they reveal sequentially one after another
                        const segmentSize = totalDuration / Math.max(1, bioTotalWords);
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
                          >
                            {word}
                          </Word>
                        );
                      };

                      return (
                        <>
                          <motion.h3 
                            style={{
                              opacity: introHeadlineOpacity,
                              y: introHeadlineY,
                              willChange: "transform, opacity",
                            }}
                            className={`text-3xl sm:text-4xl md:text-5xl lg:text-[4rem] xl:text-[4.5rem] font-extralight leading-[1.05] tracking-tight w-full select-none transition-colors duration-300 ${isDarkMode ? "text-white" : "text-zinc-900"}`}
                          >
                            {words1.map((word, i) => (
                              <React.Fragment key={`b1-${i}`}>
                                {renderBioWord(word, false, "b1", i)}
                                {!isCjk && " "}
                              </React.Fragment>
                            ))}
                            {words2.map((word, i) => (
                              <React.Fragment key={`b2-${i}`}>
                                {renderBioWord(word, true, "b2", i)}
                                {!isCjk && " "}
                              </React.Fragment>
                            ))}
                            {words3.map((word, i) => (
                              <React.Fragment key={`b3-${i}`}>
                                {renderBioWord(word, false, "b3", i)}
                                {!isCjk && " "}
                              </React.Fragment>
                            ))}
                            {words4.map((word, i) => (
                              <React.Fragment key={`b4-${i}`}>
                                {renderBioWord(word, true, "b4", i)}
                                {!isCjk && " "}
                              </React.Fragment>
                            ))}
                            {words5.map((word, i) => (
                              <React.Fragment key={`b5-${i}`}>
                                {renderBioWord(word, false, "b5", i)}
                                {(!isCjk && i < words5.length - 1) && " "}
                              </React.Fragment>
                            ))}
                          </motion.h3>

                          <div className="flex flex-col w-full max-w-xl md:pl-0 lg:pl-[15%]">
                            <motion.p 
                              style={{
                                opacity: introBioOpacity,
                                y: introBioY,
                                willChange: "transform, opacity",
                              }}
                              className={`text-base sm:text-lg md:text-xl lg:text-[1.35rem] font-light leading-relaxed tracking-tight transition-colors duration-300 ${isDarkMode ? "text-zinc-400" : "text-zinc-600"}`}
                            >
                              {activeLang.aboutBio}
                            </motion.p>

                            <motion.div 
                              style={{
                                opacity: introInfoOpacity,
                                y: introInfoY,
                                willChange: "transform, opacity",
                              }}
                              className="flex flex-col items-start pt-8"
                            >
                              <span className={`font-mono text-[10px] uppercase tracking-widest ${isDarkMode ? "text-zinc-500" : "text-zinc-400"}`}>
                                INFO
                              </span>
                            </motion.div>
                          </div>
                        </>
                      );
                    })()}
                  </div>

                  {/* Right Column: Dynamic Portrait Frame */}
                  <motion.div 
                    style={{
                      opacity: profileColumnOpacity,
                      y: profileColumnY,
                      willChange: "transform, opacity",
                    }}
                    onTouchStart={(e) => {
                      (e.target as any).touchStartX = e.changedTouches[0].screenX;
                    }}
                    onTouchEnd={(e) => {
                      const touchEndX = e.changedTouches[0].screenX;
                      const touchStartX = (e.target as any).touchStartX;
                      if (!touchStartX) return;
                      if (touchEndX - touchStartX > 50) {
                        setIsMobilePortraitOpen(false); // Swipe Right to close
                      } else if (touchStartX - touchEndX > 50) {
                        setIsMobilePortraitOpen(true); // Swipe Left to open
                      }
                    }}
                    className={`flex absolute -right-6 md:right-[calc(50%-50vw)] top-0 w-[65%] sm:w-[48%] md:w-[45%] lg:w-[41%] h-full z-[60] md:z-10 items-center justify-end md:justify-center transition-transform duration-700 ease-[0.16,1,0.3,1] md:!translate-x-0 md:mr-0 ${isMobilePortraitOpen ? 'translate-x-0' : 'translate-x-[100%]'}`}
                  >
                    <div 
                      className={isMobileDevice 
                        ? "relative w-full h-[75%] mr-0 z-10 pointer-events-auto" 
                        : "relative w-full h-full pointer-events-auto"
                      }
                    >
                      {/* Mobile Drawer Pull Tab */}
                      <div 
                        className="flex md:hidden absolute top-1/2 -translate-y-1/2 items-center justify-center cursor-pointer pointer-events-auto transition-all duration-700 ease-[0.16,1,0.3,1] z-50 group hover:scale-105 opacity-80 hover:opacity-100"
                        style={{
                          left: '-28px',
                          width: '28px',
                          height: '60px',
                          borderTopLeftRadius: '14px',
                          borderBottomLeftRadius: '14px',
                          backgroundColor: isDarkMode ? "rgba(24, 24, 27, 0.65)" : "rgba(255, 255, 255, 0.7)",
                          border: `1px solid ${isDarkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.05)"}`,
                          borderRight: "transparent",
                          backdropFilter: "blur(12px)",
                          boxShadow: "-2px 0 12px -2px rgba(0,0,0,0.15)",
                        }}
                        onClick={() => setIsMobilePortraitOpen(!isMobilePortraitOpen)}
                      >
                        <ChevronLeft 
                          strokeWidth={1.5}
                          className={`w-4 h-4 transition-transform duration-700 ease-[0.16,1,0.3,1] ${isMobilePortraitOpen ? 'rotate-180' : ''}`} 
                          style={{ color: isDarkMode ? "#e4e4e7" : "#18181b" }}
                        />
                      </div>

                      {/* Warm atmospheric mood backlight synced to footer active theme */}
                      {!isMobileDevice && (
                        <motion.div
                          style={{ 
                            opacity: backlightOpacity,
                            backgroundColor: `rgba(${activeTheme.rgb[0]}, ${activeTheme.rgb[1]}, ${activeTheme.rgb[2]}, 0.15)`
                          }}
                          className="absolute inset-0 blur-[50px] rounded-full scale-110 pointer-events-none z-[-1]"
                        />
                      )}
                      
                      <motion.div
                        style={{ 
                          clipPath: isMobileDevice ? "none" : profileImageClipPath,
                          WebkitMaskImage: isMobileDevice ? "none" : "radial-gradient(ellipse 44% 75% at 50% 50%, black 40%, transparent 95%)",
                          maskImage: isMobileDevice ? "none" : "radial-gradient(ellipse 44% 75% at 50% 50%, black 40%, transparent 95%)"
                        }}
                        onMouseEnter={() => setIsPortraitHovered(true)}
                        onMouseLeave={() => setIsPortraitHovered(false)}
                        className={isMobileDevice
                          ? "relative w-full h-full rounded-l-[1.75rem] rounded-r-none overflow-hidden z-10 will-change-transform shadow-2xl border border-r-0 border-zinc-800/20 dark:border-zinc-100/10"
                          : "relative w-full h-full overflow-hidden rounded-none z-10 will-change-transform cursor-pointer pointer-events-auto"
                        }
                      >
                        {/* Subtle dramatic shadow overlay */}
                        {!isMobileDevice && (
                          <div className="absolute inset-0 bg-gradient-to-tr from-black/5 via-transparent to-black/10 z-[2] pointer-events-none" />
                        )}
                        
                        {/* Traveling thin glowing light edge of the wipe reveal synced to active theme color */}
                        {!isMobileDevice && (
                          <motion.div
                            style={{
                              left: wipeLineLeft,
                              opacity: wipeLineOpacity,
                              background: `linear-gradient(to bottom, transparent, rgba(${activeTheme.rgb[0]}, ${activeTheme.rgb[1]}, ${activeTheme.rgb[2]}, 1), transparent)`,
                              boxShadow: `0 0 10px rgba(${activeTheme.rgb[0]}, ${activeTheme.rgb[1]}, ${activeTheme.rgb[2]}, 0.8), 0 0 20px rgba(${activeTheme.rgb[0]}, ${activeTheme.rgb[1]}, ${activeTheme.rgb[2]}, 0.4)`
                            }}
                            className="absolute top-0 bottom-0 w-[4px] z-[3] pointer-events-none"
                          />
                        )}

                        {/* Moving soft blur bleed highlight right under the wipe reveal to soften the edges */}
                        {!isMobileDevice && (
                          <motion.div
                            style={{
                              left: wipeLineLeft,
                              opacity: wipeLineOpacity,
                              background: `linear-gradient(to bottom, transparent, rgba(${activeTheme.rgb[0]}, ${activeTheme.rgb[1]}, ${activeTheme.rgb[2]}, 0.8), transparent)`,
                            }}
                            className="absolute top-0 bottom-0 w-[40px] -translate-x-1/2 blur-lg z-[2] pointer-events-none"
                          />
                        )}

                        <div className="w-full h-full overflow-hidden relative">
                          <motion.img
                            src={imgDark}
                            alt="Rafael"
                            style={isMobileDevice ? {} : {
                              scale: profileImageScale,
                              x: profileImageTranslateX,
                            }}
                            className={isMobileDevice 
                              ? "w-full h-full object-cover select-none pointer-events-none"
                              : `w-full h-full object-cover brightness-[1.02] contrast-[1.02] select-none pointer-events-none scale-[1.05] transition-all duration-700 ease-[0.16,1,0.3,1] ${
                                  isPortraitHovered ? "blur-0" : "blur-[1px]"
                                }`
                            }
                          />
                        </div>
                      </motion.div>
                    </div>
                  </motion.div>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </section>

        <div className="mt-8 md:mt-16 mb-0">
          <Marquee isDarkMode={isDarkMode} />
        </div>

        <section
          id="works"
          ref={worksRef}
          className="relative z-20 px-6 md:px-12 lg:px-24 pt-16 md:pt-24 lg:pt-32 pb-0 md:pb-0 pointer-events-auto w-full"
        >
          <div className="w-full max-w-7xl mx-auto flex flex-col">
            <motion.h2
              initial={{
                opacity: 0,
                y: 30,
                filter: "blur(8px)",
                color: isDarkMode ? "#52525b" : "#a1a1aa",
              }}
              whileInView={{
                opacity: 1,
                y: 0,
                filter: "blur(0px)",
                color: isDarkMode ? "#f4f4f5" : "#18181b",
              }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
              className={`text-3xl sm:text-5xl md:text-7xl font-light tracking-tighter mb-8 md:mb-16`}
            >
              {TRANSLATIONS[currentLang].selected || "Selected"}{" "}
              <em className="font-display italic text-zinc-500">{TRANSLATIONS[currentLang].worksTitle || "Works"}</em>
            </motion.h2>

            <div className="mb-12 max-w-2xl">
              <div className={`flex gap-2 p-[3px] rounded-full border max-w-xs md:max-w-md mb-6 transition-all duration-300 ${
                isDarkMode 
                  ? "bg-zinc-900/30 border-zinc-800/80 shadow-black/20" 
                  : "bg-zinc-100/80 border-zinc-200/80 shadow-xs"
              }`}>
                <button
                  type="button"
                  onClick={() => setShowcaseMode("featured")}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-full text-xs font-mono uppercase tracking-wider transition-all duration-300 ${
                    showcaseMode === "featured"
                      ? isDarkMode
                        ? "bg-zinc-100 text-zinc-950 font-bold shadow-md"
                        : "bg-white text-zinc-950 font-bold shadow-sm border border-zinc-200/85"
                      : isDarkMode
                        ? "text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800/10"
                        : "text-zinc-500 hover:text-zinc-900 hover:bg-white/40"
                  }`}
                >
                  <AppWindow size={12} />
                  <span>{TRANSLATIONS[currentLang].featured || "Featured"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowcaseMode("github")}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-full text-xs font-mono uppercase tracking-wider transition-all duration-300 ${
                    showcaseMode === "github"
                      ? isDarkMode
                        ? "bg-zinc-100 text-zinc-950 font-bold shadow-md"
                        : "bg-white text-zinc-950 font-bold shadow-sm border border-zinc-205"
                      : isDarkMode
                        ? "text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800/10"
                        : "text-zinc-500 hover:text-zinc-906 hover:bg-white/40"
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
                    className="overflow-hidden mb-8"
                  >
                    <div className="flex flex-wrap items-center gap-4">
                      <button
                        type="button"
                        onClick={() => {
                          if (githubUsername) {
                            fetchGitHubProjects(githubUsername);
                          }
                        }}
                        disabled={isFetchingGitHub}
                        className={`flex items-center gap-2 py-2 px-5 rounded-full font-mono text-xs uppercase tracking-widest font-bold transition-all duration-300 disabled:opacity-50 border ${
                          isDarkMode
                            ? "bg-zinc-900 border-zinc-800 text-zinc-100 hover:bg-zinc-800 hover:border-zinc-700"
                            : "bg-white border-zinc-200 text-zinc-900 hover:bg-zinc-50 shadow-xs"
                        }`}
                      >
                        <RefreshCw size={12} className={isFetchingGitHub ? "animate-spin" : ""} />
                        <span>
                          {isFetchingGitHub 
                            ? (TRANSLATIONS[currentLang].syncing || "Syncing...") 
                            : (TRANSLATIONS[currentLang].syncProjects || "Sync Projects")}
                        </span>
                      </button>

                      {githubError && (
                        <div className="text-xs font-mono text-red-500 flex items-center gap-1.5 leading-none">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                          <span>{githubError}</span>
                        </div>
                      )}

                      {!githubError && !isFetchingGitHub && projects.length > 0 && (
                        <div className="flex items-center gap-2 text-[10px] font-mono lowercase">
                          {isGitHubPlaceholder ? (
                            <div className="flex items-center gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                              <span className="text-amber-500 font-semibold uppercase tracking-wider text-[10px]">
                                {TRANSLATIONS[currentLang].curatedShowcasesActive || "Curated Showcases Active"}
                              </span>
                            </div>
                          ) : (
                            <>
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                              <span className={isDarkMode ? "text-zinc-505" : "text-zinc-600"}>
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
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-x-12 md:gap-y-24 w-full">
              {projects.map((project, index) => (
                <VirtualProjectCard
                  key={project.id}
                  project={project}
                  index={index}
                  isDarkMode={isDarkMode}
                  setSelectedProject={setSelectedProject}
                  setCurrentImageIndex={setCurrentImageIndex}
                  currentLang={currentLang}
                />
              ))}
            </div>
          </div>
        </section>

        <section
          id="experiences"
          ref={experiencesRef}
          className="h-[600vh] relative z-20"
          style={{
            background: isDarkMode
              ? "linear-gradient(to bottom, #09090b 0%, #0c0c0e 100%)"
              : "linear-gradient(to bottom, #f8f9fa 0%, #f4f4f5 100%)"
          }}
        >
          <div className="sticky top-0 h-[100dvh] w-full flex flex-col justify-start px-6 md:px-12 lg:px-24 pt-16 md:pt-24 lg:pt-32 pb-6 md:pb-8 overflow-hidden">
            <div className="w-full max-w-[1600px] mx-auto flex flex-col justify-start">
              <motion.div
                style={{
                  y: useTransform(
                    experienceProgress,
                    [0, 0.05, 0.24, 0.43, 0.62, 0.81, 1],
                    [
                      "0%",
                      "0%",
                      isMobileDevice ? "-18%" : "-14%",
                      isMobileDevice ? "-35%" : "-28%",
                      isMobileDevice ? "-52%" : "-41%",
                      isMobileDevice ? "-66%" : "-54%",
                      isMobileDevice ? "-66%" : "-54%",
                    ],
                  ),
                }}
              >
                <div className="flex flex-col xl:flex-row xl:items-end justify-between mb-4 sm:mb-6 md:mb-10 lg:mb-16 gap-4 md:gap-8">
                  <motion.h2
                    initial={{
                      opacity: 0,
                      y: 30,
                      filter: "blur(8px)",
                      color: isDarkMode ? "#52525b" : "#a1a1aa",
                    }}
                    whileInView={{
                      opacity: 1,
                      y: 0,
                      filter: "blur(0px)",
                      color: isDarkMode ? "#f4f4f5" : "#18181b",
                    }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                    className={`text-4xl md:text-5xl lg:text-[4.5rem] leading-[1.05] font-light tracking-tighter`}
                  >
                    {TRANSLATIONS[currentLang].professional || "Academic"} <br className="hidden md:block" />
                    <em className="font-display italic text-zinc-500">
                      {TRANSLATIONS[currentLang].timeline || "Timeline"}
                    </em>
                  </motion.h2>
                  <div className="flex flex-col items-start md:items-end gap-6">
                    <p
                      className={`max-w-md text-lg lg:text-xl font-light md:text-right ${isDarkMode ? "text-zinc-400" : "text-zinc-500"}`}
                    >
                      {TRANSLATIONS[currentLang].timelineDesc || "A chronological overview of my structural study paths, combining system engineering with cloud and database deployments."}
                    </p>
                    <div className="relative group p-[2px] rounded-full overflow-hidden transition-transform duration-300 hover:scale-[1.02] shadow-lg">
                      {/* Interactive RGB Strip Border - Always active for visibility */}
                      <div className="absolute inset-[-150%] bg-[conic-gradient(from_0deg,#ff0000,#ffff00,#00ff00,#00ffff,#0000ff,#ff00ff,#ff0000)] animate-beam opacity-80" />

                      {/* RGB Glow Layer - Intense on Hover */}
                      <div className="absolute inset-[-150%] bg-[conic-gradient(from_0deg,#ff0000,#ffff00,#00ff00,#00ffff,#0000ff,#ff00ff,#ff0000)] animate-beam opacity-0 group-hover:opacity-100 blur-2xl transition-opacity duration-500" />

                      <button
                        onClick={() => setIsResumeOpen(true)}
                        className={`relative z-10 flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-medium transition-all duration-300 ${isDarkMode ? "bg-zinc-950 text-zinc-300 group-hover:text-white" : "bg-white text-zinc-650 group-hover:text-black"}`}
                      >
                        <Briefcase
                          size={16}
                          className="transition-transform group-hover:scale-110"
                        />
                        {TRANSLATIONS[currentLang].viewFullCV}
                      </button>
                    </div>
                  </div>
                </div>

                <div
                  className={`flex flex-col border-t ${isDarkMode ? "border-zinc-800" : "border-zinc-200"}`}
                >
                  {EXPERIENCES.map((exp, i) => {
                    const translatedExp = {
                      ...exp,
                      year: TRANSLATIONS[currentLang][`exp${exp.id}_year`] || exp.year,
                      role: TRANSLATIONS[currentLang][`exp${exp.id}_role`] || exp.role,
                      company: TRANSLATIONS[currentLang][`exp${exp.id}_company`] || exp.company,
                      description: TRANSLATIONS[currentLang][`exp${exp.id}_desc`] || exp.description,
                    };
                    return (
                      <ExperienceAccordionItem
                        key={exp.id}
                        exp={translatedExp}
                        i={i}
                        isDarkMode={isDarkMode}
                        isOpen={openExperienceIndex === i}
                        onToggle={() =>
                          setOpenExperienceIndex(
                            openExperienceIndex === i ? null : i,
                          )
                        }
                      />
                    );
                  })}
                </div>

                {/* Professional IT Certifications Redesign */}
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: 0.15 }}
                  className="mt-12 sm:mt-16 md:mt-20 border-t border-dashed border-zinc-800/60 dark:border-zinc-800/40 pt-10"
                >
                  <div className="flex flex-col xl:flex-row xl:items-end justify-between mb-4 sm:mb-6 md:mb-10 lg:mb-16 gap-4 md:gap-8">
                    <motion.h3
                      initial={{
                        opacity: 0,
                        y: 30,
                        filter: "blur(8px)",
                        color: isDarkMode ? "#52525b" : "#a1a1aa",
                      }}
                      whileInView={{
                        opacity: 1,
                        y: 0,
                        filter: "blur(0px)",
                        color: isDarkMode ? "#f4f4f5" : "#18181b",
                      }}
                      viewport={{ once: true, margin: "-50px" }}
                      transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                      className={`text-4xl md:text-5xl lg:text-[4.5rem] leading-[1.05] font-light tracking-tighter`}
                    >
                      {TRANSLATIONS[currentLang].professionalTitle || "Professional"}{" "}
                      <br className="hidden md:block" />
                      <em className="font-display italic text-zinc-500">
                        {TRANSLATIONS[currentLang].achievements || "Certifications"}
                      </em>
                    </motion.h3>
                    <div className="flex flex-col items-start md:items-end gap-6">
                      <p
                        className={`max-w-md text-lg lg:text-xl font-light md:text-right ${isDarkMode ? "text-zinc-400" : "text-zinc-500"}`}
                      >
                        {TRANSLATIONS[currentLang].achievementsDesc || TRANSLATIONS.en.achievementsDesc}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col pt-6 border-t border-zinc-800/20 dark:border-zinc-800/10">
                    {(() => {
                      const list = CERTIFICATIONS_LIST;
                      const certs = list[currentLang] || list.en;
                      return certs.map((cert, idx) => (
                        <CertificationAccordionItem
                          key={cert.title}
                          cert={cert}
                          i={idx}
                          isDarkMode={isDarkMode}
                          isOpen={openCertificationIndex === idx}
                          onToggle={() =>
                            setOpenCertificationIndex(
                              openCertificationIndex === idx ? null : idx
                            )
                          }
                        />
                      ));
                    })()}
                  </div>
                  {/* Generous bottom spacer to prevent overlap from absolute gradient overlays */}
                  <div className="h-4 sm:h-6 md:h-10 lg:h-16 pointer-events-none" />
                </motion.div>
              </motion.div>
            </div>
          </div>
            {/* Sticky bottom ambient gradient to fade contents in and out at the bottom viewport edge */}
            <div className={`absolute bottom-0 left-0 right-0 h-16 md:h-32 bg-gradient-to-t ${isDarkMode ? "from-black via-black/80" : "from-[#f4f4f5] via-[#f4f4f5]/80"} to-transparent pointer-events-none z-30`} />
          {/* Gradient overlay to seamlessly blend with the footer */}
          <div className={`absolute bottom-0 left-0 right-0 h-20 sm:h-32 md:h-48 lg:h-64 pointer-events-none bg-gradient-to-t ${isDarkMode ? "from-[#0c0c0e]" : "from-[#f4f4f5]"} to-transparent z-30`} />
        </section>
          </>
        )}
      </main>

      <motion.footer
        ref={footerRef}
        onMouseMove={handleFooterMouseMove}
        onMouseLeave={handleFooterMouseLeave}
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.05 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className={`relative z-30 ${
          isDarkMode
            ? "bg-black text-white shadow-[0_-50px_100px_rgba(12,12,14,0.95)]"
            : "bg-[#f4f4f5] text-zinc-900 shadow-[0_-50px_100px_rgba(244,244,245,0.95)]"
        } w-full min-h-screen md:h-screen flex flex-col justify-between cursor-crosshair px-6 sm:px-12 md:px-16 lg:px-24 py-10 md:py-16 transition-colors duration-500 ${currentPath !== "/" ? "hidden" : ""}`}
      >
        <InteractiveAsciiArt isDarkMode={isDarkMode} themeColorRgb={activeTheme.rgb} />

        {/* Top Grid Area with Multi-Column Links */}
        <div className="relative z-10 w-full grid grid-cols-2 md:grid-cols-3 gap-y-10 gap-x-6 md:gap-12 text-sm md:text-base font-mono pointer-events-none">
          {/* Column 1: Personal Coordinates */}
          <motion.div 
            style={{ x: footerLogoX, y: footerLogoY }}
            className="col-span-2 md:col-span-1 flex flex-col gap-4 leading-relaxed relative z-20"
          >
            <div className="flex flex-col gap-1">
              <a 
                href="mailto:imadummy72@gmail.com" 
                onClick={(e) => {
                  e.preventDefault();
                  copyEmail();
                }}
                onMouseEnter={() => setIsHoveringFooterEmail(true)}
                onMouseLeave={() => setIsHoveringFooterEmail(false)}
                title="Click to copy email"
                className="transition-colors duration-300 tracking-tight font-sans text-base md:text-lg lowercase cursor-pointer pointer-events-auto"
                style={{ color: isHoveringFooterEmail ? activeTheme.hex : (isDarkMode ? "#ffffff" : "#18181b") }}
              >
                imadummy72@gmail.com
              </a>
              <span className="text-zinc-505 text-xs md:text-sm tracking-widest uppercase">
                © 2026
              </span>
            </div>
            {renderThemeSwatches(false)}
          </motion.div>

          {/* Column 2: Social Connectivity */}
          <motion.div 
            style={{ x: footerLinksX, y: footerLinksY }}
            className="col-span-1 flex flex-col gap-2 md:gap-3 relative z-20"
          >
            <span className="text-zinc-600 text-xs tracking-widest uppercase mb-1">
              Social
            </span>
            <div className="flex flex-row gap-4 items-center pointer-events-auto">
              <a
                href="https://github.com/saaikii"
                target="_blank"
                rel="noopener noreferrer"
                className={`text-zinc-400 ${isDarkMode ? "hover:text-white" : "hover:text-zinc-900"} transition-colors duration-300 pointer-events-auto flex items-center justify-center p-1 hover:scale-110`}
                title="Github"
              >
                <Github size={18} />
              </a>
              <a
                href="https://www.facebook.com/saikiiiiii/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-zinc-400 hover:text-[#1877F2] transition-colors duration-300 pointer-events-auto flex items-center justify-center p-1 hover:scale-110"
                title="Facebook"
              >
                <Facebook size={18} />
              </a>
              <a
                href="https://x.com/saitokki13"
                target="_blank"
                rel="noopener noreferrer"
                className={`text-zinc-400 ${isDarkMode ? "hover:text-white" : "hover:text-zinc-900"} transition-colors duration-300 pointer-events-auto flex items-center justify-center p-1 hover:scale-110`}
                title="Twitter / X"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-[16px] h-[16px] fill-current"
                  aria-hidden="true"
                >
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
            </div>

            {renderThemeSwatches(true)}
          </motion.div>

          {/* Column 3: Site Navigation */}
          <motion.div 
            style={{ x: footerLinksX, y: footerLinksY }}
            className="col-span-1 flex flex-col gap-2 md:gap-3 items-end"
          >
            <span className="text-zinc-600 text-xs tracking-widest uppercase mb-1">
              Menu
            </span>
            <a
              href="#home"
              onClick={(e) => scrollToSection(e, "home")}
              className={`text-zinc-400 ${isDarkMode ? "hover:text-white" : "hover:text-zinc-900"} transition-colors duration-300 tracking-wider text-xs uppercase text-right pointer-events-auto`}
            >
              {TRANSLATIONS[currentLang].home?.toUpperCase() || "HOME"}
            </a>
            <a
              href="#about"
              onClick={(e) => scrollToSection(e, "about")}
              className={`text-zinc-400 ${isDarkMode ? "hover:text-white" : "hover:text-zinc-900"} transition-colors duration-300 tracking-wider text-xs uppercase text-right pointer-events-auto`}
            >
              {TRANSLATIONS[currentLang].about?.toUpperCase() || "ABOUT"}
            </a>
            <a
              href="#works"
              onClick={(e) => scrollToSection(e, "works")}
              className={`text-zinc-400 ${isDarkMode ? "hover:text-white" : "hover:text-zinc-900"} transition-colors duration-300 tracking-wider text-xs uppercase text-right pointer-events-auto`}
            >
              {TRANSLATIONS[currentLang].works?.toUpperCase() || "WORKS"}
            </a>
            <a
              href="#experiences"
              onClick={(e) => scrollToSection(e, "experiences")}
              className={`text-zinc-400 ${isDarkMode ? "hover:text-white" : "hover:text-zinc-900"} transition-colors duration-300 tracking-wider text-xs uppercase text-right pointer-events-auto`}
            >
              {TRANSLATIONS[currentLang].experiences?.toUpperCase() || "EXPERIENCES"}
            </a>
            <button
              onClick={handleContactAction}
              className={`text-zinc-400 ${isDarkMode ? "hover:text-white" : "hover:text-zinc-900"} transition-colors duration-300 tracking-wider text-xs uppercase cursor-pointer text-right pointer-events-auto`}
            >
              {TRANSLATIONS[currentLang].letsTalk?.toUpperCase() || "CONTACT"}
            </button>
          </motion.div>
        </div>



        {/* Bottom Editorial branding signature */}
        <motion.div
          style={{ x: footerLogoX, y: footerLogoY }}
          className="relative z-10 w-full mt-auto select-none pointer-events-none"
        >
          <h2 className={`text-[14vw] sm:text-[13vw] font-light tracking-tighter leading-none text-left select-none ${isDarkMode ? "text-white" : "text-zinc-950"} w-full font-display italic lowercase`}>
            <span>rafael</span>
            <span className="font-sans font-light" style={{ color: activeTheme.hex }}>.</span>
          </h2>
        </motion.div>
      </motion.footer>

      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className={`fixed inset-0 z-[100] w-full h-[100dvh] overflow-hidden overscroll-none select-none ${isDarkMode ? "bg-[#09090b] text-zinc-100" : "bg-[#f8f9fa] text-zinc-900"}`}
          >
            {/* Viewport-Fixed Back/Close Controls */}
            <div className="fixed top-4 left-4 sm:top-6 sm:left-6 md:top-8 md:left-8 z-[120] pointer-events-auto">
              <button
                onClick={() => setSelectedProject(null)}
                className={`flex items-center gap-2 sm:gap-3 p-3 sm:px-5 sm:py-3 rounded-full backdrop-blur-xl transition-all duration-300 hover:scale-105 group border ${isDarkMode ? "bg-black/30 border-white/10 hover:bg-black/50 text-white" : "bg-white/50 border-black/10 hover:bg-white/80 text-black shadow-sm"}`}
              >
                <ArrowLeft
                  size={16}
                  className="group-hover:-translate-x-1 transition-transform"
                />
                <span className="hidden sm:inline-block font-mono text-[9px] sm:text-[10px] uppercase tracking-widest font-semibold pt-[1px]">
                  {TRANSLATIONS[currentLang].backToWorks || "Back to Works"}
                </span>
              </button>
            </div>

            {mediaItems[currentImageIndex]?.type === "video" && (
              <div className="fixed top-4 right-4 sm:top-6 sm:right-6 md:top-8 md:right-8 z-[120] flex items-center pointer-events-auto">
                <button
                  onClick={togglePictureInPicture}
                  className={`flex items-center gap-2 sm:gap-2.5 p-2 sm:px-4 sm:py-3 rounded-full backdrop-blur-xl transition-all duration-300 hover:scale-105 group border ${isDarkMode ? "bg-black/30 border-white/10 hover:bg-black/50 text-white" : "bg-white/50 border-black/10 hover:bg-white/80 text-black shadow-sm"}`}
                  title={isPipActive ? "Exit Picture-in-Picture" : "Picture-in-Picture"}
                >
                  <PictureInPicture size={20} className="sm:w-[15px] sm:h-[15px]" />
                  <span className="hidden sm:inline-block font-mono text-[9px] sm:text-[10px] uppercase tracking-widest font-semibold pt-[1px]">
                    {isPipActive ? "Minimize" : "PiP View"}
                  </span>
                </button>
              </div>
            )}

            <motion.div
              layoutId={`project-${selectedProject.id}`}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0 w-full h-full pointer-events-none"
              style={{ zIndex: 0 }}
            >
              <div
                className={`w-full h-full ${isDarkMode ? "bg-[#09090b]" : "bg-[#f8f9fa]"}`}
              />
            </motion.div>

            {/* Scrollable container grid */}
            <div
              ref={projectModalRef}
              className="w-full h-full overflow-y-auto lg:overflow-hidden overscroll-contain grid grid-cols-1 lg:grid-cols-2 relative z-10"
              data-lenis-prevent
            >
              {/* Left Content / Image Viewer */}
              <div className="w-full h-[50vh] lg:h-full relative group bg-black/5 overflow-hidden flex flex-col justify-end lg:justify-center p-6 sm:p-12">

              <AnimatePresence mode="wait">
                <motion.div
                  key={currentImageIndex}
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
                  {mediaItems[currentImageIndex]?.type === "video" ? (
                    <div ref={videoContainerRef} className="video-player-container w-full h-full relative group/vid overflow-hidden bg-black">
                      <video
                        ref={videoRef}
                        src={`${mediaItems[currentImageIndex].url}#t=0.001`}
                        className="w-full h-full object-cover cursor-pointer"
                        loop
                        muted={isVideoMuted}
                        playsInline
                        onTimeUpdate={(e) => setVideoCurrentTime(e.currentTarget.currentTime)}
                        onDurationChange={(e) => setVideoDuration(e.currentTarget.duration || 0)}
                        onLoadedMetadata={(e) => {
                          setVideoDuration(e.currentTarget.duration || 0);
                          e.currentTarget.playbackRate = videoPlaybackSpeed;
                        }}
                        onPlay={() => setIsVideoPlaying(true)}
                        onPause={() => setIsVideoPlaying(false)}
                        onClick={handleVideoClick}
                      />
                      
                      {/* Play/Pause Large Central Button overlay on Hover / Paused */}
                      <div className={`absolute inset-0 flex items-center justify-center bg-black/10 transition-opacity duration-300 pointer-events-none ${(!isVideoPlaying || showControls) ? "opacity-100" : "opacity-0 lg:group-hover/vid:opacity-100"}`}>
                        <button
                          onClick={togglePlayPause}
                          className={`flex items-center justify-center w-20 h-20 sm:w-16 sm:h-16 rounded-full bg-black/50 backdrop-blur-md border border-white/20 text-white hover:scale-110 active:scale-95 transition-all duration-300 shadow-lg ${
                            (!isVideoPlaying || showControls) ? "pointer-events-auto" : "pointer-events-none lg:group-hover/vid:pointer-events-auto"
                          }`}
                        >
                          {isVideoPlaying ? (
                            <Pause size={28} className="sm:w-[24px] sm:h-[24px]" fill="currentColor" />
                          ) : (
                            <Play size={28} className="sm:w-[24px] sm:h-[24px] ml-1 sm:ml-0.5" fill="currentColor" />
                          )}
                        </button>
                      </div>

                      {/* Custom Controls Bar at the bottom of the video player */}
                      <div 
                        onClick={(e) => e.stopPropagation()}
                        className={`absolute left-2 right-2 sm:left-4 sm:right-4 md:left-6 md:right-6 lg:left-8 lg:right-8 p-2 sm:p-3 md:p-4 bg-black/75 backdrop-blur-md border border-white/10 rounded-lg z-30 flex flex-col gap-1.5 sm:gap-2 transition-all duration-300 ${(!isVideoPlaying || showControls) ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none lg:group-hover/vid:opacity-100 lg:group-hover/vid:pointer-events-auto"} ${
                          mediaItems.length > 1 && !isFullscreenActive
                            ? "bottom-[56px] sm:bottom-[76px] md:bottom-[96px] lg:bottom-[112px]" 
                            : "bottom-2 sm:bottom-4 md:bottom-6"
                        }`}
                      >
                        {/* Progress Bar Container */}
                        <div className="flex flex-col gap-2 w-full">
                          <div 
                            onMouseMove={(e) => {
                              const rect = e.currentTarget.getBoundingClientRect();
                              const hoverPercent = (e.clientX - rect.left) / rect.width;
                              const hoverTime = hoverPercent * videoDuration;
                              setPreviewTime(Math.max(0, Math.min(videoDuration, hoverTime)));
                              setPreviewPositionPercent(hoverPercent * 100);
                              setIsHoveringSlider(true);
                            }}
                            onMouseEnter={() => setIsHoveringSlider(true)}
                            onMouseLeave={() => setIsHoveringSlider(false)}
                            className="relative group/slider w-full h-4 flex items-center cursor-pointer select-none"
                          >
                            {/* Track background */}
                            <div className="absolute left-0 right-0 h-1.5 rounded-full bg-white/20 transition-all group-hover/slider:h-2" />
                            {/* Progress track highlight */}
                            <div 
                              className="absolute left-0 h-1.5 rounded-full transition-all group-hover/slider:h-2 pointer-events-none animate-none" 
                              style={{ 
                                width: `${videoProgressPercent}%`,
                                backgroundColor: videoProgressColor,
                                boxShadow: `0 0 10px ${videoProgressColor}`
                              }}
                            />
                            {/* Input range for seeking */}
                            <input
                              type="range"
                              min="0"
                              max={videoDuration || 100}
                              step="0.05"
                              value={videoCurrentTime}
                              onChange={handleSeekChange}
                              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer accent-white z-10"
                            />
                            {/* Slider thumb dot (custom overlay) */}
                            <div 
                              className="absolute w-3 h-3 rounded-full opacity-0 group-hover/slider:opacity-100 shadow transition-all duration-150 pointer-events-none -translate-x-1/2"
                              style={{ 
                                left: `${videoProgressPercent}%`,
                                backgroundColor: videoProgressColor,
                                boxShadow: `0 0 8px ${videoProgressColor}`
                              }}
                            />

                            {/* Snapshot Thumbnail Preview */}
                            {isHoveringSlider && videoDuration > 0 && (
                              <div 
                                className="absolute bottom-6 flex flex-col items-center gap-1 z-50 pointer-events-none -translate-x-1/2"
                                style={{ 
                                  left: `${previewPositionPercent}%`,
                                  transform: `translate(calc(-50% + ${
                                    previewPositionPercent < 15
                                      ? (15 - previewPositionPercent) * 1.5 
                                      : previewPositionPercent > 85 
                                        ? (85 - previewPositionPercent) * 1.5 
                                        : 0
                                  }px), 0)` 
                                }}
                              >
                                {/* Thumbnail Frame */}
                                <div className="p-1 bg-black/95 backdrop-blur-md rounded-lg border border-white/20 shadow-2xl flex flex-col items-center gap-1 w-28 sm:w-36">
                                  <div className="relative aspect-video w-full rounded overflow-hidden bg-black border border-white/10">
                                    <video
                                      src={mediaItems[currentImageIndex]?.url}
                                      ref={(el) => {
                                        if (el) {
                                          if (Math.abs(el.currentTime - previewTime) > 0.05) {
                                            el.currentTime = previewTime;
                                          }
                                        }
                                      }}
                                      preload="auto"
                                      muted
                                      playsInline
                                      className="w-full h-full object-cover"
                                    />
                                  </div>
                                  <span className="font-mono text-[9px] sm:text-[10px] text-white/95 font-medium tracking-wider">
                                    {formatVideoTime(previewTime)}
                                  </span>
                                </div>
                                {/* Arrow segment pointing to track */}
                                <div className="w-2 h-2 rotate-45 bg-black/95 border-r border-b border-white/20 -mt-1" />
                              </div>
                            )}
                          </div>

                          {/* Time and Controls Row */}
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-0.5">
                            <div className="flex items-center gap-3">
                              <button
                                onClick={togglePlayPause}
                                className="text-white/80 hover:text-white transition-colors duration-200 flex items-center justify-center p-1.5 sm:p-2 rounded-md pointer-events-auto"
                                title={isVideoPlaying ? "Pause" : "Play"}
                              >
                                {isVideoPlaying ? (
                                  <Pause size={18} className="sm:w-[14px] sm:h-[14px]" fill="currentColor" />
                                ) : (
                                  <Play size={18} className="sm:w-[14px] sm:h-[14px] ml-0.5" fill="currentColor" />
                                )}
                              </button>

                              <div className="h-3 w-[1px] bg-white/10 hidden xs:block" />

                              {/* Volume Controls */}
                              <div className="flex items-center gap-2 group/vol">
                                <button
                                  onClick={handleToggleMute}
                                  className="text-white/80 hover:text-white transition-colors duration-200 flex items-center justify-center p-1.5 sm:p-2 rounded-md pointer-events-auto"
                                  title={isVideoMuted ? "Unmute" : "Mute"}
                                >
                                  {isVideoMuted || videoVolume === 0 ? (
                                    <VolumeX size={16} className="sm:w-[14px] sm:h-[14px]" />
                                  ) : videoVolume < 0.5 ? (
                                    <Volume1 size={16} className="sm:w-[14px] sm:h-[14px]" />
                                  ) : (
                                    <Volume2 size={16} className="sm:w-[14px] sm:h-[14px]" />
                                  )}
                                </button>
                                <input
                                  type="range"
                                  min="0"
                                  max="1"
                                  step="0.05"
                                  value={isVideoMuted ? 0 : videoVolume}
                                  onChange={handleVolumeChange}
                                  className="w-12 sm:w-16 md:w-20 h-1 rounded-lg appearance-none cursor-pointer accent-white focus:outline-none"
                                  style={{
                                    background: `linear-gradient(to right, #ffffff ${(isVideoMuted ? 0 : videoVolume) * 100}%, rgba(255, 255, 255, 0.2) ${(isVideoMuted ? 0 : videoVolume) * 100}%)`
                                  }}
                                />
                              </div>

                              <div className="h-3 w-[1px] bg-white/10" />
                              
                              {/* Time Display */}
                              <span className="font-mono text-[9px] sm:text-[10px] md:text-xs text-white/80 tracking-wider">
                                {formatVideoTime(videoCurrentTime)}
                                <span className="opacity-40 mx-1.5 sm:mx-2">/</span>
                                {formatVideoTime(videoDuration)}
                              </span>
                            </div>

                            {/* Extra selectors and status indicators */}
                            <div className="flex items-center justify-between sm:justify-end gap-2 sm:gap-3 w-full sm:w-auto border-t border-white/5 sm:border-t-0 pt-2 sm:pt-0">
                              {/* Playback Speed Selector */}
                              <div className="flex items-center gap-0.5 sm:gap-1 bg-white/5 rounded-md p-0.5 border border-white/5">
                                {[0.5, 1, 1.5, 2].map((speed) => (
                                  <button
                                    key={speed}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      e.preventDefault();
                                      handlePlaybackSpeedChange(speed);
                                    }}
                                    className={`text-[9px] sm:text-[8px] md:text-[9px] font-mono px-2 py-1.5 sm:px-1.5 sm:py-0.5 rounded transition-all duration-200 pointer-events-auto ${
                                      videoPlaybackSpeed === speed
                                        ? "bg-white text-black font-semibold shadow-sm"
                                        : "text-white/60 hover:text-white hover:bg-white/10"
                                    }`}
                                  >
                                    {speed}x
                                  </button>
                                ))}
                              </div>

                              <div className="h-4 w-[1px] bg-white/10 hidden sm:block" />

                              {/* Fullscreen toggle Button */}
                              <button
                                onClick={toggleFullscreen}
                                className="flex items-center justify-center p-1.5 sm:p-2 rounded-md text-white/60 hover:text-white hover:bg-white/10 transition-all duration-200 cursor-pointer pointer-events-auto"
                                title={isFullscreenActive ? "Exit Fullscreen" : "Fullscreen"}
                              >
                                {isFullscreenActive ? (
                                  <Minimize size={18} className="sm:w-[15px] sm:h-[15px] text-white" />
                                ) : (
                                  <Maximize size={18} className="sm:w-[15px] sm:h-[15px] text-white" />
                                )}
                              </button>

                              <div className="h-4 w-[1px] bg-white/10 hidden sm:block" />

                              <div className="flex items-center gap-1.5 sm:gap-2">
                                <span className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                <span className="font-mono text-[7px] sm:text-[8px] md:text-[9px] text-white/60 uppercase tracking-widest leading-none pt-[1px]">
                                  HD PREVIEW
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <SafeImage
                      src={mediaItems[currentImageIndex]?.url}
                      alt={`${selectedProject.title} preview ${currentImageIndex + 1}`}
                      className="w-full h-full object-cover"
                      forceLoad={true}
                    />
                  )}
                  <div className="absolute inset-0 bg-black/10 transition-colors duration-300 hover:bg-black/0 pointer-events-none" />
                </motion.div>
              </AnimatePresence>

              {mediaItems.length > 1 && (
                <div className="absolute bottom-2 sm:bottom-4 md:bottom-8 left-0 right-0 z-40 flex justify-center px-2 sm:px-4 md:px-12 w-full pointer-events-none">
                  <div
                    className="flex gap-1.5 sm:gap-2 md:gap-3 p-1.5 sm:p-2 rounded-xl backdrop-blur-md bg-black/40 border border-white/10 max-w-full overflow-x-auto snap-x pointer-events-auto scrollbar-hide shadow-xl"
                    style={{ scrollbarWidth: "none" }}
                  >
                    {mediaItems.map((media, idx) => (
                      <button
                        key={idx}
                        onClick={(e) => {
                          e.stopPropagation();
                          setCurrentImageIndex(idx);
                        }}
                        className={`relative shrink-0 w-12 h-9 sm:w-16 sm:h-12 md:w-20 md:h-14 lg:w-24 lg:h-16 rounded overflow-hidden transition-all duration-300 snap-center ${idx === currentImageIndex ? "ring-2 ring-white opacity-100 scale-95" : "opacity-40 hover:opacity-100 scale-100 hover:scale-95"}`}
                      >
                        {media.type === "video" ? (
                          <div className="absolute inset-0 w-full h-full bg-black">
                            <video
                              src={`${media.url}#t=0.001`}
                              className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                              preload="metadata"
                              muted
                              playsInline
                            />
                            <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                              <Play size={14} className="text-white opacity-90" fill="currentColor" />
                            </div>
                          </div>
                        ) : (
                          <SafeImage
                            src={media.url}
                            alt={`${selectedProject.title} thumbnail ${idx + 1}`}
                            className="absolute inset-0 w-full h-full object-cover"
                          />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Content */}
            <div
              ref={projectRightContentRef}
              className={`w-full lg:h-full lg:overflow-y-auto overflow-visible no-scrollbar relative z-10 flex flex-col lg:justify-center justify-start px-6 sm:px-10 py-12 md:px-16 lg:px-24 xl:px-32 overscroll-contain ${isDarkMode ? "bg-[#09090b]" : "bg-[#f8f9fa]"}`}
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
                  className="flex items-center gap-1.5 -mt-3 md:-mt-4 mb-8 md:mb-10 font-mono text-[10px] md:text-xs uppercase tracking-wider"
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${isDarkMode ? "bg-zinc-650" : "bg-zinc-450"}`} />
                  <span className={isDarkMode ? "text-zinc-500" : "text-zinc-450"}>
                    {(TRANSLATIONS[currentLang] || TRANSLATIONS.en).lastUpdated || "Last Updated"}: {formatLastUpdated(selectedProject.updatedAt, currentLang)}
                  </span>
                </motion.div>
              )}

              {selectedProject.tags && selectedProject.tags.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: 0.35,
                    duration: 0.8,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="flex flex-wrap gap-2 mb-10 md:mb-16"
                >
                  {selectedProject.tags.map((tag) => (
                    <span
                      key={tag}
                      className={`text-xs md:text-sm font-mono uppercase tracking-wider px-3 py-1.5 rounded-sm border ${
                        isDarkMode
                          ? "bg-zinc-900 border-zinc-800 text-zinc-400"
                          : "bg-zinc-100 border-zinc-200 text-zinc-600"
                      }`}
                    >
                      {tag}
                    </span>
                  ))}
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
                  {selectedProject.liveDemoUrl && (
                    <div>
                      <h4
                        className={`font-mono text-[10px] sm:text-[11px] mb-6 uppercase tracking-widest font-semibold ${isDarkMode ? "text-zinc-600" : "text-zinc-400"}`}
                      >
                        {TRANSLATIONS[currentLang].projectLinks || "Project Links"}
                      </h4>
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
                    </div>
                  )}
                </div>

                {/* Column 2: Languages */}
                <div className="flex flex-col gap-10">
                  {selectedProject.languageStats && Object.keys(selectedProject.languageStats).length > 0 && (
                    <div>
                      <h4
                        className={`font-mono text-[10px] sm:text-[11px] mb-6 uppercase tracking-widest font-semibold ${isDarkMode ? "text-zinc-650" : "text-zinc-400"}`}
                      >
                        Languages
                      </h4>
                      
                      {/* Horizontal Bar */}
                      <div className={`flex h-2.5 w-full overflow-hidden rounded-full mb-4 ${isDarkMode ? "bg-zinc-805" : "bg-zinc-200/50"}`}>
                        {getLanguagesForProject(selectedProject).map((lang, idx) => (
                          <motion.div
                            key={`${selectedProject.id}-${lang.name}`}
                            initial={{ width: 0 }}
                            animate={{ width: `${lang.percentage}%` }}
                            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: idx * 0.05 }}
                            style={{
                              backgroundColor: lang.color,
                            }}
                            className={`h-full first:rounded-l-full last:rounded-r-full border-r last:border-r-0 ${isDarkMode ? "border-zinc-950" : "border-white"}`}
                            title={`${lang.name}: ${lang.percentage}%`}
                          />
                        ))}
                      </div>

                      {/* Languages Legend */}
                      <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                        {getLanguagesForProject(selectedProject).map((lang) => (
                          <div key={`${selectedProject.id}-${lang.name}`} className="flex items-center gap-2">
                            <span
                              className="w-2.5 h-2.5 rounded-full inline-block shrink-0"
                              style={{ backgroundColor: lang.color }}
                            />
                            <span className="text-xs font-semibold flex items-center gap-2 leading-none">
                              <span className={isDarkMode ? "text-zinc-200" : "text-zinc-850"}>
                                {lang.name}
                              </span>
                              <span className={isDarkMode ? "text-zinc-500 font-normal" : "text-zinc-450 font-normal"}>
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
                  isDarkMode ? "border-zinc-800 bg-transparent" : "border-zinc-200"
                } ${isDarkMode ? "border-zinc-800/80" : "border-zinc-200"}`}
              >
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  {/* Previous Project Button */}
                  <button
                    onClick={handlePrevProject}
                    className={`group w-full sm:w-1/2 flex items-center justify-start gap-4 p-4 rounded-xl border text-left transition-all duration-[350ms] cursor-pointer ${
                      isDarkMode
                        ? "bg-zinc-900/30 border-zinc-800/80 hover:bg-zinc-900/60 hover:border-zinc-700/80 text-zinc-300"
                        : "bg-zinc-50/50 border-zinc-200/80 hover:bg-zinc-100/60 hover:border-[#09090b]/20 text-zinc-700 shadow-xs"
                    }`}
                  >
                    <div
                      className={`flex items-center justify-center w-8 h-8 rounded-full border transition-transform duration-300 group-hover:-translate-x-1 shrink-0 ${
                        isDarkMode
                          ? "border-zinc-800 bg-zinc-950 text-zinc-400 group-hover:text-zinc-100"
                          : "border-zinc-200 bg-white text-zinc-500 group-hover:text-zinc-900"
                      }`}
                    >
                      <ArrowLeft size={14} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div
                        className={`text-[9px] font-mono uppercase tracking-[0.15em] font-medium ${
                          isDarkMode ? "text-zinc-500" : "text-zinc-400"
                        }`}
                      >
                        {TRANSLATIONS[currentLang].previousWork || "Previous Work"}
                      </div>
                      <div
                        className={`text-xs sm:text-sm font-semibold tracking-tight truncate ${
                          isDarkMode ? "text-zinc-300 group-hover:text-zinc-100" : "text-zinc-800 group-hover:text-zinc-950"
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
                    className={`group w-full sm:w-1/2 flex items-center justify-end gap-4 p-4 rounded-xl border text-right transition-all duration-[350ms] cursor-pointer ${
                      isDarkMode
                        ? "bg-zinc-900/30 border-zinc-800/80 hover:bg-zinc-900/60 hover:border-zinc-700/80 text-zinc-300"
                        : "bg-zinc-50/50 border-zinc-200/80 hover:bg-zinc-100/60 hover:border-[#09090b]/20 text-zinc-700 shadow-xs"
                    }`}
                  >
                    <div className="min-w-0 flex-1 order-1 sm:order-none text-left sm:text-right">
                      <div
                        className={`text-[9px] font-mono uppercase tracking-[0.15em] font-medium ${
                          isDarkMode ? "text-zinc-500" : "text-zinc-400"
                        }`}
                      >
                        {TRANSLATIONS[currentLang].nextWork || "Next Work"}
                      </div>
                      <div
                        className={`text-xs sm:text-sm font-semibold tracking-tight truncate ${
                          isDarkMode ? "text-zinc-300 group-hover:text-zinc-100" : "text-zinc-800 group-hover:text-zinc-950"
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
                      className={`flex items-center justify-center w-8 h-8 rounded-full border transition-transform duration-300 group-hover:translate-x-1 shrink-0 ${
                        isDarkMode
                          ? "border-zinc-800 bg-zinc-950 text-zinc-400 group-hover:text-zinc-100"
                          : "border-zinc-200 bg-white text-zinc-500 group-hover:text-zinc-900"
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
        {isScrolled && !isFooterLanded && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            onClick={scrollToTop}
            className={`fixed bottom-8 left-8 z-50 p-3 rounded-full shadow-lg backdrop-blur-md transition-colors duration-300 ${isDarkMode ? "bg-zinc-800/80 hover:bg-zinc-700 text-white" : "bg-white/80 hover:bg-zinc-100 text-black border border-zinc-200"}`}
            aria-label="Scroll to top"
          >
            <ArrowUp size={24} />
          </motion.button>
        )}
      </AnimatePresence>

      <ResumeModal
        isOpen={isResumeOpen}
        onClose={() => setIsResumeOpen(false)}
        isDarkMode={isDarkMode}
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

      {/* Contact Modal (Brutalist Takeover) */}
      <AnimatePresence>
        {isContactModalOpen && (
          <motion.div
            key="contact-modal"
            initial={{ clipPath: "inset(100% 0% 0% 0%)", opacity: 0 }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
            exit={{ clipPath: "inset(100% 0% 0% 0%)", opacity: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className={`fixed inset-0 z-[100] flex flex-col p-6 md:p-12 lg:p-24 overflow-y-auto ${isDarkMode ? "bg-zinc-950 text-white" : "bg-zinc-50 text-zinc-900"}`}
          >
            {/* Header / Close */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="flex justify-between items-center mb-8 sm:mb-16 lg:mb-24 shrink-0 w-full max-w-[1600px] mx-auto"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-2 h-2 rounded-full ${isDarkMode ? "bg-white" : "bg-black"} animate-pulse`}
                />
                <span
                  className={`font-mono text-[10px] sm:text-xs tracking-widest uppercase ${isDarkMode ? "text-zinc-500" : "text-zinc-400"}`}
                >
                  {TRANSLATIONS[currentLang].status}: {TRANSLATIONS[currentLang].acceptingProjects}
                </span>
              </div>
              <button
                onClick={handleContactClose}
                className={`flex items-center gap-2 group text-xs sm:text-sm font-medium tracking-widest uppercase px-5 py-2.5 sm:px-6 sm:py-3 border rounded-full transition-colors ${isDarkMode ? "border-zinc-800 hover:border-zinc-600 bg-zinc-900" : "border-zinc-300 hover:border-zinc-500 bg-white"}`}
              >
                {TRANSLATIONS[currentLang].close}{" "}
                <X
                  size={16}
                  className="group-hover:rotate-90 transition-transform duration-300"
                />
              </button>
            </motion.div>

            {/* Content Body */}
            <div className="flex flex-col lg:flex-row gap-10 lg:gap-32 w-full max-w-[1600px] mx-auto flex-1">
              <div className="flex-1 flex flex-col gap-6 lg:border-r border-dashed border-zinc-500/20 pr-0 lg:pr-16">
                <motion.h2
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    delay: 0.4,
                    duration: 0.8,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="text-4xl sm:text-7xl lg:text-[7rem] font-light tracking-tighter leading-[0.9]"
                >
                  {TRANSLATIONS[currentLang].letsBuild} <br />{" "}
                  <em className="font-display italic text-zinc-500">
                    {TRANSLATIONS[currentLang].together}
                  </em>
                </motion.h2>
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.8 }}
                  className={`text-base md:text-2xl font-light max-w-md mt-4 sm:mt-10 leading-relaxed ${isDarkMode ? "text-zinc-400" : "text-zinc-500"}`}
                >
                  {TRANSLATIONS[currentLang].skipFormalities}
                  <br />
                  {TRANSLATIONS[currentLang].tellMeWhat}
                </motion.p>

                {/* Clickable, copyable developer email */}
                <motion.button
                  type="button"
                  onClick={copyEmail}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.55, duration: 0.8 }}
                  className={`group relative overflow-hidden flex items-center justify-between w-full max-w-md px-4 py-4 sm:px-6 sm:py-5 mt-6 sm:mt-8 rounded-2xl border text-left transition-all duration-500 cursor-pointer ${
                    isDarkMode
                      ? "bg-zinc-900/40 border-zinc-800/80 hover:border-zinc-700 hover:bg-zinc-900"
                      : "bg-zinc-50 border-zinc-200/80 hover:border-zinc-300 hover:bg-zinc-100/50"
                  }`}
                >
                  {/* Background interactive slide-in overlay (neutral, high end) */}
                  <div
                    className={`absolute inset-0 -translate-x-[101%] group-hover:translate-x-0 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      isDarkMode ? "bg-white/[0.02]" : "bg-black/[0.01]"
                    }`}
                  />

                  <div className="relative z-10 flex flex-col gap-1 w-full pr-8">
                    <div className="flex items-center gap-2">
                       <span className="font-mono text-[9px] uppercase tracking-[0.2em] opacity-50">
                        {TRANSLATIONS[currentLang].directConnection}
                      </span>
                      {isEmailCopied && (
                        <motion.span
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className={`font-mono text-[8px] uppercase tracking-widest px-1.5 py-0.5 rounded ${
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
                          <motion.span
                            key="email-text"
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: -20, opacity: 0 }}
                            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                            className="absolute text-xs xs:text-sm sm:text-base md:text-lg font-light tracking-tight font-mono"
                          >
                            imadummy72@gmail.com
                          </motion.span>
                        ) : (
                          <motion.span
                            key="copied-text"
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: -20, opacity: 0 }}
                            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                            className="absolute text-xs xs:text-sm sm:text-base font-mono uppercase tracking-widest font-semibold flex items-center gap-1.5"
                          >
                            <span>{TRANSLATIONS[currentLang].readyToPaste}</span>
                            <motion.span 
                              animate={{ opacity: [0.4, 1, 0.4] }} 
                              transition={{ repeat: Infinity, duration: 1.2 }}
                              className="inline-block w-1.5 h-1.5 rounded-full bg-current" 
                            />
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  {/* Absolute positioned elegant button on right */}
                  <div className="relative z-10 flex items-center justify-center w-10 h-10 rounded-full transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105">
                    <div className={`absolute inset-0 rounded-full transition-all duration-500 ${isDarkMode ? "bg-white/5 border border-white/10 group-hover:bg-white/10" : "bg-black/5 border border-black/5 group-hover:bg-black/10"}`} />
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

                {/* Social Links on Contact Form */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6, duration: 0.8 }}
                  className="flex gap-4 mt-8 lg:mt-auto pt-8 lg:pt-0"
                >
                  <a
                    href="https://x.com/saitokki13"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`w-12 h-12 md:w-14 md:h-14 flex items-center justify-center rounded-full border transition-all duration-300 hover:scale-110 ${isDarkMode ? "border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-600 bg-zinc-900/50" : "border-zinc-300 text-zinc-500 hover:text-black hover:border-zinc-500 bg-white"}`}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="w-[18px] h-[18px] md:w-5 md:h-5 fill-current"
                    >
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 22.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                  </a>
                  <a
                    href="https://www.facebook.com/saikiiiiii/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`w-12 h-12 md:w-14 md:h-14 flex items-center justify-center rounded-full border transition-all duration-300 hover:scale-110 ${isDarkMode ? "border-zinc-800 text-zinc-400 hover:text-[#1877F2]" : "border-zinc-300 text-zinc-500 hover:text-[#1877F2]"}`}
                  >
                    <Facebook
                      size={20}
                      className="md:w-6 md:h-6"
                      fill="currentColor"
                      strokeWidth={0}
                    />
                  </a>
                  <a
                    href="https://github.com/saaikii"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`w-12 h-12 md:w-14 md:h-14 flex items-center justify-center rounded-full border transition-all duration-300 hover:scale-110 ${isDarkMode ? "border-zinc-800 text-zinc-400 hover:text-white" : "border-zinc-300 text-zinc-500 hover:text-black hover:border-black"}`}
                  >
                    <Github size={20} className="md:w-6 md:h-6" />
                  </a>
                </motion.div>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: 0.6,
                  duration: 0.8,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="flex-1 w-full lg:max-w-lg pb-24 lg:pb-0"
              >
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (isContactSubmitting) return;

                    const nameValid = validateField(
                      "name",
                      contactFormData.name,
                    );
                    const emailValid = validateField(
                      "email",
                      contactFormData.email,
                    );
                    const messageValid = validateField(
                      "message",
                      contactFormData.message,
                    );

                    setContactFormTouched({
                      name: true,
                      email: true,
                      message: true,
                    });

                    if (!nameValid || !emailValid || !messageValid) return;

                    setIsContactSubmitting(true);

                    setTimeout(() => {
                      const subject = encodeURIComponent(
                        `New Inquiry from ${contactFormData.name}`,
                      );
                      const body = encodeURIComponent(
                        `Name: ${contactFormData.name}\nEmail: ${contactFormData.email}\n\nMessage:\n${contactFormData.message}`,
                      );
                      window.location.href = `mailto:imadummy72@gmail.com?subject=${subject}&body=${body}`;

                      setIsContactSubmitting(false);
                      handleContactClose();

                      if (inquiryToastTimeoutRef.current) {
                        clearTimeout(inquiryToastTimeoutRef.current);
                      }
                      setShowInquiryToast(true);
                      inquiryToastTimeoutRef.current = setTimeout(() => {
                        setShowInquiryToast(false);
                      }, 4000);
                    }, 1500);
                  }}
                  className="flex flex-col gap-6 sm:gap-8 pt-4 pb-12 lg:pb-0"
                >
                  <motion.div
                    animate={
                      contactFormErrors.name ? { x: [-4, 4, -4, 4, 0], scale: [1, 0.97, 1.03, 0.98, 1.01, 1] } : { scale: 1 }
                    }
                    transition={{ duration: 0.45 }}
                    className="flex flex-col gap-2 relative"
                  >
                    <div className="flex justify-between items-center">
                      <label
                        htmlFor="name"
                        className={`font-mono text-xs tracking-widest uppercase font-semibold ${isDarkMode ? "text-zinc-300" : "text-zinc-900"}`}
                      >
                        {TRANSLATIONS[currentLang].fullName}
                      </label>
                      {contactFormTouched.name &&
                        !contactFormErrors.name &&
                        contactFormData.name && (
                          <motion.span
                            initial={{ opacity: 0, scale: 0.5 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="text-green-500"
                          >
                            <Check size={14} />
                          </motion.span>
                        )}
                    </div>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={contactFormData.name}
                      onChange={handleInputChange}
                      onBlur={handleBlur}
                      disabled={isContactSubmitting}
                      className={`w-full bg-transparent border-b sm:border py-3 px-1 sm:px-5 text-base sm:text-lg font-light outline-none transition-all duration-300 rounded-none sm:rounded placeholder:opacity-30 ${
                        isContactSubmitting
                          ? "opacity-50 cursor-not-allowed border-zinc-700/50"
                          : contactFormErrors.name
                            ? "border-red-500 text-red-500 focus:border-red-500"
                            : isDarkMode
                              ? "border-zinc-800 text-white focus:border-zinc-100"
                              : "border-zinc-300 text-black focus:border-zinc-900"
                      }`}
                      placeholder={TRANSLATIONS[currentLang].placeholderName}
                    />
                    <AnimatePresence>
                      {contactFormErrors.name && (
                        <motion.div
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -10 }}
                          className="flex items-center gap-2 mt-2 text-red-500"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                          <p className="text-xs sm:text-sm font-medium tracking-tight uppercase">
                            {contactFormErrors.name}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>

                  <motion.div
                    animate={
                      contactFormErrors.email ? { x: [-4, 4, -4, 4, 0], scale: [1, 0.97, 1.03, 0.98, 1.01, 1] } : { scale: 1 }
                    }
                    transition={{ duration: 0.45 }}
                    className="flex flex-col gap-2 relative"
                  >
                    <div className="flex justify-between items-center">
                      <label
                        htmlFor="email"
                        className={`font-mono text-xs tracking-widest uppercase font-semibold ${isDarkMode ? "text-zinc-300" : "text-zinc-900"}`}
                      >
                        {TRANSLATIONS[currentLang].emailAddress}
                      </label>
                      {contactFormTouched.email &&
                        !contactFormErrors.email &&
                        contactFormData.email && (
                          <motion.span
                            initial={{ opacity: 0, scale: 0.5 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="text-green-500"
                          >
                            <Check size={14} />
                          </motion.span>
                        )}
                    </div>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={contactFormData.email}
                      onChange={handleInputChange}
                      onBlur={handleBlur}
                      disabled={isContactSubmitting}
                      className={`w-full bg-transparent border-b sm:border py-3 px-1 sm:px-5 text-base sm:text-lg font-light outline-none transition-all duration-300 rounded-none sm:rounded placeholder:opacity-30 ${
                        isContactSubmitting
                          ? "opacity-50 cursor-not-allowed border-zinc-700/50"
                          : contactFormErrors.email
                            ? "border-red-500 text-red-500 focus:border-red-500"
                            : isDarkMode
                              ? "border-zinc-800 text-white focus:border-zinc-100"
                              : "border-zinc-300 text-black focus:border-zinc-900"
                      }`}
                      placeholder={TRANSLATIONS[currentLang].placeholderEmail}
                    />
                    <AnimatePresence>
                      {contactFormErrors.email && (
                        <motion.div
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -10 }}
                          className="flex items-center gap-2 mt-2 text-red-500"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                          <p className="text-xs sm:text-sm font-medium tracking-tight uppercase">
                            {contactFormErrors.email}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>

                  <motion.div
                    animate={
                      contactFormErrors.message ? { x: [-4, 4, -4, 4, 0], scale: [1, 0.97, 1.03, 0.98, 1.01, 1] } : { scale: 1 }
                    }
                    transition={{ duration: 0.45 }}
                    className="flex flex-col gap-2 relative"
                  >
                    <div className="flex justify-between items-center">
                      <label
                        htmlFor="message"
                        className={`font-mono text-xs tracking-widest uppercase font-semibold ${isDarkMode ? "text-zinc-300" : "text-zinc-900"}`}
                      >
                        {TRANSLATIONS[currentLang].projectDetails}
                      </label>
                      {contactFormTouched.message &&
                        !contactFormErrors.message &&
                        contactFormData.message && (
                          <motion.span
                            initial={{ opacity: 0, scale: 0.5 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="text-green-500"
                          >
                            <Check size={14} />
                          </motion.span>
                        )}
                    </div>
                    <textarea
                      id="message"
                      name="message"
                      rows={4}
                      value={contactFormData.message}
                      onChange={handleInputChange}
                      onBlur={handleBlur}
                      disabled={isContactSubmitting}
                      className={`w-full bg-transparent border-b sm:border py-3 px-1 sm:px-5 text-base sm:text-lg font-light outline-none transition-all duration-300 rounded-none sm:rounded resize-none placeholder:opacity-30 ${
                        isContactSubmitting
                          ? "opacity-50 cursor-not-allowed border-zinc-700/50"
                          : contactFormErrors.message
                            ? "border-red-500 text-red-500 focus:border-red-500"
                            : isDarkMode
                              ? "border-zinc-800 text-white focus:border-zinc-100"
                              : "border-zinc-300 text-black focus:border-zinc-900"
                      }`}
                      placeholder={TRANSLATIONS[currentLang].placeholderProject}
                    />
                    <AnimatePresence>
                      {contactFormErrors.message && (
                        <motion.div
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -10 }}
                          className="flex items-center gap-2 mt-2 text-red-500"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                          <p className="text-xs sm:text-sm font-medium tracking-tight uppercase">
                            {contactFormErrors.message}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>

                  <button
                    type="submit"
                    disabled={isContactSubmitting}
                    className={`group flex items-center justify-center gap-2 font-mono text-xs sm:text-sm tracking-[0.2em] uppercase py-4 mt-2 rounded-full transition-all duration-500 relative overflow-hidden ${
                      isContactSubmitting
                        ? "opacity-80 cursor-not-allowed bg-zinc-500/35 text-zinc-400"
                        : isDarkMode
                          ? "bg-white text-zinc-900 hover:bg-zinc-200"
                          : "bg-zinc-900 text-white hover:bg-black shadow-xl shadow-black/10"
                    }`}
                  >
                    {isContactSubmitting ? (
                      <>
                        <Loader2 size={16} className="animate-spin text-current" />
                        <span className="relative z-10">{SENDING_TRANSLATIONS[currentLang] || "Sending..."}</span>
                      </>
                    ) : (
                      <>
                        <span className="relative z-10 transition-transform group-hover:-translate-x-1">
                          {TRANSLATIONS[currentLang].sendInquiry}
                        </span>
                        <ArrowUpRight
                          size={18}
                          className="relative z-10 transition-all group-hover:translate-x-1 group-hover:-translate-y-1"
                        />
                      </>
                    )}
                  </button>
                </form>
              </motion.div>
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
              className={`relative pointer-events-auto w-full max-w-[400px] p-6 sm:p-8 rounded-[24px] shadow-2xl backdrop-blur-xl border ${
                isDarkMode
                  ? "bg-zinc-900/90 border-zinc-800 text-zinc-100 shadow-black/50"
                  : "bg-white/90 border-zinc-200 text-zinc-900 shadow-zinc-200/50"
              }`}
            >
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
                    className={`flex-1 py-3 px-4 rounded-full text-xs font-mono tracking-widest uppercase font-semibold transition-transform hover:scale-[1.02] active:scale-[0.98] ${
                      isDarkMode
                        ? "bg-white text-black hover:bg-zinc-200"
                        : "bg-black text-white hover:bg-zinc-800"
                    }`}
                  >
                    Accept
                  </button>
                  <button
                    onClick={() => {
                      localStorage.setItem("cookieConsent", "refused");
                      localStorage.removeItem("globalClickCount");
                      localStorage.removeItem("musicPlayerDocked");
                      setClickCount(0);
                      setShowCookieConsent(false);
                    }}
                    className={`flex-1 py-3 px-4 rounded-full text-xs font-mono tracking-widest uppercase transition-colors border ${
                      isDarkMode
                        ? "border-zinc-800 hover:border-zinc-600 text-zinc-400 hover:text-white bg-transparent"
                        : "border-zinc-200 hover:border-zinc-400 text-zinc-500 hover:text-black bg-transparent"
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
        {langToast.visible && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className={`fixed bottom-6 m-auto left-0 right-0 w-max max-w-xs z-[60] flex items-center gap-3 px-5 py-3 rounded-full shadow-2xl border ${
              isDarkMode ? "bg-zinc-900 border-zinc-800 text-white" : "bg-white border-zinc-200 text-black"
            }`}
          >
            <span className={`flex flex-shrink-0 items-center justify-center w-6 h-6 rounded-md font-mono text-[9px] font-bold ${
              isDarkMode ? "bg-white text-black" : "bg-black text-white"
            }`}>
              {langToast.initial}
            </span>
            <span className="text-sm font-medium tracking-tight">{TRANSLATIONS[currentLang].languageChangedTo}{langToast.name}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className={`fixed bottom-6 m-auto left-0 right-0 w-max max-w-xs z-[60] flex items-center gap-3 px-5 py-3 rounded-full shadow-2xl border ${
              isDarkMode 
                ? "bg-zinc-950/90 border-cyan-800/60 text-white backdrop-blur-md" 
                : "bg-white/90 border-cyan-200/80 text-black backdrop-blur-md"
            }`}
          >
            <span className={`flex flex-shrink-0 items-center justify-center w-6 h-6 rounded-md ${
              isDarkMode ? "bg-cyan-500 text-black" : "bg-cyan-500 text-white"
            }`}>
              <Check size={12} className="stroke-[3]" />
            </span>
            <span className="text-sm font-medium tracking-tight">
              Email {TRANSLATIONS[currentLang].copied || "Copied"}!
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showInquiryToast && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className={`fixed bottom-6 m-auto left-0 right-0 w-max max-w-sm z-[60] flex items-center gap-3 px-5 py-3 rounded-full shadow-2xl border ${
              isDarkMode 
                ? "bg-zinc-950/90 border-emerald-800/60 text-white backdrop-blur-md" 
                : "bg-white/90 border-emerald-200/80 text-black backdrop-blur-md"
            }`}
          >
            <span className={`flex flex-shrink-0 items-center justify-center w-6 h-6 rounded-md ${
              isDarkMode ? "bg-emerald-500 text-black" : "bg-emerald-500 text-white"
            }`}>
              <Check size={12} className="stroke-[3]" />
            </span>
            <span className="text-sm font-medium tracking-tight">
              {TRANSLATIONS[currentLang].inquirySuccess}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
