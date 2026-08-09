import React from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { X, Download, ExternalLink } from 'lucide-react';
import { type Experience } from './ExperienceAccordionItem';
import { type Certification } from './CertificationAccordionItem';

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode: boolean;
  experiences?: Experience[];
  certifications?: Certification[];
  profileImageUrl?: string;
  translations?: Record<string, string>;
}

export const ResumeModal: React.FC<ResumeModalProps> = ({ 
  isOpen, 
  onClose, 
  isDarkMode
}) => {
  const scrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (isOpen) {
      const resetScroll = () => {
        if (scrollRef.current) {
          scrollRef.current.scrollTop = 0;
        }
      };
      
      resetScroll();
      
      const intervals = [0, 10, 30, 50, 100, 150, 200, 300];
      const timers = intervals.map(delay => setTimeout(resetScroll, delay));
      
      return () => {
        timers.forEach(clearTimeout);
      };
    }
  }, [isOpen]);

  if (typeof window === "undefined") return null;

  const isModalDark = !isDarkMode;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[110] bg-black/80 backdrop-blur-sm"
          />

          {/* Modal Panel - PDF Viewer */}
          <motion.div
            ref={scrollRef}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className={`fixed top-0 right-0 bottom-0 z-[120] w-full max-w-4xl overflow-hidden border-l shadow-2xl overscroll-contain transition-colors duration-300 flex flex-col ${
              isModalDark ? 'bg-zinc-950 border-zinc-800 text-zinc-100' : 'bg-white border-zinc-200 text-zinc-900'
            }`}
            data-lenis-prevent
          >
            {/* Header / Controls */}
            <div className={`sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b shadow-sm ${
              isModalDark ? 'bg-zinc-950/95 border-zinc-800/80' : 'bg-white/95 border-zinc-200/80'
            } backdrop-blur-md`}>
              {/* Left: Title & Indicator */}
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className={`font-mono text-xs uppercase tracking-wider font-semibold ${isModalDark ? 'text-zinc-200' : 'text-zinc-800'}`}>
                  Rafael Abad Resume (PDF)
                </span>
              </div>

              {/* Right: Actions */}
              <div className="flex items-center gap-2">
                <a
                  href="/rafael-resume.pdf"
                  download="Rafael_Abad_Resume.pdf"
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition-colors border ${
                    isModalDark
                      ? 'bg-zinc-900 hover:bg-zinc-800 border-zinc-700 text-zinc-200'
                      : 'bg-zinc-100 hover:bg-zinc-200 border-zinc-300 text-zinc-800'
                  }`}
                  title="Download PDF"
                >
                  <Download size={13} />
                  <span className="hidden sm:inline">Download</span>
                </a>

                <a
                  href="/rafael-resume.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition-colors border ${
                    isModalDark
                      ? 'bg-zinc-900 hover:bg-zinc-800 border-zinc-700 text-zinc-200'
                      : 'bg-zinc-100 hover:bg-zinc-200 border-zinc-300 text-zinc-800'
                  }`}
                  title="Open PDF in new tab"
                >
                  <ExternalLink size={13} />
                  <span className="hidden sm:inline">Open</span>
                </a>

                <button
                  onClick={onClose}
                  className={`p-1.5 rounded-lg transition-colors border ${
                    isModalDark
                      ? 'border-zinc-800 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100'
                      : 'border-zinc-200 hover:bg-zinc-100 text-zinc-500 hover:text-zinc-900'
                  }`}
                  aria-label="Close resume"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Modal Body - PDF Document */}
            <div className="flex-1 w-full h-full p-2 sm:p-4 flex flex-col min-h-0 bg-zinc-950/50">
              <iframe
                src="/rafael-resume.pdf#view=FitH"
                className="w-full h-full flex-1 rounded-xl border border-zinc-800/60 shadow-inner bg-zinc-900"
                title="Rafael Abad Resume PDF"
              />
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
};

