import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { X, Download, ExternalLink, FileText, Loader2, ZoomIn, ZoomOut, RotateCw } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import { type Experience } from './ExperienceAccordionItem';
import { type Certification } from './CertificationAccordionItem';

// Set worker source for pdfjs-dist using worker version
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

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
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [scale, setScale] = useState<number>(1.2);
  const pdfDocRef = useRef<pdfjsLib.PDFDocumentProxy | null>(null);

  const rawPdfUrl = "/rafael-resume.pdf";

  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    setLoading(true);
    setError(null);

    const loadPdf = async () => {
      try {
        const loadingTask = pdfjsLib.getDocument({ url: rawPdfUrl });
        const pdf = await loadingTask.promise;
        if (!isMounted) return;

        pdfDocRef.current = pdf;
        setNumPages(pdf.numPages);
        setLoading(false);
      } catch (err: any) {
        console.error("Error loading PDF via pdf.js:", err);
        if (isMounted) {
          setError(err?.message || "Failed to parse PDF document");
          setLoading(false);
        }
      }
    };

    loadPdf();

    return () => {
      isMounted = false;
    };
  }, [isOpen]);

  // Render pages when doc or scale changes
  useEffect(() => {
    if (!isOpen || !pdfDocRef.current || loading || numPages === 0) return;

    let isMounted = true;
    const renderPages = async () => {
      const container = containerRef.current;
      if (!container) return;

      container.innerHTML = ""; // Clear canvas elements

      for (let pageNum = 1; pageNum <= numPages; pageNum++) {
        if (!isMounted) break;

        try {
          const page = await pdfDocRef.current!.getPage(pageNum);
          const viewport = page.getViewport({ scale });

          const canvas = document.createElement("canvas");
          canvas.className = "max-w-full rounded-lg shadow-xl mb-6 bg-white transition-transform duration-200";
          
          const outputScale = window.devicePixelRatio || 1;
          canvas.width = Math.floor(viewport.width * outputScale);
          canvas.height = Math.floor(viewport.height * outputScale);
          canvas.style.width = `${Math.floor(viewport.width)}px`;
          canvas.style.height = `${Math.floor(viewport.height)}px`;

          const context = canvas.getContext("2d");
          if (context) {
            context.scale(outputScale, outputScale);

            const renderContext = {
              canvasContext: context,
              viewport: viewport,
            };

            await page.render(renderContext).promise;
            if (isMounted && container) {
              container.appendChild(canvas);
            }
          }
        } catch (renderErr) {
          console.error(`Error rendering PDF page ${pageNum}:`, renderErr);
        }
      }
    };

    renderPages();

    return () => {
      isMounted = false;
    };
  }, [isOpen, loading, numPages, scale]);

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
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className={`fixed top-0 right-0 bottom-0 z-[120] w-full max-w-4xl overflow-hidden border-l shadow-2xl transition-colors duration-300 flex flex-col ${
              isModalDark ? 'bg-zinc-950 border-zinc-800 text-zinc-100' : 'bg-white border-zinc-200 text-zinc-900'
            }`}
            data-lenis-prevent
          >
            {/* Header / Controls */}
            <div className={`sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b shadow-sm ${
              isModalDark ? 'bg-zinc-950/95 border-zinc-800/80' : 'bg-white/95 border-zinc-200/80'
            } backdrop-blur-md`}>
              {/* Left: Title & Page Count */}
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className={`font-mono text-xs uppercase tracking-wider font-semibold ${isModalDark ? 'text-zinc-200' : 'text-zinc-800'}`}>
                  Rafael Abad Resume {numPages > 0 && `(${numPages} ${numPages === 1 ? 'Page' : 'Pages'})`}
                </span>
              </div>

              {/* Right: Actions & Zoom */}
              <div className="flex items-center gap-2">
                {!loading && !error && (
                  <div className="flex items-center gap-1 mr-2 px-1 py-0.5 rounded-lg border border-zinc-800 bg-zinc-900/60">
                    <button
                      onClick={() => setScale((s) => Math.max(0.6, s - 0.2))}
                      className="p-1 hover:bg-zinc-800 rounded text-zinc-400 hover:text-zinc-200 transition-colors"
                      title="Zoom Out"
                    >
                      <ZoomOut size={13} />
                    </button>
                    <span className="text-[10px] font-mono px-1 text-zinc-400">
                      {Math.round(scale * 100)}%
                    </span>
                    <button
                      onClick={() => setScale((s) => Math.min(2.0, s + 0.2))}
                      className="p-1 hover:bg-zinc-800 rounded text-zinc-400 hover:text-zinc-200 transition-colors"
                      title="Zoom In"
                    >
                      <ZoomIn size={13} />
                    </button>
                  </div>
                )}

                <a
                  href={rawPdfUrl}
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
                  href={rawPdfUrl}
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

            {/* Modal Body - Canvas Render / Fallback */}
            <div className="flex-1 w-full h-full p-4 overflow-y-auto flex flex-col items-center bg-zinc-950/80 scrollbar-thin">
              {loading && (
                <div className="flex flex-col items-center justify-center my-auto py-16 space-y-3">
                  <Loader2 size={32} className="animate-spin text-emerald-500" />
                  <p className="text-xs font-mono text-zinc-400">Rendering Resume PDF...</p>
                </div>
              )}

              {error && (
                <div className="flex flex-col items-center justify-center my-auto p-8 text-center space-y-4 max-w-md bg-zinc-900/90 rounded-2xl border border-zinc-800">
                  <FileText size={44} className="text-amber-500" />
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-zinc-100">Resume PDF Document</p>
                    <p className="text-xs text-zinc-400">
                      Direct viewing is ready. You can open or download the file directly.
                    </p>
                  </div>
                  <div className="flex gap-3 pt-2">
                    <a
                      href={rawPdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-medium flex items-center gap-1.5 transition-colors"
                    >
                      <ExternalLink size={14} /> View Document
                    </a>
                    <a
                      href={rawPdfUrl}
                      download="Rafael_Abad_Resume.pdf"
                      className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-mono font-medium flex items-center gap-1.5 transition-colors"
                    >
                      <Download size={14} /> Download
                    </a>
                  </div>
                </div>
              )}

              <div ref={containerRef} className="flex flex-col items-center w-full" />
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
};

