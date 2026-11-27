import React, { useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { X, User } from 'lucide-react';
import { type Experience } from './ExperienceAccordionItem';
import { type Certification } from './CertificationAccordionItem';
import { PixelCornerBrackets } from './PixelCornerBrackets';
import imgProfile from '../assets/profile.jpg';

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode: boolean;
  isBloodMoonActive?: boolean;
  accentHex?: string;
  experiences?: Experience[];
  certifications?: Certification[];
  profileImageUrl?: string;
  translations?: Record<string, string>;
}

export const ResumeModal: React.FC<ResumeModalProps> = ({ 
  isOpen, 
  onClose, 
  isDarkMode,
  isBloodMoonActive = false,
  accentHex,
  profileImageUrl
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      if (scrollRef.current) {
        scrollRef.current.scrollTop = 0;
      }
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (typeof window === "undefined") return null;

  const avatarSrc = profileImageUrl || imgProfile;

  // RULE: When in dark mode, the resume modal is LIGHT paper.
  // When in light mode, the resume modal is DARK paper.
  const isLightModal = isDarkMode;

  // Explicit color palettes without dark: prefix to prevent parent CSS dark overrides
  const theme = isLightModal
    ? isBloodMoonActive
      ? {
          paperBg: 'bg-[#fffafa] text-zinc-900 border-red-300 shadow-2xl',
          headingBlue: 'text-[#b91c1c]',
          headerBorder: 'border-[#b91c1c]',
          titleText: 'text-zinc-900',
          subTitle: 'text-zinc-900 font-bold',
          metaText: 'text-zinc-700',
          bodyText: 'text-zinc-800',
          bulletDot: 'marker:text-red-700',
          divider: 'border-red-200',
          photoBorder: 'border-red-600 bg-red-50',
          photoPlaceholder: 'text-red-400',
          linkColor: 'text-zinc-800 hover:text-red-700',
        }
      : {
          paperBg: 'bg-white text-zinc-900 border-zinc-200 shadow-2xl',
          headingBlue: 'text-[#1e56a0]',
          headerBorder: 'border-[#1e56a0]',
          titleText: 'text-zinc-900',
          subTitle: 'text-zinc-900 font-bold',
          metaText: 'text-zinc-700',
          bodyText: 'text-zinc-800',
          bulletDot: 'marker:text-zinc-600',
          divider: 'border-zinc-300',
          photoBorder: 'border-zinc-300 bg-zinc-100',
          photoPlaceholder: 'text-zinc-400',
          linkColor: 'text-zinc-800 hover:text-blue-600',
        }
    : {
        paperBg: 'bg-zinc-950 text-zinc-100 border-zinc-800 shadow-2xl',
        headingBlue: 'text-blue-400',
        headerBorder: 'border-blue-400',
        titleText: 'text-zinc-100',
        subTitle: 'text-zinc-100 font-bold',
        metaText: 'text-zinc-300',
        bodyText: 'text-zinc-200',
        bulletDot: 'marker:text-zinc-400',
        divider: 'border-zinc-800',
        photoBorder: 'border-zinc-700 bg-zinc-900',
        photoPlaceholder: 'text-zinc-500',
        linkColor: 'text-zinc-200 hover:text-blue-400',
      };

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Print specific stylesheet */}
          <style>{`
            @media print {
              body * {
                visibility: hidden !important;
              }
              #resume-modal-backdrop, #resume-close-button {
                display: none !important;
              }
              #resume-document, #resume-document * {
                visibility: visible !important;
              }
              #resume-document {
                position: absolute !important;
                left: 0 !important;
                top: 0 !important;
                width: 100% !important;
                max-width: 100% !important;
                margin: 0 !important;
                padding: 1.5cm !important;
                box-shadow: none !important;
                border: none !important;
                background: white !important;
                color: black !important;
              }
              .section-header-print {
                color: #1e56a0 !important;
                border-bottom-color: #1e56a0 !important;
              }
            }
          `}</style>

          {/* Backdrop overlay */}
          <motion.div
            id="resume-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[110] bg-black/65 cursor-pointer"
          />

          {/* Modal Content Scroll Container */}
          <motion.div
            ref={scrollRef}
            initial={{ opacity: 0, scale: 0.96, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 15 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onClick={onClose}
            className="fixed inset-0 z-[120] flex flex-col items-center overflow-y-auto px-2 pt-0 pb-8 sm:px-6 md:px-8 md:py-4 md:justify-center overscroll-contain cursor-pointer [&::-webkit-scrollbar]:hidden [scrollbar-width:none] [-ms-overflow-style:none]"
            data-lenis-prevent
          >
            {/* Resume Document Sheet */}
            <div className="relative w-full max-w-3xl lg:max-w-4xl my-0 md:my-auto pt-0 pb-6 sm:pb-8 md:pb-0">
              {/* Desktop "CLICK ANYWHERE TO CLOSE" vertical text indicator next to document edge */}
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ delay: 0.15, duration: 0.3 }}
                className="hidden md:flex absolute left-full ml-3 lg:ml-5 xl:ml-6 top-1/2 -translate-y-1/2 z-30 flex-col items-center select-none pointer-events-none"
              >
                <div className="flex flex-col items-center text-sm md:text-base lg:text-lg font-mono tracking-widest text-white/90 uppercase font-extrabold leading-none drop-shadow-lg">
                  {"CLICK ANYWHERE TO CLOSE".split("").map((char, index) =>
                    char === " " ? (
                      <span key={index} className="h-3.5 lg:h-5" />
                    ) : (
                      <span key={index} className="py-[2px] lg:py-[2.5px] leading-tight">
                        {char}
                      </span>
                    )
                  )}
                </div>
              </motion.div>

              <div
                id="resume-document"
                onClick={(e) => e.stopPropagation()}
                className={`relative w-full p-4 sm:p-8 md:p-6 lg:p-8 xl:p-10 rounded-none border-2 transition-colors duration-200 font-sans cursor-default select-text ${theme.paperBg}`}
                style={{
                  boxShadow: isLightModal ? '6px 6px 0 0 #09090b' : '6px 6px 0 0 #000000',
                }}
              >
                <PixelCornerBrackets
                  isDarkMode={!isLightModal}
                  accentHex={accentHex}
                  size="lg"
                  interactive={false}
                  active={true}
                  insetClass="inset-1.5 sm:inset-2.5"
                  zIndexClass="z-20"
                  className="print:hidden"
                />
                {/* Sticky Top-Right Close Button (Mobile Only) */}
                <div className="sticky top-2 sm:top-3 z-30 md:hidden flex justify-end -mt-1 -mr-1 sm:-mt-4 sm:-mr-4 mb-2 sm:mb-0 pointer-events-none">
                  <button
                    id="resume-close-button"
                    type="button"
                    onClick={onClose}
                    aria-label="Close resume"
                    className={`pointer-events-auto p-1.5 rounded-none border-2 transition-all cursor-pointer group flex items-center justify-center ${
                      isLightModal
                        ? 'bg-zinc-100 hover:bg-zinc-200 text-zinc-800 hover:text-zinc-950 border-zinc-800 shadow-[2px_2px_0_0_#18181b]'
                        : isBloodMoonActive
                          ? 'bg-[#1b0509] hover:bg-red-950 text-red-100 hover:text-white border-red-600 shadow-[2px_2px_0_0_#7f1d1d]'
                          : 'bg-zinc-900 hover:bg-zinc-800 text-zinc-200 hover:text-white border-zinc-600 shadow-[2px_2px_0_0_#000000]'
                    }`}
                  >
                    <X size={14} className="group-hover:rotate-90 transition-transform duration-200" />
                  </button>
                </div>

                {/* Header Section */}
                <div className={`flex flex-row justify-between items-start gap-3 sm:gap-6 pb-3 sm:pb-4 md:pb-3 lg:pb-4 border-b ${theme.divider}`}>
                  <div className="space-y-0.5 sm:space-y-1 min-w-0 flex-1">
                    <h1 className={`text-xl sm:text-2xl md:text-2xl lg:text-3xl font-extrabold tracking-tight ${theme.headingBlue} uppercase font-sans break-words`}>
                      RAFAEL C. ABAD
                    </h1>
                    <h2 className={`text-xs sm:text-sm md:text-xs lg:text-sm tracking-wide ${theme.subTitle} uppercase`}>
                      WEB DEVELOPER
                    </h2>
                    
                    <div className={`text-[11px] sm:text-xs md:text-[11px] lg:text-xs ${theme.metaText} pt-1 leading-normal sm:leading-relaxed flex flex-wrap items-center gap-x-1.5 gap-y-0.5`}>
                      <span className="whitespace-nowrap">General Santos City</span>
                      <span className="hidden sm:inline opacity-50">|</span>
                      <a href="tel:+639762392266" className={`transition-colors whitespace-nowrap ${theme.linkColor}`}>
                        +63 976 239 2266
                      </a>
                      <span className="hidden sm:inline opacity-50">|</span>
                      <a href="mailto:abadrafael13@gmail.com" className={`transition-colors whitespace-nowrap ${theme.linkColor}`}>
                        abadrafael13@gmail.com
                      </a>
                      <span className="hidden sm:inline opacity-50">|</span>
                      <a 
                        href="https://rafaelworks.vercel.app/" 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className={`transition-colors break-all ${theme.linkColor}`}
                      >
                        https://rafaelworks.vercel.app/
                      </a>
                    </div>
                  </div>

                  {/* Profile Photo - Top Right */}
                  <div className="shrink-0 self-start">
                    <div className={`w-14 h-18 sm:w-20 sm:h-24 md:w-16 md:h-20 lg:w-20 lg:h-24 rounded-none border-2 ${theme.photoBorder} overflow-hidden shadow-[2px_2px_0_0_rgba(0,0,0,0.45)] flex items-center justify-center relative`}>
                      <PixelCornerBrackets
                        isDarkMode={!isLightModal}
                        accentHex={accentHex}
                        size="sm"
                        interactive={false}
                        active={true}
                        insetClass="inset-1"
                        zIndexClass="z-20"
                        className="print:hidden"
                      />
                      <img
                        src={avatarSrc}
                        alt="Rafael C. Abad"
                        className="w-full h-full object-cover z-10 relative"
                        style={{ imageRendering: 'pixelated' }}
                        onError={(e) => {
                          (e.currentTarget as HTMLElement).style.display = 'none';
                        }}
                      />
                      <User size={24} className={`${theme.photoPlaceholder} absolute z-0`} />
                    </div>
                  </div>
                </div>

                {/* Main Content Sections */}
                <div className="mt-3 sm:mt-4 md:mt-3 lg:mt-4 space-y-3 sm:space-y-4 md:space-y-2.5 lg:space-y-3.5">
                  
                  {/* OBJECTIVE */}
                  <section>
                    <h3 className={`section-header-print text-xs sm:text-sm md:text-xs lg:text-sm font-bold tracking-wider ${theme.headingBlue} uppercase border-b-2 ${theme.headerBorder} pb-0.5 mb-1 sm:mb-1.5 md:mb-1 lg:mb-1.5`}>
                      OBJECTIVE
                    </h3>
                    <p className={`text-xs sm:text-sm md:text-[11px] lg:text-xs ${theme.bodyText} leading-normal sm:leading-relaxed text-left sm:text-justify`}>
                      Dedicated Web Developer with a solid foundation in modern web technologies and a strong passion for creating user-friendly web applications. Possesses hands-on experience in both front-end and back-end development, with a focus on building responsive, high-quality websites that enhance user experience.
                    </p>
                  </section>

                  {/* EDUCATION */}
                  <section>
                    <h3 className={`section-header-print text-xs sm:text-sm md:text-xs lg:text-sm font-bold tracking-wider ${theme.headingBlue} uppercase border-b-2 ${theme.headerBorder} pb-0.5 mb-1 sm:mb-1.5 md:mb-1 lg:mb-1.5`}>
                      EDUCATION
                    </h3>
                    <div className="space-y-0.5 text-xs sm:text-sm md:text-[11px] lg:text-xs">
                      <div className={`flex flex-col sm:flex-row sm:justify-between sm:items-baseline ${theme.subTitle}`}>
                        <span className="font-bold">Bachelors of Science in Information Technology</span>
                        <span className="shrink-0 font-normal opacity-90 text-[11px] sm:text-xs">2025 - 2026</span>
                      </div>
                      <div className={`flex flex-col sm:flex-row sm:justify-between sm:items-baseline italic ${theme.metaText}`}>
                        <span>Holy Trinity College</span>
                        <span className="shrink-0 not-italic opacity-90 text-[11px] sm:text-xs">General Santos City</span>
                      </div>
                    </div>
                  </section>

                  {/* PROJECTS */}
                  <section>
                    <h3 className={`section-header-print text-xs sm:text-sm md:text-xs lg:text-sm font-bold tracking-wider ${theme.headingBlue} uppercase border-b-2 ${theme.headerBorder} pb-0.5 mb-1 sm:mb-1.5 md:mb-1 lg:mb-1.5`}>
                      PROJECTS
                    </h3>
                    <div className="space-y-2.5 sm:space-y-3.5 md:space-y-2 lg:space-y-2.5 text-xs sm:text-sm md:text-[11px] lg:text-xs">
                      
                      {/* Project 1 */}
                      <div>
                        <div className={`flex flex-col sm:flex-row sm:justify-between sm:items-baseline ${theme.subTitle}`}>
                          <span className="font-bold">CEMCDO Tourism Web</span>
                          <span className="shrink-0 font-normal opacity-90 text-[11px] sm:text-xs">May 2026</span>
                        </div>
                        <div className={`italic ${theme.metaText} mb-0.5 sm:mb-1 text-[11px] sm:text-xs`}>
                          front-end developer
                        </div>
                        <ul className={`list-disc pl-4 sm:pl-5 space-y-0.5 sm:space-y-1 ${theme.bodyText} ${theme.bulletDot} leading-normal sm:leading-relaxed`}>
                          <li>Engineered a mobile-responsive tourism platform utilizing Laravel, enhancing user accessibility across devices.</li>
                          <li>Showcased local tourist spots, accommodations, food options, and events through an interactive map, driving visitor engagement.</li>
                          <li>Streamlined administrative content updates which improved media delivery speeds by ~20%.</li>
                        </ul>
                      </div>

                      {/* Project 2 */}
                      <div>
                        <div className={`flex flex-col sm:flex-row sm:justify-between sm:items-baseline ${theme.subTitle}`}>
                          <span className="font-bold">GenSantos Web Redesign</span>
                          <span className="shrink-0 font-normal opacity-90 text-[11px] sm:text-xs">Mar 2026</span>
                        </div>
                        <div className={`italic ${theme.metaText} mb-0.5 sm:mb-1 text-[11px] sm:text-xs`}>
                          front-end developer
                        </div>
                        <ul className={`list-disc pl-4 sm:pl-5 space-y-0.5 sm:space-y-1 ${theme.bodyText} ${theme.bulletDot} leading-normal sm:leading-relaxed`}>
                          <li>Revamped the portal's user experience by designing dynamic navigation bars and interactive city department directories.</li>
                          <li>Implemented the approved design into the website builder to facilitate easier future updates and maintenance.</li>
                          <li>Delivered a modern, responsive interface that reduced the average access time to municipal services by ~25%.</li>
                        </ul>
                      </div>

                      {/* Project 3 */}
                      <div>
                        <div className={`flex flex-col sm:flex-row sm:justify-between sm:items-baseline ${theme.subTitle}`}>
                          <span className="font-bold">ABTC Capstone Project</span>
                        </div>
                        <div className={`italic ${theme.metaText} mb-0.5 sm:mb-1 text-[11px] sm:text-xs`}>
                          front-end & back-end developer
                        </div>
                        <ul className={`list-disc pl-4 sm:pl-5 space-y-0.5 sm:space-y-1 ${theme.bodyText} ${theme.bulletDot} leading-normal sm:leading-relaxed`}>
                          <li>Developed a full-stack clinical tracking web application using Python (Django) and MySQL, enhancing patient intake and medical assessment workflows.</li>
                          <li>Managed multi-dose rabies vaccine schedules to ensure patient dose compliance and prevent missed vaccinations.</li>
                          <li>Improved data management efficiency which led to a ~30% reduction in appointment scheduling errors.</li>
                        </ul>
                      </div>

                    </div>
                  </section>

                  {/* CERTIFICATIONS & LICENSES */}
                  <section>
                    <h3 className={`section-header-print text-xs sm:text-sm md:text-xs lg:text-sm font-bold tracking-wider ${theme.headingBlue} uppercase border-b-2 ${theme.headerBorder} pb-0.5 mb-1 sm:mb-1.5 md:mb-1 lg:mb-1.5`}>
                      CERTIFICATIONS & LICENSES
                    </h3>
                    <ul className={`list-disc pl-4 sm:pl-5 space-y-0.5 sm:space-y-1 ${theme.bodyText} ${theme.bulletDot} text-xs sm:text-sm md:text-[11px] lg:text-xs`}>
                      <li>TESDA CSS NC II</li>
                      <li>CISCO - Cyber Threat Management</li>
                      <li>CISCO - Introduction to Cybersecurity</li>
                      <li>CISCO - Exploring Networking with Cisco Packet Tracer</li>
                    </ul>
                  </section>

                  {/* SKILLS */}
                  <section>
                    <h3 className={`section-header-print text-xs sm:text-sm md:text-xs lg:text-sm font-bold tracking-wider ${theme.headingBlue} uppercase border-b-2 ${theme.headerBorder} pb-0.5 mb-1 sm:mb-1.5 md:mb-1 lg:mb-1.5`}>
                      SKILLS
                    </h3>
                    <ul className={`list-disc pl-4 sm:pl-5 space-y-0.5 sm:space-y-1 ${theme.bodyText} ${theme.bulletDot} text-xs sm:text-sm md:text-[11px] lg:text-xs`}>
                      <li>PHP; Laravel; React; Git; Github; Front-end development; Adaptability</li>
                    </ul>
                  </section>

                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
};
