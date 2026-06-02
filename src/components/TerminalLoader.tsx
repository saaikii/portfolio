import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";

interface TerminalLoaderProps {
  onComplete: () => void;
  setProgress: React.Dispatch<React.SetStateAction<number>>;
  themeHex: string;
  isDarkMode?: boolean;
}

interface LogLine {
  text: string;
  color?: "cyan" | "yellow" | "blue" | "green" | "orange" | "white" | "gray";
  isCommand?: boolean;
}

export default function TerminalLoader({ onComplete, setProgress, themeHex, isDarkMode = true }: TerminalLoaderProps) {
  const [typedCommand, setTypedCommand] = useState("");
  const [step, setStep] = useState(0);
  const [logs, setLogs] = useState<LogLine[]>([]);
  const [showAscii, setShowAscii] = useState(false);
  const [asciiTyped, setAsciiTyped] = useState(false);

  // States for live progress bar scanning
  const [reactProgress, setReactProgress] = useState(0);
  const [threeProgress, setThreeProgress] = useState(0);
  const [gsapProgress, setGsapProgress] = useState(0);
  const [motionProgress, setMotionProgress] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll the terminal log container as new lines are appended
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [logs, reactProgress, threeProgress, gsapProgress, motionProgress]);

  // Step 1: Simulate Command Typing "./init_portfolio.sh" with perfect boundary check
  useEffect(() => {
    const cmd = "./init_portfolio.sh";
    let index = 0;
    const typingInterval = setInterval(() => {
      if (index < cmd.length) {
        setTypedCommand((prev) => prev + cmd[index]);
        index++;
      }
      if (index >= cmd.length) {
        clearInterval(typingInterval);
        // Pause briefly after typing before executing the boot sequence
        setTimeout(() => {
          setStep(1);
          setLogs([{ text: `./init_portfolio.sh`, color: "white", isCommand: true }]);
          setProgress(5);
        }, 150);
      }
    }, 25);

    return () => clearInterval(typingInterval);
  }, [setProgress]);

  // Step 2: Sequential System Boot Logs
  useEffect(() => {
    if (step === 0) return;

    const playBootSequence = async () => {
      const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

      // --- ENVIRONMENT CHECKS (Cyan) ---
      await wait(100);
      setLogs((prev) => [
        ...prev,
        { text: "✓ System node verified: v20.11.0", color: "cyan" },
      ]);
      setProgress(12);

      await wait(80);
      setLogs((prev) => [
        ...prev,
        { text: "✓ Package manager bun verified: v1.0.30", color: "cyan" },
      ]);
      setProgress(20);

      await wait(60);
      setLogs((prev) => [
        ...prev,
        { text: "✓ Version control git verified: v2.43.0", color: "cyan" },
      ]);
      setProgress(28);

      // --- DEPS SCAN HEADER ---
      await wait(100);
      setLogs((prev) => [
        ...prev,
        { text: "\n[SYSTEM] Scanning client-side kernel dependencies...", color: "white" },
      ]);

      // --- ANIMATING BARS ---
      // We'll increment react progress
      await wait(50);
      for (let i = 0; i <= 100; i += 20) {
        setReactProgress(i);
        setProgress((prev) => Math.min(60, prev + 0.6));
        await wait(10);
      }
      setLogs((prev) => [
        ...prev,
        { text: "  ↳ react             [████████████████████] 100% (v18.2.0)", color: "cyan" },
      ]);

      await wait(40);
      for (let i = 0; i <= 100; i += 20) {
        setThreeProgress(i);
        setProgress((prev) => Math.min(60, prev + 0.6));
        await wait(10);
      }
      setLogs((prev) => [
        ...prev,
        { text: "  ↳ three.js          [████████████████████] 100% (v0.160.0)", color: "cyan" },
      ]);

      await wait(40);
      for (let i = 0; i <= 100; i += 20) {
        setGsapProgress(i);
        setProgress((prev) => Math.min(60, prev + 0.6));
        await wait(10);
      }
      setLogs((prev) => [
        ...prev,
        { text: "  ↳ gsap              [████████████████████] 100% (v3.12.5)", color: "cyan" },
      ]);

      await wait(40);
      for (let i = 0; i <= 100; i += 20) {
        setMotionProgress(i);
        setProgress((prev) => Math.min(60, prev + 0.6));
        await wait(10);
      }
      setLogs((prev) => [
        ...prev,
        { text: "  ↳ motion/react      [████████████████████] 100% (v11.11.17)", color: "cyan" },
      ]);

      // --- ASSET VERIFICATION (Yellow) ---
      await wait(100);
      setLogs((prev) => [
        ...prev,
        { text: "\n[ASSET] Verification of frontend components and localized data packs:", color: "white" },
      ]);

      await wait(100);
      setLogs((prev) => [
        ...prev,
        { text: "  ❯ Verifying projects configuration data... SUCCESS", color: "yellow" },
      ]);
      setProgress(68);

      await wait(80);
      setLogs((prev) => [
        ...prev,
        { text: "  ❯ Validating responsive layout profiles... SUCCESS", color: "yellow" },
      ]);
      setProgress(75);

      await wait(80);
      setLogs((prev) => [
        ...prev,
        { text: "  ❯ Preloading display typography & vectors... SUCCESS", color: "yellow" },
      ]);
      setProgress(82);

      // --- PREFLIGHT CHECKS (Blue) ---
      await wait(100);
      setLogs((prev) => [
        ...prev,
        { text: "\n[NET] Undertaking secure communication checklines...", color: "white" },
      ]);

      await wait(100);
      setLogs((prev) => [
        ...prev,
        { text: "  ℹ SECURE SSL/TLS certificate signature valid", color: "blue" },
      ]);
      setProgress(88);

      await wait(80);
      setLogs((prev) => [
        ...prev,
        { text: "  ℹ Client-side telemetry and analytics sandbox active", color: "blue" },
      ]);
      setProgress(92);

      await wait(80);
      setLogs((prev) => [
        ...prev,
        { text: "  ℹ Verification API route /api/contact integrated", color: "blue" },
      ]);
      setProgress(96);

      // --- FINAL SYSTEM NOMINAL (Theme Greenized/Custom color) ---
      await wait(150);
      setLogs((prev) => [
        ...prev,
        { text: "\n✔ ALL SYSTEMS NOMINAL → LAUNCHING PORTFOLIO CORE ENVIRONMENT...", color: "green" },
      ]);
      setProgress(99);

      // Short delay, then transition to full ASCII Name reveal
      await wait(420);
      setShowAscii(true);
    };

    playBootSequence();
  }, [step, setProgress]);

  // Final Action: ASCII typing/holding then completion!
  useEffect(() => {
    if (!showAscii) return;

    const timer = setTimeout(() => {
      setAsciiTyped(true);
      // Wait details before letting curtains open (1.2 seconds highlights the theme)
      setTimeout(() => {
        setProgress(100);
        onComplete();
      }, 1200);
    }, 100);

    return () => clearTimeout(timer);
  }, [showAscii, onComplete, setProgress]);

  // Rendering Helper for custom active scanning bar
  const renderProgressBar = (value: number) => {
    const blocksCount = Math.floor(value / 5); // 20 blocks max
    const filled = "█".repeat(blocksCount);
    const empty = " ".repeat(20 - blocksCount);
    return `[${filled}${empty}] ${value}%`;
  };

  const asciiArt = `
 ██████╗  █████╗ ███████╗ █████╗ ███████╗██╗     
 ██╔══██╗██╔══██╗██╔════╝██╔══██╗██╔════╝██║     
 ██████╔╝███████║█████╗  ███████║█████╗  ██║     
 ██╔══██╗██╔══██║██╔══╝  ██╔══██║██╔══╝  ██║     
 ██║  ██║██║  ██║██║     ██║  ██║███████╗███████╗
 ╚═╝  ╚═╝╚═╝  ╚═╝╚═╝     ╚═╝  ╚═╝╚══════╝╚══════╝
`;

  return (
    <div className={`fixed inset-0 z-[110] ${isDarkMode ? "bg-zinc-950 text-zinc-300" : "bg-zinc-50 text-zinc-800"} flex flex-col font-mono select-none overflow-hidden`}>
      <AnimatePresence mode="wait">
        {!showAscii ? (
          <motion.div
            key="console-boot"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className={`w-full h-full flex flex-col ${isDarkMode ? "bg-zinc-950" : "bg-zinc-50"} p-6 md:p-12 select-none`}
          >
            {/* Immersive status dashboard line and overlay */}
            <div className={`flex flex-col md:flex-row md:items-center justify-between border-b ${isDarkMode ? "border-zinc-900" : "border-zinc-200"} pb-4 mb-6 gap-2`}>
              <div className="flex items-center gap-3">
                <span className="w-2.5 h-2.5 rounded-full animate-pulse" style={{ backgroundColor: themeHex }} />
                <span className={`text-[10px] md:text-xs ${isDarkMode ? "text-zinc-400" : "text-zinc-650"} tracking-widest uppercase font-semibold`}>
                  CORE SYSTEM INTERFACE v1.0.3
                </span>
              </div>
              <div className={`text-[10px] md:text-xs ${isDarkMode ? "text-zinc-500" : "text-zinc-400"} font-mono flex items-center gap-4`}>
                <span>HOST: rafael.portfolio</span>
                <span>OS: KERNEL-JS</span>
                <span className="animate-pulse" style={{ color: themeHex }}>STATUS: LOADING</span>
              </div>
            </div>

            {/* Scrollable Output Terminal Logs */}
            <div
              ref={containerRef}
              className={`flex-1 overflow-y-auto space-y-2 scrollbar-none text-xs md:text-sm leading-relaxed ${isDarkMode ? "text-zinc-300" : "text-zinc-800"}`}
            >
              {step === 0 && (
                <div className={`flex items-center gap-1.5 select-text ${isDarkMode ? "selection:bg-zinc-800 selection:text-white" : "selection:bg-zinc-200 selection:text-black"}`}>
                  <span className={isDarkMode ? "text-zinc-500" : "text-zinc-400"}>rafael@portfolio:~$</span>
                  <span>{typedCommand}</span>
                  <span className="w-1.5 h-4 animate-pulse inline-block align-middle" style={{ backgroundColor: themeHex }} />
                </div>
              )}

              {logs.map((log, index) => {
                let colorClass = isDarkMode ? "text-zinc-300" : "text-zinc-750";
                let style: React.CSSProperties = {};

                if (log.color === "cyan") colorClass = isDarkMode ? "text-cyan-400" : "text-cyan-600 font-medium";
                else if (log.color === "yellow") colorClass = isDarkMode ? "text-yellow-400 font-medium" : "text-amber-600 font-semibold";
                else if (log.color === "blue") colorClass = isDarkMode ? "text-blue-400" : "text-blue-600 font-medium";
                else if (log.color === "green") {
                  style = { color: themeHex, fontWeight: 600 };
                }
                else if (log.color === "gray") colorClass = isDarkMode ? "text-zinc-600" : "text-zinc-450";

                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.15 }}
                    className={`${colorClass} whitespace-pre-wrap font-mono select-text`}
                    style={style}
                  >
                    {log.isCommand ? (
                      <span className={`${isDarkMode ? "text-zinc-500" : "text-zinc-400"} mr-2`}>rafael@portfolio:~$</span>
                    ) : null}
                    {log.text}
                  </motion.div>
                );
              })}

              {/* In-Place live compiling modules bars */}
              {step > 0 && reactProgress < 100 && (
                <div className={`${isDarkMode ? "text-cyan-400" : "text-cyan-600 font-medium"} font-mono`}>
                  {"  ↳ react             " + renderProgressBar(reactProgress)}
                </div>
              )}
              {step > 0 && reactProgress === 100 && threeProgress < 100 && (
                <div className={`${isDarkMode ? "text-cyan-400" : "text-cyan-600 font-medium"} font-mono`}>
                  {"  ↳ three.js          " + renderProgressBar(threeProgress)}
                </div>
              )}
              {step > 0 && threeProgress === 100 && gsapProgress < 100 && (
                <div className={`${isDarkMode ? "text-cyan-400" : "text-cyan-600 font-medium"} font-mono`}>
                  {"  ↳ gsap              " + renderProgressBar(gsapProgress)}
                </div>
              )}
              {step > 0 && gsapProgress === 100 && motionProgress < 100 && (
                <div className={`${isDarkMode ? "text-cyan-400" : "text-cyan-600 font-medium"} font-mono`}>
                  {"  ↳ motion/react      " + renderProgressBar(motionProgress)}
                </div>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="ascii-reveal"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className={`w-full h-full flex flex-col items-center justify-center text-center space-y-12 font-mono ${isDarkMode ? "bg-zinc-950" : "bg-zinc-50"} px-4 select-none relative`}
          >
            {/* Blinking Prompt Cursor first */}
            <div className="flex flex-col items-center space-y-6">
              <motion.div
                initial={{ opacity: 1 }}
                animate={{ opacity: asciiTyped ? 1 : [1, 0, 1] }}
                transition={{ repeat: Infinity, duration: 0.8 }}
                className="pre-title font-semibold tracking-[0.4em] text-xs md:text-sm uppercase"
                style={{ color: themeHex }}
              >
                [ ALL SYSTEMS NOMINAL ]
              </motion.div>

              {/* Huge ASCII Art block lettering */}
              <pre 
                className="leading-tight font-bold select-none text-[1.8vw] min-[450px]:text-[2.2vw] md:text-[0.9vw] lg:text-[0.85vw] whitespace-pre p-4"
                style={{ color: themeHex, textShadow: isDarkMode ? `0 0 25px ${themeHex}25` : "none" }}
              >
                {asciiArt}
              </pre>

              <div className="space-y-3 mt-4 flex flex-col items-center">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4, duration: 0.5 }}
                  className={`${isDarkMode ? "text-zinc-400" : "text-zinc-650"} font-medium tracking-[0.5em] text-[10px] md:text-xs uppercase`}
                >
                  SYSTEMS ONLINE
                </motion.div>
                
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8, duration: 0.5 }}
                  className={`${isDarkMode ? "text-zinc-500" : "text-zinc-400"} text-[11px] md:text-xs font-mono`}
                >
                  rafael@portfolio:~$ <span style={{ color: themeHex }}>./launch_portfolio.sh</span>
                  <span className="w-1.5 h-3.5 animate-pulse inline-block align-middle ml-1" style={{ backgroundColor: themeHex }} />
                </motion.div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
