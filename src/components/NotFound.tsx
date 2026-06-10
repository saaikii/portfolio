import React from "react";
import { motion } from "motion/react";
import { ArrowLeft, Home } from "lucide-react";

interface NotFoundProps {
  isDarkMode: boolean;
  onReturn: () => void;
  lang: string;
}

export function NotFound({ isDarkMode, onReturn, lang }: NotFoundProps) {
  const titles: Record<string, string> = {
    en: "Page Not Found",
    es: "Página no encontrada",
    fr: "Page Non Trouvée",
    de: "Seite nicht gefunden",
    ja: "ページが見つかりません",
    zh: "页面未找到"
  };

  const descs: Record<string, string> = {
    en: "The page you are looking for doesn't exist or has been moved.",
    es: "La página que busca no existe o ha sido trasladada.",
    fr: "La page que vous recherchez n'existe pas ou a été déplacée.",
    de: "Die gesuchte Seite existiert nicht oder wurde verschoben.",
    ja: "お探しのページは存在しないか、移動された可能性があります。",
    zh: "您访问的页面不存在或已被移至其他位置。"
  };

  const buttonTexts: Record<string, string> = {
    en: "Return Home",
    es: "Volver al inicio",
    fr: "Retour à l'accueil",
    de: "Zurück zur Startseite",
    ja: "ホームに戻る",
    zh: "返回首页"
  };

  const title = titles[lang] || titles.en;
  const desc = descs[lang] || descs.en;
  const buttonText = buttonTexts[lang] || buttonTexts.en;

  return (
    <div 
      className={`min-h-[80vh] flex flex-col items-center justify-center px-6 py-24 text-center select-none ${
        isDarkMode ? "text-zinc-100" : "text-zinc-900"
      }`}
    >
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-md flex flex-col items-center"
      >
        {/* Editorial beautiful 404 typography */}
        <div className="relative mb-8">
          <motion.h1 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.8 }}
            className="text-[120px] sm:text-[150px] font-display italic font-light tracking-tighter leading-none select-none opacity-15"
          >
            404
          </motion.h1>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="font-mono text-xs uppercase tracking-[0.3em] font-bold px-4 py-2 rounded-full border border-current backdrop-blur-sm shadow-xl">
              {title}
            </span>
          </div>
        </div>

        {/* Descriptive humble label */}
        <motion.p 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className={`text-sm sm:text-base mb-12 max-w-sm leading-relaxed ${
            isDarkMode ? "text-zinc-400" : "text-zinc-500"
          }`}
        >
          {desc}
        </motion.p>

        {/* Minimal return home button */}
        <motion.button
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.98 }}
          onClick={onReturn}
          className={`group flex items-center gap-3 px-6 py-3.5 rounded-full border text-sm font-medium tracking-wide transition-all duration-300 shadow-lg cursor-pointer ${
            isDarkMode 
              ? "bg-white text-black border-white hover:bg-zinc-200" 
              : "bg-black text-white border-black hover:bg-zinc-800"
          }`}
        >
          <Home size={16} className="transition-transform group-hover:-translate-y-[1px]" />
          <span>{buttonText}</span>
        </motion.button>
      </motion.div>
    </div>
  );
}
