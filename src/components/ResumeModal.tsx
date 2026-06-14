import React from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { X, Mail, Github, MapPin, Briefcase, GraduationCap, Award, Code } from 'lucide-react';
import { type Experience } from './ExperienceAccordionItem';
import { type Certification } from './CertificationAccordionItem';

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode: boolean;
  experiences: Experience[];
  certifications?: Certification[];
  profileImageUrl?: string;
  translations?: Record<string, string>;
}

export const ResumeModal: React.FC<ResumeModalProps> = ({ 
  isOpen, 
  onClose, 
  isDarkMode, 
  experiences, 
  certifications,
  translations 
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
      
      const intervals = [0, 10, 30, 50, 100, 150, 200, 300, 400, 600, 800, 1000];
      const timers = intervals.map(delay => setTimeout(resetScroll, delay));
      
      return () => {
        timers.forEach(clearTimeout);
      };
    }
  }, [isOpen]);

  if (typeof window === "undefined") return null;

  // Converts standard sentences into ATS-friendly clean bullet points
  const renderATSParagraphAsBullets = (text: string) => {
    const rawPoints = text.split('.').map(p => p.trim()).filter(p => p.length > 0);
    // filter out double spaces or dangling characters
    const points = rawPoints.map(p => {
      // capitalizes first letter of bullet point
      return p.charAt(0).toUpperCase() + p.slice(1);
    });

    return (
      <ul className="list-disc pl-5 mt-2 space-y-2 text-sm leading-relaxed tracking-wide">
        {points.map((point, index) => (
          <li key={index} className={isDarkMode ? 'text-zinc-300' : 'text-zinc-750'}>
            {point}.
          </li>
        ))}
      </ul>
    );
  };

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
            className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-sm print:hidden"
          />

          {/* Modal Panel - Styled as an Elegant Resume Document */}
          <motion.div
            ref={scrollRef}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className={`fixed top-0 right-0 bottom-0 z-[120] w-full max-w-2xl overflow-y-auto border-l shadow-2xl overscroll-contain cv-modal-print-panel ${
              isDarkMode ? 'bg-zinc-950 border-zinc-800 text-zinc-100' : 'bg-white border-zinc-200 text-zinc-900'
            }`}
            data-lenis-prevent
          >
            {/* Header / Controls */}
            <div className={`sticky top-0 z-10 flex items-center justify-between px-6 sm:px-8 py-4 backdrop-blur-md border-b ${
              isDarkMode ? 'bg-zinc-950/80 border-zinc-800/80' : 'bg-white/80 border-zinc-200/80'
            } print:hidden`}>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-mono text-xs uppercase tracking-widest text-zinc-400">
                  {translations?.cvTitle || "ATS-Optimized Resume View"}
                </span>
              </div>
              <button
                onClick={onClose}
                className={`p-1.5 rounded-full transition-colors ${
                  isDarkMode ? 'hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100' : 'hover:bg-zinc-100 text-zinc-500 hover:text-zinc-900'
                }`}
                aria-label="Close resume"
              >
                <X size={18} />
              </button>
            </div>

            {/* ATS document canvas */}
            <div id="print-cv-container" className="px-6 sm:px-8 py-10 space-y-10 print:p-0">
              
              {/* Main ATS Header Block (Standardized, High-Contrast and Centralized) */}
              <div className="text-center space-y-4 border-b pb-8 border-dashed border-zinc-800/30">
                <h1 className="text-3xl sm:text-4xl font-semibold tracking-wide uppercase font-sans">
                  Rafael
                </h1>
                
                <p className={`text-md sm:text-lg font-medium tracking-wide uppercase font-mono ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>
                  {translations?.seniorProductDesigner || "Systems Engineer & Full-Stack Developer"}
                </p>

                {/* Standardized ATS single-line metadata bar */}
                <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs font-mono tracking-wider text-zinc-500 min-w-0 max-w-full">
                  <div className="flex items-center gap-1">
                    <MapPin size={12} className="shrink-0" />
                    <span>{translations?.globalRemote || "Global Remote"}</span>
                  </div>
                  <span className="hidden sm:inline text-zinc-700">|</span>
                  <a href="mailto:imadummy72@gmail.com" className="flex items-center gap-1 hover:text-zinc-300 transition-colors">
                    <Mail size={12} className="shrink-0" />
                    <span>IMADUMMY72@GMAIL.COM</span>
                  </a>
                  <span className="hidden sm:inline text-zinc-700">|</span>
                  <a href="https://github.com/saaikii" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-zinc-300 transition-colors">
                    <Github size={12} className="shrink-0" />
                    <span>github.com/saaikii</span>
                  </a>
                </div>
              </div>

              {/* Professional Summary */}
              <div className="space-y-4">
                <h3 className="font-mono text-xs uppercase tracking-[0.2em] font-semibold text-zinc-400 border-b pb-1.5 border-zinc-800/30">
                  Professional Summary
                </h3>
                <p className={`text-sm leading-relaxed tracking-wide ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>
                  {translations?.portfolioResumeSub || "Specializing in the intersection of systems architecture, technology automation, secure cloud deployment, and robust backend database integration to deliver scalable web applications with outstanding technical performance."}
                </p>
              </div>

              {/* Experience Section */}
              <div className="space-y-6">
                <div className="flex items-center gap-2 border-b pb-1.5 border-zinc-800/30">
                  <Briefcase size={14} className="text-zinc-400" />
                  <h3 className="font-mono text-xs uppercase tracking-[0.2em] font-semibold text-zinc-400">
                    {translations?.professionalExperience || "Professional Experience"}
                  </h3>
                </div>

                <div className="space-y-8">
                  {experiences.map((exp) => (
                    <div key={exp.id} className="space-y-2">
                      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                        <h4 className="text-base font-semibold tracking-tight">
                          {exp.role}
                        </h4>
                        <span className="font-mono text-xs text-zinc-500 whitespace-nowrap">
                          {exp.year}
                        </span>
                      </div>
                      
                      <div className="flex justify-between text-xs font-mono text-zinc-400 italic">
                        <span>{exp.company}</span>
                        <span>{translations?.globalRemote || "Remote"}</span>
                      </div>

                      {/* Convert raw description blocks into perfect machine-friendly bullet list */}
                      {renderATSParagraphAsBullets(exp.description)}

                      {exp.skills && exp.skills.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-2">
                          <span className="text-[10px] font-mono text-zinc-500 mr-1 self-center">Keywords:</span>
                          {exp.skills.map((skill) => (
                            <span 
                              key={skill} 
                              className={`px-1.5 py-0.5 rounded text-[10px] font-mono border ${
                                isDarkMode ? 'bg-zinc-900 border-zinc-800 text-zinc-400' : 'bg-zinc-50 border-zinc-150 text-zinc-600'
                              }`}
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Education Section */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b pb-1.5 border-zinc-800/30">
                  <GraduationCap size={14} className="text-zinc-400" />
                  <h3 className="font-mono text-xs uppercase tracking-[0.2em] font-semibold text-zinc-400">
                    {translations?.education || "Education"}
                  </h3>
                </div>

                <div className="space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                    <h4 className="text-base font-semibold tracking-tight">
                      {translations?.designAndHuman || "B.S. in Information Technology"}
                    </h4>
                    <span className="font-mono text-xs text-zinc-500 whitespace-nowrap">
                      {translations?.exp1_year || "2020 — 2024"}
                    </span>
                  </div>
                  
                  <div className="flex justify-between text-xs font-mono text-zinc-400 italic">
                    <span>{translations?.exp1_company || "Holy Trinity College of General Santos City"}</span>
                    <span>General Santos City, PH</span>
                  </div>
                  
                  <ul className="list-disc pl-5 space-y-1.5 text-sm leading-relaxed tracking-wide">
                    <li className={isDarkMode ? 'text-zinc-300' : 'text-zinc-750'}>
                      Major curriculum covering enterprise computing models, local and cloud network design, multi-paradigm programming, database optimization, and high-performance system architectures.
                    </li>
                  </ul>
                </div>
              </div>

              {/* Technical Certifications */}
              <div className="space-y-6">
                <div className="flex items-center gap-2 border-b pb-1.5 border-zinc-800/30">
                  <Award size={14} className="text-zinc-400" />
                  <h3 className="font-mono text-xs uppercase tracking-[0.2em] font-semibold text-zinc-400">
                    {translations?.achievements || "Professional Certifications"}
                  </h3>
                </div>

                <div className="space-y-6">
                  {certifications && certifications.length > 0 ? (
                    certifications.map((cert) => (
                      <div key={cert.id} className="space-y-1">
                        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                          <h4 className="text-sm font-semibold tracking-tight">
                            {cert.title}
                          </h4>
                          <span className="font-mono text-xs text-zinc-500 whitespace-nowrap uppercase">
                            {cert.code}
                          </span>
                        </div>
                        <div className="text-xs font-mono text-zinc-400 italic">
                          {cert.issuer}
                        </div>
                        {renderATSParagraphAsBullets(cert.desc)}
                      </div>
                    ))
                  ) : (
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <div className="flex justify-between">
                          <h4 className="text-sm font-semibold tracking-tight">TESDA CSS (Computer System Servicing) NC II</h4>
                          <span className="font-mono text-xs text-zinc-500">TESDA-CSS</span>
                        </div>
                        <div className="text-xs font-mono text-zinc-400 italic">TESDA</div>
                        {renderATSParagraphAsBullets("National certificate validating core competencies in setting up computer networks, configuring servers, and maintaining systems hardware.")}
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between">
                          <h4 className="text-sm font-semibold tracking-tight">Cisco Networking Academy Certifications</h4>
                          <span className="font-mono text-xs text-zinc-500">CISCO-NETACAD</span>
                        </div>
                        <div className="text-xs font-mono text-zinc-400 italic">Cisco Networking Academy</div>
                        {renderATSParagraphAsBullets("Completed professional courses including Introduction to Cybersecurity and Exploring Networking with Cisco Packet Tracer, validating core competencies in threat management, Cisco Packet Tracer diagnostics, and device security configuration.")}
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between">
                          <h4 className="text-sm font-semibold tracking-tight">AWS Certified Cloud Practitioner</h4>
                          <span className="font-mono text-xs text-zinc-500">AWS-CP</span>
                        </div>
                        <div className="text-xs font-mono text-zinc-400 italic">Amazon Web Services</div>
                        {renderATSParagraphAsBullets("Comprehensive validation of global AWS Cloud operations, compliance frameworks, key security configurations, and virtualized computing resources.")}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Core Technologies Tag section */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b pb-1.5 border-zinc-800/30">
                  <Code size={14} className="text-zinc-400" />
                  <h3 className="font-mono text-xs uppercase tracking-[0.2em] font-semibold text-zinc-400">
                    Core Technical Competencies
                  </h3>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {["System Architecture", "Cloud Deployments", "Network Security", "Full-Stack engineering", "PostgreSQL / Firebase", "TypeScript", "Linux SysAdmin", "Threat Analysis", "Performance Optimization"].map((skill) => (
                    <span 
                      key={skill} 
                      className={`px-2 py-0.5 rounded text-[10px] font-mono border ${
                        isDarkMode ? 'bg-zinc-900 border-zinc-800 text-zinc-400' : 'bg-zinc-50 border-zinc-200 text-zinc-600'
                      }`}
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Footer */}
              <div className={`pt-8 border-t font-mono text-[10px] uppercase tracking-widest ${isDarkMode ? 'border-zinc-900 text-zinc-600' : 'border-zinc-200 text-zinc-400'} flex justify-between`}>
                <span>© 2026 Rafael</span>
                <span>{translations?.cvFooterText || "Engineered for technical compatibility"}</span>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
};
