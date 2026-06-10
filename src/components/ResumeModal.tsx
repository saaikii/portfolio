import React from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { X, Download, Mail, Github, MapPin, Briefcase, GraduationCap, Award } from 'lucide-react';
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
  profileImageUrl, 
  translations 
}) => {
  const handlePrint = () => {
    window.print();
  };

  if (typeof window === "undefined") return null;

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

          {/* Modal Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className={`fixed top-0 right-0 bottom-0 z-[120] w-full max-w-2xl overflow-y-auto border-l shadow-2xl overscroll-behavior-contain cv-modal-print-panel ${
              isDarkMode ? 'bg-zinc-950 border-zinc-800 text-zinc-100' : 'bg-white border-zinc-200 text-zinc-900'
            }`}
            data-lenis-prevent
          >
            {/* Header / Controls */}
            <div className={`sticky top-0 z-10 flex items-center justify-between px-4 sm:px-8 py-4 sm:py-6 backdrop-blur-md border-b ${
              isDarkMode ? 'bg-zinc-950/80 border-zinc-800' : 'bg-white/80 border-zinc-200'
            } print:hidden`}>
              <h2 className="font-display italic text-xl sm:text-2xl font-light tracking-tight">
                {translations?.cvTitle || "Curriculum Vitae"}
              </h2>
              <div className="flex items-center gap-2 sm:gap-4">
                <button
                  onClick={handlePrint}
                  className={`flex items-center gap-2 px-3.5 py-1.5 sm:px-4 sm:py-2 text-xs font-mono tracking-widest uppercase transition-all duration-300 hover:scale-[1.03] active:scale-95 border rounded-full ${
                    isDarkMode 
                      ? 'bg-zinc-100 border-zinc-200 hover:bg-white text-zinc-950 font-semibold' 
                      : 'bg-zinc-900 border-zinc-950 hover:bg-zinc-800 text-zinc-50 font-semibold'
                  }`}
                  title="Print / Save as PDF"
                >
                  <Download size={14} className="stroke-[2.5]" />
                  <span>{translations?.downloadPdf || "Download PDF"}</span>
                </button>
                <button
                  onClick={onClose}
                  className={`p-2 rounded-full transition-colors ${
                    isDarkMode ? 'hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100' : 'hover:bg-zinc-100 text-zinc-500 hover:text-zinc-900'
                  }`}
                >
                  <X size={20} className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div id="print-cv-container" className="px-4 sm:px-8 py-8 sm:py-12 space-y-12 sm:space-y-16 print:p-0">
              {/* Profile Overview */}
              <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center">
                {profileImageUrl && (
                  <div className="profile-image-container w-24 h-32 sm:w-32 sm:h-44 rounded-xl overflow-hidden shrink-0 border-2 border-zinc-800 shadow-md">
                    <img src={profileImageUrl} alt="Rafael" className="w-full h-full object-cover object-center" />
                  </div>
                )}
                <div className="space-y-4 sm:space-y-6">
                  <div>
                    <h1 className="text-4xl sm:text-5xl font-light tracking-tighter mb-1 sm:mb-2">Rafael</h1>
                    <p className={`text-lg sm:text-xl font-light ${isDarkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>
                      {translations?.seniorProductDesigner || "Senior Product Designer"}
                    </p>
                  </div>
                  
                  <div className="flex flex-wrap gap-6 text-sm font-light">
                    <div className="flex items-center gap-2">
                      <MapPin size={14} className="text-zinc-500" />
                      <span>{translations?.globalRemote || "Global Remote"}</span>
                    </div>
                    <a
                      href="mailto:imadummy72@gmail.com"
                      className="flex items-center gap-2 hover:text-zinc-500 transition-colors"
                    >
                      <Mail size={14} className="text-zinc-500" />
                      <span>IMADUMMY72@GMAIL.COM</span>
                    </a>
                    <a
                      href="https://github.com/saaikii"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 hover:text-zinc-500 transition-colors"
                    >
                      <Github size={14} className="text-zinc-500" />
                      <span>github.com/saaikii</span>
                    </a>
                  </div>
                </div>
              </div>

              <div className={`text-lg font-light leading-relaxed ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'} max-w-xl`}>
                {translations?.portfolioResumeSub || "Specializing in the intersection of motion design, typographic systems, and advanced interaction models to craft digital products that leave a lasting impression."}
              </div>

              {/* Experience */}
              <div className="space-y-8">
                <div className="flex items-center gap-3 border-b pb-4 border-zinc-800/50">
                  <Briefcase size={20} className="text-zinc-500" />
                  <h3 className="font-mono text-xs uppercase tracking-[0.2em] font-medium">
                    {translations?.professionalExperience || "Professional Experience"}
                  </h3>
                </div>
                <div className="space-y-12">
                  {experiences.map((exp) => (
                    <div key={exp.id} className="grid grid-cols-1 md:grid-cols-4 gap-4 print-item-block">
                      <div className={`font-mono text-sm ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
                        {exp.year}
                      </div>
                      <div className="md:col-span-3 space-y-3">
                        <div>
                          <h4 className="text-xl font-medium tracking-tight">{exp.role}</h4>
                          <p className={`text-zinc-500`}>{exp.company}</p>
                        </div>
                        <p className={`font-light leading-relaxed ${isDarkMode ? 'text-zinc-400' : 'text-zinc-650'}`}>
                          {exp.description}
                        </p>
                        <div className="flex flex-wrap gap-2 pt-2">
                          {exp.skills.map((skill) => (
                            <span 
                              key={skill} 
                              className={`px-2 py-0.5 rounded text-[10px] font-mono border ${
                                isDarkMode ? 'bg-zinc-900 border-zinc-800 text-zinc-400' : 'bg-zinc-50 border-zinc-200 text-zinc-500'
                              }`}
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Education */}
              <div className="space-y-8">
                <div className="flex items-center gap-3 border-b pb-4 border-zinc-800/50">
                  <GraduationCap size={20} className="text-zinc-500" />
                  <h3 className="font-mono text-xs uppercase tracking-[0.2em] font-medium">
                    {translations?.education || "Education"}
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 print-item-block">
                  <div className={`font-mono text-sm ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
                    {translations?.exp1_year || "2020 — 2024"}
                  </div>
                  <div className="md:col-span-3 space-y-1">
                    <h4 className="text-xl font-medium tracking-tight">
                      {translations?.designAndHuman || "B.S. in Information Technology"}
                    </h4>
                    <p className={`font-medium ${isDarkMode ? 'text-zinc-400' : 'text-zinc-650'}`}>
                      {translations?.exp1_company || "Holy Trinity College of General Santos City"}
                    </p>
                    <p className={`text-sm font-light leading-relaxed ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
                      {translations?.academyOfArt || "Bachelor of Science in Information Technology"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Certifications */}
              <div className="space-y-8">
                <div className="flex items-center gap-3 border-b pb-4 border-zinc-800/50">
                  <Award size={20} className="text-zinc-500" />
                  <h3 className="font-mono text-xs uppercase tracking-[0.2em] font-medium">
                    {translations?.achievements || "Certifications"}
                  </h3>
                </div>
                <div className="space-y-12">
                  {certifications && certifications.length > 0 ? (
                    certifications.map((cert) => (
                      <div key={cert.id} className="grid grid-cols-1 md:grid-cols-4 gap-4 print-item-block">
                        <div className={`font-mono text-sm ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
                          {cert.code}
                        </div>
                        <div className="md:col-span-3 space-y-1">
                          <h4 className="text-xl font-medium tracking-tight">
                            {cert.title}
                          </h4>
                          <p className={`text-sm ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                            {cert.issuer}
                          </p>
                          <p className={`font-light leading-relaxed ${isDarkMode ? 'text-zinc-400' : 'text-zinc-650'}`}>
                            {cert.desc}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="space-y-6 text-sm font-light leading-relaxed">
                      <p className={isDarkMode ? 'text-zinc-400' : 'text-zinc-650'}>
                        {translations?.ach1 || "CompTIA Security+ & Cisco Certified Network Associate (CCNA) — Credentialed in enterprise cryptography, network defensive design, routing protocols, and systems defenses."}
                      </p>
                      <p className={isDarkMode ? 'text-zinc-400' : 'text-zinc-650'}>
                        {translations?.ach2 || "AWS Certified Cloud Practitioner & Google IT Support — Validated in core AWS cloud infrastructures, PostgreSQL/SQL schemas, and system administration services."}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Footer */}
              <div className={`pt-12 border-t font-mono text-[10px] uppercase tracking-widest ${isDarkMode ? 'border-zinc-900 text-zinc-600' : 'border-zinc-100 text-zinc-400'} flex justify-between`}>
                <span>© 2026 Rafael</span>
                <span>{translations?.cvFooterText || "Created for Technical Excellence"}</span>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
};
