import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus } from 'lucide-react';

export interface Certification {
  id: string;
  code: string;
  title: string;
  issuer: string;
  desc: string;
}

const PreloadImage: React.FC<{
  src: string;
  alt: string;
  className?: string;
  isDarkMode: boolean;
  onError: () => void;
}> = ({ src, alt, className = "", isDarkMode, onError }) => {
  const [loaded, setLoaded] = React.useState(false);

  return (
    <div className={`relative w-full h-full flex items-center justify-center overflow-hidden transition-colors duration-300 ${isDarkMode ? "bg-zinc-950/20" : "bg-zinc-50/20"}`}>
      {/* Elegant shimmer pulse skeleton before loading completes */}
      <AnimatePresence>
        {!loaded && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
            className="absolute inset-0 bg-gradient-to-r from-transparent via-zinc-200/30 to-transparent dark:via-zinc-800/30 bg-[length:200%_100%] animate-pulse pointer-events-none"
          />
        )}
      </AnimatePresence>

      <motion.img
        src={src}
        alt={alt}
        className={className}
        onLoad={() => setLoaded(true)}
        onError={onError}
        initial={{ opacity: 0, scale: 1.08, filter: "blur(8px)" }}
        animate={{ 
          opacity: loaded ? 1 : 0, 
          scale: loaded ? 1 : 1.08,
          filter: loaded ? "blur(0px)" : "blur(8px)"
        }}
        transition={{ 
          opacity: { duration: 0.7, ease: [0.21, 1, 0.36, 1] },
          scale: { duration: 0.8, ease: [0.21, 1, 0.36, 1] },
          filter: { duration: 0.7, ease: [0.21, 1, 0.36, 1] }
        }}
      />
    </div>
  );
};

interface CertificationAccordionItemProps {
  cert: Certification;
  i: number;
  isDarkMode: boolean;
  isOpen: boolean;
  onToggle: () => void;
}

export const CertificationAccordionItem: React.FC<CertificationAccordionItemProps> = ({
  cert,
  i,
  isDarkMode,
  isOpen,
  onToggle
}) => {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [imageErrors, setImageErrors] = React.useState<Record<string, boolean>>({});

  const handleMouseMove = (e: React.MouseEvent) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty("--mouse-x", `${x}px`);
    el.style.setProperty("--mouse-y", `${y}px`);
  };

  const getCertLogo = (code: string) => {
    switch (code) {
      case "TESDA-CSS":
        if (!imageErrors[code]) {
          return (
            <PreloadImage 
              src="/tesda-logo.png" 
              alt="TESDA CSS" 
              className="w-full h-full object-contain scale-[0.88] shrink-0 rounded-lg select-none"
              isDarkMode={isDarkMode}
              onError={() => setImageErrors(prev => ({ ...prev, [code]: true }))}
            />
          );
        }
        return (
          <svg viewBox="0 0 40 40" className="w-10 h-10 shrink-0" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="40" height="40" rx="8" fill={isDarkMode ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.03)"} />
            <rect x="8" y="10" width="24" height="16" rx="2" stroke="currentColor" className="text-zinc-500" strokeWidth="1.5" fill="none" />
            <path d="M14 26H26M20 26V30M16 30H24" stroke="currentColor" className="text-zinc-500" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="28" cy="12" r="4" fill={isDarkMode ? "#27272a" : "#f4f4f5"} stroke="#3b82f6" strokeWidth="1.5" />
          </svg>
        );
      case "CISCO-CTM":
      case "CISCO-IC":
      case "CISCO-PT":
      case "CISCO-NETACAD":
        if (!imageErrors[code]) {
          return (
            <PreloadImage 
              src="/cisco-logo.png" 
              alt="Cisco Networking Academy" 
              className="w-full h-full object-cover scale-[1.15] shrink-0 rounded-lg select-none"
              isDarkMode={isDarkMode}
              onError={() => setImageErrors(prev => ({ ...prev, [code]: true }))}
            />
          );
        }
        return (
          <svg viewBox="0 0 40 40" className="w-10 h-10 shrink-0" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="40" height="40" rx="8" fill={isDarkMode ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.03)"} />
            <g transform="translate(0, 0)">
              <rect x="6" y="16" width="2" height="8" rx="1" fill="#049FD9" />
              <rect x="10" y="12" width="2" height="16" rx="1" fill="#049FD9" />
              <rect x="14" y="9" width="2" height="22" rx="1" fill="#049FD9" />
              <rect x="18" y="14" width="2" height="12" rx="1" fill="#049FD9" />
              <rect x="22" y="14" width="2" height="12" rx="1" fill="#049FD9" />
              <rect x="26" y="9" width="2" height="22" rx="1" fill="#049FD9" />
              <rect x="30" y="12" width="2" height="16" rx="1" fill="#049FD9" />
              <rect x="34" y="16" width="2" height="8" rx="1" fill="#049FD9" />
            </g>
            <path d="M4 31.5H36" stroke="currentColor" className="text-sky-500/30" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        );
      case "AWS-CP":
        return (
          <svg viewBox="0 0 40 40" className="w-10 h-10 shrink-0" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M20 6L32 13L20 20L8 13L20 6Z" fill="#FFA424" fillOpacity="0.15" stroke="#FF9900" strokeWidth="1.5" />
            <path d="M8 13V27L20 34V20L8 13Z" fill="#FF9900" fillOpacity="0.05" stroke="#FF9900" strokeWidth="1.2" />
            <path d="M20 20V34L32 27V13L20 20Z" fill="#FFA424" fillOpacity="0.25" stroke="#FF9900" strokeWidth="1.2" />
            <path d="M13 22C17 25 23 25 27 22" stroke="#FF9900" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M27 22L24.5 23.5M27 22L25.5 19.5" stroke="#FF9900" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );
      case "Google-IT":
        return (
          <svg viewBox="0 0 40 40" className="w-10 h-10 shrink-0" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M31.25 20.3C31.25 19.2 31.15 18.2 30.95 17.2H20V23.1H26.3C26 24.7 25.1 26 23.7 26.9V30.8H28.2C30.85 28.35 32.4 24.7 31.25 20.3Z" fill="#4285F4" />
            <path d="M20 31.8C23.2 31.8 25.9 30.7 27.8 28.8L23.3 25.3C22.1 26.1 20.6 26.6 19 26.6C15.9 26.6 13.3 24.5 12.3 21.6H7.65V25.2C9.65 29.15 13.7 31.8 20 31.8Z" fill="#34A853" />
            <path d="M12.35 21.6C12.1 20.8 11.95 20 11.95 19.1C11.95 18.2 12.1 17.4 12.35 16.6V13H7.65C6.8 14.7 6.35 16.6 6.35 18.6C6.35 20.6 6.8 22.5 7.65 24.2L12.35 21.6Z" fill="#FBBC05" />
            <path d="M20 11.4C21.75 11.4 23.3 12 24.55 13.2L28.9 8.85C26.25 6.4 23 5 19 5C13.2 5 8.1 7.7 5.15 11.8L9.85 15.4C10.85 12.5 13.5 11.4 20 11.4Z" fill="#EA4335" />
          </svg>
        );
      default:
        return null;
    }
  };

  const getSkillTags = (code: string) => {
    switch (code) {
      case "TESDA-CSS":
        return ["Computer Assembly", "OS Configuration", "Network Diagnostics", "Server Setup"];
      case "CISCO-CTM":
        return ["Cybersecurity Governance", "Threat Management", "Risk Assessment", "Network Defense"];
      case "CISCO-IC":
        return ["Cybersecurity Principles", "Threat Defense", "Network Security", "Vulnerability Assessment"];
      case "CISCO-PT":
        return ["Cisco Packet Tracer", "Network Prototyping", "Switching & Routing", "Virtual Lab Diagnostics"];
      case "CISCO-NETACAD":
        return ["Cybersecurity Operations", "Threat Diagnostics", "Cisco Packet Tracer", "Network Prototyping"];
      case "AWS-CP":
        return ["AWS Cloud Practitioner", "IAM Roles & Security", "Data Governance Policy", "Elastic Infrastructures"];
      case "Google-IT":
        return ["Linux Command Line", "System Administration", "IT Diagnosis & Repair", "Active Directory Tools"];
      default:
        return [];
    }
  };

  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.8, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
      onMouseMove={handleMouseMove}
      className={`group flex flex-col py-4 sm:py-5 md:py-8 border-b transition-all duration-700 cursor-pointer overflow-hidden relative ${
        isDarkMode ? 'border-zinc-800' : 'border-zinc-200'
      } ${isOpen && !isDarkMode ? 'bg-zinc-200/50' : ''} ${isOpen && isDarkMode ? 'bg-white/5' : ''}`}
      onClick={onToggle}
    >
      {/* Active state left accent indicator */}
      <div 
        className={`absolute left-0 top-0 bottom-0 w-[4px] transition-transform duration-500 origin-left ${
          isOpen ? 'scale-x-100' : 'scale-x-0'
        } ${isDarkMode ? 'bg-white' : 'bg-zinc-900'}`} 
      />

      {/* Subtle Mouse Follower Highlight - Optimized via CSS Variables to avoid react renders */}
      <div 
        className="absolute inset-0 pointer-events-none z-0 transition-opacity duration-300 opacity-0 group-hover:opacity-100"
        style={{ 
          background: `radial-gradient(400px circle at var(--mouse-x, 0px) var(--mouse-y, 0px), ${
            isDarkMode ? 'rgba(250, 250, 252, 0.07)' : 'rgba(12, 12, 14, 0.12)'
          }, transparent 80%)`
        }}
      />

      {/* Accordion header layout mirroring layout grid sizes */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center w-full relative z-10 px-4 md:px-6">
        <div className="flex flex-col md:flex-row md:items-center gap-3 md:gap-16 w-full">
          {/* Indexing code tag styled identically to Year column */}
          <span className={`w-32 font-mono text-[10px] uppercase tracking-[0.3em] shrink-0 transition-colors duration-500 ${
            isDarkMode ? 'text-zinc-650 group-hover:text-zinc-400' : 'text-zinc-400 group-hover:text-zinc-650'
          }`}>
            CERT {cert.id} // {cert.code}
          </span>
          {/* Large Title mirroring academic sizes */}
          <h3 className={`text-2xl md:text-4xl lg:text-5xl font-light tracking-tighter transition-all duration-700 ease-[0.16,1,0.3,1] ${
            isOpen ? '' : 'group-hover:translate-x-2'
          } ${
            isDarkMode ? 'text-zinc-200 group-hover:text-white' : 'text-zinc-800 group-hover:text-black'
          } ${isOpen ? (isDarkMode ? 'text-white' : 'text-black') : ''}`}>
            {cert.title}
          </h3>
        </div>

        {/* Right side information: Issuer and rotated Plus button */}
        <div className="mt-4 md:mt-0 flex items-center justify-between md:justify-end w-full md:w-auto gap-8">
          <span className={`font-display italic text-xl md:text-3xl transition-all duration-700 ease-[0.16,1,0.3,1] ${
            isOpen ? '' : 'group-hover:-translate-x-2'
          } ${
            isDarkMode ? 'text-zinc-600 group-hover:text-zinc-400' : 'text-zinc-400 group-hover:text-zinc-600'
          } ${isOpen ? (isDarkMode ? 'text-zinc-100' : 'text-zinc-900') : ''}`}>
            {cert.issuer}
          </span>

          <div className={`w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center transition-all duration-700 ease-[0.16,1,0.3,1] shrink-0 ${
            isOpen 
              ? (isDarkMode ? 'bg-white text-black rotate-[225deg]' : 'bg-black text-white rotate-[225deg]') 
              : `opacity-100 translate-x-0 md:opacity-0 md:-translate-x-4 md:group-hover:opacity-100 md:group-hover:translate-x-0 group-hover:scale-110 ${
                  isDarkMode ? 'bg-zinc-800 text-white' : 'bg-zinc-100 text-black'
                }`
          }`}>
            <Plus size={20} />
          </div>
        </div>
      </div>

      {/* Framer motion drawer layout mirroring academic drawer */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="pt-2 md:pt-4 pb-2 md:pb-4 px-4 md:px-6 flex flex-col md:flex-row gap-4 md:gap-16">
              {/* Spacer offset with the active certification logo */}
              <div className="w-32 shrink-0 hidden md:flex items-start">
                <div className="w-12 h-12 md:w-14 md:h-14 rounded-xl flex items-center justify-center border overflow-hidden bg-white border-black border-2">
                  {getCertLogo(cert.code)}
                </div>
              </div>

              {/* Technical Description & Validated Modules list */}
              <div className="flex-1 max-w-3xl flex flex-col gap-4 md:gap-8">
                {/* Mobile Identity Badge */}
                <div className="flex md:hidden items-center gap-4 py-2 border-b border-dashed border-zinc-800/10 dark:border-zinc-100/5">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center border overflow-hidden bg-white border-black border-2">
                    {getCertLogo(cert.code)}
                  </div>
                  <div>
                    <div className="text-[9px] font-mono tracking-widest text-zinc-500 uppercase">CREDENTIAL SYMBOL</div>
                    <div className="text-xs font-mono font-bold text-zinc-400 dark:text-zinc-505">{cert.code}</div>
                  </div>
                </div>

                <p className={`text-lg font-light leading-relaxed ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                  {cert.desc}
                </p>


              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
