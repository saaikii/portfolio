import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";

interface NotFoundProps {
  isDarkMode: boolean;
  onReturn: (destination?: string) => void;
  lang?: string;
}

interface TerminalLog {
  text: string;
  type: "system" | "input" | "error" | "success" | "info";
}

export const NotFound = ({ isDarkMode, onReturn, lang = "en" }: NotFoundProps) => {
  const [typedCommand, setTypedCommand] = useState("");
  const [logs, setLogs] = useState<TerminalLog[]>([]);
  const [isMobile, setIsMobile] = useState(false);
  const logsContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Localization for terminal initialization & hints
  const translations: Record<string, any> = {
    en: {
      title: "KERNEL ERROR: ROUTE_NOT_FOUND (404)",
      host: "rafael@portfolio",
      welcome: "SYSTEM ROUTE EXCEPTION DETECTED.",
      welcomeDesc: `The requested path "${window.location.pathname}" could not be mapped by the client router.`,
      promptHint: "Type a command below or click a shortcut to navigate:",
      helpText: "Available target routes and system utilities:",
      cmdHome: "Return to home dashboard",
      cmdAbout: "View profile and biography",
      cmdExp: "Read professional experience history",
      cmdWorks: "Browse portfolio and case studies",
      cmdContact: "Open contact transmission form",
      cmdWhoami: "Display current session identity and profile context",
      cmdClear: "Clear all terminal screen logs",
      cmdHelp: "Display this interactive helper manual list",
      whoamiResult: "User: guest_session | Host: rafael@portfolio | Role: Explorer | Status: Active. Rafael is a full-stack engineer & visual designer developing sublime web architectures.",
      placeholder: "Type command (e.g. /home, /about, whoami, help)...",
      errorCmd: 'Command not found: "{cmd}". Type "help" for valid destinations.'
    },
    es: {
      title: "ERROR DE NÚCLEO: RUTA_NO_ENCONTRADA (404)",
      host: "rafael@portafolio",
      welcome: "EXCEPCIÓN DE RUTA DE SISTEMA DETECTADA.",
      welcomeDesc: `La ruta solicitada "${window.location.pathname}" no pudo ser mapeada por el enrutador del cliente.`,
      promptHint: "Escribe un comando o haz clic en un atajo para navegar:",
      helpText: "Rutas de destino disponibles y utilidades del sistema:",
      cmdHome: "Volver a la página de inicio",
      cmdAbout: "Ver perfil y biografía",
      cmdExp: "Leer historial de experiencia profesional",
      cmdWorks: "Explorar portafolio y proyectos",
      cmdContact: "Abrir formulario de contacto seguro",
      cmdWhoami: "Mostrar la identidad de la sesión actual y contexto del perfil",
      cmdClear: "Limpiar todos los registros de la pantalla del terminal",
      cmdHelp: "Mostrar esta lista de manual de ayuda interactiva",
      whoamiResult: "Usuario: guest_session | Host: rafael@portafolio | Rol: Explorador | Estado: Activo. Rafael es un ingeniero de software y diseñador visual que desarrolla arquitecturas web sublimes.",
      placeholder: "Escribe un comando (ej. /home, /about, whoami, help)...",
      errorCmd: 'Comando no encontrado: "{cmd}". Escribe "help" para destinos válidos.'
    },
    fr: {
      title: "ERREUR KERNEL: CHEMIN_NON_TROUVÉ (404)",
      host: "rafael@portfolio",
      welcome: "EXCEPTION DE ROUTAGE SYSTÈME DÉTECTÉE.",
      welcomeDesc: `Le chemin demandé "${window.location.pathname}" n'a pas pu être résolu par le routeur.`,
      promptHint: "Saisissez une commande ou cliquez sur un raccourci :",
      helpText: "Raccourcis de navigation disponibles et utilitaires système :",
      cmdHome: "Retourner à l'accueil",
      cmdAbout: "Consulter la biographie et le profil",
      cmdExp: "Lire le parcours professionnel",
      cmdWorks: "Explorer le portfolio de projets",
      cmdContact: "Ouvrir le formulaire de contact",
      cmdWhoami: "Afficher l'identité de la session en cours et le profil",
      cmdClear: "Effacer tous les journaux de l'écran du terminal",
      cmdHelp: "Afficher cette liste d'aide interactive",
      whoamiResult: "Utilisateur: guest_session | Hôte: rafael@portfolio | Rôle: Explorateur | Statut: Actif. Rafael est un ingénieur full-stack et designer visuel développant de superbes architectures web.",
      placeholder: "Entrez une commande (ex: /home, /about, whoami, help)...",
      errorCmd: 'Commande introuvable: "{cmd}". Saisissez "help" pour voir les options.'
    },
    de: {
      title: "KERNEL-FEHLER: ROUTE_NICHT_GEFUNDEN (404)",
      host: "rafael@portfolio",
      welcome: "SYSTEM-ROUTEN-AUSNAHME ERKANNT.",
      welcomeDesc: `Der angeforderte Pfad "${window.location.pathname}" konnte vom Router nicht aufgelöst werden.`,
      promptHint: "Geben Sie einen Befehl ein oder klicken Sie auf eine Verknüpfung:",
      helpText: "Verfügbare Zielrouten und Systemprogramme:",
      cmdHome: "Zur Startseite zurückkehren",
      cmdAbout: "Biografie und Profil anzeigen",
      cmdExp: "Beruflichen Werdegang einsehen",
      cmdWorks: "Portfolio und Projekte durchsuchen",
      cmdContact: "Kontaktformular öffnen",
      cmdWhoami: "Identität der aktuellen Sitzung und Profilkontext anzeigen",
      cmdClear: "Alle Terminal-Bildschirmprotokolle löschen",
      cmdHelp: "Diese interaktive Hilfe-Handbuchliste anzeigen",
      whoamiResult: "Benutzer: guest_session | Host: rafael@portfolio | Rolle: Entdecker | Status: Aktiv. Rafael ist ein Full-Stack-Entwickler und visueller Designer, der erstklassige Webarchitekturen entwickelt.",
      placeholder: "Befehl eingeben (z.B. /home, /about, whoami, help)...",
      errorCmd: 'Befehl nicht gefunden: "{cmd}". Geben Sie "help" für gültige Ziele ein.'
    },
    ja: {
      title: "カーネルエラー: ページが見つかりません (404)",
      host: "rafael@portfolio",
      welcome: "システムルート例外が検出されました。",
      welcomeDesc: `要求されたパス "${window.location.pathname}" をクライアントルーターでマップできませんでした。`,
      promptHint: "コマンドを入力するか、ショートカットをクリックして移動してください:",
      helpText: "利用可能な移動先ルートとシステムユーティリティ:",
      cmdHome: "ホーム画面に戻る",
      cmdAbout: "プロフィールと経歴を表示",
      cmdExp: "職歴・経歴を閲覧",
      cmdWorks: "制作実績とプロジェクトを閲覧",
      cmdContact: "コンタクトフォームを開く",
      cmdWhoami: "現在のセッションIDとプロフィールの表示",
      cmdClear: "ターミナル画面のログをクリア",
      cmdHelp: "インタラクティブなヘルプマニュアル一覧を表示",
      whoamiResult: "ユーザー: guest_session | ホスト: rafael@portfolio | ロール: エクスプローラー | ステータス: アクティブ。Rafaelは最高峰のWebアーキテクチャを開発するフルスタックエンジニア & ビジュアルデザイナーです。",
      placeholder: "コマンドを入力してください (例: /home, /about, whoami, help)...",
      errorCmd: 'コマンドが見つかりません: "{cmd}"。「help」と入力すると宛先リストが表示されます。'
    },
    zh: {
      title: "核心错误: 页面未找到 (404)",
      host: "rafael@portfolio",
      welcome: "检测到系统路由异常。",
      welcomeDesc: `客户端路由引擎无法映射请求的路径 "${window.location.pathname}"。`,
      promptHint: "在下方输入命令或点击快捷方式进行导航：",
      helpText: "可用的目标路由与系统工具：",
      cmdHome: "返回主页大厅",
      cmdAbout: "查看个人档案与传记",
      cmdExp: "阅读职业经验历史",
      cmdWorks: "浏览创意作品集与项目",
      cmdContact: "打开安全联系传输表单",
      cmdWhoami: "显示当前会话身份与个人档案上下文",
      cmdClear: "清除所有终端屏幕日志",
      cmdHelp: "显示此交互式帮助手册列表",
      whoamiResult: "用户: guest_session | 主机: rafael@portfolio | 角色: 探索者 | 状态: 激活。Rafael 是一位全栈工程师与视觉设计师，致力于开发卓越的 Web 架构。",
      placeholder: "输入命令 (例如 /home, /about, whoami, help)...",
      errorCmd: '未找到命令: "{cmd}"。输入 "help" 查看可用目标。'
    }
  };

  const t = translations[lang] || translations.en;

  // Initialize logs on mount
  useEffect(() => {
    const initLogs: TerminalLog[] = [
      { text: `[${t.title}]`, type: "error" },
      { text: t.welcome, type: "system" },
      { text: t.welcomeDesc, type: "info" },
      { text: "", type: "system" },
      { text: t.promptHint, type: "system" },
      { text: "  /home         - " + t.cmdHome, type: "info" },
      { text: "  /about        - " + t.cmdAbout, type: "info" },
      { text: "  /experiences  - " + t.cmdExp, type: "info" },
      { text: "  /works        - " + t.cmdWorks, type: "info" },
      { text: "  /contact      - " + t.cmdContact, type: "info" },
      { text: "", type: "system" },
    ];
    setLogs(initLogs);

    const checkDevice = () => {
      const mobileStatus =
        window.innerWidth < 768 ||
        "ontouchstart" in window ||
        navigator.maxTouchPoints > 0 ||
        window.matchMedia("(pointer: coarse)").matches;
      setIsMobile(mobileStatus);
    };
    checkDevice();
    window.addEventListener("resize", checkDevice);
    return () => window.removeEventListener("resize", checkDevice);
  }, [lang]);

  // Auto-scroll logs as they update
  useEffect(() => {
    if (logsContainerRef.current) {
      logsContainerRef.current.scrollTop = logsContainerRef.current.scrollHeight;
    }
  }, [logs]);

  // Autofocus the input on mount/clicks
  useEffect(() => {
    if (!isMobile && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isMobile]);

  const handleContainerClick = () => {
    if (!isMobile && inputRef.current) {
      inputRef.current.focus();
    }
  };

  // Helper to append a system/success/info log message
  const addLog = (text: string, type: TerminalLog["type"] = "system") => {
    setLogs((prev) => [...prev, { text, type }]);
  };

  // Process the command entered
  const executeCommand = (cmd: string) => {
    const trimmed = cmd.trim();
    if (!trimmed) return;

    // Echo the command in output
    setLogs((prev) => [...prev, { text: `${t.host}:~$ ${trimmed}`, type: "input" }]);
    setTypedCommand("");

    // Validate that navigation commands must have a leading "/"
    const lowerTrimmed = trimmed.toLowerCase();
    const isRouteWithoutSlash = ["home", "about", "experiences", "experience", "works", "work", "contact"].includes(lowerTrimmed);

    if (isRouteWithoutSlash) {
      let advice = "";
      if (lang === "es") {
        advice = `¿Quisiste decir "/${trimmed}"? Los comandos de navegación deben comenzar con "/".`;
      } else if (lang === "fr") {
        advice = `Vouliez-vous dire "/${trimmed}" ? Les commandes de navigation doivent commencer par "/".`;
      } else if (lang === "de") {
        advice = `Meinten Sie "/${trimmed}"? Navigationsbefehle müssen mit "/" beginnen.`;
      } else if (lang === "ja") {
        advice = `もしかして「/${trimmed}」ですか？ナビゲーションコマンドは「/」で始まる必要があります。`;
      } else if (lang === "zh") {
        advice = `您是不是要输入 "/${trimmed}"？导航命令必须以 "/" 开头。`;
      } else {
        advice = `Did you mean "/${trimmed}"? Navigation commands must start with "/".`;
      }
      addLog(`Command not found: "${trimmed}". ${advice}`, "error");
      return;
    }

    const normalized = trimmed.toLowerCase().replace(/^\//, ""); // remove leading slash if any

    if (normalized === "home" || normalized === "exit" || normalized === "cd ~" || normalized === "cd /") {
      addLog("Initializing redirect to core home node...", "success");
      setTimeout(() => {
        onReturn("home");
      }, 550);
    } else if (normalized === "about" || normalized === "cd about") {
      addLog("Establishing connection to biographical data base...", "success");
      setTimeout(() => {
        onReturn("about");
      }, 550);
    } else if (normalized === "experiences" || normalized === "experience" || normalized === "cd experiences" || normalized === "cd experience") {
      addLog("Mounting professional experience data systems...", "success");
      setTimeout(() => {
        onReturn("experiences");
      }, 550);
    } else if (normalized === "works" || normalized === "work" || normalized === "cd works" || normalized === "cd work") {
      addLog("Opening interactive portfolio showcase catalog...", "success");
      setTimeout(() => {
        onReturn("works");
      }, 550);
    } else if (normalized === "contact" || normalized === "cd contact") {
      addLog("Spawning secure transmission modal protocol...", "success");
      setTimeout(() => {
        onReturn("contact");
      }, 550);
    } else if (normalized === "clear" || normalized === "cls") {
      setLogs([]);
    } else if (normalized === "whoami") {
      addLog(t.whoamiResult || "User: guest_session | Host: rafael@portfolio", "info");
    } else if (normalized === "help" || normalized === "h" || normalized === "?") {
      const commandsList = [
        { name: "/home", desc: t.cmdHome },
        { name: "/about", desc: t.cmdAbout },
        { name: "/experiences", desc: t.cmdExp },
        { name: "/works", desc: t.cmdWorks },
        { name: "/contact", desc: t.cmdContact },
        { name: "whoami", desc: t.cmdWhoami },
        { name: "clear", desc: t.cmdClear },
        { name: "help", desc: t.cmdHelp }
      ];

      addLog(t.helpText, "system");
      commandsList.forEach((cmd) => {
        // Pad command name to align descriptions beautifully
        const paddedName = cmd.name.padEnd(14, " ");
        addLog(`  ${paddedName} -> ${cmd.desc}`, "info");
      });
    } else {
      const errorMsg = t.errorCmd.replace("{cmd}", trimmed);
      addLog(errorMsg, "error");
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeCommand(typedCommand);
  };

  // Simulate typing a shortcut command smoothly for immersive visual effect
  const handleShortcutClick = (cmd: string) => {
    if (!isMobile) {
      // Elegant typing simulator
      let currentIdx = 0;
      setTypedCommand("");
      const typingTimer = setInterval(() => {
        if (currentIdx < cmd.length) {
          setTypedCommand((prev) => prev + cmd[currentIdx]);
          currentIdx++;
        } else {
          clearInterval(typingTimer);
          setTimeout(() => {
            executeCommand(cmd);
          }, 150);
        }
      }, 35);
    } else {
      // Instant execution on mobile to keep things incredibly responsive and snappy
      executeCommand(cmd);
    }
  };

  return (
    <div 
      className={`min-h-screen w-full relative overflow-hidden flex flex-col items-center justify-center px-4 md:px-8 select-none transition-colors duration-500 ${
        isDarkMode ? "bg-[#09090b] text-zinc-300" : "bg-[#fafafa] text-zinc-800"
      }`}
    >
      {/* Terminal Container */}
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        onClick={handleContainerClick}
        className={`relative z-10 w-full max-w-4xl rounded-xl border backdrop-blur-lg shadow-2xl flex flex-col font-mono overflow-hidden cursor-text ${
          isDarkMode
            ? "bg-zinc-950/85 border-zinc-800/80 shadow-black/60 text-zinc-300"
            : "bg-white/85 border-zinc-200/80 shadow-zinc-200/60 text-zinc-850"
        }`}
      >
        {/* Terminal Title Bar */}
        <div 
          className={`flex flex-col md:flex-row md:items-center justify-between border-b px-5 py-4 gap-2 select-none ${
            isDarkMode ? "border-zinc-900 bg-zinc-950/60" : "border-zinc-200 bg-zinc-50/60"
          }`}
        >
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full animate-pulse bg-red-500" />
            <span className={`text-[10px] md:text-xs font-mono tracking-widest uppercase font-bold ${
              isDarkMode ? "text-zinc-400" : "text-zinc-600"
            }`}>
              {t.title}
            </span>
          </div>

          <div className={`text-[10px] md:text-xs font-mono flex items-center gap-4 ${
            isDarkMode ? "text-zinc-500" : "text-zinc-450"
          }`}>
            <span>HOST: {t.host.split("@")[1] || "portfolio"}</span>
            <span>OS: KERNEL-JS</span>
            <span className="text-red-500 font-bold animate-pulse">STATUS: EXCEPTION</span>
          </div>
        </div>

        {/* Console logs output */}
        <div 
          ref={logsContainerRef}
          className={`flex-1 p-5 max-h-[280px] md:max-h-[380px] min-h-[160px] md:min-h-[260px] overflow-y-auto space-y-2 text-xs md:text-sm leading-relaxed scrollbar-none select-text ${
            isDarkMode 
              ? "selection:bg-zinc-800 selection:text-zinc-100" 
              : "selection:bg-zinc-200 selection:text-zinc-900"
          }`}
        >
          {logs.map((log, index) => {
            let typeColor = "";
            if (log.type === "error") {
              typeColor = isDarkMode ? "text-red-400 font-medium" : "text-red-600 font-medium";
            } else if (log.type === "success") {
              typeColor = "text-emerald-500 font-semibold";
            } else if (log.type === "info") {
              typeColor = isDarkMode ? "text-zinc-450" : "text-zinc-500";
            } else if (log.type === "input") {
              typeColor = isDarkMode ? "text-cyan-400 font-medium" : "text-cyan-600 font-medium";
            } else {
              typeColor = isDarkMode ? "text-zinc-350" : "text-zinc-700";
            }

            return (
              <div key={index} className={`whitespace-pre-wrap ${typeColor}`}>
                {log.text}
              </div>
            );
          })}
        </div>

        {/* Input prompt line */}
        <form 
          onSubmit={handleFormSubmit}
          className={`flex items-center gap-2 px-5 py-4 border-t ${
            isDarkMode ? "bg-zinc-900/40 border-zinc-850" : "bg-zinc-50/40 border-zinc-150"
          }`}
        >
          <span className={`shrink-0 ${isDarkMode ? "text-zinc-550" : "text-zinc-400"}`}>
            {isMobile ? "rafael:~$" : `${t.host}:~$`}
          </span>
          <div className="relative flex-1 flex items-center">
            <input
              ref={inputRef}
              type="text"
              value={typedCommand}
              onChange={(e) => setTypedCommand(e.target.value)}
              placeholder={t.placeholder}
              className={`w-full bg-transparent border-none outline-none focus:ring-0 p-0 text-xs md:text-sm font-mono ${
                isDarkMode ? "text-zinc-100 placeholder-zinc-650" : "text-zinc-900 placeholder-zinc-400"
              }`}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
            />
            {/* Blinking CLI cursor */}
            {typedCommand === "" && !isMobile && (
              <motion.span 
                animate={{ opacity: [1, 0, 1] }}
                transition={{ repeat: Infinity, duration: 1 }}
                className="absolute left-0 w-1.5 h-4 bg-emerald-500/90 pointer-events-none"
              />
            )}
          </div>
        </form>

        {/* Clickable Terminal Action Chips */}
        <div 
          className={`px-5 py-3 border-t text-[10px] md:text-xs flex flex-wrap gap-2 items-center justify-start ${
            isDarkMode ? "bg-zinc-950/90 border-zinc-900 text-zinc-500" : "bg-zinc-50/90 border-zinc-200 text-zinc-500"
          }`}
        >
          <span className="font-sans font-medium uppercase tracking-wider text-[9px] mr-1 opacity-70">
            {isMobile ? "Tap shortcuts:" : "Click shortcuts:"}
          </span>
          {["/home", "/about", "/experiences", "/works", "/contact", "whoami", "clear", "help"].map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => handleShortcutClick(cmd)}
              className={`px-2.5 py-1 rounded border text-[10px] md:text-xs transition-all duration-300 cursor-pointer ${
                isDarkMode 
                  ? "bg-zinc-900/60 border-zinc-800/80 text-zinc-400 hover:bg-zinc-800 hover:border-zinc-700 hover:text-zinc-200" 
                  : "bg-white/60 border-zinc-250 text-zinc-600 hover:bg-zinc-100 hover:border-zinc-350 hover:text-zinc-900"
              }`}
            >
              {cmd}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Decorative prompt instruction underneath */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.5 }}
        transition={{ delay: 0.8 }}
        className="mt-6 text-[11px] font-mono tracking-widest uppercase text-center max-w-xs leading-normal opacity-50"
      >
        [ TYPE COMMAND + ENTER TO RUN ]
      </motion.p>
    </div>
  );
};
