import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";

const TERMINAL_LOCALES: Record<string, Record<string, string>> = {
  en: {
    scanningDeps: "[SYSTEM] Scanning client-side kernel dependencies...",
    assetVerification: "[ASSET] Verification of frontend components and localized data packs:",
    verifyingProjects: "  ❯ Verifying projects configuration data... SUCCESS",
    validatingLayouts: "  ❯ Validating responsive layout profiles... SUCCESS",
    preloadingFonts: "  ❯ Preloading display typography & vectors... SUCCESS",
    undertakingNet: "[NET] Undertaking secure communication checklines...",
    sslValid: "  ℹ SECURE SSL/TLS certificate signature valid",
    telemetryActive: "  ℹ Client-side telemetry and analytics sandbox active",
    apiIntegrated: "  ℹ Verification API route /api/contact integrated",
    allSystemsNominal: "\n✔ ALL SYSTEMS NOMINAL → LAUNCHING PORTFOLIO CORE ENVIRONMENT...",
    systemsOnline: "SYSTEMS ONLINE",
  },
  es: {
    scanningDeps: "[SISTEMA] Escaneando dependencias del núcleo del cliente...",
    assetVerification: "[RECURSOS] Verificación de componentes frontend y paquetes de datos localizados:",
    verifyingProjects: "  ❯ Verificando datos de configuración de proyectos... CORRECTO",
    validatingLayouts: "  ❯ Validando perfiles de diseño adaptativo... CORRECTO",
    preloadingFonts: "  ❯ Precargando tipografías de pantalla y vectores... CORRECTO",
    undertakingNet: "[RED] Realizando comprobaciones de comunicación segura...",
    sslValid: "  ℹ Firma de certificado SSL/TLS de SECURE válida",
    telemetryActive: "  ℹ Sandbox de analistas y telemetría del cliente activo",
    apiIntegrated: "  ℹ Ruta de API de verificación /api/contact integrada",
    allSystemsNominal: "\n✔ TODOS LOS SISTEMAS NOMINALES → INICIANDO EL ENTORNO PORTAFOLIO...",
    systemsOnline: "SISTEMAS EN LÍNEA",
  },
  fr: {
    scanningDeps: "[SYSTÈME] Analyse des dépendances noyau du client...",
    assetVerification: "[RESSOURCES] Vérification des composants frontend et des packs de données localisés :",
    verifyingProjects: "  ❯ Vérification des données de configuration des projets... SUCCÈS",
    validatingLayouts: "  ❯ Validation des profils de mise en page réactive... SUCCÈS",
    preloadingFonts: "  ❯ Préchargement de la typographie d'affichage et des vecteurs... SUCCÈS",
    undertakingNet: "[RÉSEAU] Analyse des lignes de communication sécurisées...",
    sslValid: "  ℹ Signature du certificat SECURE SSL/TLS valide",
    telemetryActive: "  ℹ Bac à sable de télémétrie et d'analyse côté client actif",
    apiIntegrated: "  ℹ Route API de vérification /api/contact intégrée",
    allSystemsNominal: "\n✔ TOUS LES SYSTÈMES NOMINAUX → LANCEMENT DE L'ENVIRONNEMENT PORTFOLIO...",
    systemsOnline: "SYSTÈMES EN LIGNE",
  },
  de: {
    scanningDeps: "[SYSTEM] Analysiere clientseitige Kernel-Abhängigkeiten...",
    assetVerification: "[RESSOURCEN] Überprüfung von Frontend-Komponenten und lokalisierten Datenpaketen:",
    verifyingProjects: "  ❯ Überprüfe Projektkonfigurationsdaten... ERFOLGREICH",
    validatingLayouts: "  ❯ Validierung responsiver Layoutprofile... ERFOLGREICH",
    preloadingFonts: "  ❯ Vorladen von Display-Typografie & Vektoren... ERFOLGREICH",
    undertakingNet: "[NETZWERK] Sichere Kommunikationsprüfungen werden durchgeführt...",
    sslValid: "  ℹ SECURE SSL/TLS-Zertifikatssignatur gültig",
    telemetryActive: "  ℹ Clientseitige Telemetrie- und Analyse-Sandbox aktiv",
    apiIntegrated: "  ℹ Verifizierungs-API-Route /api/contact integriert",
    allSystemsNominal: "\n✔ ALLE SYSTEME NOMINAL → START DER PORTFOLIO-KERN-UMGEBUNG...",
    systemsOnline: "SYSTEME ONLINE",
  },
  ja: {
    scanningDeps: "[システム] クライアント側カーネル依存関係をスキャン中...",
    assetVerification: "[アセット] フロントエンドコンポーネントと言語データの検証:",
    verifyingProjects: "  ❯ プロジェクト構成データの検証中... 成功",
    validatingLayouts: "  ❯ レスポンシブレイアウトのプロファイル検証中... 成功",
    preloadingFonts: "  ❯ ディスプレイ用タイポグラフィとベクターデータのプリロード中... 成功",
    undertakingNet: "[ネットワーク] セキュリティ通信ラインの検証中...",
    sslValid: "  ℹ 安全な SSL/TLS 証明書署名が有効です",
    telemetryActive: "  ℹ クライアント側のテレメトリおよび分析サンドボックスがアクティブです",
    apiIntegrated: "  ℹ 検証用APIルート /api/contact 統合完了",
    allSystemsNominal: "\n✔ 全システム正常終了 → ポートフォリオ環境を起動中...",
    systemsOnline: "システム起動完了",
  },
  zh: {
    scanningDeps: "[系统] 正在扫描客户端核心依赖项...",
    assetVerification: "[资源] 正在验证前端组件和本地化数据包:",
    verifyingProjects: "  ❯ 正在验证项目配置数据... 成功",
    validatingLayouts: "  ❯ 正在验证响应式布局配置... 成功",
    preloadingFonts: "  ❯ 正在预加载显示字体与矢量图形... 成功",
    undertakingNet: "[网络] 正在进行安全通信线路检测...",
    sslValid: "  ℹ 安全 SSL/TLS 证书签名有效",
    telemetryActive: "  ℹ 客户端遥测与分析沙盒已激活",
    apiIntegrated: "  ℹ 验证 API 路由 /api/contact 已集成",
    allSystemsNominal: "\n✔ 所有系统运行正常 → 正在启动个人组合核心环境...",
    systemsOnline: "系统已联机",
  }
};

interface TerminalLoaderProps {
  onComplete: () => void;
  setProgress: React.Dispatch<React.SetStateAction<number>>;
  themeHex: string;
  isDarkMode?: boolean;
  currentLang?: string;
}

interface LogLine {
  text: string;
  color?: "cyan" | "yellow" | "blue" | "green" | "orange" | "white" | "gray";
  isCommand?: boolean;
}

export default function TerminalLoader({ onComplete, setProgress, themeHex, isDarkMode = true, currentLang = "en" }: TerminalLoaderProps) {
  const [typedCommand, setTypedCommand] = useState("");
  const [step, setStep] = useState(0);
  const [logs, setLogs] = useState<LogLine[]>([]);
  const [showAscii, setShowAscii] = useState(false);
  const [asciiTyped, setAsciiTyped] = useState(false);

  // States for live progress bar scanning
  const [activeDep, setActiveDep] = useState<string | null>(null);
  const [reactProgress, setReactProgress] = useState(0);
  const [threeProgress, setThreeProgress] = useState(0);
  const [gsapProgress, setGsapProgress] = useState(0);
  const [motionProgress, setMotionProgress] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);

  // Keep references stable across high-frequency re-renders (e.g., during active rainbow theme cycling)
  const onCompleteRef = useRef(onComplete);
  const setProgressRef = useRef(setProgress);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    setProgressRef.current = setProgress;
  }, [setProgress]);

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
          setProgressRef.current(5);
        }, 150);
      }
    }, 25);

    return () => clearInterval(typingInterval);
  }, []);

  // Step 2: Sequential System Boot Logs
  useEffect(() => {
    if (step === 0) return;

    const playBootSequence = async () => {
      const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

      // --- ENVIRONMENT CHECKS (Cyan) ---
      await wait(60);
      setLogs((prev) => [
        ...prev,
        { text: "✓ System node verified: v20.11.0", color: "cyan" },
      ]);
      setProgressRef.current(12);

      await wait(50);
      setLogs((prev) => [
        ...prev,
        { text: "✓ Package manager bun verified: v1.0.30", color: "cyan" },
      ]);
      setProgressRef.current(20);

      await wait(50);
      setLogs((prev) => [
        ...prev,
        { text: "✓ Version control git verified: v2.43.0", color: "cyan" },
      ]);
      setProgressRef.current(28);

      // --- DEPS SCAN HEADER ---
      await wait(60);
      setLogs((prev) => [
        ...prev,
        { text: `\n${TERMINAL_LOCALES[currentLang].scanningDeps}`, color: "white" },
      ]);

      // --- ANIMATING BARS ---
      setActiveDep("react");
      setReactProgress(0);
      for (let i = 0; i <= 100; i += 20) {
        setReactProgress(i);
        setProgressRef.current((prev) => Math.min(60, prev + 0.6));
        await wait(12);
      }
      setLogs((prev) => [
        ...prev,
        { text: "  ↳ react             [████████████████████] 100% (v18.2.0)", color: "cyan" },
      ]);

      setActiveDep("three");
      setThreeProgress(0);
      for (let i = 0; i <= 100; i += 20) {
        setThreeProgress(i);
        setProgressRef.current((prev) => Math.min(60, prev + 0.6));
        await wait(12);
      }
      setLogs((prev) => [
        ...prev,
        { text: "  ↳ three.js          [████████████████████] 100% (v0.160.0)", color: "cyan" },
      ]);

      setActiveDep("gsap");
      setGsapProgress(0);
      for (let i = 0; i <= 100; i += 20) {
        setGsapProgress(i);
        setProgressRef.current((prev) => Math.min(60, prev + 0.6));
        await wait(12);
      }
      setLogs((prev) => [
        ...prev,
        { text: "  ↳ gsap              [████████████████████] 100% (v3.12.5)", color: "cyan" },
      ]);

      setActiveDep("motion");
      setMotionProgress(0);
      for (let i = 0; i <= 100; i += 20) {
        setMotionProgress(i);
        setProgressRef.current((prev) => Math.min(60, prev + 0.6));
        await wait(12);
      }
      setLogs((prev) => [
        ...prev,
        { text: "  ↳ motion/react      [████████████████████] 100% (v11.11.17)", color: "cyan" },
      ]);
      setActiveDep(null);

      // --- ASSET VERIFICATION (Yellow) ---
      await wait(60);
      setLogs((prev) => [
        ...prev,
        { text: `\n${TERMINAL_LOCALES[currentLang].assetVerification}`, color: "white" },
      ]);

      await wait(50);
      setLogs((prev) => [
        ...prev,
        { text: TERMINAL_LOCALES[currentLang].verifyingProjects, color: "yellow" },
      ]);
      setProgressRef.current(68);

      await wait(50);
      setLogs((prev) => [
        ...prev,
        { text: TERMINAL_LOCALES[currentLang].validatingLayouts, color: "yellow" },
      ]);
      setProgressRef.current(75);

      await wait(50);
      setLogs((prev) => [
        ...prev,
        { text: TERMINAL_LOCALES[currentLang].preloadingFonts, color: "yellow" },
      ]);
      setProgressRef.current(82);

      // --- PREFLIGHT CHECKS (Blue) ---
      await wait(60);
      setLogs((prev) => [
        ...prev,
        { text: `\n${TERMINAL_LOCALES[currentLang].undertakingNet}`, color: "white" },
      ]);

      await wait(50);
      setLogs((prev) => [
        ...prev,
        { text: TERMINAL_LOCALES[currentLang].sslValid, color: "blue" },
      ]);
      setProgressRef.current(88);

      await wait(50);
      setLogs((prev) => [
        ...prev,
        { text: TERMINAL_LOCALES[currentLang].telemetryActive, color: "blue" },
      ]);
      setProgressRef.current(92);

      await wait(50);
      setLogs((prev) => [
        ...prev,
        { text: TERMINAL_LOCALES[currentLang].apiIntegrated, color: "blue" },
      ]);
      setProgressRef.current(96);

      // --- FINAL SYSTEM NOMINAL (Theme Greenized/Custom color) ---
      await wait(100);
      setLogs((prev) => [
        ...prev,
        { text: TERMINAL_LOCALES[currentLang].allSystemsNominal, color: "green" },
      ]);
      setProgressRef.current(99);

      // Short delay, then transition to full ASCII Name reveal
      await wait(280);
      setShowAscii(true);
    };

    playBootSequence();
  }, [step, currentLang]);

  // Final Action: ASCII typing/holding then completion!
  useEffect(() => {
    if (!showAscii) return;

    const timer = setTimeout(() => {
      setAsciiTyped(true);
      // Wait details before letting curtains open (1.2 seconds highlights the theme)
      setTimeout(() => {
        setProgressRef.current(100);
        onCompleteRef.current();
      }, 1200);
    }, 100);

    return () => clearTimeout(timer);
  }, [showAscii]);

  // Rendering Helper for custom active scanning bar
  const renderProgressBar = (value: number) => {
    const blocksCount = Math.floor(value / 5); // 20 blocks max
    const filled = "█".repeat(blocksCount);
    const empty = " ".repeat(20 - blocksCount);
    return `[${filled}${empty}] ${value}%`;
  };

  return (
    <div className={`fixed inset-0 z-[110] ${isDarkMode ? "bg-zinc-950 text-zinc-300" : "bg-zinc-50 text-zinc-800"} flex flex-col font-mono select-none overflow-hidden`}>
      <AnimatePresence>
        {!showAscii ? (
          <motion.div
            key="console-boot"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className={`w-full h-full flex flex-col ${isDarkMode ? "bg-zinc-950" : "bg-zinc-50"} p-6 md:p-12 select-none absolute inset-0 z-[1]`}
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
              {activeDep === "react" && (
                <div className={`${isDarkMode ? "text-cyan-400" : "text-cyan-600 font-medium"} font-mono`}>
                  {"  ↳ react             " + renderProgressBar(reactProgress)}
                </div>
              )}
              {activeDep === "three" && (
                <div className={`${isDarkMode ? "text-cyan-400" : "text-cyan-600 font-medium"} font-mono`}>
                  {"  ↳ three.js          " + renderProgressBar(threeProgress)}
                </div>
              )}
              {activeDep === "gsap" && (
                <div className={`${isDarkMode ? "text-cyan-400" : "text-cyan-600 font-medium"} font-mono`}>
                  {"  ↳ gsap              " + renderProgressBar(gsapProgress)}
                </div>
              )}
              {activeDep === "motion" && (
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
            transition={{ duration: 0.4, ease: "easeOut" }}
            className={`w-full h-full flex flex-col items-center justify-center text-center space-y-12 font-mono ${isDarkMode ? "bg-zinc-950" : "bg-zinc-50"} px-4 select-none absolute inset-0 z-[2]`}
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

              <div className="space-y-3 mt-4 flex flex-col items-center">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4, duration: 0.5 }}
                  className={`${isDarkMode ? "text-zinc-400" : "text-zinc-650"} font-medium tracking-[0.5em] text-[10px] md:text-xs uppercase`}
                >
                  {TERMINAL_LOCALES[currentLang].systemsOnline}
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
