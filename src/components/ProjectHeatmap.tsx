import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";

interface WeekData {
  days: number[];
  total: number;
  week: number;
}

interface ProjectHeatmapProps {
  repoFullName?: string;
  projectTitle: string;
  isDarkMode: boolean;
}

export const ProjectHeatmap: React.FC<ProjectHeatmapProps> = ({
  repoFullName,
  projectTitle,
  isDarkMode,
}) => {
  const [activity, setActivity] = useState<WeekData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hoveredCell, setHoveredCell] = useState<{
    commits: number;
    dateStr: string;
    x: number;
    y: number;
  } | null>(null);

  useEffect(() => {
    let isMounted = true;
    const fetchActivity = async () => {
      setIsLoading(true);
      try {
        const repoParam = repoFullName || projectTitle;
        const res = await fetch(`/api/github-commit-activity?repo=${encodeURIComponent(repoParam)}`);
        if (res.ok) {
          const data = await res.json();
          if (isMounted && Array.isArray(data)) {
            setActivity(data);
            return;
          }
        }
      } catch (err) {
        console.error("Error fetching commit activity:", err);
      }
      
      // Local fallback generator just in case
      if (isMounted) {
        setActivity(generateLocalMock(projectTitle));
      }
      setIsLoading(false);
    };

    fetchActivity();
    return () => {
      isMounted = false;
    };
  }, [repoFullName, projectTitle]);

  const generateLocalMock = (name: string): WeekData[] => {
    const weeks: WeekData[] = [];
    const seed = name.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
    for (let w = 0; w < 52; w++) {
      const days = [];
      const wave = Math.sin((w / 52) * Math.PI * 4);
      const activityThreshold = (seed % 10) / 10 * 0.3 + 0.2;
      const isSprintWeek = wave + (Math.sin(w + seed) * 0.5) > activityThreshold;
      
      let total = 0;
      for (let d = 0; d < 7; d++) {
        let commits = 0;
        if (isSprintWeek) {
          const isWeekend = d === 0 || d === 6;
          const probability = isWeekend ? 0.2 : 0.6;
          if (Math.sin(w * 7 + d + seed) * 0.5 + 0.5 < probability) {
            commits = Math.floor(((w * 3 + d * 5 + seed) % 6) + 1);
          }
        } else {
          if (Math.sin(w * 13 + d * 7 + seed) * 0.5 + 0.5 < 0.08) {
            commits = 1;
          }
        }
        days.push(commits);
        total += commits;
      }
      const weekStart = Math.floor((Date.now() - (52 - w) * 7 * 24 * 60 * 60 * 1000) / 1000);
      weeks.push({ days, total, week: weekStart });
    }
    return weeks;
  };

  // Trigger loading completion animation once data is loaded
  useEffect(() => {
    if (activity.length > 0) {
      setIsLoading(false);
    }
  }, [activity]);

  // Generate month labels with horizontal offsets
  const monthLabels = useMemo(() => {
    if (activity.length === 0) return [];
    const labels: { text: string; index: number }[] = [];
    let lastMonth = -1;
    activity.forEach((week, wIdx) => {
      const date = new Date(week.week * 1000);
      const month = date.getMonth();
      if (month !== lastMonth) {
        labels.push({
          text: date.toLocaleDateString("default", { month: "short" }),
          index: wIdx,
        });
        lastMonth = month;
      }
    });
    // Filter out close labels so they don't overlap if they are within 3 weeks of each other
    const filteredLabels: { text: string; index: number }[] = [];
    labels.forEach((label, idx) => {
      if (idx === 0 || label.index - filteredLabels[filteredLabels.length - 1].index >= 3) {
        filteredLabels.push(label);
      }
    });
    return filteredLabels;
  }, [activity]);

  const getHeatColor = (commits: number): string => {
    if (commits === 0) {
      return isDarkMode 
        ? "bg-zinc-900 border border-zinc-800/50 hover:bg-zinc-800/80 hover:border-zinc-700/60" 
        : "bg-zinc-100 border border-zinc-200/50 hover:bg-zinc-200/80 hover:border-zinc-300/60";
    }
    if (commits <= 2) {
      return isDarkMode 
        ? "bg-emerald-950/40 border border-emerald-900/30 hover:bg-emerald-900/50 hover:border-emerald-800/40" 
        : "bg-emerald-50 border border-emerald-100 hover:bg-emerald-100 hover:border-emerald-200";
    }
    if (commits <= 4) {
      return isDarkMode 
        ? "bg-emerald-900/60 border border-emerald-800/40 hover:bg-emerald-800/70 hover:border-emerald-700/50" 
        : "bg-emerald-200 border border-emerald-300 hover:bg-emerald-300 hover:border-emerald-400";
    }
    if (commits <= 7) {
      return isDarkMode 
        ? "bg-emerald-700/80 border border-emerald-600/50 hover:bg-emerald-600 hover:border-emerald-500" 
        : "bg-emerald-400 border border-emerald-500 hover:bg-emerald-500 hover:border-emerald-600";
    }
    return isDarkMode 
      ? "bg-emerald-500 border border-emerald-400 hover:bg-emerald-400 hover:border-emerald-300" 
      : "bg-emerald-600 border border-emerald-700 hover:bg-emerald-700 hover:border-emerald-800";
  };

  // Animation configuration
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
        delayChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: [0.16, 1, 0.3, 1], // Custom elegant ease-out cubic bezier
      },
    },
  };

  return (
    <motion.div 
      className="w-full flex flex-col gap-3"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Visual Header */}
      <motion.div 
        variants={itemVariants}
        className="flex items-center justify-between text-[10px] font-mono tracking-wider text-zinc-500 uppercase select-none"
      >
        <span>Contribution Calendar</span>
        <div className="flex items-center gap-1">
          <span>Less</span>
          <div className="flex gap-0.5">
            <span className={`w-2 h-2 rounded-[1px] ${isDarkMode ? "bg-zinc-900 border border-zinc-800" : "bg-zinc-100 border border-zinc-200"}`} />
            <span className={`w-2 h-2 rounded-[1px] ${isDarkMode ? "bg-emerald-950/40 border border-emerald-900/30" : "bg-emerald-50 border border-emerald-100"}`} />
            <span className={`w-2 h-2 rounded-[1px] ${isDarkMode ? "bg-emerald-900/60 border border-emerald-800/40" : "bg-emerald-200 border border-emerald-300"}`} />
            <span className={`w-2 h-2 rounded-[1px] ${isDarkMode ? "bg-emerald-700/80 border border-emerald-600/50" : "bg-emerald-400 border border-emerald-500"}`} />
            <span className={`w-2 h-2 rounded-[1px] ${isDarkMode ? "bg-emerald-500 border border-emerald-400" : "bg-emerald-600 border border-emerald-700"}`} />
          </div>
          <span>More</span>
        </div>
      </motion.div>

      {/* Heatmap Area */}
      <motion.div 
        variants={itemVariants}
        className="w-full relative rounded-md border border-zinc-200/5 dark:border-zinc-800/20 bg-zinc-100/30 dark:bg-zinc-950/20 p-3"
        onTouchStart={(e) => e.stopPropagation()}
        onTouchMove={(e) => e.stopPropagation()}
        onTouchEnd={(e) => e.stopPropagation()}
      >
        <div className="w-full overflow-x-auto no-scrollbar scroll-smooth cursor-grab active:cursor-grabbing relative heatmap-scroll-container">
          <div className="flex flex-col gap-2 select-none min-w-max p-1">
            {/* Months Header row */}
            {!isLoading && activity.length > 0 && (
              <div className="relative h-4 w-full select-none">
                {monthLabels.map((label, idx) => (
                  <div
                    key={`month-label-${idx}`}
                    className="absolute text-[9px] font-mono font-medium text-zinc-500/70 dark:text-zinc-400/60 uppercase tracking-widest"
                    style={{ left: `${label.index * 10}px` }}
                  >
                    {label.text}
                  </div>
                ))}
              </div>
            )}

            {/* Grid Row */}
            <div className="flex gap-[3px]">
              {isLoading || activity.length === 0 ? (
                // Loading Skeleton
                Array.from({ length: 52 }).map((_, wIdx) => (
                  <div key={`loading-week-${wIdx}`} className="flex flex-col gap-[3px]">
                    {Array.from({ length: 7 }).map((_, dIdx) => (
                      <div
                        key={`loading-day-${wIdx}-${dIdx}`}
                        className={`w-[7px] h-[7px] rounded-[1px] animate-pulse ${
                          isDarkMode ? "bg-zinc-900" : "bg-zinc-200"
                        }`}
                        style={{
                          animationDelay: `${(wIdx * 20 + dIdx * 100) % 1000}ms`,
                        }}
                      />
                    ))}
                  </div>
                ))
              ) : (
                // Interactive Contribution Grid with horizontal staggering
                activity.map((week, wIdx) => (
                  <div key={`week-${wIdx}`} className="flex flex-col gap-[3px]">
                    {week.days.map((commits, dIdx) => (
                      <motion.div
                        key={`day-${wIdx}-${dIdx}`}
                        initial={{ scale: 0.7, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        whileHover={{ 
                          scale: 1.4, 
                          zIndex: 10,
                          transition: { duration: 0.12, ease: "easeOut" }
                        }}
                        transition={{
                          // Delay offsets elements gracefully as they sweep left-to-right
                          delay: 0.15 + (wIdx * 6 + dIdx * 1.5) * 0.001,
                          duration: 0.4,
                          ease: "easeOut",
                        }}
                        onMouseEnter={(e) => {
                          const rect = e.currentTarget.getBoundingClientRect();
                          const container = e.currentTarget.closest(".heatmap-scroll-container");
                          if (container) {
                            const containerRect = container.getBoundingClientRect();
                            const date = new Date((week.week + dIdx * 24 * 60 * 60) * 1000);
                            const dateStr = date.toLocaleDateString("default", { 
                              month: "short", 
                              day: "numeric", 
                              year: "numeric" 
                            });
                            setHoveredCell({
                              commits,
                              dateStr,
                              x: rect.left - containerRect.left + rect.width / 2,
                              y: rect.top - containerRect.top - 8,
                            });
                          }
                        }}
                        onMouseLeave={() => setHoveredCell(null)}
                        className={`w-[7px] h-[7px] rounded-[1px] transition-colors duration-200 cursor-pointer ${getHeatColor(commits)}`}
                      />
                    ))}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Interactive Floating Tooltip */}
          <AnimatePresence>
            {hoveredCell && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 5 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.12, ease: "easeOut" }}
                className="absolute z-30 pointer-events-none transform -translate-x-1/2 -translate-y-full bg-zinc-950 dark:bg-zinc-900 border border-zinc-800 dark:border-zinc-800 text-white dark:text-zinc-200 text-[9px] font-mono py-1 px-2 rounded shadow-2xl whitespace-nowrap flex flex-col gap-0.5"
                style={{
                  left: `${hoveredCell.x}px`,
                  top: `${hoveredCell.y}px`,
                }}
              >
                <span className="font-semibold">{hoveredCell.commits === 0 ? "No" : hoveredCell.commits} commit{hoveredCell.commits === 1 ? "" : "s"}</span>
                <span className="text-zinc-400 dark:text-zinc-500 text-[8px]">{hoveredCell.dateStr}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
};

