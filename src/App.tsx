/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ArrowDown, ArrowUp, Mail, Facebook, Github, Twitter, Linkedin, Youtube, Sun, Moon, X, Figma, Code, Smartphone, PenTool, Layout, Layers, MonitorSmartphone, ExternalLink, FileText, Palette, Type, Box, ArrowUpRight, Copy, Check, MousePointer2, AppWindow, Cpu, Wind, Activity, Zap, BoxSelect, Loader2, Briefcase, ChevronLeft, ChevronRight, ArrowLeft } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import Matter from 'matter-js';
import { motion, AnimatePresence, useScroll, useTransform, useSpring, useMotionValue, useMotionValueEvent, useInView, useMotionTemplate } from 'motion/react';
import MouseTrail from './components/MouseTrail';
import { Tooltip } from './components/Tooltip';
import { FluidCanvas } from 'react-webgl-fluid-canvas';
import { ExperienceAccordionItem, type Experience } from './components/ExperienceAccordionItem';
import Lenis from 'lenis';
import { SafeImage } from './components/SafeImage';
import { ResumeModal } from './components/ResumeModal';

import imgDark from './assets/profile.jpg';

interface Technology {
  name: string;
  icon: React.ReactNode;
}

interface Project {
  id: number;
  title: string;
  year: string;
  category: string;
  image: string;
  images?: string[];
  description: string;
  technologies: Technology[];
  tags: string[];
  liveDemoUrl?: string;
  caseStudyUrl?: string;
}

const Skeleton = ({ className }: { className?: string }) => (
  <div className={`animate-pulse bg-zinc-800 rounded ${className}`} />
);

const PROJECTS: Project[] = [
  {
    id: 1,
    title: 'E-commerce Redesign',
    year: '2025',
    category: 'Product Design',
    image: 'https://picsum.photos/seed/work1/1200/800',
    images: [
      'https://picsum.photos/seed/work1/1200/800',
      'https://picsum.photos/seed/work1a/1200/800',
      'https://picsum.photos/seed/work1b/1200/800'
    ],
    description: 'A complete overhaul of a major e-commerce platform, focusing on improving the checkout conversion rate and creating a more intuitive product discovery experience. The new design resulted in a 24% increase in sales within the first quarter.',
    technologies: [
      { name: 'Figma', icon: <Figma size={16} /> },
      { name: 'Protopie', icon: <Layers size={16} /> },
      { name: 'User Testing', icon: <MonitorSmartphone size={16} /> }
    ],
    tags: ['E-commerce', 'UX/UI', 'Conversion', 'Redesign'],
    liveDemoUrl: 'https://example.com/demo',
    caseStudyUrl: 'https://example.com/case-study'
  },
  {
    id: 2,
    title: 'Fintech Dashboard',
    year: '2024',
    category: 'UX/UI Design',
    image: 'https://picsum.photos/seed/work2/1200/800',
    images: [
      'https://picsum.photos/seed/work2/1200/800',
      'https://picsum.photos/seed/work2a/1200/800'
    ],
    description: 'Designed a comprehensive dashboard for a fintech startup that allows users to track their investments, analyze spending habits, and set financial goals. The interface simplifies complex data into easily digestible visualizations.',
    technologies: [
      { name: 'Figma', icon: <Figma size={16} /> },
      { name: 'React', icon: <Code size={16} /> },
      { name: 'D3.js', icon: <Layout size={16} /> }
    ],
    tags: ['Fintech', 'Dashboard', 'Data Viz'],
    liveDemoUrl: 'https://example.com/demo'
  },
  {
    id: 3,
    title: 'Healthcare App',
    year: '2024',
    category: 'Mobile Design',
    image: 'https://picsum.photos/seed/work3/1200/800',
    images: [
      'https://picsum.photos/seed/work3/1200/800',
      'https://picsum.photos/seed/work3a/1200/800',
      'https://picsum.photos/seed/work3b/1200/800',
      'https://picsum.photos/seed/work3c/1200/800'
    ],
    description: 'Created a patient-centric mobile application that streamlines appointment scheduling, prescription refills, and telemedicine consultations. The design prioritizes accessibility and ease of use for elderly patients.',
    technologies: [
      { name: 'Figma', icon: <Figma size={16} /> },
      { name: 'Framer', icon: <Layers size={16} /> },
      { name: 'iOS Guidelines', icon: <Smartphone size={16} /> }
    ],
    tags: ['Healthcare', 'Mobile App', 'Accessibility'],
    caseStudyUrl: 'https://example.com/case-study'
  },
  {
    id: 4,
    title: 'Brand Identity System',
    year: '2023',
    category: 'Visual Design',
    image: 'https://picsum.photos/seed/work4/1200/800',
    images: [
      'https://picsum.photos/seed/work4/1200/800'
    ],
    description: 'Developed a cohesive brand identity system for a sustainable energy company, including logo design, typography, color palette, and marketing materials. The new identity reflects their commitment to a greener future.',
    technologies: [
      { name: 'Illustrator', icon: <PenTool size={16} /> },
      { name: 'Photoshop', icon: <Layers size={16} /> },
      { name: 'InDesign', icon: <Layout size={16} /> }
    ],
    tags: ['Branding', 'Identity', 'Visual Design']
  }
];

const EXPERIENCES: Experience[] = [
  { 
    id: 1,
    year: '2023 — PRES', 
    role: 'Senior Product Designer', 
    company: 'Tech Corp',
    description: 'Leading end-to-end product design lifecycle for enterprise SaaS solutions. Spearheaded an initiative to rebuild the core design system, reducing design-to-engineering handoff time by 40%.',
    skills: ['Figma', 'Prototyping', 'Design Systems', 'User Research']
  },
  { 
    id: 2,
    year: '2021 — 2023', 
    role: 'Product Designer', 
    company: 'Design Studio',
    description: 'Collaborated with cross-functional teams to design and ship consumer-facing mobile applications reaching over 1 million active users. Conducted extensive usability testing rounds.',
    skills: ['UI/UX', 'Interaction Design', 'Framer', 'User Testing']
  },
  { 
    id: 3,
    year: '2019 — 2021', 
    role: 'UX/UI Designer', 
    company: 'Digital Agency',
    description: 'Designed web and mobile interfaces for multiple client projects across fintech and healthcare sectors. Created detailed wireframes, high-fidelity mockups, and interactive prototypes.',
    skills: ['Wireframing', 'Web Design', 'Client Collaboration', 'Illustrator']
  },
];

interface Testimonial {
  id: number;
  quote: string;
  author: string;
  title: string;
  company: string;
}

const TESTIMONIALS: Testimonial[] = [
  {
    id: 1,
    quote: "Working with Rafael was a masterclass in design thinking. He doesn't just build pixels; he builds emotional connections. Our conversion rates spiked significantly after the redesign.",
    author: "Elena Rodriguez",
    title: "Head of Product",
    company: "SaaSify"
  },
  {
    id: 2,
    quote: "One of the most talented creative engineers I've ever had the pleasure of collaborating with. His ability to bridge the gap between design and high-performance code is truly rare.",
    author: "Marcus Chen",
    title: "CTO",
    company: "FinStream"
  },
  {
    id: 3,
    quote: "Rafael has an uncanny ability to simplify the complex. He stripped away the noise of our legacy platform and delivered a design system that is both beautiful and incredibly scalable.",
    author: "Sarah Jenkins",
    title: "Design Director",
    company: "Nexus Labs"
  }
];

const HoppingText = ({ text }: { text: string }) => (
  <span>
    {text.split('').map((char, i) => (
      <motion.span
        key={i}
        animate={{ y: [0, -5, 0] }}
        transition={{
          duration: 0.5,
          repeat: Infinity,
          delay: i * 0.1,
          repeatDelay: 2
        }}
        className="inline-block"
      >
        {char}
      </motion.span>
    ))}
  </span>
);

export default function App() {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [isPaused, setIsPaused] = useState(false);
  const [isContactAlert, setIsContactAlert] = useState(false);
  const [isHiVisible, setIsHiVisible] = useState(false);
  const [clickCount, setClickCount] = useState<number>(0);
  const [clickAnimation, setClickAnimation] = useState(false);
  const [showCookieConsent, setShowCookieConsent] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isImageLoading, setIsImageLoading] = useState(true);
  const [isDataLoading, setIsDataLoading] = useState(true);
  const [isAppLoading, setIsAppLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [isResumeOpen, setIsResumeOpen] = useState(false);
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [activeSkillCategory, setActiveSkillCategory] = useState(-1);
  const [startMainAnimations, setStartMainAnimations] = useState(false);
  const [isMobileDevice, setIsMobileDevice] = useState(false);

  useEffect(() => {
    // Check local storage for consent
    const consent = localStorage.getItem('cookieConsent');
    if (!consent && !isAppLoading) {
      // Delay slightly after loading so it doesn't appear immediately
      const timer = setTimeout(() => setShowCookieConsent(true), 1500);
      return () => clearTimeout(timer);
    }
  }, [isAppLoading]);

  useEffect(() => {
    // Initialize click count
    const consent = localStorage.getItem('cookieConsent');
    const currentCount = consent === 'true' ? parseInt(localStorage.getItem('globalClickCount') || '0') : 0;
    setClickCount(currentCount);

    const handleGlobalClick = () => {
      setClickCount(prev => {
        const next = prev + 1;
        if (localStorage.getItem('cookieConsent') === 'true') {
          localStorage.setItem('globalClickCount', next.toString());
        }
        return next;
      });
      setClickAnimation(true);
      setTimeout(() => setClickAnimation(false), 300);
    };

    window.addEventListener('click', handleGlobalClick);
    return () => window.removeEventListener('click', handleGlobalClick);
  }, []);

  useEffect(() => {
    setIsMobileDevice(window.innerWidth < 768 || 'ontouchstart' in window);
  }, []);

  useEffect(() => {
    if (progress >= 100 && !startMainAnimations) {
      const timer = setTimeout(() => {
        setStartMainAnimations(true);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [progress, startMainAnimations]);

  // --- Hero Glitch Animation ---
  interface GlitchChar {
    original: string;
    fontClass: string;
  }
  const [glitchChars, setGlitchChars] = useState<GlitchChar[]>("rafael".split("").map(c => ({ original: c, fontClass: 'font-display italic' })));
  const [isGlitching, setIsGlitching] = useState(false);

  useEffect(() => {
    if (!isAppLoading) return;
    
    // Simulate initial application hardware/assets loading
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 1;
      });
    }, 25);
    
    return () => clearInterval(interval);
  }, [isAppLoading]);

  useEffect(() => {
    const triggerGlitch = async () => {
      // Entrance animation finishes around ~2s, so we delay a bit
      await new Promise(resolve => setTimeout(resolve, 7000));
      
      while (true) {
        
        setIsGlitching(true);
        const fontClasses = ['font-display italic', 'font-sans', 'font-serif', 'font-mono', 'font-bold'];
        const iterations = 25;
        let currentDelay = 400;
        
        // Scramble with accelerating speed, updating characters organically
        for (let j = 0; j < iterations; j++) {
            setGlitchChars(prev => prev.map((char) => {
                // Only change some characters per tick for a more organic, uneven glitch
                const shouldChange = j === iterations - 1 || Math.random() > 0.3;
                if (!shouldChange) return char;

                return {
                  ...char, 
                  fontClass: j === iterations - 1 
                      ? 'font-display italic' 
                      : fontClasses[Math.floor(Math.random() * fontClasses.length)]
                };
            }));
            
            await new Promise(resolve => setTimeout(resolve, currentDelay));
            // Add some jitter to the delay for a less robotic rhythm
            currentDelay = Math.max(30, (currentDelay * 0.82) + (Math.random() * 20 - 10)); 
        }

        
        // Pause for 2 seconds after completion
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        setIsGlitching(false);
        // Reset to original font state
        setGlitchChars(prev => prev.map(c => ({ ...c, fontClass: 'font-display italic' })));
        
        // Wait 5 seconds before next loop
        await new Promise(resolve => setTimeout(resolve, 5000));
      }
    };
    
    triggerGlitch();
  }, []);

  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [contactFormErrors, setContactFormErrors] = useState<{name?: string, email?: string, message?: string}>({});
  const [contactFormTouched, setContactFormTouched] = useState<{name?: boolean, email?: boolean, message?: boolean}>({});
  const [contactFormData, setContactFormData] = useState({ name: '', email: '', message: '' });
  const [isEmailCopied, setIsEmailCopied] = useState(false);
  const sceneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setIsInitialLoad(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  const handleContactAction = () => {
    setContactFormErrors({});
    setContactFormTouched({});
    setContactFormData({ name: '', email: '', message: '' });
    setIsContactModalOpen(true);
  };

  const validateField = (name: string, value: string) => {
    let error = "";
    if (name === "name") {
      if (!value.trim()) error = "I'll need your name to know who I'm talking to.";
      else if (value.trim().length < 2) error = "That's a bit short for a name, isn't it?";
    } else if (name === "email") {
      if (!value.trim()) error = "Please provide an email so I can get back to you.";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) error = "This doesn't look like a valid email address.";
    } else if (name === "message") {
      if (!value.trim()) error = "The message field is empty. What's on your mind?";
      else if (value.trim().length < 10) error = "Could you provide a bit more detail? (Min. 10 chars)";
    }
    
    setContactFormErrors(prev => ({ ...prev, [name]: error }));
    return error === "";
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setContactFormData(prev => ({ ...prev, [name]: value }));
    if (contactFormTouched[name as keyof typeof contactFormTouched]) {
      validateField(name, value);
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setContactFormTouched(prev => ({ ...prev, [name]: true }));
    validateField(name, value);
  };

  const copyEmail = () => {
    navigator.clipboard.writeText("imadummy72@gmail.com");
    setIsEmailCopied(true);
    setTimeout(() => {
      setIsEmailCopied(false);
    }, 2000);
  };

  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.1,
    });

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // Prevent browser from restoring scroll position on reload
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    
    return () => {
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    // Prevent browser from restoring scroll position on reload
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    
    // Remove hash from URL if present to prevent browser from jumping to it
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }

    // Force scroll to top instantly (overriding CSS smooth scroll if necessary)
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    
    // A slight delay ensures it runs after initial render and layout
    setTimeout(() => {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    }, 50);

    let isTicking = false;

    const handleScroll = () => {
      if (!isTicking) {
        window.requestAnimationFrame(() => {
          setIsScrolled(window.scrollY > 50);

          // Track active section efficiently
          // Reverse order ensures deeper sections (like nested or overlapping ones) get priority
          const sections = ['experiences', 'works', 'skills', 'about', 'home'];
          const viewportCenterY = window.innerHeight / 2;
          const viewportCenterX = window.innerWidth / 2;
          
          for (const sectionId of sections) {
            const element = document.getElementById(sectionId);
            if (!element) continue;

            // Handle special horizontal scroll section checking accurately based on physical scroll position
            if (sectionId === 'about' || sectionId === 'skills') {
              const aboutContainer = document.getElementById('about-wrapper');
              if (aboutContainer) {
                const rect = aboutContainer.getBoundingClientRect();
                // Check if the overall horizontal section is in view
                if (rect.top <= viewportCenterY && rect.bottom >= viewportCenterY) {
                  // Inside the container, are we in the first half or second half?
                  const progress = -rect.top / (rect.height - window.innerHeight);
                  if (sectionId === 'skills' && progress >= 0.5) {
                    setActiveSection('skills');
                    break;
                  } else if (sectionId === 'about' && progress < 0.5) {
                    setActiveSection('about');
                    break;
                  }
                }
                continue;
              }
            }

            const rect = element.getBoundingClientRect();
            
            // 2D bounding box check handles both vertical sections and horizontal sliders correctly
            const isVerticallyInView = rect.top <= viewportCenterY && rect.bottom >= viewportCenterY;
            const isHorizontallyInView = rect.left <= viewportCenterX && rect.right >= viewportCenterX;
            
            if (isVerticallyInView && isHorizontallyInView) {
              // React automatically ignores identical state updates, so we can just call it
              setActiveSection(sectionId);
              break;
            }
          }
          
          // Edge case: check if we've completely bottomed out the page
          if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 20) {
            setActiveSection('experiences');
          }
          
          isTicking = false;
        });
        isTicking = true;
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  const nameRef = useRef<HTMLHeadingElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const xRef = useRef<HTMLAnchorElement>(null);
  const facebookRef = useRef<HTMLAnchorElement>(null);
  const githubRef = useRef<HTMLAnchorElement>(null);
  const worksRef = useRef<HTMLDivElement>(null);

  const heroContainerRef = useRef<HTMLDivElement>(null);
  const experiencesRef = useRef<HTMLDivElement>(null);

  const heroScroll = useScroll({
    target: heroContainerRef,
    offset: ["start start", "end end"]
  }).scrollYProgress;

  const { scrollYProgress } = useScroll({
    target: worksRef,
    offset: ["start start", "end end"]
  });

  const { scrollYProgress: experienceProgress } = useScroll({
    target: experiencesRef,
    offset: ["start start", "end end"]
  });

  const [openExperienceIndex, setOpenExperienceIndex] = useState<number | null>(null);

  useMotionValueEvent(experienceProgress, "change", (latest) => {
    // 0.0 to 1.0 mapped to our 3 experiences
    // 0.0 - 0.2: none
    // 0.2 - 0.4: index 0
    // 0.5 - 0.7: index 1
    // 0.8 - 1.0: index 2
    if (latest < 0.15) {
      setOpenExperienceIndex(null);
    } else if (latest < 0.45) {
      setOpenExperienceIndex(0);
    } else if (latest < 0.75) {
      setOpenExperienceIndex(1);
    } else {
      setOpenExperienceIndex(2);
    }
  });

  // Performance optimization: disable WebGL simulation when scrolling past the hero
  const [isSimulationActive, setIsSimulationActive] = useState(true);
  const isSimulationActiveRef = useRef(true);

  useMotionValueEvent(heroScroll, "change", (latest) => {
    if (latest > 0.15 && isSimulationActive) {
      setIsSimulationActive(false);
      isSimulationActiveRef.current = false;
    } else if (latest <= 0.15 && !isSimulationActive) {
      setIsSimulationActive(true);
      isSimulationActiveRef.current = true;
    }
  });

  // Horizontal scroll mapping for the works section
  const x = useTransform(scrollYProgress, [0, 1], ["0%", "-75%"]);
  
  // Parallax transform for project images (slow panning effect)
  const worksImageX = useTransform(scrollYProgress, [0, 1], ["-15%", "15%"]);
  
  const scale = useTransform(heroScroll, [0, 0.4, 0.7, 0.85, 1], [1, 2.5, 10, 40, 150]);
  const heroScrollOpacity = useTransform(heroScroll, [0, 0.8, 0.95, 1], [1, 1, 0, 0]);
  const blur = useTransform(heroScroll, [0, 0.6, 0.8, 1], ["blur(0px)", "blur(0px)", "blur(8px)", "blur(20px)"]);
  const physicsOpacity = useTransform(heroScroll, [0, 0.15], [1, 0]);

  // About Section synchronized zoom-out scroll transition
  // An exponential easing curve for scale provides a much silkier deceleration than linear
  const aboutScale = useTransform(heroScroll, [0.75, 0.8, 0.85, 0.9, 0.95, 1], [6, 3.5, 2, 1.3, 1.05, 1]);
  const aboutOpacity = useTransform(heroScroll, [0.75, 0.9, 1], [0, 0.8, 1]);
  const aboutY = useTransform(heroScroll, [0.75, 1], [150, 0]); // Adds a slight settling motion
  const aboutBlur = useTransform(heroScroll, [0.75, 0.85, 1], ["blur(30px)", "blur(10px)", "blur(0px)"]);
  
  const skillsScrollRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: skillsScrollProgress } = useScroll({ target: skillsScrollRef });
  const skillsX = useTransform(skillsScrollProgress, [0, 1], ["0%", "-50%"]);
  
  const aboutScrollRef = useRef<HTMLElement>(null);
  const { scrollYProgress: aboutScrollProgress } = useScroll({
    target: aboutScrollRef,
    offset: ["start start", "end end"]
  });

  // Use a spring to smooth out the scroll signal for high-perf buttery transitions
  const smoothedAboutProgress = useSpring(aboutScrollProgress, {
    stiffness: 200,
    damping: 25,
    restDelta: 0.0001
  });

  // Synchronized scroll-based interactions for About & Skills
  useMotionValueEvent(smoothedAboutProgress, "change", (latest) => {
    // Stage 1: About (0.0 to 0.4) - cycle testimonials
    if (latest < 0.4) {
      const segmentSize = 0.4 / TESTIMONIALS.length;
      const index = Math.min(Math.floor(latest / segmentSize), TESTIMONIALS.length - 1);
      if (index !== currentTestimonial) {
        setCurrentTestimonial(index);
      }
    }
  });

  // Stage 3: Skills (0.7 to 0.95) - direct motion transforms for buttery smoothness
  // We drive the opacity and scale of the columns directly from the scroll progress bypass state re-renders
  const skillFocus1 = useTransform(smoothedAboutProgress, [0.65, 0.70, 0.75, 0.80], [1, 1, 0.2, 0.2]);
  const skillFocus2 = useTransform(smoothedAboutProgress, [0.65, 0.75, 0.78, 0.82, 0.85], [1, 0.2, 1, 1, 0.2]);
  const skillFocus3 = useTransform(smoothedAboutProgress, [0.65, 0.82, 0.85, 0.90], [1, 0.2, 1, 1]);
  
  const skillScale1 = useTransform(smoothedAboutProgress, [0.70, 0.75, 0.80], [1, 0.98, 0.98]);
  const skillScale2 = useTransform(smoothedAboutProgress, [0.65, 0.75, 0.78, 0.82, 0.85], [1, 0.98, 1, 1, 0.98]);
  const skillScale3 = useTransform(smoothedAboutProgress, [0.65, 0.82, 0.85], [1, 0.98, 1]);

  // Multi-stage pinning logic remains the same but uses the raw progress for the actual 'pin' to avoid lag
  const aboutX = useTransform(aboutScrollProgress, [0, 0.45, 0.55, 1], ["0vw", "0vw", "-100vw", "-100vw"]);
  
  const skillsOpacityRaw = useTransform(aboutScrollProgress, [0.15, 0.4], [0, 1]);
  const skillsOpacity = useSpring(skillsOpacityRaw, { stiffness: 100, damping: 30 });
  const skillsY = useTransform(aboutScrollProgress, [0.15, 0.4], [80, 0]);
  
  const { scrollYProgress: globalScroll } = useScroll();
  const scaleX = useSpring(globalScroll, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  // --- Dynamic Footer 3D Hooks ---
  const footerRef = useRef<HTMLDivElement>(null);
  const isFooterInView = useInView(footerRef, { amount: 0.3 });
  const footerMouseX = useMotionValue(0.5);
  const footerMouseY = useMotionValue(0.5);
  const footerSmoothX = useSpring(footerMouseX, { damping: 40, stiffness: 150 });
  const footerSmoothY = useSpring(footerMouseY, { damping: 40, stiffness: 150 });

  // Map mouse positions to 3D rotations and translations
  const footerRotateY = useTransform(footerSmoothX, [0, 1], [-3, 3]);
  const footerRotateX = useTransform(footerSmoothY, [0, 1], [3, -3]);
  
  const footerLogoX = useTransform(footerSmoothX, [0, 1], ["-2%", "2%"]);
  const footerLogoY = useTransform(footerSmoothY, [0, 1], ["-2%", "2%"]);

  const handleFooterMouseMove = (e: React.MouseEvent) => {
    if (!isFooterInView || !footerRef.current) return;
    
    // Performance optimization: use requestAnimationFrame to throttle updates
    requestAnimationFrame(() => {
      if (!footerRef.current) return;
      const rect = footerRef.current.getBoundingClientRect();
      footerMouseX.set((e.clientX - rect.left) / rect.width);
      footerMouseY.set((e.clientY - rect.top) / rect.height);
    });
  };

  const handleFooterMouseLeave = () => {
    footerMouseX.set(0.5);
    footerMouseY.set(0.5);
  };

  const isDragging = useRef(false);
  const dragStartPos = useRef({ x: 0, y: 0 });
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  const handleMouseDown = (e: React.MouseEvent) => {
    dragStartPos.current = { x: e.clientX, y: e.clientY };
  };

  const handleLinkClick = (e: React.MouseEvent) => {
    const dx = e.clientX - dragStartPos.current.x;
    const dy = e.clientY - dragStartPos.current.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance > 5) {
      e.preventDefault();
    }
  };

  useEffect(() => {
    if (!startMainAnimations || !sceneRef.current || !nameRef.current) return;

    const Engine = Matter.Engine,
      Runner = Matter.Runner,
      Bodies = Matter.Bodies,
      Composite = Matter.Composite,
      Mouse = Matter.Mouse,
      MouseConstraint = Matter.MouseConstraint,
      Events = Matter.Events;

    const engine = Engine.create();
    
    const initialSceneRect = sceneRef.current.getBoundingClientRect();
    
    const isMobile = window.innerWidth < 768;
    
    const bodies = {
      photo: Bodies.rectangle(-500, -500, isMobile ? 128 : 192, isMobile ? 160 : 240, { restitution: 0.6, friction: 0.5, angle: (Math.random() - 0.5) * 0.5 }),
      x: Bodies.rectangle(-500, -500, isMobile ? 40 : 60, isMobile ? 40 : 60, { restitution: 0.7, friction: 0.4, angle: (Math.random() - 0.5) * 0.5 }),
      facebook: Bodies.rectangle(-500, -500, isMobile ? 40 : 60, isMobile ? 40 : 60, { restitution: 0.7, friction: 0.4, angle: (Math.random() - 0.5) * 0.5 }),
      github: Bodies.circle(-500, -500, isMobile ? 20 : 30, { restitution: 0.7, friction: 0.4, angle: (Math.random() - 0.5) * 0.5 }),
    };

    // Randomize positions evenly across the screen and show bodies
    // Delayed slightly so that they appear precisely as the entrance animation fires
    setTimeout(() => {
      // Create 4 even horizontal segments across the screen and shuffle them
      const segments = [0.2, 0.4, 0.6, 0.8].sort(() => Math.random() - 0.5);
      
      Object.entries(bodies).forEach(([key, body], index) => {
        Matter.Body.setPosition(body, {
          // Assign each block to a unique shuffled segment, with minor random jitter
          x: initialSceneRect.width * (segments[index] + (Math.random() * 0.04 - 0.02)),
          y: -100 - Math.random() * 500
        });
      });
      
      // Make elements visible
      if (photoRef.current) photoRef.current.style.opacity = '1';
      if (xRef.current) xRef.current.style.opacity = '1';
      if (facebookRef.current) facebookRef.current.style.opacity = '1';
      if (githubRef.current) githubRef.current.style.opacity = '1';
    }, 100);

    const leftWall = Bodies.rectangle(-25, initialSceneRect.height / 2, 50, initialSceneRect.height * 2, { isStatic: true, render: { visible: false } });
    const rightWall = Bodies.rectangle(initialSceneRect.width + 25, initialSceneRect.height / 2, 50, initialSceneRect.height * 2, { isStatic: true, render: { visible: false } });

    Composite.add(engine.world, [leftWall, rightWall, ...Object.values(bodies)]);

    const mouse = Mouse.create(sceneRef.current);
    // Ensure mouse offset is correct for the scene container
    mouse.pixelRatio = window.devicePixelRatio || 1;
    
    // Allow page scrolling by removing matter.js scroll capture
    mouse.element.removeEventListener('mousewheel', (mouse as any).mousewheel);
    mouse.element.removeEventListener('DOMMouseScroll', (mouse as any).mousewheel);
    mouse.element.removeEventListener('wheel', (mouse as any).mousewheel);
    
    // Crucial to prevent matter.js from hijacking touch scroll!
    mouse.element.removeEventListener('touchstart', (mouse as any).mousedown);
    mouse.element.removeEventListener('touchmove', (mouse as any).mousemove);
    mouse.element.removeEventListener('touchend', (mouse as any).mouseup);
    
    const mouseConstraint = MouseConstraint.create(engine, { 
      mouse: mouse, 
      constraint: { stiffness: 0.2, render: { visible: false } } 
    });
    Composite.add(engine.world, mouseConstraint);

    Events.on(mouseConstraint, 'startdrag', () => {
      dragStartPos.current = { x: mouse.position.x, y: mouse.position.y };
      isDragging.current = true;
    });

    Events.on(mouseConstraint, 'enddrag', () => {
      const dx = mouse.position.x - dragStartPos.current.x;
      const dy = mouse.position.y - dragStartPos.current.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < 5) {
        // Just a click, do not block
        isDragging.current = false;
      } else {
        // Actual drag, block the link click momentarily
        setTimeout(() => {
          isDragging.current = false;
        }, 50);
      }
    });

    Events.on(engine, 'afterUpdate', () => {
      // Performance lock: DO NOT run expensive DOM style updates if the user has scrolled past the hero
      if (!isSimulationActiveRef.current) return;

      Object.entries(bodies).forEach(([key, body]) => {
        const ref = key === 'photo' ? photoRef : 
                    key === 'x' ? xRef :
                    key === 'facebook' ? facebookRef :
                    githubRef;
                    
        if (ref.current) {
          let offsetX = 0;
          let offsetY = 0;
          
          const isMobileNow = window.innerWidth < 768;

          if (key === 'photo') { offsetX = isMobileNow ? 64 : 96; offsetY = isMobileNow ? 80 : 120; }
          else if (key === 'x' || key === 'facebook') { offsetX = isMobileNow ? 20 : 30; offsetY = isMobileNow ? 20 : 30; }
          else if (key === 'github') { offsetX = isMobileNow ? 20 : 30; offsetY = isMobileNow ? 20 : 30; }

          ref.current.style.transform = `translate(${body.position.x - offsetX}px, ${body.position.y - offsetY}px) rotate(${body.angle}rad)`;
        }
      });
    });

    // Resize handler
    const handleResize = () => {
      if (!sceneRef.current) return;
      const rect = sceneRef.current.getBoundingClientRect();
      Matter.Body.setPosition(leftWall, { x: -25, y: rect.height / 2 });
      Matter.Body.setPosition(rightWall, { x: rect.width + 25, y: rect.height / 2 });
    };

    window.addEventListener('resize', handleResize);

    // Start the physics runner immediately. 
    // They are already delayed by startMainAnimations sync!
    if (!sceneRef.current) return;
    const finalSceneRect = sceneRef.current.getBoundingClientRect();
    
    // Create a flat floor at the bottom of the scene
    const floor = Bodies.rectangle(
      finalSceneRect.width / 2, 
      finalSceneRect.height + 20, 
      finalSceneRect.width * 2, 
      100, 
      { isStatic: true, restitution: 0.6, friction: 0.5, render: { visible: false } }
    );
    
    // Add floor constraint
    Composite.add(engine.world, floor);

    const handleResizeFloor = () => {
      if (!sceneRef.current) return;
      const rect = sceneRef.current.getBoundingClientRect();
      Matter.Body.setPosition(floor, { x: rect.width / 2, y: rect.height + 20 });
    };
    window.addEventListener('resize', handleResizeFloor);

    Runner.run(Runner.create(), engine);

    return () => {
      Matter.Engine.clear(engine);
      window.removeEventListener('resize', handleResize);
    };
  }, [startMainAnimations]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedProject(null);
        setIsResumeOpen(false);
      }
    };

    if (selectedProject || isResumeOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = 'unset';
    }
    
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedProject, isResumeOpen]);

  useEffect(() => {
    setIsImageLoading(true);
  }, [currentImageIndex]);

  useEffect(() => {
    if (selectedProject) {
      setIsImageLoading(true);
      setIsDataLoading(true);
      const timer = setTimeout(() => setIsDataLoading(false), 500);
      return () => clearTimeout(timer);
    }
  }, [selectedProject]);

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    setIsMobileNavOpen(false);

    let targetY = 0;

    if (id === 'skills' || id === 'about') {
      const aboutEl = document.getElementById('about-wrapper');
      if (aboutEl) {
        if (id === 'skills') {
          targetY = aboutEl.getBoundingClientRect().bottom + window.scrollY - window.innerHeight;
        } else {
          // about
          targetY = aboutEl.getBoundingClientRect().top + window.scrollY;
        }
      }
    } else {
      const element = document.getElementById(id);
      if (!element) return;
      targetY = element.getBoundingClientRect().top + window.scrollY;
    }

    const startY = window.scrollY;
    const distance = targetY - startY;
    const duration = 800; // ms
    const startTime = performance.now();

    const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

    const animateScroll = (currentTime: number) => {
      const timeElapsed = currentTime - startTime;
      const progress = Math.min(timeElapsed / duration, 1);
      
      window.scrollTo(0, startY + distance * easeOutCubic(progress));

      if (progress < 1) {
        requestAnimationFrame(animateScroll);
      }
    };

    requestAnimationFrame(animateScroll);
  };

  const isScrollingToTopRef = useRef(false);

  const scrollToTop = () => {
    if (isScrollingToTopRef.current) return;
    isScrollingToTopRef.current = true;
    
    const startY = window.scrollY;
    const duration = 1500; // Increased duration for a smoother transition
    const startTime = performance.now();

    const easeInOutQuint = (t: number) => {
      // Smoother starting and ending using Quintic easing (t^5)
      return t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2;
    };

    const animateScroll = (currentTime: number) => {
      const timeElapsed = currentTime - startTime;
      const progress = Math.min(timeElapsed / duration, 1);
      
      window.scrollTo(0, startY * (1 - easeInOutQuint(progress)));

      if (progress < 1) {
        requestAnimationFrame(animateScroll);
      } else {
        // Reset flag once animation finishes
        setTimeout(() => {
          isScrollingToTopRef.current = false;
        }, 100);
      }
    };

    requestAnimationFrame(animateScroll);
  };

  // Back to top triggered by scrolling down at the end of the page
  useEffect(() => {
    let touchStartY = 0;
    
    const checkAndScrollToTop = (delta: number) => {
      // Tolerance of ~2 pixels for device scaling variations
      const isAtBottom = Math.ceil(window.innerHeight + window.scrollY) >= document.documentElement.scrollHeight - 2;
      if (isAtBottom && delta > 0 && !isScrollingToTopRef.current) {
        scrollToTop();
      }
    };

    const handleWheel = (e: WheelEvent) => {
      checkAndScrollToTop(e.deltaY);
    };

    const handleTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0].clientY;
    };

    const handleTouchMove = (e: TouchEvent) => {
      const touchEndY = e.touches[0].clientY;
      const delta = touchStartY - touchEndY; // Positive delta means scrolling down
      // Only trigger if a significant swipe has been made
      if (delta > 30) {
        checkAndScrollToTop(delta);
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });

    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, []);

  return (
    <div className={`relative min-h-screen font-sans transition-colors duration-500 overflow-x-clip ${isDarkMode ? 'bg-zinc-950 text-zinc-100' : 'bg-zinc-50 text-zinc-900'}`}>
      <AnimatePresence mode="wait">
        {isAppLoading && (
          <motion.div
            key="app-loader"
            initial={{ scaleX: 1 }}
            animate={progress >= 100 ? { scaleX: 0 } : { scaleX: 1 }}
            transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
            style={{ originX: 1 }} // Wipe from right
            onAnimationComplete={() => {
              if (progress >= 100) setIsAppLoading(false);
            }}
            className="fixed inset-0 z-[100] bg-black text-white font-sans overflow-hidden"
          >
            {/* Ghost Text Marquee */}
            <div className="absolute inset-0 flex items-center overflow-hidden">
                <motion.div 
                    initial={{ x: 0 }}
                    animate={{ x: "-50%" }}
                    transition={{ repeat: Infinity, duration: 20, ease: "linear" }}
                    className="whitespace-nowrap text-[20vw] font-bold text-[#111] select-none pointer-events-none"
                >
                    {"RAFAEL ".repeat(8)}
                </motion.div>
            </div>

            {/* Progress Bar */}
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 max-w-[80%] mx-auto h-[1px] bg-zinc-800">
                <motion.div
                  className="h-full bg-white"
                  style={{ width: `${progress}%` }}
                />
            </div>

            {/* Counter */}
            <div className="absolute bottom-6 right-6 font-mono text-[11px] uppercase tracking-widest">
                {String(Math.floor(progress)).padStart(3, '0')}
            </div>

            {/* Status */}
            <div className="absolute bottom-6 left-6 font-mono text-[11px] uppercase tracking-widest text-zinc-500">
                {progress < 25 ? 'Initializing' : progress < 50 ? 'Loading assets' : progress < 75 ? 'Building scene' : 'Almost ready'}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
        {/* WebGL Fluid Background - Hidden globally only when footer is displayed to conserve GPU, and disabled on mobile for performance/scroll fixes */}
      <div 
        className={`fixed inset-0 z-0 pointer-events-none transition-opacity duration-1000 hidden md:block ${isFooterInView || activeSection !== 'home' ? 'opacity-0' : 'opacity-100'}`}
      >
        {!isMobileDevice && (
          <FluidCanvas 
            preset="hero" 
            surfaceColor={isDarkMode ? { r: 9, g: 9, b: 11 } : { r: 250, g: 250, b: 250 }}
            options={{
              TRANSPARENT: true,
              BLOOM: false,
              COLORFUL: true,
              SPLAT_RADIUS: 0.4,
              DENSITY_DISSIPATION: 0.98,
              VELOCITY_DISSIPATION: 0.99,
            }}
            style={{ width: "100%", height: "100%" }}
          />
        )}
      </div>

      <AnimatePresence>
        {isMobileNavOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`fixed inset-0 z-[45] lg:hidden flex flex-col justify-center px-6 pt-24 ${isDarkMode ? 'bg-zinc-950' : 'bg-zinc-50'}`}
          >
            <nav className="flex flex-col gap-6">
              {['home', 'about', 'skills', 'works', 'experiences'].map((section, idx) => (
                <motion.a
                  key={section}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                  transition={{ delay: idx * 0.1 }}
                  href={`#${section}`}
                  onClick={() => setIsMobileNavOpen(false)}
                  className={`text-4xl font-light tracking-tight ${isDarkMode ? 'text-zinc-100' : 'text-zinc-900'} uppercase`}
                >
                  {section}
                </motion.a>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div 
        className="fixed top-0 left-0 right-0 h-1 origin-left z-[100]"
        style={{ 
          scaleX,
          background: isDarkMode ? 'linear-gradient(to right, #ffffff, #a1a1aa)' : 'linear-gradient(to right, #000000, #525252)',
          boxShadow: '0 0 10px rgba(0,0,0,0.2)'
        }}
      />
      <MouseTrail />
      <div className={`fixed top-0 left-0 right-0 z-50 flex justify-center px-4 md:px-6 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${isScrolled ? 'py-4 lg:py-6' : 'py-6 lg:py-10'} ${isFooterInView ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
        <header 
          className={`pointer-events-auto flex justify-between items-center w-full transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] relative ${
            isScrolled 
              ? `max-w-[calc(100%-1rem)] xl:max-w-fit py-1.5 px-2 rounded-full shadow-xl backdrop-blur-lg border ${isDarkMode ? 'bg-zinc-900/60 border-zinc-800/50 text-zinc-100 shadow-black/30' : 'bg-white/60 border-zinc-200/50 text-zinc-900 shadow-zinc-200/30'}`
              : 'max-w-[1600px] mx-auto py-2 px-0 bg-transparent border-transparent'
          }`}
        >
          {/* Logo Area */}
          <div className="flex-1 xl:flex-none flex items-center justify-start min-w-[80px] gap-2 lg:gap-4">
            <button 
              onClick={copyEmail}
              className={`group flex items-center gap-3 cursor-crosshair py-1 pl-1 pr-3 rounded-full transition-colors ${
                 isContactAlert 
                   ? (isDarkMode ? 'anim-glow-dark' : 'anim-glow-light') 
                   : (isDarkMode ? 'hover:bg-white/5' : 'hover:bg-black/5')
              }`}
            >
              <div className="relative w-4 h-4 sm:w-5 sm:h-5 flex items-center justify-center">
                <div className={`absolute w-full h-full rounded-full transition-all duration-300 ${isEmailCopied ? 'bg-emerald-500 scale-100' : 'bg-transparent scale-0'}`} />
                <div className={`absolute w-[6px] h-[6px] sm:w-[8px] sm:h-[8px] rounded-full transition-all duration-300 ${!isEmailCopied ? (isDarkMode ? 'bg-zinc-100' : 'bg-zinc-900') : 'opacity-0 scale-0'}`} />
              </div>
              <span className={`font-mono text-[9px] sm:text-[10px] md:text-xs tracking-widest uppercase transition-all duration-300 ${
                isScrolled ? 'hidden lg:block opacity-0 lg:opacity-100' : 'hidden sm:block opacity-100'
              } ${isDarkMode ? 'text-zinc-400 group-hover:text-zinc-100' : 'text-zinc-500 group-hover:text-zinc-900'}`}>
                {isEmailCopied ? 'Email Copied' : 'Imadummy72'}
              </span>
            </button>
            <div className={`hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] sm:text-[10px] font-mono tracking-widest transition-all duration-500 truncate ${
              isScrolled 
                ? 'opacity-0 w-0 px-0 -ml-2 overflow-hidden' 
                : (isDarkMode ? 'text-zinc-500/70' : 'text-zinc-400')
            }`}>
              <MousePointer2 size={10} className={`opacity-70 ${clickAnimation ? (isDarkMode ? 'text-white scale-125' : 'text-black scale-125') : (isDarkMode ? 'text-zinc-400 scale-100' : 'text-zinc-500 scale-100')} transition-all duration-200`} />
              <span className="flex gap-1.5 items-center">
                <span className={`tabular-nums transition-all duration-200 origin-left inline-block ${clickAnimation ? (isDarkMode ? 'text-white scale-110' : 'text-black scale-110') : 'scale-100'}`}>{clickCount.toLocaleString()}</span>
                <span className="uppercase text-[8px] opacity-70">Clicks</span>
              </span>
            </div>
          </div>

          {/* Center Navigation */}
          <div className={`flex-auto flex items-center justify-center relative transition-all duration-500 ${isScrolled ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
            <nav className={`hidden md:flex items-center gap-0.5 p-1`}>
              {['home', 'about', 'skills', 'works', 'experiences'].map((section) => (
                <a
                  key={section}
                  href={`#${section}`}
                  onClick={(e) => { scrollToSection(e, section); }} 
                  className={`relative px-4 lg:px-5 py-2 text-[10px] font-mono uppercase tracking-widest transition-colors duration-500 rounded-full z-10 ${
                    activeSection === section 
                      ? (isDarkMode ? 'text-black font-semibold' : 'text-white font-semibold') 
                      : (isDarkMode ? 'text-zinc-400 hover:text-zinc-100' : 'text-zinc-500 hover:text-zinc-900')
                  }`}
                >
                  <span className="relative z-10">{section}</span>
                  {activeSection === section && (
                    <motion.div
                      layoutId="activeSectionBg"
                      className={`absolute inset-0 rounded-full -z-10 ${isDarkMode ? 'bg-white' : 'bg-black'}`}
                      transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                    />
                  )}
                </a>
              ))}
            </nav>

            {/* Mobile Scrolled State Indicator */}
            <div className={`md:hidden font-mono text-[9px] sm:text-[10px] uppercase tracking-widest font-semibold ${isDarkMode ? 'text-zinc-200' : 'text-zinc-800'}`}>
              {activeSection}
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex-1 xl:flex-none flex items-center justify-end gap-1 sm:gap-2 md:gap-4 pr-1">
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)}
              className={`relative flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full transition-all duration-300 hover:scale-110 ${
                isScrolled ? (isDarkMode ? 'hover:bg-zinc-800 text-zinc-300' : 'hover:bg-zinc-200 text-zinc-600') : (isDarkMode ? 'hover:bg-white/10 text-zinc-400' : 'hover:bg-black/5 text-zinc-500')
              }`}
              aria-label="Toggle dark mode"
            >
              <Sun className={`absolute w-3.5 h-3.5 sm:w-4 sm:h-4 transition-all duration-500 ${isDarkMode ? 'rotate-90 scale-0 opacity-0' : 'rotate-0 scale-100 opacity-100'}`} />
              <Moon className={`absolute w-3.5 h-3.5 sm:w-4 sm:h-4 transition-all duration-500 ${isDarkMode ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-0 opacity-0'}`} />
            </button>
            
            <button 
              onClick={handleContactAction}
              className={`hidden md:flex items-center justify-center gap-2 px-4 py-1.5 sm:px-5 sm:py-2 md:px-5 md:py-2 rounded-full font-mono text-[9px] uppercase tracking-widest font-semibold transition-all duration-300 hover:scale-105 active:scale-95 shadow-sm ${
                isDarkMode ? 'bg-white text-black hover:bg-zinc-200' : 'bg-black text-white hover:bg-zinc-800'
              }`}
            >
              <span className={isScrolled ? 'hidden lg:inline' : 'inline'}>Let's Talk</span>
              <ArrowUpRight size={13} className="opacity-70 flex-shrink-0" />
            </button>

            <button 
              onClick={() => setIsMobileNavOpen(!isMobileNavOpen)}
              className={`md:hidden flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full transition-colors ${
                isDarkMode ? 'hover:bg-zinc-800 text-zinc-300' : 'hover:bg-zinc-200 text-zinc-600'
              }`}
              aria-label="Toggle mobile menu"
            >
              {isMobileNavOpen ? <X size={14} className="sm:w-4 sm:h-4" /> : (
                <div className="flex flex-col gap-[3px] sm:gap-[4px] w-[12px] sm:w-[14px]">
                  <div className={`h-[1.5px] w-full rounded-full transition-all duration-300 ${isDarkMode ? 'bg-zinc-300' : 'bg-zinc-600'}`} />
                  <div className={`h-[1.5px] max-w-[80%] rounded-full transition-all duration-300 ${isDarkMode ? 'bg-zinc-300' : 'bg-zinc-600'}`} />
                </div>
              )}
            </button>
          </div>
        </header>
      </div>

      <main className="relative z-10 w-full">
        <section ref={heroContainerRef} id="home" className="h-[400vh] relative z-20">
          <div className="sticky top-0 h-screen w-full flex flex-col items-center justify-center overflow-hidden bg-transparent pointer-events-none">
            <div ref={sceneRef} className="absolute inset-0 z-0 w-full h-screen pointer-events-none">
              <motion.div style={{ opacity: physicsOpacity }} className="absolute inset-0 z-0 w-full h-screen pointer-events-none">
                <div ref={photoRef} className={`absolute top-0 left-0 w-32 h-40 md:w-48 md:h-60 cursor-grab active:cursor-grabbing z-20 select-none opacity-0 pointer-events-auto`} style={{ transition: 'opacity 1s, background-color 0.5s, border-color 0.5s, color 0.5s' }}>
                <motion.div 
                  initial={{ opacity: 0, scale: 0, y: 10 }}
                  animate={isHiVisible ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0, y: 10 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  className={`absolute -top-10 -right-8 md:-top-12 md:-right-12 px-3 py-1.5 md:px-4 md:py-2 rounded-xl md:rounded-2xl shadow-lg border text-xs md:text-sm font-semibold whitespace-nowrap ${isDarkMode ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-white border-zinc-200 text-black'}`}
                >
                  Hi! 👋
                </motion.div>
                <div className="w-full h-full bg-[#c0c0c0] border-[2px] border-t-white border-l-white border-r-black border-b-black p-0.5 md:p-1 flex flex-col" style={{boxShadow: '1px 1px 0px 0px black'}}>
                  {/* Title bar */}
                  <div className="bg-[#000080] text-white text-[10px] md:text-sm px-1 py-0.5 flex justify-between items-center mb-0.5 md:mb-1 shrink-0">
                      <span className="truncate font-sans font-bold tracking-tight px-1">rafael.exe</span>
                      <div className="flex gap-0.5 md:gap-1">
                          <div className="w-3 h-3 md:w-4 md:h-4 bg-[#c0c0c0] border border-t-white border-l-white border-b-black border-r-black flex items-center justify-center">
                              <svg className="w-1.5 h-1.5 md:w-2 md:h-2" viewBox="0 0 10 10" fill="none" stroke="black" strokeWidth="2.5">
                                <path d="M0 5H10" />
                              </svg>
                          </div>
                          <div className="w-3 h-3 md:w-4 md:h-4 bg-[#c0c0c0] border border-t-white border-l-white border-b-black border-r-black flex items-center justify-center pt-[1px]">
                              <svg className="w-1.5 h-1.5 md:w-[9px] md:h-[9px]" viewBox="0 0 10 10" fill="none" stroke="black" strokeWidth="2.5" strokeLinejoin="miter">
                                <rect x="0.5" y="0.5" width="9" height="9" />
                                <rect x="0.5" y="0.5" width="9" height="2" fill="black" />
                              </svg>
                          </div>
                          <div className="w-3 h-3 md:w-4 md:h-4 bg-[#c0c0c0] border border-t-white border-l-white border-b-black border-r-black flex items-center justify-center">
                              <svg className="w-1.5 h-1.5 md:w-[9px] md:h-[9px]" viewBox="0 0 10 10" fill="none" stroke="black" strokeWidth="2.5" strokeLinecap="square">
                                <path d="M1.5 1.5L8.5 8.5M8.5 1.5L1.5 8.5" />
                              </svg>
                          </div>
                      </div>
                  </div>
                  {/* Photo container */}
                  <div className="w-full h-full flex-grow bg-[#c0c0c0] border-[2px] border-t-black border-l-black border-r-white border-b-white overflow-hidden relative bg-center bg-cover">
                    <img 
                      key="dark-v6"
                      src={imgDark} 
                      alt="Rafael Profile" 
                      className="w-full h-full object-cover block pointer-events-none absolute inset-0"
                    />
                    <div className="absolute inset-0 z-10 w-full h-full"></div>
                  </div>
                </div>
              </div>
              
              <a ref={xRef} href="https://x.com/saitokki13" target="_blank" rel="noopener noreferrer" draggable={false} onMouseDown={handleMouseDown} onClick={handleLinkClick} className={`group absolute top-0 left-0 w-[36px] h-[36px] md:w-[60px] md:h-[60px] flex items-center justify-center rounded-xl cursor-grab active:cursor-grabbing z-20 select-none opacity-0 border pointer-events-auto ${isDarkMode ? 'bg-black text-white hover:bg-zinc-900 border-zinc-700' : 'bg-white text-black hover:bg-zinc-100 border-zinc-300'} ${isContactAlert ? (isDarkMode ? 'anim-glow-dark' : 'anim-glow-light') : ''}`} style={{ transition: 'opacity 1s, background-color 0.5s, border-color 0.5s, color 0.5s' }}>
                <svg viewBox="0 0 24 24" className={`w-4 h-4 md:w-7 md:h-7 fill-current pointer-events-none transition-transform duration-300 ${isContactAlert ? 'anim-wiggle' : 'group-hover:scale-110'}`}>
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 22.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              
              <a ref={facebookRef} href="https://www.facebook.com/saikiiiiii/" target="_blank" rel="noopener noreferrer" draggable={false} onMouseDown={handleMouseDown} onClick={handleLinkClick} className={`group absolute top-0 left-0 w-[36px] h-[36px] md:w-[60px] md:h-[60px] flex items-center justify-center rounded-xl bg-[#1877F2] text-white cursor-grab active:cursor-grabbing z-20 select-none opacity-0 hover:bg-[#166FE5] pointer-events-auto ${isContactAlert ? (isDarkMode ? 'anim-glow-dark' : 'anim-glow-light') : ''}`} style={{ transition: 'opacity 1s, background-color 0.5s, border-color 0.5s, color 0.5s' }}>
                <Facebook size={18} className={`md:size-[32px] pointer-events-none transition-transform duration-300 ${isContactAlert ? 'anim-wiggle' : 'group-hover:scale-110'}`} fill="currentColor" strokeWidth={0} />
              </a>
              
              <a ref={githubRef} href="https://github.com/saaikii" target="_blank" rel="noopener noreferrer" draggable={false} onMouseDown={handleMouseDown} onClick={handleLinkClick} className={`group absolute top-0 left-0 w-[36px] h-[36px] md:w-[60px] md:h-[60px] flex items-center justify-center rounded-full cursor-grab active:cursor-grabbing z-20 select-none opacity-0 border pointer-events-auto ${isDarkMode ? 'bg-zinc-800 text-white hover:bg-zinc-700 border-zinc-600' : 'bg-white text-black hover:bg-zinc-100 border-zinc-300'} ${isContactAlert ? (isDarkMode ? 'anim-glow-dark' : 'anim-glow-light') : ''}`} style={{ transition: 'opacity 1s, background-color 0.5s, border-color 0.5s, color 0.5s' }}>
                <Github size={18} className={`md:size-[32px] pointer-events-none transition-transform duration-300 ${isContactAlert ? 'anim-wiggle' : 'group-hover:scale-110'}`} />
              </a>
              </motion.div>
            </div>

            <motion.h1 
              ref={nameRef} 
              style={{ scale, filter: blur, opacity: heroScrollOpacity }}
              className="relative text-[34vw] md:text-[32vw] font-display font-light tracking-tighter leading-none italic z-10 scale-x-105 md:scale-x-110 origin-center whitespace-nowrap pointer-events-none"
              initial="hidden"
              animate={progress >= 100 ? "visible" : "hidden"}
              variants={{
                visible: { 
                  transition: { 
                    staggerChildren: 0.05, 
                    delayChildren: 0.05
                  } 
                },
                hidden: { opacity: 1 } 
              }}
            >
              {glitchChars.map((c, index) => (
                <motion.span
                  key={index}
                  variants={{
                    visible: { 
                      opacity: 1, 
                      y: 0, 
                      rotateX: 0,
                      rotateY: 0,
                      skewX: 0,
                      filter: "blur(0px)",
                      scale: 1,
                      transition: { duration: 1.2, ease: [0.16, 1, 0.3, 1] } 
                    },
                    hidden: { 
                      opacity: 0, 
                      y: 100, 
                      rotateX: 45,
                      rotateY: 15,
                      skewX: 20,
                      filter: "blur(20px)",
                      scale: 1.15,
                    }
                  }}
                  className={`inline-block ${c.fontClass}`}
                  style={{ color: isDarkMode ? "#f4f4f5" : "#18181b" }}
                >
                  {c.original}
                </motion.span>
              ))}
            </motion.h1>
          </div>
        </section>
        <section id="about-wrapper" ref={aboutScrollRef} className="h-[800vh] relative z-20 -mt-[100vh]">
          <div className="sticky top-0 h-screen w-full flex items-center overflow-hidden pointer-events-auto">
            <motion.div style={{ x: aboutX }} className="flex flex-row w-max">
              
              {/* slide 1: About */}
              <div id="about" className="w-screen h-screen flex flex-col justify-center px-6 md:px-12 lg:px-24 flex-shrink-0">
                <motion.div
                  style={{ scale: aboutScale, opacity: aboutOpacity, y: aboutY, filter: aboutBlur, willChange: 'transform, opacity, filter' }}
                  className="w-full max-w-[1600px] mx-auto relative z-10 origin-center pt-24 md:pt-32 pb-12"
                >
            <div className="w-full space-y-8 md:space-y-12">
              <motion.h2 
                initial={{ opacity: 0, y: 30, filter: 'blur(8px)', color: isDarkMode ? '#52525b' : '#a1a1aa' }}
                whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)', color: isDarkMode ? '#f4f4f5' : '#18181b' }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                className={`text-2xl sm:text-3xl md:text-4xl lg:text-[3.5rem] font-light leading-[1.1] tracking-tighter max-w-[95%]`}
              >
                I build digital experiences that combine <em className="font-display italic text-zinc-500">aesthetic purity</em> with rigorous functional engineering.
              </motion.h2>
              
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-start">
                <div className="md:col-span-4 grid grid-cols-3 md:flex md:flex-col gap-6 md:space-y-8">
                  <div className={`border-t ${isDarkMode ? 'border-zinc-800' : 'border-zinc-300'} pt-4 flex flex-col md:flex-row justify-between items-baseline`}>
                    <span className={`font-mono text-[9px] md:text-[10px] uppercase tracking-widest ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>Exp.</span>
                    <span className={`font-display text-2xl md:text-3xl font-light ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>5+</span>
                  </div>
                  <div className={`border-t ${isDarkMode ? 'border-zinc-800' : 'border-zinc-300'} pt-4 flex flex-col md:flex-row justify-between items-baseline`}>
                    <span className={`font-mono text-[9px] md:text-[10px] uppercase tracking-widest ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>Work</span>
                    <span className={`font-display text-2xl md:text-3xl font-light ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>50+</span>
                  </div>
                  <div className={`border-t ${isDarkMode ? 'border-zinc-800' : 'border-zinc-300'} pt-4 flex flex-col md:flex-row justify-between items-baseline`}>
                    <span className={`font-mono text-[9px] md:text-[10px] uppercase tracking-widest ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>Client</span>
                    <span className={`font-display text-2xl md:text-3xl font-light ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>30+</span>
                  </div>
                </div>

                <div className="md:col-span-1 hidden md:block" />

                <div className={`md:col-span-7 text-sm sm:text-base md:text-xl font-light leading-relaxed tracking-tight ${isDarkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>
                  <p>
                    Focused on the intersections of motion design, typographic systems, and advanced interaction models to craft products that do more than just solve problems—they leave a lasting impression.
                  </p>
                </div>
              </div>

              {/* Testimonials Slider */}
              <div className={`mt-8 md:mt-16 pt-8 border-t ${isDarkMode ? 'border-zinc-800' : 'border-zinc-200'}`}>
                <div className="flex items-center gap-4 mb-4 md:mb-8">
                   <span className={`font-mono text-[10px] uppercase tracking-widest ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>03</span>
                   <span className={`font-mono text-[10px] uppercase tracking-widest ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>Testimonials</span>
                </div>
                
                <div className="relative overflow-hidden min-h-[220px] md:min-h-[160px] flex flex-col justify-center">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentTestimonial}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                      className="max-w-4xl"
                    >
                      <blockquote className={`text-base sm:text-xl md:text-2xl lg:text-3xl font-light italic leading-tight tracking-tight ${isDarkMode ? 'text-zinc-200' : 'text-zinc-800'}`}>
                        "{TESTIMONIALS[currentTestimonial]?.quote || ''}"
                      </blockquote>
                      <div className="mt-4 md:mt-6 flex items-center gap-3 md:gap-4">
                        <div className={`w-4 md:w-6 h-[1px] ${isDarkMode ? 'bg-zinc-800' : 'bg-zinc-300'}`} />
                        <div>
                          <p className={`text-xs md:text-sm font-medium ${isDarkMode ? 'text-zinc-100' : 'text-zinc-900'}`}>{TESTIMONIALS[currentTestimonial]?.author || ''}</p>
                          <p className={`text-[10px] md:text-xs tracking-wide ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>{TESTIMONIALS[currentTestimonial]?.title || ''} @ {TESTIMONIALS[currentTestimonial]?.company || ''}</p>
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                  
                  <div className="flex flex-col md:flex-row items-center gap-4 md:gap-6 mt-8 md:absolute md:top-0 md:right-0 md:mt-0">
                    <div className="flex gap-2">
                       {TESTIMONIALS.map((_, idx) => (
                         <div 
                           key={idx} 
                           className={`h-1 rounded-full transition-all duration-500 ${currentTestimonial === idx ? 'w-8 ' + (isDarkMode ? 'bg-zinc-100' : 'bg-zinc-900') : 'w-2 ' + (isDarkMode ? 'bg-zinc-800' : 'bg-zinc-300')}`}
                         />
                       ))}
                    </div>
                    
                    <div className="flex gap-3">
                      <button 
                        onClick={() => setCurrentTestimonial((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)}
                        className={`w-8 h-8 md:w-10 md:h-10 rounded-full border flex items-center justify-center transition-all duration-300 ${isDarkMode ? 'border-zinc-800 hover:border-zinc-400 text-zinc-500 hover:text-white' : 'border-zinc-200 hover:border-black text-zinc-400 hover:text-black'}`}
                      >
                        <ArrowUp className="-rotate-90" size={14} />
                      </button>
                      <button 
                        onClick={() => setCurrentTestimonial((prev) => (prev + 1) % TESTIMONIALS.length)}
                        className={`w-8 h-8 md:w-10 md:h-10 rounded-full border flex items-center justify-center transition-all duration-300 ${isDarkMode ? 'border-zinc-800 hover:border-zinc-400 text-zinc-500 hover:text-white' : 'border-zinc-200 hover:border-black text-zinc-400 hover:text-black'}`}
                      >
                        <ArrowUp className="rotate-90" size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* slide 2: Skills */}
        <div id="skills" className="w-screen h-screen flex flex-col justify-center px-6 md:px-12 lg:px-24 flex-shrink-0 pt-20 md:pt-32 pb-12">
          <motion.div
            style={{ opacity: skillsOpacity, y: skillsY }}
            className="w-full max-w-[1600px] mx-auto relative z-10"
          >
            <div className="w-full space-y-10 md:space-y-20 mt-8 md:mt-16">
              <motion.h2 
                initial={{ opacity: 0, y: 30, filter: 'blur(8px)', color: isDarkMode ? '#52525b' : '#a1a1aa' }}
                whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)', color: isDarkMode ? '#f4f4f5' : '#18181b' }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                className={`text-2xl sm:text-3xl md:text-5xl lg:text-[4.5rem] font-light leading-[1.05] tracking-tighter max-w-[95%]`}
              >
                Mastery across <em className="font-display italic text-zinc-500">core disciplines</em> and emerging tech.
              </motion.h2>
              
              <div 
                ref={skillsScrollRef}
                style={{ x: window.innerWidth < 768 ? skillsX : "0%" }}
                className="relative flex flex-row md:grid md:grid-cols-3 gap-6 md:gap-8 items-start min-h-[400px] w-full px-6 -mx-6 md:px-0 md:mx-0"
              >
                {/* Column 1 */}
                <motion.div 
                  style={{ opacity: skillFocus1, scale: skillScale1 }}
                  className="w-[85vw] flex-shrink-0 snap-center md:w-auto flex flex-col space-y-4 md:space-y-12 transition-all duration-300 max-md:!opacity-100 max-md:!scale-100"
                >
                  <div className="flex items-center gap-4">
                    <span className={`font-mono text-[10px] md:text-xs uppercase tracking-widest ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>01</span>
                    <span className={`font-mono text-[10px] md:text-xs uppercase tracking-widest ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>Design</span>
                  </div>
                  <ul className={`text-base sm:text-lg md:text-3xl font-light tracking-tight ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'} space-y-2 md:space-y-6`}>
                    <li className={`border-b ${isDarkMode ? 'border-zinc-800' : 'border-zinc-300'} pb-4 lg:pb-8 flex justify-between group cursor-pointer hover:text-zinc-500 transition-colors`}>
                       <div className="flex items-center gap-3 md:gap-4">
                         <motion.div
                           initial={{ opacity: 0, scale: 0.5 }}
                           whileInView={{ opacity: 1, scale: 1 }}
                           viewport={{ once: true }}
                           animate={{ y: [0, -4, 0] }}
                           whileHover={{ scale: 1.4, rotate: 15 }}
                           transition={{ animate: { duration: 3, repeat: Infinity, ease: "easeInOut" }, hover: { type: "spring", stiffness: 400, damping: 10 } }}
                         >
                           <MousePointer2 size={window.innerWidth < 768 ? 18 : 24} className="opacity-40 group-hover:opacity-100 transition-opacity" />
                         </motion.div>
                         <HoppingText text="Interaction Design" />
                       </div>
                       <span className="font-mono text-sm opacity-0 group-hover:opacity-100 transition-opacity">↗</span>
                    </li>
                    <li className={`border-b ${isDarkMode ? 'border-zinc-800' : 'border-zinc-300'} pb-4 lg:pb-8 flex justify-between group cursor-pointer hover:text-zinc-500 transition-colors`}>
                       <div className="flex items-center gap-3 md:gap-4">
                         <motion.div
                           initial={{ opacity: 0, scale: 0.5 }}
                           whileInView={{ opacity: 1, scale: 1 }}
                           viewport={{ once: true }}
                           animate={{ scale: [1, 1.1, 1] }}
                           whileHover={{ scale: 1.3, y: -6 }}
                           transition={{ animate: { duration: 4, repeat: Infinity, ease: "easeInOut" }, hover: { type: "spring", stiffness: 300, damping: 8 } }}
                         >
                           <AppWindow size={window.innerWidth < 768 ? 18 : 24} className="opacity-40 group-hover:opacity-100 transition-opacity" />
                         </motion.div>
                         <HoppingText text="User Interfaces" />
                       </div>
                       <span className="font-mono text-sm opacity-0 group-hover:opacity-100 transition-opacity">↗</span>
                    </li>
                    <li className={`border-b ${isDarkMode ? 'border-zinc-800' : 'border-zinc-300'} pb-4 lg:pb-8 flex justify-between group cursor-pointer hover:text-zinc-500 transition-colors`}>
                       <div className="flex items-center gap-3 md:gap-4">
                         <motion.div
                           initial={{ opacity: 0, scale: 0.5 }}
                           whileInView={{ opacity: 1, scale: 1 }}
                           viewport={{ once: true }}
                           animate={{ rotate: [-8, 8, -8] }}
                           whileHover={{ scale: 1.4, rotate: 0 }}
                           transition={{ animate: { duration: 5, repeat: Infinity, ease: "easeInOut" }, hover: { type: "spring", stiffness: 300, damping: 8 } }}
                         >
                           <Type size={window.innerWidth < 768 ? 18 : 24} className="opacity-40 group-hover:opacity-100 transition-opacity" />
                         </motion.div>
                         <HoppingText text="Typography Systems" />
                       </div>
                       <span className="font-mono text-sm opacity-0 group-hover:opacity-100 transition-opacity">↗</span>
                    </li>
                    <li className={`border-b ${isDarkMode ? 'border-zinc-800' : 'border-zinc-300'} pb-4 lg:pb-8 flex justify-between group cursor-pointer hover:text-zinc-500 transition-colors`}>
                       <div className="flex items-center gap-3 md:gap-4">
                         <motion.div
                           initial={{ opacity: 0, scale: 0.5 }}
                           whileInView={{ opacity: 1, scale: 1 }}
                           viewport={{ once: true }}
                           animate={{ y: [0, 4, 0] }}
                           whileHover={{ scale: 1.35, rotate: -15 }}
                           transition={{ animate: { duration: 3.5, repeat: Infinity, ease: "easeInOut" }, hover: { type: "spring", stiffness: 300, damping: 8 } }}
                         >
                           <BoxSelect size={window.innerWidth < 768 ? 18 : 24} className="opacity-40 group-hover:opacity-100 transition-opacity" />
                         </motion.div>
                         <HoppingText text="Design Systems" />
                       </div>
                       <span className="font-mono text-sm opacity-0 group-hover:opacity-100 transition-opacity">↗</span>
                    </li>
                  </ul>
                </motion.div>

                {/* Column 2 */}
                <motion.div 
                  style={{ opacity: skillFocus2, scale: skillScale2 }}
                  className="w-[85vw] flex-shrink-0 snap-center md:w-auto flex flex-col space-y-4 md:space-y-12 transition-all duration-300 max-md:!opacity-100 max-md:!scale-100"
                >
                  <div className="flex items-center gap-4">
                    <span className={`font-mono text-[10px] md:text-xs uppercase tracking-widest ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>02</span>
                    <span className={`font-mono text-[10px] md:text-xs uppercase tracking-widest ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>Engineering</span>
                  </div>
                  <ul className={`text-base sm:text-lg md:text-3xl font-light tracking-tight ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'} space-y-2 md:space-y-6`}>
                    <li className={`border-b ${isDarkMode ? 'border-zinc-800' : 'border-zinc-300'} pb-4 lg:pb-8 flex justify-between group cursor-pointer hover:text-zinc-500 transition-colors`}>
                       <div className="flex items-center gap-3 md:gap-4">
                         <motion.div
                           initial={{ opacity: 0, scale: 0.5 }}
                           whileInView={{ opacity: 1, scale: 1 }}
                           viewport={{ once: true }}
                           animate={{ rotate: [0, 360] }}
                           whileHover={{ scale: 1.4, rotate: 0 }}
                           transition={{ animate: { duration: 20, repeat: Infinity, ease: "linear" }, hover: { type: "spring", stiffness: 300, damping: 8 } }}
                         >
                           <Code size={window.innerWidth < 768 ? 18 : 24} className="opacity-40 group-hover:opacity-100 transition-opacity" />
                         </motion.div>
                         <HoppingText text="React / Next.js" />
                       </div>
                       <span className="font-mono text-sm opacity-0 group-hover:opacity-100 transition-opacity">↗</span>
                    </li>
                    <li className={`border-b ${isDarkMode ? 'border-zinc-800' : 'border-zinc-300'} pb-4 lg:pb-8 flex justify-between group cursor-pointer hover:text-zinc-500 transition-colors`}>
                       <div className="flex items-center gap-3 md:gap-4">
                         <motion.div
                           initial={{ opacity: 0, scale: 0.5 }}
                           whileInView={{ opacity: 1, scale: 1 }}
                           viewport={{ once: true }}
                           animate={{ opacity: [0.4, 1, 0.4] }}
                           whileHover={{ scale: 1.5, opacity: 1, filter: "drop-shadow(0 0 10px #60a5fa)" }}
                           transition={{ animate: { duration: 1.5, repeat: Infinity, ease: "easeInOut" }, hover: { type: "spring", stiffness: 300, damping: 8 } }}
                         >
                           <Cpu size={window.innerWidth < 768 ? 18 : 24} className="opacity-40 group-hover:opacity-100 transition-opacity text-blue-400/50 group-hover:text-blue-400" />
                         </motion.div>
                         <HoppingText text="TypeScript" />
                       </div>
                       <span className="font-mono text-sm opacity-0 group-hover:opacity-100 transition-opacity">↗</span>
                    </li>
                    <li className={`border-b ${isDarkMode ? 'border-zinc-800' : 'border-zinc-300'} pb-4 lg:pb-8 flex justify-between group cursor-pointer hover:text-zinc-500 transition-colors`}>
                       <div className="flex items-center gap-3 md:gap-4">
                         <motion.div
                           initial={{ opacity: 0, scale: 0.5 }}
                           whileInView={{ opacity: 1, scale: 1 }}
                           viewport={{ once: true }}
                           animate={{ scale: [1, 1.2, 1], filter: ["brightness(1)", "brightness(1.5)", "brightness(1)"] }}
                           whileHover={{ scale: 1.6, filter: "drop-shadow(0 0 16px #facc15)" }}
                           transition={{ animate: { duration: 2, repeat: Infinity, ease: "easeInOut" }, hover: { type: "spring", stiffness: 300, damping: 8 } }}
                         >
                           <Zap size={window.innerWidth < 768 ? 18 : 24} className="opacity-40 group-hover:opacity-100 transition-opacity text-yellow-400/50 group-hover:text-yellow-400" />
                         </motion.div>
                         <HoppingText text="Creative Dev" />
                       </div>
                       <span className="font-mono text-sm opacity-0 group-hover:opacity-100 transition-opacity">↗</span>
                    </li>
                    <li className={`border-b ${isDarkMode ? 'border-zinc-800' : 'border-zinc-300'} pb-4 lg:pb-8 flex justify-between group cursor-pointer hover:text-zinc-500 transition-colors`}>
                       <div className="flex items-center gap-3 md:gap-4">
                         <motion.div
                           animate={{ scale: [1, 1.1, 1], x: [-2, 2, -2] }}
                           whileHover={{ scale: 1.4, filter: "drop-shadow(0 0 10px #ef4444)" }}
                           transition={{ animate: { duration: 0.8, repeat: Infinity, ease: "linear" }, hover: { type: "spring", stiffness: 300, damping: 8 } }}
                         >
                           <Activity size={window.innerWidth < 768 ? 18 : 24} className="opacity-40 group-hover:opacity-100 transition-opacity text-red-500/50 group-hover:text-red-500" />
                         </motion.div>
                         <HoppingText text=" GSAP / Motion" />
                       </div>
                       <span className="font-mono text-sm opacity-0 group-hover:opacity-100 transition-opacity">↗</span>
                    </li>
                  </ul>
                </motion.div>

                {/* Column 3 */}
                <motion.div 
                  style={{ opacity: skillFocus3, scale: skillScale3 }}
                  className="w-[85vw] flex-shrink-0 snap-center md:w-auto flex flex-col space-y-4 md:space-y-12 transition-all duration-300 max-md:!opacity-100 max-md:!scale-100"
                >
                  <div className="flex items-center gap-4">
                    <span className={`font-mono text-[10px] md:text-xs uppercase tracking-widest ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>03</span>
                    <span className={`font-mono text-[10px] md:text-xs uppercase tracking-widest ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>Tooling</span>
                  </div>
                  <ul className={`text-base sm:text-lg md:text-3xl font-light tracking-tight ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'} space-y-2 md:space-y-6`}>
                    <li className={`border-b ${isDarkMode ? 'border-zinc-800' : 'border-zinc-300'} pb-4 lg:pb-8 flex justify-between group cursor-pointer hover:text-zinc-500 transition-colors`}>
                       <div className="flex items-center gap-3 md:gap-4">
                         <motion.div
                           animate={{ y: [0, -3, 0], rotate: [0, 5, 0] }}
                           whileHover={{ scale: 1.4, rotate: 0, y: -10 }}
                           transition={{ animate: { duration: 4, repeat: Infinity, ease: "easeInOut" }, hover: { type: "spring", stiffness: 300, damping: 8 } }}
                         >
                           <Figma size={window.innerWidth < 768 ? 18 : 24} className="opacity-40 group-hover:opacity-100 transition-opacity" />
                         </motion.div>
                         <HoppingText text="Figma" />
                       </div>
                       <span className="font-mono text-sm opacity-0 group-hover:opacity-100 transition-opacity">↗</span>
                    </li>
                    <li className={`border-b ${isDarkMode ? 'border-zinc-800' : 'border-zinc-300'} pb-4 lg:pb-8 flex justify-between group cursor-pointer hover:text-zinc-500 transition-colors`}>
                       <div className="flex items-center gap-3 md:gap-4">
                         <motion.div
                           animate={{ skewX: [-10, 10, -10] }}
                           whileHover={{ scale: 1.3, skewX: 0, filter: "drop-shadow(0 0 10px #ffffff)" }}
                           transition={{ animate: { duration: 3, repeat: Infinity, ease: "easeInOut" }, hover: { type: "spring", stiffness: 300, damping: 8 } }}
                         >
                           <Wind size={window.innerWidth < 768 ? 18 : 24} className="opacity-40 group-hover:opacity-100 transition-opacity" />
                         </motion.div>
                         <HoppingText text="Framer" />
                       </div>
                       <span className="font-mono text-sm opacity-0 group-hover:opacity-100 transition-opacity">↗</span>
                    </li>
                    <li className={`border-b ${isDarkMode ? 'border-zinc-800' : 'border-zinc-300'} pb-4 lg:pb-8 flex justify-between group cursor-pointer hover:text-zinc-500 transition-colors`}>
                       <div className="flex items-center gap-3 md:gap-4">
                         <motion.div
                           animate={{ rotate: [0, 15, -15, 0] }}
                           whileHover={{ scale: 1.5, rotate: 360 }}
                           transition={{ animate: { duration: 5, repeat: Infinity, ease: "easeInOut" }, hover: { duration: 0.6, ease: "backOut" } }}
                         >
                           <Palette size={window.innerWidth < 768 ? 18 : 24} className="opacity-40 group-hover:opacity-100 transition-opacity" />
                         </motion.div>
                         <HoppingText text="Adobe CC" />
                       </div>
                       <span className="font-mono text-sm opacity-0 group-hover:opacity-100 transition-opacity">↗</span>
                    </li>
                    <li className={`border-b ${isDarkMode ? 'border-zinc-800' : 'border-zinc-300'} pb-4 lg:pb-8 flex justify-between group cursor-pointer hover:text-zinc-500 transition-colors`}>
                       <div className="flex items-center gap-3 md:gap-4">
                         <motion.div
                           animate={{ scale: [1, 1.05, 1], rotateY: [0, 180, 360] }}
                           whileHover={{ scale: 1.5, rotateY: 360, filter: "drop-shadow(0 0 10px rgba(255,255,255,0.3))" }}
                           transition={{ animate: { duration: 6, repeat: Infinity, ease: "easeInOut" }, hover: { type: "spring", stiffness: 300, damping: 15 } }}
                         >
                           <Box size={window.innerWidth < 768 ? 18 : 24} className="opacity-40 group-hover:opacity-100 transition-opacity" />
                         </motion.div>
                         <HoppingText text="Spline / 3D" />
                       </div>
                       <span className="font-mono text-sm opacity-0 group-hover:opacity-100 transition-opacity">↗</span>
                    </li>
                  </ul>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  </section>

        <section ref={worksRef} id="works" className="h-[400vh]">
          <div className="sticky top-0 h-screen flex flex-col justify-center overflow-hidden pointer-events-auto">
            <motion.h2 
              initial={{ opacity: 0, y: 30, filter: 'blur(8px)', color: isDarkMode ? '#52525b' : '#a1a1aa' }}
              whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)', color: isDarkMode ? '#f4f4f5' : '#18181b' }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
              className={`absolute top-24 left-6 md:left-12 lg:left-24 text-2xl md:text-4xl font-light tracking-tighter z-30`}
            >
              Selected <em className="font-display italic text-zinc-500">Works</em>
            </motion.h2>
            <motion.div style={{ x }} className="flex flex-row items-center gap-12 md:gap-32 w-max px-6 md:px-12 lg:px-24 mt-24">
              {PROJECTS.map((project, index) => (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                >
                  <motion.div 
                    layoutId={`project-${project.id}`}
                    className="group cursor-pointer flex-shrink-0 w-[90vw] md:w-[60vw] max-w-[900px] relative"
                    onClick={() => {
                      setSelectedProject(project);
                      setCurrentImageIndex(0);
                    }}
                    whileHover={{ scale: 0.98 }}
                    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <div className="flex flex-col gap-4 md:gap-10">
                      {/* Image Container */}
                      <div className={`aspect-[16/10] overflow-hidden relative transition-all duration-700 ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-zinc-100 border-zinc-200'}`}>
                        <SafeImage 
                          src={project.image} 
                          alt={project.title} 
                          style={{ x: worksImageX, scale: 1.15 }}
                          className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.10] transition-transform duration-[1.5s] ease-out mix-blend-luminosity hover:mix-blend-normal opacity-80 group-hover:opacity-100" 
                          referrerPolicy="no-referrer" 
                          loading="lazy" 
                          aspectRatio="16/10"
                          containerClassName="w-full h-full"
                          fallbackSrc="https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80"
                        />
                        <div className="absolute inset-0 border border-black/10 dark:border-white/10 pointer-events-none" />
                      </div>

                      {/* Content Container */}
                      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6 px-2">
                        <div>
                          <div className="flex items-center gap-3 mb-2 md:mb-3">
                            <span className={`font-mono text-[10px] md:text-xs uppercase tracking-widest ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>{String(index + 1).padStart(2, '0')}</span>
                            <span className={`h-px w-6 md:w-8 ${isDarkMode ? 'bg-zinc-700' : 'bg-zinc-300'}`} />
                            <span className={`font-mono text-[10px] md:text-xs uppercase tracking-widest ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>{project.year}</span>
                          </div>
                          <h3 className={`text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-light tracking-tighter transition-colors group-hover:text-zinc-500 ${isDarkMode ? 'text-zinc-100' : 'text-zinc-900'}`}>
                            {project.title}
                          </h3>
                          {project.tags && project.tags.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-3 md:mt-4">
                              {project.tags.map(tag => (
                                <span 
                                  key={tag} 
                                  className={`text-[10px] sm:text-xs font-mono uppercase tracking-wider px-2 py-1 rounded-sm border ${
                                    isDarkMode 
                                      ? 'bg-zinc-900 border-zinc-800 text-zinc-400' 
                                      : 'bg-zinc-100 border-zinc-200 text-zinc-600'
                                  }`}
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        
                        <div className="flex flex-col md:items-end gap-2 md:gap-3">
                          <p className={`text-base md:text-xl font-light ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>{project.category}</p>
                          <div className="flex flex-wrap gap-1.5 md:gap-2 md:justify-end">
                            {project.technologies.slice(0, 3).map((tech) => (
                              <div key={tech.name} title={tech.name} className={`flex items-center justify-center w-7 h-7 md:w-10 md:h-10 rounded-full transition-all duration-300 ${isDarkMode ? 'bg-zinc-800 text-zinc-400' : 'bg-zinc-100 text-zinc-500 hover:scale-110'}`}>
                                {tech.icon}
                              </div>
                            ))}
                            {project.technologies.length > 3 && (
                               <div className={`flex items-center justify-center w-7 h-7 md:w-10 md:h-10 rounded-full font-mono text-[10px] md:text-xs ${isDarkMode ? 'bg-zinc-800 text-zinc-400' : 'bg-zinc-100 text-zinc-500'}`}>
                                 +{project.technologies.length - 3}
                               </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        <section id="experiences" ref={experiencesRef} className="h-[400vh] relative z-20">
          <div className="sticky top-0 h-screen w-full flex flex-col justify-center px-6 md:px-12 lg:px-24 pt-20 md:pt-32 pb-12">
            <div className="max-w-[1600px] mx-auto w-full">
              <motion.div>
                <div className="flex flex-col xl:flex-row xl:items-end justify-between mb-12 gap-8">
                  <motion.h2 
                    initial={{ opacity: 0, y: 30, filter: 'blur(8px)', color: isDarkMode ? '#52525b' : '#a1a1aa' }}
                    whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)', color: isDarkMode ? '#f4f4f5' : '#18181b' }}
                    viewport={{ once: true, margin: '-50px' }}
                    transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                    className={`text-4xl md:text-5xl lg:text-[4.5rem] leading-[1.05] font-light tracking-tighter`}
                  >
                    Professional <br className="hidden md:block" />
                    <em className="font-display italic text-zinc-500">Timeline</em>
                  </motion.h2>
                  <div className="flex flex-col items-start md:items-end gap-6">
                    <p className={`max-w-md text-lg lg:text-xl font-light md:text-right ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                      A chronological overview of my structural roles, combining deep product thinking with high-craft execution.
                    </p>
                    <div className="relative group p-[2px] rounded-full overflow-hidden transition-transform duration-300 hover:scale-[1.02] shadow-lg">
                      {/* Interactive RGB Strip Border - Always active for visibility */}
                      <div className="absolute inset-[-150%] bg-[conic-gradient(from_0deg,#ff0000,#ffff00,#00ff00,#00ffff,#0000ff,#ff00ff,#ff0000)] animate-beam opacity-80" />
                      
                      {/* RGB Glow Layer - Intense on Hover */}
                      <div className="absolute inset-[-150%] bg-[conic-gradient(from_0deg,#ff0000,#ffff00,#00ff00,#00ffff,#0000ff,#ff00ff,#ff0000)] animate-beam opacity-0 group-hover:opacity-100 blur-2xl transition-opacity duration-500" />

                      <button 
                        onClick={() => setIsResumeOpen(true)}
                        className={`relative z-10 flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-medium transition-all duration-300 ${isDarkMode ? 'bg-zinc-950 text-zinc-300 group-hover:text-white' : 'bg-white text-zinc-600 group-hover:text-black'}`}
                      >
                        <Briefcase size={16} className="transition-transform group-hover:scale-110" />
                        View Full CV
                      </button>
                    </div>
                  </div>
                </div>

                <div className={`flex flex-col border-t ${isDarkMode ? 'border-zinc-800' : 'border-zinc-200'}`}>
                  {EXPERIENCES.map((exp, i) => {
                    return (
                      <ExperienceAccordionItem 
                        key={exp.id} 
                        exp={exp} 
                        i={i} 
                        isDarkMode={isDarkMode} 
                        isOpen={openExperienceIndex === i}
                      />
                    );
                  })}
                </div>
              </motion.div>
            </div>
          </div>
        </section>
      </main>

      <footer 
        ref={footerRef}
        onMouseMove={handleFooterMouseMove}
        onMouseLeave={handleFooterMouseLeave}
        className={`sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center transition-colors duration-500 cursor-crosshair bg-black`}
        style={{ perspective: '1200px' }}
      >
        {/* Base ambient light container */}
        <div className="absolute inset-0 pointer-events-none" />

        <motion.div
          className="w-full h-full flex items-center justify-center pointer-events-none"
          style={{ rotateX: footerRotateX, rotateY: footerRotateY, transformStyle: 'preserve-3d' }}
        >
          <style>{`
            @keyframes tunnel-floor {
              0% { background-position: 0 0; }
              100% { background-position: 0 100px; }
            }
            @keyframes tunnel-ceiling {
              0% { background-position: 0 0; }
              100% { background-position: 0 -100px; }
            }
            @keyframes tunnel-left {
              0% { background-position: 0 0; }
              100% { background-position: 100px 0; }
            }
            @keyframes tunnel-right {
              0% { background-position: 0 0; }
              100% { background-position: -100px 0; }
            }
            .animate-tunnel-floor {
              animation: tunnel-floor 2.5s linear infinite;
            }
            .animate-tunnel-ceiling {
              animation: tunnel-ceiling 2.5s linear infinite;
            }
            .animate-tunnel-left {
              animation: tunnel-left 2.5s linear infinite;
            }
            .animate-tunnel-right {
              animation: tunnel-right 2.5s linear infinite;
            }
          `}</style>
          
          {/* Fog in the distance so it looks infinite */}
          <div
            className="absolute top-1/2 left-1/2 w-[1600px] h-[1600px] pointer-events-none"
            style={{ 
              transform: 'translate(-50%, -50%) translateZ(-800px)',
              background: 'radial-gradient(circle, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 80%)',
              zIndex: -1
            }}
          />

          {/* Floor Grid */}
          <div
            className="absolute top-1/2 left-1/2 w-[4000px] h-[4000px] pointer-events-none animate-tunnel-floor"
            style={{ 
              transform: 'translate(-50%, -50%) rotateX(90deg) translateZ(500px)',
              backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27100%27 height=%27100%27 viewBox=%270 0 100 100%27%3E%3Cg fill=%27none%27 stroke=%27white%27 stroke-width=%271%27%3E%3Cpath d=%27M100 0H0V100%27/%3E%3C/g%3E%3C/svg%3E")',
              backgroundSize: '100px 100px',
              opacity: 0.15,
              willChange: 'transform, background-position'
            }}
          />
          
          {/* Ceiling Grid */}
          <div
            className="absolute top-1/2 left-1/2 w-[4000px] h-[4000px] pointer-events-none animate-tunnel-ceiling"
            style={{ 
              transform: 'translate(-50%, -50%) rotateX(-90deg) translateZ(500px)',
              backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27100%27 height=%27100%27 viewBox=%270 0 100 100%27%3E%3Cg fill=%27none%27 stroke=%27white%27 stroke-width=%271%27%3E%3Cpath d=%27M100 0H0V100%27/%3E%3C/g%3E%3C/svg%3E")',
              backgroundSize: '100px 100px',
              opacity: 0.15,
              willChange: 'transform, background-position'
            }}
          />

          {/* Left Wall Grid */}
          <div
            className="absolute top-1/2 left-1/2 w-[4000px] h-[4000px] pointer-events-none animate-tunnel-left"
            style={{ 
              transform: 'translate(-50%, -50%) rotateY(-90deg) translateZ(500px)',
              backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27100%27 height=%27100%27 viewBox=%270 0 100 100%27%3E%3Cg fill=%27none%27 stroke=%27white%27 stroke-width=%271%27%3E%3Cpath d=%27M100 0H0V100%27/%3E%3C/g%3E%3C/svg%3E")',
              backgroundSize: '100px 100px',
              opacity: 0.15,
              willChange: 'transform, background-position'
            }}
          />

          {/* Right Wall Grid */}
          <div
            className="absolute top-1/2 left-1/2 w-[4000px] h-[4000px] pointer-events-none animate-tunnel-right"
            style={{ 
              transform: 'translate(-50%, -50%) rotateY(90deg) translateZ(500px)',
              backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27100%27 height=%27100%27 viewBox=%270 0 100 100%27%3E%3Cg fill=%27none%27 stroke=%27white%27 stroke-width=%271%27%3E%3Cpath d=%27M100 0H0V100%27/%3E%3C/g%3E%3C/svg%3E")',
              backgroundSize: '100px 100px',
              opacity: 0.15,
              willChange: 'transform, background-position'
            }}
          />



          <div
            className="absolute inset-0 flex flex-col items-center justify-center px-6 md:px-12 lg:px-24 pointer-events-none"
            style={{ transform: 'translateZ(100px)' }}
          >
            <div className="w-full flex flex-col md:flex-row justify-between items-start md:items-center gap-16 md:gap-32 z-10 pointer-events-none">
              
              {/* Left Column */}
              <div className="flex flex-col gap-6 md:gap-8 pointer-events-auto block relative">
                <motion.h2 
                   onClick={handleContactAction}
                   className={`text-5xl md:text-7xl lg:text-[7rem] xl:text-[8rem] font-light tracking-tighter leading-[1.05] group cursor-pointer transition-all duration-500 ease-out relative`}
                   whileHover={{ scale: 1.02, textShadow: isDarkMode ? "0 0 16px rgba(255,255,255,0.4)" : "0 0 16px rgba(0,0,0,0.15)" }}
                 >
                   <div className={`absolute inset-[-20%] -z-10 rounded-full blur-[80px] transition-opacity duration-500 opacity-0 group-hover:opacity-100 ${isDarkMode ? 'bg-white/10' : 'bg-black/5'}`} />
                   <span className={`block transition-colors duration-500 ease-out ${isDarkMode ? 'group-hover:text-zinc-100' : 'group-hover:text-zinc-800'}`}>
                     Let's build <br className="hidden md:block" />
                   </span>
                   <em 
                      className={`font-display italic block transition-colors duration-500 ease-out ${isDarkMode ? 'text-zinc-400 group-hover:text-zinc-200' : 'text-zinc-500 group-hover:text-zinc-600'}`}
                   >
                     together.
                   </em>
                 </motion.h2>
              </div>

              {/* Footer Navigation */}
              <nav className="flex flex-col gap-4 pointer-events-auto">
                {['home', 'about', 'skills', 'works', 'experiences'].map((section) => (
                  <a
                    key={section}
                    href={`#${section}`}
                    onClick={(e) => { scrollToSection(e, section); }} 
                    className="text-lg font-mono uppercase tracking-widest text-zinc-400 hover:text-white transition-colors"
                  >
                    {section}
                  </a>
                ))}
              </nav>

              {/* Right Column */}
              <div className="flex flex-col md:flex-row gap-12 md:gap-24 md:items-center pointer-events-auto">
                <div className="flex flex-row md:flex-col gap-4 mt-2 md:mt-0">
                  <a href="https://x.com/saitokki13" target="_blank" rel="noopener noreferrer" aria-label="X" className={`group w-12 h-12 md:w-14 md:h-14 flex items-center justify-center rounded-xl border bg-black/20 backdrop-blur-md text-white hover:bg-black/40 border-white/10 transition-all duration-300`}>
                    <svg viewBox="0 0 24 24" className="w-5 h-5 md:w-6 md:h-6 fill-current pointer-events-none transition-transform duration-300 group-hover:scale-110">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 22.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                  </a>
                  <a href="https://www.facebook.com/saikiiiiii/" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className={`group w-12 h-12 md:w-14 md:h-14 flex items-center justify-center rounded-xl bg-black/20 backdrop-blur-md text-white hover:bg-[#1877F2] border-white/10 transition-all duration-300`}>
                    <Facebook size={20} className="md:w-6 md:h-6 pointer-events-none transition-transform duration-300 group-hover:scale-110" fill="currentColor" strokeWidth={0} />
                  </a>
                  <a href="https://github.com/saaikii" target="_blank" rel="noopener noreferrer" aria-label="GitHub" className={`group w-12 h-12 md:w-14 md:h-14 flex items-center justify-center rounded-full border bg-black/20 backdrop-blur-md text-white hover:bg-black/40 border-white/10 transition-all duration-300`}>
                    <Github size={20} className="md:w-6 md:h-6 pointer-events-none transition-transform duration-300 group-hover:scale-110" />
                  </a>
                </div>
              </div>
            </div>
            
            {/* Copyright */}
            <div className={`absolute bottom-6 md:bottom-12 left-6 md:left-12 lg:left-24 text-[10px] md:text-xs font-mono tracking-widest uppercase opacity-70 text-white`}>
              © 2026 Rafael. All Rights Reserved.
            </div>
          </div>

          {/* The Front Frame Walls (Inner Shadow creates the 3D 'Box' opening) */}
          <div
            className="absolute inset-[-5%] md:inset-[-10%] pointer-events-none"
            style={{
              transform: 'translateZ(200px)',
              boxShadow: isDarkMode 
                ? 'inset 0 0 200px 120px rgba(47, 6, 22, 1)' 
                : 'inset 0 0 200px 120px rgba(128, 0, 128, 1)'
            }}
          />
          {/* Hardened Front Edge */}
          <div
            className="absolute inset-[-10%] pointer-events-none"
            style={{
              transform: 'translateZ(300px)',
              border: isDarkMode ? '80px solid rgba(47, 6, 22, 1)' : '80px solid rgba(128, 0, 128, 1)'
            }}
          />
        </motion.div>
      </footer>

      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`fixed inset-0 z-[100] grid grid-cols-1 lg:grid-cols-2 lg:h-[100dvh] overflow-y-auto lg:overflow-hidden ${isDarkMode ? 'bg-[#09090b] text-zinc-100' : 'bg-[#f8f9fa] text-zinc-900'}`}
          >
            <motion.div
              layoutId={`project-${selectedProject.id}`}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0 w-full h-full pointer-events-none"
              style={{ zIndex: 0 }}
            >
              <div className={`w-full h-full ${isDarkMode ? 'bg-[#09090b]' : 'bg-[#f8f9fa]'}`} />
            </motion.div>
            
            {/* Left Content / Image Viewer */}
            <div className="w-full h-[50vh] lg:h-full relative group bg-black/5 overflow-hidden z-10 flex flex-col justify-end lg:justify-center p-6 sm:p-12">
              <button
                onClick={() => setSelectedProject(null)}
                className={`absolute top-6 left-6 md:top-8 md:left-8 z-50 flex items-center gap-3 px-5 py-3 rounded-full backdrop-blur-xl transition-all duration-300 hover:scale-105 group border ${isDarkMode ? 'bg-black/30 border-white/10 hover:bg-black/50 text-white' : 'bg-white/50 border-black/10 hover:bg-white/80 text-black shadow-sm'}`}
              >
                <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                <span className="font-mono text-[9px] sm:text-[10px] uppercase tracking-widest font-semibold pt-[1px]">Back to Works</span>
              </button>

              <AnimatePresence mode="wait">
                <motion.div
                  key={currentImageIndex}
                  initial={{ opacity: 0, scale: 1.05 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                  className={`absolute inset-0 w-full h-full ${selectedProject.images && selectedProject.images.length > 1 ? 'cursor-pointer' : ''}`}
                  onClick={(e) => {
                    if (selectedProject.images && selectedProject.images.length > 1) {
                      e.stopPropagation();
                      setCurrentImageIndex(prev => prev === selectedProject.images!.length - 1 ? 0 : prev + 1);
                    }
                  }}
                >
                  <SafeImage 
                    src={selectedProject.images && selectedProject.images.length > 0 ? selectedProject.images[currentImageIndex] : selectedProject.image} 
                    alt={`${selectedProject.title} preview ${currentImageIndex + 1}`} 
                    className="w-full h-full object-cover"
                    forceLoad={true}
                  />
                  <div className="absolute inset-0 bg-black/10 transition-colors duration-300 hover:bg-black/0" />
                </motion.div>
              </AnimatePresence>

              {selectedProject.images && selectedProject.images.length > 1 && (
                <div className="absolute bottom-6 md:bottom-12 right-6 md:right-12 z-20 flex gap-4 md:gap-6 items-center">
                  <div className="flex gap-2 p-2 rounded-full backdrop-blur-md bg-black/20 border border-white/10">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        setCurrentImageIndex(prev => prev === 0 ? selectedProject.images!.length - 1 : prev - 1);
                      }}
                      className="p-3 md:p-4 rounded-full transition-all duration-300 hover:bg-white/20 text-white"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        setCurrentImageIndex(prev => prev === selectedProject.images!.length - 1 ? 0 : prev + 1);
                      }}
                      className="p-3 md:p-4 rounded-full transition-all duration-300 hover:bg-white/20 text-white"
                    >
                      <ChevronRight size={18} />
                    </button>
                  </div>
                  
                  <div className="hidden md:flex gap-2">
                    {selectedProject.images.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={(e) => { e.stopPropagation(); setCurrentImageIndex(idx); }}
                        className={`h-1 transition-all duration-500 rounded-full ${idx === currentImageIndex ? 'bg-white w-8' : 'bg-white/30 hover:bg-white/60 w-2'}`}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Content */}
            <div className={`w-full lg:h-full overflow-y-auto no-scrollbar relative z-10 flex flex-col justify-center px-6 py-12 md:px-16 lg:px-24 xl:px-32 ${isDarkMode ? 'bg-[#09090b]' : 'bg-[#f8f9fa]'}`}>
              <motion.div 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="mb-8 flex items-center gap-4"
              >
                <div className={`h-px w-8 ${isDarkMode ? 'bg-zinc-700' : 'bg-zinc-300'}`} />
                <span className={`font-mono text-[10px] uppercase tracking-widest font-semibold ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>{selectedProject.year}</span>
                <span className={`font-mono text-[10px] uppercase tracking-widest font-semibold ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>/</span>
                <span className={`font-mono text-[10px] uppercase tracking-widest font-semibold ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>{selectedProject.category}</span>
              </motion.div>
                
              <motion.h3 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-light tracking-tighter mb-6 md:mb-8 leading-[1.1]"
              >
                {selectedProject.title}
              </motion.h3>

              {selectedProject.tags && selectedProject.tags.length > 0 && (
                <motion.div 
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.35, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                  className="flex flex-wrap gap-2 mb-10 md:mb-16"
                >
                  {selectedProject.tags.map(tag => (
                    <span 
                      key={tag} 
                      className={`text-xs md:text-sm font-mono uppercase tracking-wider px-3 py-1.5 rounded-sm border ${
                        isDarkMode 
                          ? 'bg-zinc-900 border-zinc-800 text-zinc-400' 
                          : 'bg-zinc-100 border-zinc-200 text-zinc-600'
                      }`}
                    >
                      {tag}
                    </span>
                  ))}
                </motion.div>
              )}
                
              <motion.p 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className={`text-lg md:text-xl leading-relaxed mb-16 font-light max-w-2xl ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}
              >
                {selectedProject.description}
              </motion.p>
                
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-12 sm:gap-16 items-start mb-16"
              >
                <div>
                  <h4 className={`font-mono text-[10px] sm:text-[11px] mb-6 uppercase tracking-widest font-semibold ${isDarkMode ? 'text-zinc-600' : 'text-zinc-400'}`}>Technologies Used</h4>
                  <ul className="flex flex-col gap-3">
                    {selectedProject.technologies.map((tech) => (
                      <li key={tech.name} className="flex items-center gap-3">
                        <span className={`p-2 rounded-lg border ${isDarkMode ? 'bg-zinc-900 border-zinc-800 text-zinc-300' : 'bg-white border-zinc-200 text-zinc-700'}`}>
                          {tech.icon}
                        </span>
                        <span className={`text-sm md:text-base font-medium ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>{tech.name}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {(selectedProject.liveDemoUrl || selectedProject.caseStudyUrl) && (
                  <div>
                    <h4 className={`font-mono text-[10px] sm:text-[11px] mb-6 uppercase tracking-widest font-semibold ${isDarkMode ? 'text-zinc-600' : 'text-zinc-400'}`}>Project Links</h4>
                    <div className="flex flex-col gap-4">
                      {selectedProject.liveDemoUrl && (
                        <a 
                          href={selectedProject.liveDemoUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className={`group flex items-center justify-between border-b pb-4 transition-colors ${isDarkMode ? 'border-zinc-800 hover:border-zinc-300 text-zinc-300 hover:text-white' : 'border-zinc-200 hover:border-zinc-900 text-zinc-600 hover:text-black'}`}
                        >
                          <span className="text-sm md:text-base font-medium">Live Website</span>
                          <ArrowUpRight size={18} className="transform group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                        </a>
                      )}
                      {selectedProject.caseStudyUrl && (
                        <a 
                          href={selectedProject.caseStudyUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className={`group flex items-center justify-between border-b pb-4 transition-colors ${isDarkMode ? 'border-zinc-800 hover:border-zinc-300 text-zinc-300 hover:text-white' : 'border-zinc-200 hover:border-zinc-900 text-zinc-600 hover:text-black'}`}
                        >
                          <span className="text-sm md:text-base font-medium">Read Case Study</span>
                          <ArrowUpRight size={18} className="transform group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isScrolled && !isFooterInView && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            onClick={scrollToTop}
            className={`fixed bottom-8 right-8 z-50 p-3 rounded-full shadow-lg backdrop-blur-md transition-colors duration-300 ${isDarkMode ? 'bg-zinc-800/80 hover:bg-zinc-700 text-white' : 'bg-white/80 hover:bg-zinc-100 text-black border border-zinc-200'}`}
            aria-label="Scroll to top"
          >
            <ArrowUp size={24} />
          </motion.button>
        )}
      </AnimatePresence>

      <ResumeModal 
        isOpen={isResumeOpen} 
        onClose={() => setIsResumeOpen(false)} 
        isDarkMode={isDarkMode} 
        experiences={EXPERIENCES} 
      />

      {/* Contact Modal (Brutalist Takeover) */}
      <AnimatePresence>
        {isContactModalOpen && (
          <motion.div
            initial={{ clipPath: 'inset(100% 0% 0% 0%)', opacity: 0 }}
            animate={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
            exit={{ clipPath: 'inset(100% 0% 0% 0%)', opacity: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className={`fixed inset-0 z-[100] flex flex-col p-6 md:p-12 lg:p-24 overflow-y-auto ${isDarkMode ? 'bg-zinc-950 text-white' : 'bg-zinc-50 text-zinc-900'}`}
          >
            {/* Header / Close */}
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="flex justify-between items-center mb-16 lg:mb-24 shrink-0 w-full max-w-[1600px] mx-auto"
            >
               <div className="flex items-center gap-3">
                 <div className={`w-2 h-2 rounded-full ${isDarkMode ? 'bg-white' : 'bg-black'} animate-pulse`} />
                 <span className={`font-mono text-[10px] sm:text-xs tracking-widest uppercase ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>Status: Accepting Projects</span>
               </div>
               <button 
                  onClick={() => setIsContactModalOpen(false)}
                  className={`flex items-center gap-2 group text-xs sm:text-sm font-medium tracking-widest uppercase px-5 py-2.5 sm:px-6 sm:py-3 border rounded-full transition-colors ${isDarkMode ? 'border-zinc-800 hover:border-zinc-600 bg-zinc-900' : 'border-zinc-300 hover:border-zinc-500 bg-white'}`}
               >
                 Close <X size={16} className="group-hover:rotate-90 transition-transform duration-300" />
               </button>
            </motion.div>

            {/* Content Body */}
            <div className="flex flex-col lg:flex-row gap-16 lg:gap-32 w-full max-w-[1600px] mx-auto flex-1">
               <div className="flex-1 flex flex-col gap-6 lg:border-r border-dashed border-zinc-500/20 pr-0 lg:pr-16">
                 <motion.h2 
                   initial={{ opacity: 0, x: -30 }}
                   animate={{ opacity: 1, x: 0 }}
                   transition={{ delay: 0.4, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                   className="text-5xl sm:text-7xl lg:text-[7rem] font-light tracking-tighter leading-[0.9]"
                 >
                   Let's build <br/> <em className="font-display italic text-zinc-500">together</em>.
                 </motion.h2>
                 <motion.p 
                   initial={{ opacity: 0, y: 20 }}
                   animate={{ opacity: 1, y: 0 }}
                   transition={{ delay: 0.5, duration: 0.8 }}
                   className={`text-lg md:text-2xl font-light max-w-md mt-6 sm:mt-10 leading-relaxed ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}
                 >
                   Skip the formalities.<br />Tell me what you're building, what's broken, or what you want to achieve.
                 </motion.p>
               </div>

               <motion.div 
                 initial={{ opacity: 0, y: 40 }}
                 animate={{ opacity: 1, y: 0 }}
                 transition={{ delay: 0.6, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                 className="flex-1 w-full lg:max-w-lg pb-24 lg:pb-0"
               >
                  <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    
                    const nameValid = validateField("name", contactFormData.name);
                    const emailValid = validateField("email", contactFormData.email);
                    const messageValid = validateField("message", contactFormData.message);

                    setContactFormTouched({ name: true, email: true, message: true });

                    if (!nameValid || !emailValid || !messageValid) return;
                    
                    const subject = encodeURIComponent(`New Inquiry from ${contactFormData.name}`);
                    const body = encodeURIComponent(`Name: ${contactFormData.name}\nEmail: ${contactFormData.email}\n\nMessage:\n${contactFormData.message}`);
                    window.location.href = `mailto:imadummy72@gmail.com?subject=${subject}&body=${body}`;
                    
                    setIsContactModalOpen(false);
                  }}
                  className="flex flex-col gap-6 sm:gap-8 pt-4"
                >
                  <motion.div 
                    animate={contactFormErrors.name ? { x: [-4, 4, -4, 4, 0] } : {}}
                    transition={{ duration: 0.4 }}
                    className="flex flex-col gap-2 relative"
                  >
                    <div className="flex justify-between items-center">
                      <label htmlFor="name" className={`font-mono text-xs tracking-widest uppercase font-semibold ${isDarkMode ? 'text-zinc-300' : 'text-zinc-900'}`}>
                        Full Name
                      </label>
                      {contactFormTouched.name && !contactFormErrors.name && contactFormData.name && (
                        <motion.span initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} className="text-green-500"><Check size={14}/></motion.span>
                      )}
                    </div>
                    <input 
                      type="text" 
                      id="name" 
                      name="name" 
                      value={contactFormData.name}
                      onChange={handleInputChange}
                      onBlur={handleBlur}
                      className={`w-full bg-transparent border-b sm:border py-3 px-0 sm:px-5 text-lg font-light outline-none transition-all duration-300 rounded-none sm:rounded placeholder:opacity-30 ${
                        contactFormErrors.name 
                          ? 'border-red-500 text-red-500 focus:border-red-500' 
                          : (isDarkMode ? 'border-zinc-800 text-white focus:border-zinc-100' : 'border-zinc-300 text-black focus:border-zinc-900')
                      }`}
                      placeholder="John Doe"
                    />
                    <AnimatePresence>
                      {contactFormErrors.name && (
                        <motion.div 
                          initial={{ opacity: 0, x: -10 }} 
                          animate={{ opacity: 1, x: 0 }} 
                          exit={{ opacity: 0, x: -10 }} 
                          className="flex items-center gap-2 mt-2 text-red-500"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                          <p className="text-xs sm:text-sm font-medium tracking-tight uppercase">{contactFormErrors.name}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                  
                  <motion.div 
                    animate={contactFormErrors.email ? { x: [-4, 4, -4, 4, 0] } : {}}
                    transition={{ duration: 0.4 }}
                    className="flex flex-col gap-2 relative"
                  >
                    <div className="flex justify-between items-center">
                      <label htmlFor="email" className={`font-mono text-xs tracking-widest uppercase font-semibold ${isDarkMode ? 'text-zinc-300' : 'text-zinc-900'}`}>
                        Email Address
                      </label>
                      {contactFormTouched.email && !contactFormErrors.email && contactFormData.email && (
                        <motion.span initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} className="text-green-500"><Check size={14}/></motion.span>
                      )}
                    </div>
                    <input 
                      type="email" 
                      id="email" 
                      name="email" 
                      value={contactFormData.email}
                      onChange={handleInputChange}
                      onBlur={handleBlur}
                      className={`w-full bg-transparent border-b sm:border py-3 px-0 sm:px-5 text-lg font-light outline-none transition-all duration-300 rounded-none sm:rounded placeholder:opacity-30 ${
                        contactFormErrors.email 
                          ? 'border-red-500 text-red-500 focus:border-red-500' 
                          : (isDarkMode ? 'border-zinc-800 text-white focus:border-zinc-100' : 'border-zinc-300 text-black focus:border-zinc-900')
                      }`}
                      placeholder="hello@example.com"
                    />
                    <AnimatePresence>
                      {contactFormErrors.email && (
                        <motion.div 
                          initial={{ opacity: 0, x: -10 }} 
                          animate={{ opacity: 1, x: 0 }} 
                          exit={{ opacity: 0, x: -10 }} 
                          className="flex items-center gap-2 mt-2 text-red-500"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                          <p className="text-xs sm:text-sm font-medium tracking-tight uppercase">{contactFormErrors.email}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                  
                  <motion.div 
                    animate={contactFormErrors.message ? { x: [-4, 4, -4, 4, 0] } : {}}
                    transition={{ duration: 0.4 }}
                    className="flex flex-col gap-2 relative"
                  >
                    <div className="flex justify-between items-center">
                      <label htmlFor="message" className={`font-mono text-xs tracking-widest uppercase font-semibold ${isDarkMode ? 'text-zinc-300' : 'text-zinc-900'}`}>
                        Project Details
                      </label>
                      {contactFormTouched.message && !contactFormErrors.message && contactFormData.message && (
                        <motion.span initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} className="text-green-500"><Check size={14}/></motion.span>
                      )}
                    </div>
                    <textarea 
                      id="message" 
                      name="message" 
                      rows={4}
                      value={contactFormData.message}
                      onChange={handleInputChange}
                      onBlur={handleBlur}
                      className={`w-full bg-transparent border-b sm:border py-3 px-0 sm:px-5 text-lg font-light outline-none transition-all duration-300 rounded-none sm:rounded resize-none placeholder:opacity-30 ${
                        contactFormErrors.message 
                          ? 'border-red-500 text-red-500 focus:border-red-500' 
                          : (isDarkMode ? 'border-zinc-800 text-white focus:border-zinc-100' : 'border-zinc-300 text-black focus:border-zinc-900')
                      }`}
                      placeholder="Tell me about your project..."
                    />
                    <AnimatePresence>
                      {contactFormErrors.message && (
                        <motion.div 
                          initial={{ opacity: 0, x: -10 }} 
                          animate={{ opacity: 1, x: 0 }} 
                          exit={{ opacity: 0, x: -10 }} 
                          className="flex items-center gap-2 mt-2 text-red-500"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                          <p className="text-xs sm:text-sm font-medium tracking-tight uppercase">{contactFormErrors.message}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>

                  <button 
                    type="submit"
                    className={`group flex items-center justify-center gap-2 font-mono text-xs sm:text-sm tracking-[0.2em] uppercase py-4 mt-2 rounded-full transition-all duration-500 relative overflow-hidden ${
                      isDarkMode 
                        ? 'bg-white text-zinc-900 hover:bg-zinc-200' 
                        : 'bg-zinc-900 text-white hover:bg-black shadow-xl shadow-black/10'
                    }`}
                  >
                    <span className="relative z-10 transition-transform group-hover:-translate-x-1">Send Inquiry</span>
                    <ArrowUpRight size={18} className="relative z-10 transition-all group-hover:translate-x-1 group-hover:-translate-y-1" />
                  </button>
                </form>
                </motion.div>
               </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cookie Consent Banner */}
      <AnimatePresence>
        {showCookieConsent && (
          <div className="fixed bottom-4 sm:bottom-8 left-0 right-0 z-[110] flex justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className={`relative pointer-events-auto w-full max-w-[400px] p-6 sm:p-8 rounded-[24px] shadow-2xl backdrop-blur-xl border ${
                isDarkMode 
                  ? 'bg-zinc-900/90 border-zinc-800 text-zinc-100 shadow-black/50' 
                  : 'bg-white/90 border-zinc-200 text-zinc-900 shadow-zinc-200/50'
              }`}
            >
              <div className="flex flex-col gap-4">
                <div className="flex justify-between items-start">
                  <h3 className="font-mono text-xs tracking-widest uppercase font-semibold flex items-center gap-2">
                    <BoxSelect size={16} className={isDarkMode ? 'text-zinc-400' : 'text-zinc-500'} />
                    Cookie Policy
                  </h3>
                </div>
                <p className={`text-sm tracking-tight font-light leading-relaxed ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                  This site uses local storage (cookies) to remember your preferences and to track your click interactions for the live click counter feature at the top. If you refuse, your clicks will only be tracked temporarily.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 mt-4">
                  <button 
                    onClick={() => {
                      localStorage.setItem('cookieConsent', 'true');
                      setShowCookieConsent(false);
                    }}
                    className={`flex-1 py-3 px-4 rounded-full text-xs font-mono tracking-widest uppercase font-semibold transition-transform hover:scale-[1.02] active:scale-[0.98] ${
                      isDarkMode 
                        ? 'bg-white text-black hover:bg-zinc-200' 
                        : 'bg-black text-white hover:bg-zinc-800'
                    }`}
                  >
                    Accept
                  </button>
                  <button 
                    onClick={() => {
                      localStorage.setItem('cookieConsent', 'refused');
                      localStorage.removeItem('globalClickCount');
                      setClickCount(0);
                      setShowCookieConsent(false);
                    }}
                    className={`flex-1 py-3 px-4 rounded-full text-xs font-mono tracking-widest uppercase transition-colors border ${
                      isDarkMode 
                        ? 'border-zinc-800 hover:border-zinc-600 text-zinc-400 hover:text-white bg-transparent' 
                        : 'border-zinc-200 hover:border-zinc-400 text-zinc-500 hover:text-black bg-transparent'
                    }`}
                  >
                    Refuse
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
