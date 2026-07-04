import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Github, 
  Flame, 
  Award, 
  Activity, 
  Calendar, 
  Search, 
  RefreshCw, 
  CheckCircle, 
  AlertCircle,
  Sparkles,
  Layers,
  HelpCircle
} from "lucide-react";

interface ContributionDay {
  date: string;
  count: number;
  level: number;
}

interface HeatmapData {
  username: string;
  totalContributions: number;
  streak: number;
  maxStreak: number;
  contributions: ContributionDay[];
  isPlaceholder?: boolean;
}

interface GitHubHeatmapProps {
  isDarkMode: boolean;
  currentLang: "en" | "de"; // standard languages used in the portfolio
  defaultUsername?: string;
}

// Five distinctive premium themes for cell coloring
type HeatmapTheme = "violet" | "emerald" | "amber" | "cyber" | "chrome";

// Generate realistic organic seed-based contribution fallback data on the client side
const generateClientMockContributions = (username: string): HeatmapData => {
  const contributions: ContributionDay[] = [];
  const today = new Date();
  const oneYearAgo = new Date();
  oneYearAgo.setFullYear(today.getFullYear() - 1);
  
  // Deterministic seed based on username to keep the mock layout consistent for a given user
  let seed = 0;
  const targetUsername = (username || "saaikii").trim();
  for (let i = 0; i < targetUsername.length; i++) {
    seed += targetUsername.charCodeAt(i);
  }
  
  const randomWithSeed = () => {
    const x = Math.sin(seed++) * 10000;
    return x - Math.floor(x);
  };

  const currentDate = new Date(oneYearAgo);
  let totalContributions = 0;
  let maxStreak = 0;
  let currentStreak = 0;
  
  while (currentDate <= today) {
    const dateStr = currentDate.toISOString().split('T')[0];
    const dayOfWeek = currentDate.getDay(); // 0 = Sun, 6 = Sat
    
    // Create organic coding patterns (more on weekdays, weekend dips, some random intense weeks)
    let probability = 0.35;
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      probability = 0.12; // weekend dip
    }
    
    // Add seasonal/monthly waves
    const month = currentDate.getMonth();
    const isHighMonth = month === 1 || month === 4 || month === 9; // high months (Feb, May, Oct)
    if (isHighMonth) probability += 0.18;
    
    let count = 0;
    let level = 0;
    
    if (randomWithSeed() < probability) {
      // Pick active count
      const rand = randomWithSeed();
      if (rand < 0.65) {
        count = Math.floor(randomWithSeed() * 3) + 1; // 1-3
        level = 1;
      } else if (rand < 0.88) {
        count = Math.floor(randomWithSeed() * 4) + 4; // 4-7
        level = 2;
      } else if (rand < 0.96) {
        count = Math.floor(randomWithSeed() * 4) + 8; // 8-11
        level = 3;
      } else {
        count = Math.floor(randomWithSeed() * 6) + 12; // 12-17
        level = 4;
      }
    }
    
    totalContributions += count;
    
    if (count > 0) {
      currentStreak++;
      if (currentStreak > maxStreak) {
        maxStreak = currentStreak;
      }
    } else {
      currentStreak = 0;
    }
    
    contributions.push({
      date: dateStr,
      count,
      level
    });
    
    currentDate.setDate(currentDate.getDate() + 1);
  }
  
  return {
    username: targetUsername,
    totalContributions,
    streak: currentStreak,
    maxStreak,
    contributions,
    isPlaceholder: true
  };
};

// Framer motion variants for grid container entrance animation when in view
const containerVariants = {
  hidden: { opacity: 1 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.015, // Smooth, hardware-accelerated week-by-week wipe from left to right
    }
  }
};

const cellVariants = {
  hidden: { y: 6, opacity: 0 },
  visible: { 
    y: 0, 
    opacity: 1,
    transition: {
      duration: 0.4,
      ease: [0.215, 0.61, 0.355, 1] // Fully hardware-accelerated cubic ease-out for ultimate performance
    }
  }
};

export const GitHubHeatmap: React.FC<GitHubHeatmapProps> = ({ 
  isDarkMode, 
  currentLang,
  defaultUsername = "saaikii"
}) => {
  const [username, setUsername] = useState(defaultUsername);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<HeatmapData | null>(null);
  const [activeTheme, setActiveTheme] = useState<HeatmapTheme>("violet");
  const [hoveredDay, setHoveredDay] = useState<ContributionDay | null>(null);
  const [hoverCoords, setHoverCoords] = useState<{ x: number; y: number } | null>(null);
  const gridContainerRef = useRef<HTMLDivElement>(null);

  // Sync state if defaultUsername changes from parent
  useEffect(() => {
    setUsername(defaultUsername);
  }, [defaultUsername]);

  // Translation helpers
  const t = {
    en: {
      title: "GitHub Contribution Activity",
      subtitle: "Coding frequency, contribution heatmaps, and repository streaks",
      total: "Total Contributions",
      currentStreak: "Current Streak",
      maxStreak: "Longest Streak",
      consistency: "Consistency",
      activeDays: "Active Days",
      yearHistory: "past 12 months",
      loadingText: "Syncing developer activity matrix...",
      errorText: "Failed to resolve GitHub calendar. Displaying high-fidelity seed matrix.",
      placeholderNotice: "Curated Showcase Fallback Active",
      themeLabel: "Color Theme",
      days: "days",
      active: "Active",
      daysLabels: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      shortDays: ["S", "M", "T", "W", "T", "F", "S"]
    },
    de: {
      title: "GitHub-Beitragsaktivität",
      subtitle: "Code-Frequenz, Beitrags-Heatmaps und Repository-Streaks",
      total: "Gesamte Beiträge",
      currentStreak: "Aktuelle Strähne",
      maxStreak: "Längste Strähne",
      consistency: "Konsistenz",
      activeDays: "Aktive Tage",
      yearHistory: "letzte 12 Monate",
      loadingText: "Entwickler-Aktivitätsmatrix wird synchronisiert...",
      errorText: "GitHub-Kalender konnte nicht aufgelöst werden. Zeige High-Fidelity-Samenmatrix.",
      placeholderNotice: "Kuratiertes Showcase-Fallback aktiv",
      themeLabel: "Farbschema",
      days: "Tage",
      active: "Aktiv",
      daysLabels: ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"],
      shortDays: ["S", "M", "D", "M", "D", "F", "S"]
    }
  }[currentLang || "en"];

  const fetchContributions = async (userToFetch: string) => {
    if (!userToFetch.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/github-contributions?username=${encodeURIComponent(userToFetch.trim())}`);
      if (!response.ok) {
        throw new Error(`Failed to load (Status: ${response.status})`);
      }
      const result = await response.json();
      setData(result);
    } catch (err: any) {
      console.error("Error fetching contributions:", err);
      setError(err.message || "An error occurred");
      // Fallback: Generate beautiful seed-based mock contributions on the client side
      const mockData = generateClientMockContributions(userToFetch);
      setData(mockData);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContributions(username);
  }, [username]);

  // Scroll to the end (right) when data loads or loading state finishes,
  // so the latest contributions are immediately visible on mobile devices
  useEffect(() => {
    if (gridContainerRef.current && data && !loading) {
      const timer = setTimeout(() => {
        if (gridContainerRef.current) {
          const container = gridContainerRef.current;
          container.scrollLeft = container.scrollWidth - container.clientWidth;
        }
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [data, loading]);

  // Helper to format tooltip dates nicely
  const formatDate = (dateStr: string) => {
    if (!dateStr) return "";
    try {
      const [year, month, day] = dateStr.split("-").map(Number);
      const date = new Date(year, month - 1, day);
      return date.toLocaleDateString(currentLang === "de" ? "de-DE" : "en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
      });
    } catch (e) {
      return dateStr;
    }
  };

  // Theme configuration for levels 0 to 4
  const themeClasses: Record<HeatmapTheme, {
    bg: string;
    border: string;
    text: string;
    glowingGlow: string;
    levels: string[];
  }> = {
    violet: {
      bg: "bg-violet-500/10",
      border: "border-violet-500/30",
      text: "text-violet-400",
      glowingGlow: "shadow-[0_0_15px_rgba(167,139,250,0.15)]",
      levels: [
        isDarkMode ? "bg-zinc-800/60 hover:bg-zinc-700/80" : "bg-zinc-200 hover:bg-zinc-300",
        isDarkMode ? "bg-violet-950/60 text-violet-300 hover:bg-violet-900/80" : "bg-violet-100 hover:bg-violet-200",
        isDarkMode ? "bg-violet-800/80 text-violet-200 hover:bg-violet-700" : "bg-violet-300 hover:bg-violet-400",
        isDarkMode ? "bg-violet-600 text-white hover:bg-violet-500" : "bg-violet-500 hover:bg-violet-600",
        isDarkMode ? "bg-violet-400 shadow-[0_0_12px_rgba(167,139,250,0.55)] hover:bg-violet-300" : "bg-violet-700 hover:bg-violet-800"
      ]
    },
    emerald: {
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/30",
      text: "text-emerald-400",
      glowingGlow: "shadow-[0_0_15px_rgba(52,211,153,0.15)]",
      levels: [
        isDarkMode ? "bg-zinc-800/60 hover:bg-zinc-700/80" : "bg-zinc-200 hover:bg-zinc-300",
        isDarkMode ? "bg-emerald-950/60 text-emerald-300 hover:bg-emerald-900/80" : "bg-emerald-100 hover:bg-emerald-200",
        isDarkMode ? "bg-emerald-800/80 text-emerald-200 hover:bg-emerald-700" : "bg-emerald-300 hover:bg-emerald-400",
        isDarkMode ? "bg-emerald-600 text-white hover:bg-emerald-500" : "bg-emerald-500 hover:bg-emerald-600",
        isDarkMode ? "bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.55)] hover:bg-emerald-300" : "bg-emerald-700 hover:bg-emerald-800"
      ]
    },
    amber: {
      bg: "bg-amber-500/10",
      border: "border-amber-500/30",
      text: "text-amber-400",
      glowingGlow: "shadow-[0_0_15px_rgba(251,191,36,0.15)]",
      levels: [
        isDarkMode ? "bg-zinc-800/60 hover:bg-zinc-700/80" : "bg-zinc-200 hover:bg-zinc-300",
        isDarkMode ? "bg-amber-950/60 text-amber-300 hover:bg-amber-900/80" : "bg-amber-100 hover:bg-amber-200",
        isDarkMode ? "bg-amber-800/80 text-amber-200 hover:bg-amber-700" : "bg-amber-300 hover:bg-amber-400",
        isDarkMode ? "bg-amber-600 text-white hover:bg-amber-500" : "bg-amber-500 hover:bg-amber-600",
        isDarkMode ? "bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.55)] hover:bg-amber-300" : "bg-amber-700 hover:bg-amber-800"
      ]
    },
    cyber: {
      bg: "bg-cyan-500/10",
      border: "border-cyan-500/30",
      text: "text-cyan-400",
      glowingGlow: "shadow-[0_0_15px_rgba(34,211,238,0.15)]",
      levels: [
        isDarkMode ? "bg-zinc-800/60 hover:bg-zinc-700/80" : "bg-zinc-200 hover:bg-zinc-300",
        isDarkMode ? "bg-cyan-950/60 text-cyan-300 hover:bg-cyan-900/80" : "bg-cyan-100 hover:bg-cyan-200",
        isDarkMode ? "bg-cyan-800/80 text-cyan-200 hover:bg-cyan-700" : "bg-cyan-300 hover:bg-cyan-400",
        isDarkMode ? "bg-cyan-600 text-white hover:bg-cyan-500" : "bg-cyan-500 hover:bg-cyan-600",
        isDarkMode ? "bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.55)] hover:bg-cyan-300" : "bg-cyan-700 hover:bg-cyan-800"
      ]
    },
    chrome: {
      bg: "bg-zinc-500/10",
      border: "border-zinc-500/30",
      text: "text-zinc-400",
      glowingGlow: "shadow-[0_0_15px_rgba(244,244,245,0.15)]",
      levels: [
        isDarkMode ? "bg-zinc-800/60 hover:bg-zinc-700/80" : "bg-zinc-200 hover:bg-zinc-300",
        isDarkMode ? "bg-zinc-700/60 text-zinc-300 hover:bg-zinc-600/80" : "bg-zinc-100 hover:bg-zinc-200",
        isDarkMode ? "bg-zinc-500 text-zinc-200 hover:bg-zinc-400" : "bg-zinc-300 hover:bg-zinc-400",
        isDarkMode ? "bg-zinc-350 hover:bg-zinc-300 text-zinc-950" : "bg-zinc-500 hover:bg-zinc-600",
        isDarkMode ? "bg-white shadow-[0_0_12px_rgba(255,255,255,0.65)] text-zinc-950 hover:bg-zinc-100" : "bg-zinc-800 hover:bg-zinc-900"
      ]
    }
  };

  // Process flat contribution list to align correctly in a 7-row grid (Sunday -> Saturday)
  const processContributions = () => {
    if (!data || !data.contributions || data.contributions.length === 0) return { paddedDays: [], monthLabels: [] };

    const contributions = data.contributions;
    const paddedDays: (ContributionDay | null)[] = [...contributions];
    
    // Parse the first day's day-of-week
    const [y0, m0, d0] = contributions[0].date.split("-").map(Number);
    const firstDayOfWeek = new Date(y0, m0 - 1, d0).getDay(); // Sunday = 0, Saturday = 6
    
    // Prepend null placeholders so the first day lines up correctly with its day of the week
    for (let i = 0; i < firstDayOfWeek; i++) {
      paddedDays.unshift(null);
    }

    // Append null placeholders to complete the final column
    while (paddedDays.length % 7 !== 0) {
      paddedDays.push(null);
    }

    // Extract Month Labels
    interface MonthLabel {
      name: string;
      colIndex: number;
    }
    const monthLabels: MonthLabel[] = [];
    let prevMonth = -1;
    const numCols = Math.floor(paddedDays.length / 7);

    for (let colIndex = 0; colIndex < numCols; colIndex++) {
      const day = paddedDays[colIndex * 7 + 3]; // middle of the week for safety
      if (day) {
        const [_, mStr] = day.date.split("-");
        const month = parseInt(mStr, 10);
        if (month !== prevMonth) {
          const dateHelper = new Date(2020, month - 1, 1);
          const monthName = dateHelper.toLocaleString(currentLang === "de" ? "de-DE" : "en-US", { month: "short" });
          
          // Ensure labels aren't cluttered too close together
          if (monthLabels.length === 0 || colIndex - monthLabels[monthLabels.length - 1].colIndex >= 3) {
            monthLabels.push({ name: monthName, colIndex });
            prevMonth = month;
          }
        }
      }
    }

    return { paddedDays, monthLabels };
  };

  const { paddedDays, monthLabels } = processContributions();

  // Group paddedDays into weeks of 7 days
  const weeks: (ContributionDay | null)[][] = [];
  if (paddedDays && paddedDays.length > 0) {
    for (let i = 0; i < paddedDays.length; i += 7) {
      weeks.push(paddedDays.slice(i, i + 7));
    }
  }

  // Mouse coordinate tracker for absolute hover tooltips
  const handleCellMouseMove = (e: React.MouseEvent, day: ContributionDay) => {
    if (!gridContainerRef.current) return;
    const rect = gridContainerRef.current.getBoundingClientRect();
    setHoverCoords({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top - 48 // float slightly above
    });
    setHoveredDay(day);
  };

  // Stats Card data calculations
  const calculateStats = () => {
    if (!data || !data.contributions) return { total: 0, streak: 0, maxStreak: 0, consistency: 0, activeDays: 0 };
    
    const activeDays = data.contributions.filter(d => d.count > 0).length;
    const consistency = data.contributions.length > 0 
      ? Math.round((activeDays / data.contributions.length) * 100) 
      : 0;

    return {
      total: data.totalContributions || 0,
      streak: data.streak || 0,
      maxStreak: data.maxStreak || 0,
      consistency,
      activeDays
    };
  };

  const stats = calculateStats();

  return (
    <motion.div 
      initial={{ opacity: 0, y: 35 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
      className={`relative w-full rounded-3xl border p-6 md:p-8 transition-all duration-500 overflow-hidden ${
        isDarkMode 
          ? "bg-zinc-950/45 border-zinc-800/80 shadow-black/40 shadow-2xl backdrop-blur-xl" 
          : "bg-white/80 border-zinc-200 shadow-xl shadow-zinc-100 backdrop-blur-xl"
      }`}
    >
      {/* Visual background atmospheric lights */}
      <div className={`absolute -right-16 -top-16 w-52 h-52 rounded-full blur-3xl opacity-15 pointer-events-none transition-colors duration-500 ${
        activeTheme === "violet" ? "bg-violet-500" :
        activeTheme === "emerald" ? "bg-emerald-500" :
        activeTheme === "amber" ? "bg-amber-500" :
        activeTheme === "cyber" ? "bg-cyan-500" : "bg-zinc-400"
      }`} />
      <div className={`absolute -left-16 -bottom-16 w-52 h-52 rounded-full blur-3xl opacity-10 pointer-events-none transition-colors duration-500 ${
        activeTheme === "violet" ? "bg-violet-600" :
        activeTheme === "emerald" ? "bg-emerald-600" :
        activeTheme === "amber" ? "bg-amber-600" :
        activeTheme === "cyber" ? "bg-cyan-600" : "bg-zinc-500"
      }`} />

      {/* Title & Interactive Username Search Panel */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8 relative z-10">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className={`inline-flex items-center justify-center p-1.5 rounded-lg border text-xs leading-none transition-all duration-300 ${
              isDarkMode 
                ? "bg-zinc-900 border-zinc-800 text-zinc-100" 
                : "bg-zinc-100 border-zinc-200 text-zinc-900 shadow-xs"
            }`}>
              <Github size={14} className="animate-pulse" />
            </span>
            <span className="text-xs font-mono font-semibold tracking-widest text-zinc-500 uppercase whitespace-nowrap">
              GitHub Sync
            </span>
            {data?.isPlaceholder && (
              <span className={`inline-flex items-center gap-1 text-[10px] font-mono uppercase font-bold tracking-wider px-2 py-0.5 rounded-full border whitespace-nowrap ${
                isDarkMode 
                  ? "bg-amber-950/20 border-amber-800/40 text-amber-400" 
                  : "bg-amber-50 border-amber-200 text-amber-700"
              }`}>
                <Sparkles size={9} className="shrink-0" />
                <span>{t.placeholderNotice}</span>
              </span>
            )}
            {error && data && (
              <span className={`inline-flex items-center gap-1 text-[10px] font-mono uppercase font-bold tracking-wider px-2 py-0.5 rounded-full border whitespace-nowrap ${
                isDarkMode 
                  ? "bg-red-950/20 border-red-800/40 text-red-400" 
                  : "bg-red-50 border-red-200 text-red-700"
              }`}>
                <AlertCircle size={9} className="shrink-0" />
                <span>Sync Fallback Active</span>
              </span>
            )}
          </div>
          <h3 className={`text-xl md:text-2xl font-light tracking-tight transition-colors duration-300 ${
            isDarkMode ? "text-zinc-100" : "text-zinc-900"
          }`}>
            {t.title}
          </h3>
          <p className="text-xs text-zinc-400 font-mono mt-1">
            {t.subtitle}
          </p>
        </div>

        {/* Dynamic Sync Controls */}
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-mono transition-all duration-300 ${
              isDarkMode 
                ? "bg-zinc-900/60 border-zinc-800 text-zinc-300" 
                : "bg-zinc-50 border-zinc-150 text-zinc-600 shadow-xs"
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${loading ? "bg-amber-400 animate-pulse" : "bg-emerald-500"}`} />
              @{username}
            </span>
            <button
              onClick={() => fetchContributions(username)}
              disabled={loading}
              title="Sync contributions"
              className={`p-2 rounded-full border transition-all duration-300 ${
                isDarkMode
                  ? "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700"
                  : "bg-white border-zinc-200 text-zinc-500 hover:text-zinc-800 hover:shadow-xs"
              } disabled:opacity-50`}
            >
              <RefreshCw size={12} className={loading ? "animate-spin" : ""} />
            </button>
          </div>

          {/* Theme Preset Pill Box */}
          <div className={`flex items-center gap-1.5 p-1 rounded-full border transition-all duration-300 ${
            isDarkMode ? "bg-zinc-900/40 border-zinc-800" : "bg-zinc-50 border-zinc-200"
          }`}>
            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest pl-2 pr-1 select-none">
              <Layers size={10} className="inline mr-1" />
            </span>
            {(["violet", "emerald", "amber", "cyber", "chrome"] as HeatmapTheme[]).map((thm) => {
              const active = activeTheme === thm;
              const themeColor = {
                violet: "bg-violet-500 shadow-violet-500/20",
                emerald: "bg-emerald-500 shadow-emerald-500/20",
                amber: "bg-amber-500 shadow-amber-500/20",
                cyber: "bg-cyan-500 shadow-cyan-500/20",
                chrome: "bg-zinc-400 shadow-zinc-400/20"
              }[thm];

              return (
                <button
                  key={thm}
                  type="button"
                  onClick={() => setActiveTheme(thm)}
                  title={thm.toUpperCase()}
                  className={`w-4 h-4 rounded-full transition-all duration-300 hover:scale-125 hover:shadow-md ${themeColor} ${
                    active ? "ring-2 ring-offset-2 " + (isDarkMode ? "ring-zinc-200 ring-offset-zinc-950" : "ring-zinc-900 ring-offset-white") : "opacity-45 hover:opacity-100"
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Grid Calendar Container */}
      <div className="relative z-10 w-full mb-6">
        <div 
          id="github-matrix-wrapper"
          ref={gridContainerRef}
          className={`relative rounded-2xl border p-4 overflow-x-auto scroll-smooth transition-all duration-500 ${
            isDarkMode 
              ? "bg-zinc-900/20 border-zinc-800/60" 
              : "bg-zinc-50/50 border-zinc-150"
          } ${loading ? "opacity-60 pointer-events-none cursor-wait" : ""}`}
          onMouseLeave={() => setHoveredDay(null)}
        >
          {loading && !data ? (
            /* Sleek Loading Skeletons */
            <div className="flex flex-col justify-center items-center py-10 gap-3">
              <RefreshCw className="animate-spin text-zinc-500" size={24} />
              <p className="text-xs font-mono text-zinc-500 animate-pulse">{t.loadingText}</p>
            </div>
          ) : error && !data ? (
            <div className="flex flex-col justify-center items-center py-8 text-center text-red-500 gap-2">
              <AlertCircle size={24} className="animate-bounce" />
              <p className="text-xs font-mono font-semibold">{t.errorText}</p>
            </div>
          ) : (
            /* Heatmap Grid containing both Month Labels and the Matrix */
            <div className="min-w-max flex flex-col justify-start relative">
              {loading && (
                <div className="absolute inset-0 flex items-center justify-center bg-transparent z-40">
                  <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-mono backdrop-blur-md shadow-lg ${
                    isDarkMode 
                      ? "bg-zinc-950/80 border-zinc-800 text-zinc-300" 
                      : "bg-white/80 border-zinc-200 text-zinc-700"
                  }`}>
                    <RefreshCw className="animate-spin" size={12} />
                    Syncing...
                  </div>
                </div>
              )}

              {/* Month Headers (nested inside the scrolling viewport so they align perfectly with columns) */}
              <div className="relative h-5 mb-1 text-[10px] font-mono text-zinc-500 tracking-tight pl-8 select-none">
                {monthLabels.map((label, idx) => {
                  const columnWidth = 14.5; // matching (cell (11px) + gap (3.5px)) approximately
                  return (
                    <span
                      key={`${label.name}-${idx}`}
                      className="absolute transition-all duration-300"
                      style={{ left: `calc(2rem + ${label.colIndex * columnWidth}px)` }}
                    >
                      {label.name}
                    </span>
                  );
                })}
              </div>

              <div className="flex gap-2">
                {/* Weekday labels (Sun, Mon, Tue...) */}
                <div className="flex flex-col justify-between text-[9px] font-mono text-zinc-500 w-6 h-[98px] pr-1 py-[3px] select-none leading-none">
                  {t.daysLabels.map((dayLabel, index) => {
                    const isKeyDay = index === 1 || index === 3 || index === 5; // Mon, Wed, Fri for standard github density
                    return (
                      <span key={dayLabel} className={`h-[11px] flex items-center ${isKeyDay ? "opacity-100" : "opacity-0"}`}>
                        {dayLabel}
                      </span>
                    );
                  })}
                </div>

                <motion.div 
                  variants={containerVariants}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: "-50px" }}
                  className="flex flex-row gap-[3.5px] auto-cols-max"
                >
                  {weeks.map((week, weekIndex) => (
                    <motion.div
                      key={`week-${weekIndex}`}
                      variants={cellVariants}
                      className="flex flex-col gap-[3.5px]"
                    >
                      {week.map((day, dayIndex) => {
                        const cellIndex = weekIndex * 7 + dayIndex;
                        if (!day) {
                          return (
                            <div 
                              key={`empty-${cellIndex}`} 
                              className="w-[11px] h-[11px] bg-transparent shrink-0"
                            />
                          );
                        }

                        // Apply level-based thematic class
                        const levelClass = themeClasses[activeTheme].levels[day.level];

                        return (
                          <div
                            key={`${day.date}-${cellIndex}`}
                            onMouseMove={(e) => handleCellMouseMove(e, day)}
                            onMouseEnter={() => setHoveredDay(day)}
                            className={`w-[11px] h-[11px] rounded-[2.5px] cursor-crosshair transition-all duration-300 select-none shrink-0 hover:scale-135 hover:z-30 ${levelClass}`}
                          />
                        );
                      })}
                    </motion.div>
                  ))}
                </motion.div>
              </div>
            </div>
          )}

          {/* Absolute Floating Tooltip Card */}
          <AnimatePresence>
            {hoveredDay && hoverCoords && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.15, ease: "easeOut" }}
                style={{ 
                  position: "absolute", 
                  left: hoverCoords.x, 
                  top: hoverCoords.y,
                  transform: "translateX(-50%)"
                }}
                className={`z-50 px-3 py-2 rounded-xl border text-[11px] font-mono pointer-events-none shadow-2xl flex flex-col gap-1 min-w-[170px] ${
                  isDarkMode 
                    ? "bg-zinc-950 border-zinc-800 text-zinc-100 shadow-black/80" 
                    : "bg-white border-zinc-200 text-zinc-900 shadow-zinc-200/80"
                }`}
              >
                <div className="flex items-center justify-between gap-2 border-b border-zinc-800/10 dark:border-zinc-800/60 pb-1 text-[10px] text-zinc-400">
                  <span>@{data?.username || username}</span>
                  <span className="flex items-center gap-0.5 uppercase tracking-widest text-[8px] px-1.5 py-0.5 rounded-full bg-zinc-850 border border-zinc-800">
                    Level {hoveredDay.level}
                  </span>
                </div>
                <div className="font-semibold text-zinc-900 dark:text-zinc-100 flex items-center justify-between gap-1.5 pt-0.5">
                  <span className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full transition-colors ${
                      hoveredDay.level === 0 ? "bg-zinc-500" :
                      activeTheme === "violet" ? "bg-violet-500" :
                      activeTheme === "emerald" ? "bg-emerald-500" :
                      activeTheme === "amber" ? "bg-amber-500" :
                      activeTheme === "cyber" ? "bg-cyan-500" : "bg-zinc-300"
                    }`} />
                    {hoveredDay.count === 0 
                      ? (currentLang === "de" ? "Keine Beiträge" : "No contributions")
                      : hoveredDay.count === 1
                        ? `1 contribution`
                        : `${hoveredDay.count} contributions`
                    }
                  </span>
                </div>
                <div className="text-[10px] text-zinc-400 pt-0.5">
                  {formatDate(hoveredDay.date)}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Legend Panel */}
        <div className="flex justify-end items-center gap-2 mt-3 text-[10px] font-mono text-zinc-500 select-none">
          <span>Less</span>
          <div className="flex gap-[3.5px]">
            {themeClasses[activeTheme].levels.map((levelClass, index) => (
              <div 
                key={index} 
                className={`w-[11px] h-[11px] rounded-[2.5px] ${levelClass}`}
              />
            ))}
          </div>
          <span>More</span>
        </div>
      </div>

      {/* Grid of Key Contribution Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 relative z-10">
        {[
          {
            title: t.total,
            value: stats.total,
            icon: <Activity className={stats.total > 0 ? themeClasses[activeTheme].text : "text-zinc-400"} size={16} />,
            subtitle: t.yearHistory
          },
          {
            title: t.currentStreak,
            value: `${stats.streak} ${t.days}`,
            icon: <Flame className={stats.streak > 0 ? "text-amber-500 animate-pulse" : "text-zinc-400"} size={16} />,
            subtitle: `${t.active} consecutive`
          },
          {
            title: t.maxStreak,
            value: `${stats.maxStreak} ${t.days}`,
            icon: <Award className={stats.maxStreak > 0 ? "text-yellow-500" : "text-zinc-400"} size={16} />,
            subtitle: "All-time record"
          },
          {
            title: t.consistency,
            value: `${stats.consistency}%`,
            icon: <Calendar className={stats.consistency > 20 ? "text-emerald-500" : "text-zinc-400"} size={16} />,
            subtitle: `${stats.activeDays} active days`
          }
        ].map((stat, i) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 + i * 0.08, ease: "easeOut" }}
            className={`rounded-2xl border p-4 transition-all duration-300 ${
              isDarkMode 
                ? "bg-zinc-900/30 border-zinc-800/50 hover:bg-zinc-900/50 hover:border-zinc-800" 
                : "bg-zinc-50/50 border-zinc-150 hover:bg-zinc-100/60 hover:border-zinc-200"
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className={`text-[10px] font-mono uppercase tracking-widest leading-none ${
                isDarkMode ? "text-zinc-400" : "text-zinc-500"
              }`}>
                {stat.title}
              </span>
              {stat.icon}
            </div>
            <div className={`text-xl font-light tracking-tight transition-colors ${
              isDarkMode ? "text-zinc-100" : "text-zinc-900"
            }`}>
              {stat.value}
            </div>
            <div className="text-[10px] text-zinc-500 font-mono mt-1">
              {stat.subtitle}
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};
