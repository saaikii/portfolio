import React, { useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { X, User } from 'lucide-react';
import { type Experience } from './ExperienceAccordionItem';
import { type Certification } from './CertificationAccordionItem';
import imgProfile from '../assets/profile.jpg';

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
  isDarkMode, 
  profileImageUrl
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      if (scrollRef.current) {
        scrollRef.current.scrollTop = 0;
      }
    }
  }, [isOpen]);

  if (typeof window === "undefined") return null;

  const avatarSrc = profileImageUrl || imgProfile;

  // RULE: When in dark mode, the resume modal is LIGHT paper.
  // When in light mode, the resume modal is DARK paper.
  const isLightModal = isDarkMode;

  // Explicit color palettes without dark: prefix to prevent parent CSS dark overrides
  const theme = isLightModal
    ? {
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
            className="fixed inset-0 z-[120] flex flex-col items-center overflow-y-auto px-2 pt-0 pb-8 sm:px-6 md:px-8 overscroll-contain cursor-pointer"
            data-lenis-prevent
          >
            {/* Resume Document Sheet */}
            <div className="w-full max-w-4xl my-0 pt-0 pb-6 sm:pb-8">
              <div
                id="resume-document"
                onClick={(e) => e.stopPropagation()}
                className={`relative w-full p-4 sm:p-10 md:p-12 rounded-lg sm:rounded-xl border transition-colors duration-200 font-sans cursor-default select-text ${theme.paperBg}`}
              >
                {/* Sticky Top-Right Close Button */}
                <div className="sticky top-2 sm:top-3 z-30 flex justify-end -mt-1 -mr-1 sm:-mt-6 sm:-mr-6 mb-2 sm:mb-0 pointer-events-none">
                  <button
                    id="resume-close-button"
                    type="button"
                    onClick={onClose}
                    aria-label="Close resume"
                    className={`pointer-events-auto p-1.5 sm:p-2 rounded-full border shadow-md backdrop-blur-md transition-all cursor-pointer group flex items-center justify-center ${
                      isLightModal
                        ? 'bg-zinc-100/90 hover:bg-zinc-200 text-zinc-700 hover:text-zinc-900 border-zinc-300 shadow-zinc-300/40'
                        : 'bg-zinc-800/90 hover:bg-zinc-700 text-zinc-300 hover:text-zinc-100 border-zinc-700 shadow-black/40'
                    }`}
                  >
                    <X size={15} className="group-hover:rotate-90 transition-transform duration-200" />
                  </button>
                </div>

                {/* Header Section */}
                <div className={`flex flex-row justify-between items-start gap-3 sm:gap-6 pb-4 sm:pb-5 border-b ${theme.divider}`}>
                  <div className="space-y-1 min-w-0 flex-1">
                    <h1 className={`text-xl sm:text-3xl md:text-4xl font-extrabold tracking-tight ${theme.headingBlue} uppercase font-sans break-words`}>
                      RAFAEL C. ABAD
                    </h1>
                    <h2 className={`text-xs sm:text-lg tracking-wide ${theme.subTitle} uppercase`}>
                      WEB DEVELOPER
                    </h2>
                    
                    <div className={`text-[11px] sm:text-sm ${theme.metaText} pt-1 leading-relaxed flex flex-wrap items-center gap-x-1.5 gap-y-1`}>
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
                    <div className={`w-16 h-20 sm:w-24 sm:h-28 rounded-md sm:rounded-lg border ${theme.photoBorder} overflow-hidden shadow-sm flex items-center justify-center relative`}>
                      <img
                        src={avatarSrc}
                        alt="Rafael C. Abad"
                        className="w-full h-full object-cover z-10 relative"
                        onError={(e) => {
                          (e.currentTarget as HTMLElement).style.display = 'none';
                        }}
                      />
                      <User size={28} className={`${theme.photoPlaceholder} absolute z-0`} />
                    </div>
                  </div>
                </div>

                {/* Main Content Sections */}
                <div className="mt-5 sm:mt-6 space-y-5 sm:space-y-6">
                  
                  {/* OBJECTIVE */}
                  <section>
                    <h3 className={`section-header-print text-xs sm:text-base font-bold tracking-wider ${theme.headingBlue} uppercase border-b-2 ${theme.headerBorder} pb-0.5 sm:pb-1 mb-2 sm:mb-2.5`}>
                      OBJECTIVE
                    </h3>
                    <p className={`text-xs sm:text-sm ${theme.bodyText} leading-relaxed text-left sm:text-justify`}>
                      Dedicated Web Developer with a solid foundation in modern web technologies and a strong passion for creating user-friendly web applications. Possesses hands-on experience in both front-end and back-end development, with a focus on building responsive, high-quality websites that enhance user experience.
                    </p>
                  </section>

                  {/* EDUCATION */}
                  <section>
                    <h3 className={`section-header-print text-xs sm:text-base font-bold tracking-wider ${theme.headingBlue} uppercase border-b-2 ${theme.headerBorder} pb-0.5 sm:pb-1 mb-2 sm:mb-2.5`}>
                      EDUCATION
                    </h3>
                    <div className="space-y-1 text-xs sm:text-sm">
                      <div className={`flex flex-col sm:flex-row sm:justify-between sm:items-baseline ${theme.subTitle}`}>
                        <span className="font-bold">Bachelors of Science in Information Technology</span>
                        <span className="shrink-0 font-normal opacity-90 text-[11px] sm:text-sm">2025 - 2026</span>
                      </div>
                      <div className={`flex flex-col sm:flex-row sm:justify-between sm:items-baseline italic ${theme.metaText}`}>
                        <span>Holy Trinity College</span>
                        <span className="shrink-0 not-italic opacity-90 text-[11px] sm:text-sm">General Santos City</span>
                      </div>
                    </div>
                  </section>

                  {/* PROJECTS */}
                  <section>
                    <h3 className={`section-header-print text-xs sm:text-base font-bold tracking-wider ${theme.headingBlue} uppercase border-b-2 ${theme.headerBorder} pb-0.5 sm:pb-1 mb-2 sm:mb-2.5`}>
                      PROJECTS
                    </h3>
                    <div className="space-y-4 text-xs sm:text-sm">
                      
                      {/* Project 1 */}
                      <div>
                        <div className={`flex flex-col sm:flex-row sm:justify-between sm:items-baseline ${theme.subTitle}`}>
                          <span className="font-bold">CEMCDO Tourism Web</span>
                          <span className="shrink-0 font-normal opacity-90 text-[11px] sm:text-sm">May 2026</span>
                        </div>
                        <div className={`italic ${theme.metaText} mb-1 sm:mb-1.5 text-xs`}>
                          front-end developer
                        </div>
                        <ul className={`list-disc pl-4 sm:pl-5 space-y-1 sm:space-y-1.5 ${theme.bodyText} ${theme.bulletDot} leading-relaxed`}>
                          <li>Engineered a mobile-responsive tourism platform utilizing Laravel, enhancing user accessibility across devices.</li>
                          <li>Showcased local tourist spots, accommodations, food options, and events through an interactive map, driving visitor engagement.</li>
                          <li>Streamlined administrative content updates which improved media delivery speeds by ~20%.</li>
                        </ul>
                      </div>

                      {/* Project 2 */}
                      <div>
                        <div className={`flex flex-col sm:flex-row sm:justify-between sm:items-baseline ${theme.subTitle}`}>
                          <span className="font-bold">GenSantos Web Redesign</span>
                          <span className="shrink-0 font-normal opacity-90 text-[11px] sm:text-sm">Mar 2026</span>
                        </div>
                        <div className={`italic ${theme.metaText} mb-1 sm:mb-1.5 text-xs`}>
                          front-end developer
                        </div>
                        <ul className={`list-disc pl-4 sm:pl-5 space-y-1 sm:space-y-1.5 ${theme.bodyText} ${theme.bulletDot} leading-relaxed`}>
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
                        <div className={`italic ${theme.metaText} mb-1 sm:mb-1.5 text-xs`}>
                          front-end & back-end developer
                        </div>
                        <ul className={`list-disc pl-4 sm:pl-5 space-y-1 sm:space-y-1.5 ${theme.bodyText} ${theme.bulletDot} leading-relaxed`}>
                          <li>Developed a full-stack clinical tracking web application using Python (Django) and MySQL, enhancing patient intake and medical assessment workflows.</li>
                          <li>Managed multi-dose rabies vaccine schedules to ensure patient dose compliance and prevent missed vaccinations.</li>
                          <li>Improved data management efficiency which led to a ~30% reduction in appointment scheduling errors.</li>
                        </ul>
                      </div>

                    </div>
                  </section>

                  {/* CERTIFICATIONS & LICENSES */}
                  <section>
                    <h3 className={`section-header-print text-xs sm:text-base font-bold tracking-wider ${theme.headingBlue} uppercase border-b-2 ${theme.headerBorder} pb-0.5 sm:pb-1 mb-2 sm:mb-2.5`}>
                      CERTIFICATIONS & LICENSES
                    </h3>
                    <ul className={`list-disc pl-4 sm:pl-5 space-y-1 ${theme.bodyText} ${theme.bulletDot} text-xs sm:text-sm`}>
                      <li>TESDA CSS NC II</li>
                      <li>CISCO - Cyber Threat Management</li>
                      <li>CISCO - Introduction to Cybersecurity</li>
                      <li>CISCO - Exploring Networking with Cisco Packet Tracer</li>
                    </ul>
                  </section>

                  {/* SKILLS */}
                  <section>
                    <h3 className={`section-header-print text-xs sm:text-base font-bold tracking-wider ${theme.headingBlue} uppercase border-b-2 ${theme.headerBorder} pb-0.5 sm:pb-1 mb-2 sm:mb-2.5`}>
                      SKILLS
                    </h3>
                    <ul className={`list-disc pl-4 sm:pl-5 space-y-1 ${theme.bodyText} ${theme.bulletDot} text-xs sm:text-sm`}>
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
