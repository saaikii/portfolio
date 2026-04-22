/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ArrowDown, ArrowUp, Mail, Facebook, Github, Sun, Moon, X, Figma, Code, Smartphone, PenTool, Layout, Layers, MonitorSmartphone, ExternalLink, FileText, Palette, Type, Box, ArrowUpRight, Copy, Check } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import Matter from 'matter-js';
import { motion, AnimatePresence, useScroll, useTransform, useSpring, useMotionValue } from 'motion/react';
import MouseTrail from './components/MouseTrail';
import { Tooltip } from './components/Tooltip';
import { FluidCanvas } from 'react-webgl-fluid-canvas';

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
  description: string;
  technologies: Technology[];
  liveDemoUrl?: string;
  caseStudyUrl?: string;
}

const PROJECTS: Project[] = [
  {
    id: 1,
    title: 'E-commerce Redesign',
    year: '2025',
    category: 'Product Design',
    image: 'https://picsum.photos/seed/work1/1200/800',
    description: 'A complete overhaul of a major e-commerce platform, focusing on improving the checkout conversion rate and creating a more intuitive product discovery experience. The new design resulted in a 24% increase in sales within the first quarter.',
    technologies: [
      { name: 'Figma', icon: <Figma size={16} /> },
      { name: 'Protopie', icon: <Layers size={16} /> },
      { name: 'User Testing', icon: <MonitorSmartphone size={16} /> }
    ],
    liveDemoUrl: 'https://example.com/demo',
    caseStudyUrl: 'https://example.com/case-study'
  },
  {
    id: 2,
    title: 'Fintech Dashboard',
    year: '2024',
    category: 'UX/UI Design',
    image: 'https://picsum.photos/seed/work2/1200/800',
    description: 'Designed a comprehensive dashboard for a fintech startup that allows users to track their investments, analyze spending habits, and set financial goals. The interface simplifies complex data into easily digestible visualizations.',
    technologies: [
      { name: 'Figma', icon: <Figma size={16} /> },
      { name: 'React', icon: <Code size={16} /> },
      { name: 'D3.js', icon: <Layout size={16} /> }
    ],
    liveDemoUrl: 'https://example.com/demo'
  },
  {
    id: 3,
    title: 'Healthcare App',
    year: '2024',
    category: 'Mobile Design',
    image: 'https://picsum.photos/seed/work3/1200/800',
    description: 'Created a patient-centric mobile application that streamlines appointment scheduling, prescription refills, and telemedicine consultations. The design prioritizes accessibility and ease of use for elderly patients.',
    technologies: [
      { name: 'Figma', icon: <Figma size={16} /> },
      { name: 'Framer', icon: <Layers size={16} /> },
      { name: 'iOS Guidelines', icon: <Smartphone size={16} /> }
    ],
    caseStudyUrl: 'https://example.com/case-study'
  },
  {
    id: 4,
    title: 'Brand Identity System',
    year: '2023',
    category: 'Visual Design',
    image: 'https://picsum.photos/seed/work4/1200/800',
    description: 'Developed a cohesive brand identity system for a sustainable energy company, including logo design, typography, color palette, and marketing materials. The new identity reflects their commitment to a greener future.',
    technologies: [
      { name: 'Illustrator', icon: <PenTool size={16} /> },
      { name: 'Photoshop', icon: <Layers size={16} /> },
      { name: 'InDesign', icon: <Layout size={16} /> }
    ]
  }
];

export default function App() {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [isPaused, setIsPaused] = useState(false);
  const [isContactAlert, setIsContactAlert] = useState(false);
  const [isHiVisible, setIsHiVisible] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [contactFormErrors, setContactFormErrors] = useState<{name?: string, email?: string, message?: string}>({});
  const [isEmailCopied, setIsEmailCopied] = useState(false);
  const sceneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setIsInitialLoad(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  const handleContactAction = () => {
    setContactFormErrors({});
    setIsContactModalOpen(true);
  };

  const copyEmail = () => {
    navigator.clipboard.writeText("rafael@example.com");
    setIsEmailCopied(true);
    setTimeout(() => {
      setIsEmailCopied(false);
    }, 2000);
  };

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

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);

      // Track active section
      const sections = ['home', 'about', 'skills', 'works', 'experiences'];
      for (const sectionId of sections) {
        const element = document.getElementById(sectionId);
        if (element) {
          const rect = element.getBoundingClientRect();
          if (rect.top <= 200 && rect.bottom >= 200) {
            setActiveSection(sectionId);
            break;
          }
        }
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  const nameRef = useRef<HTMLHeadingElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const arrowRef = useRef<HTMLDivElement>(null);
  const xRef = useRef<HTMLAnchorElement>(null);
  const facebookRef = useRef<HTMLAnchorElement>(null);
  const githubRef = useRef<HTMLAnchorElement>(null);
  const worksRef = useRef<HTMLDivElement>(null);

  const heroContainerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroContainerRef,
    offset: ["start start", "end end"]
  });

  const { scrollYProgress } = useScroll({
    target: worksRef,
    offset: ["start start", "end end"]
  });

  // Using an explicit function guarantees proper CSS calc interpolation for Framer Motion
  // The padding offset ensures the final slide matches the right margin perfectly.
  const x = useTransform(scrollYProgress, (pos) => `calc(-${pos * 85}% + ${pos * 60}vw)`);
  
  const scale = useTransform(heroScroll, [0, 0.4, 0.7, 0.85, 1], [1, 2.5, 10, 40, 150]);
  const opacity = useTransform(heroScroll, [0, 0.8, 0.95, 1], [1, 1, 0, 0]);
  const blur = useTransform(heroScroll, [0, 0.6, 0.8, 1], ["blur(0px)", "blur(0px)", "blur(8px)", "blur(20px)"]);
  const physicsOpacity = useTransform(heroScroll, [0, 0.15], [1, 0]);

  // About Section synchronized zoom-out scroll transition
  // An exponential easing curve for scale provides a much silkier deceleration than linear
  const aboutScale = useTransform(heroScroll, [0.75, 0.8, 0.85, 0.9, 0.95, 1], [6, 3.5, 2, 1.3, 1.05, 1]);
  const aboutOpacity = useTransform(heroScroll, [0.75, 0.9, 1], [0, 0.8, 1]);
  const aboutY = useTransform(heroScroll, [0.75, 1], [150, 0]); // Adds a slight settling motion
  const aboutBlur = useTransform(heroScroll, [0.75, 0.85, 1], ["blur(30px)", "blur(10px)", "blur(0px)"]);
  
  const aboutScrollRef = useRef<HTMLElement>(null);
  const { scrollYProgress: aboutScrollProgress } = useScroll({
    target: aboutScrollRef,
    offset: ["start start", "end end"]
  });
  const aboutX = useTransform(aboutScrollProgress, (pos) => `-${pos * 100}vw`);
  
  const skillsOpacity = useTransform(aboutScrollProgress, [0.2, 0.8], [0, 1]);
  const skillsY = useTransform(aboutScrollProgress, [0.2, 0.8], [120, 0]);
  
  const { scrollYProgress: globalScroll } = useScroll();
  const scaleX = useSpring(globalScroll, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  const isDragging = useRef(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  const handleLinkClick = (e: React.MouseEvent) => {
    if (isDragging.current) {
      e.preventDefault();
    }
  };

  useEffect(() => {
    if (!sceneRef.current || !nameRef.current) return;

    const Engine = Matter.Engine,
      Runner = Matter.Runner,
      Bodies = Matter.Bodies,
      Composite = Matter.Composite,
      Mouse = Matter.Mouse,
      MouseConstraint = Matter.MouseConstraint,
      Events = Matter.Events;

    const engine = Engine.create();
    
    const initialSceneRect = sceneRef.current.getBoundingClientRect();
    
    const bodies = {
      photo: Bodies.rectangle(-500, -500, 192, 192, { restitution: 0.6, friction: 0.5, angle: (Math.random() - 0.5) * 0.5 }),
      arrow: Bodies.circle(-500, -500, 30, { restitution: 0.6, friction: 0.5, angle: (Math.random() - 0.5) * 0.5 }),
      x: Bodies.rectangle(-500, -500, 60, 60, { restitution: 0.7, friction: 0.4, angle: (Math.random() - 0.5) * 0.5 }),
      facebook: Bodies.rectangle(-500, -500, 60, 60, { restitution: 0.7, friction: 0.4, angle: (Math.random() - 0.5) * 0.5 }),
      github: Bodies.circle(-500, -500, 30, { restitution: 0.7, friction: 0.4, angle: (Math.random() - 0.5) * 0.5 }),
    };

    // Helper to randomize positions evenly across the screen and show bodies after a delay
    setTimeout(() => {
      // Create 5 even horizontal segments across the screen and shuffle them
      const segments = [0.15, 0.325, 0.5, 0.675, 0.85].sort(() => Math.random() - 0.5);
      
      Object.entries(bodies).forEach(([key, body], index) => {
        Matter.Body.setPosition(body, {
          // Assign each block to a unique shuffled segment, with minor random jitter
          x: initialSceneRect.width * (segments[index] + (Math.random() * 0.04 - 0.02)),
          y: -100 - Math.random() * 500
        });
      });
      
      // Make elements visible
      if (photoRef.current) photoRef.current.style.opacity = '1';
      if (arrowRef.current) arrowRef.current.style.opacity = '1';
      if (xRef.current) xRef.current.style.opacity = '1';
      if (facebookRef.current) facebookRef.current.style.opacity = '1';
      if (githubRef.current) githubRef.current.style.opacity = '1';
    }, 1300);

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
    
    const mouseConstraint = MouseConstraint.create(engine, { 
      mouse: mouse, 
      constraint: { stiffness: 0.2, render: { visible: false } } 
    });
    Composite.add(engine.world, mouseConstraint);

    Events.on(mouseConstraint, 'startdrag', () => {
      isDragging.current = true;
    });

    Events.on(mouseConstraint, 'enddrag', () => {
      // Small delay to ensure the click event fires before we reset the flag
      setTimeout(() => {
        isDragging.current = false;
      }, 50);
    });

    Events.on(engine, 'afterUpdate', () => {
      Object.entries(bodies).forEach(([key, body]) => {
        const ref = key === 'photo' ? photoRef : 
                    key === 'arrow' ? arrowRef : 
                    key === 'x' ? xRef :
                    key === 'facebook' ? facebookRef :
                    githubRef;
                    
        if (ref.current) {
          let offsetX = 0;
          let offsetY = 0;
          
          if (key === 'photo') { offsetX = 96; offsetY = 96; }
          else if (key === 'label1' || key === 'label2') { offsetX = 75; offsetY = 20; }
          else if (key === 'arrow') { offsetX = 24; offsetY = 24; }
          else if (key === 'x' || key === 'facebook') { offsetX = 30; offsetY = 30; }
          else if (key === 'github') { offsetX = 30; offsetY = 30; }

          ref.current.style.transform = `translate(${body.position.x - offsetX}px, ${body.position.y - offsetY}px) rotate(${body.angle}rad)`;
        }
      });
    });

    // Delay the physics runner to start after the name entrance animation (1.2s).
    setTimeout(() => {
        const finalSceneRect = sceneRef.current!.getBoundingClientRect();
        
        // Create a flat floor at the bottom of the scene
        const floor = Bodies.rectangle(
          finalSceneRect.width / 2, 
          finalSceneRect.height + 20, // Lowered so blocks rest very close to the bottom edge 
          finalSceneRect.width * 2, 
          100, 
          { isStatic: true, restitution: 0.6, friction: 0.5, render: { visible: false } }
        );
        
        // Add floor constraint
        Composite.add(engine.world, floor);
        Runner.run(Runner.create(), engine);
    }, 1200);

    return () => {
      Matter.Engine.clear(engine);
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedProject(null);
      }
    };

    if (selectedProject) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = 'unset';
    }
    
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedProject]);

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (!element) return;

    const startY = window.scrollY;
    const targetY = element.getBoundingClientRect().top + window.scrollY;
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

  const scrollToTop = () => {
    const startY = window.scrollY;
    const duration = 1000; // ms
    const startTime = performance.now();

    const easeInOutCubic = (t: number) => {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    };

    const animateScroll = (currentTime: number) => {
      const timeElapsed = currentTime - startTime;
      const progress = Math.min(timeElapsed / duration, 1);
      
      window.scrollTo(0, startY * (1 - easeInOutCubic(progress)));

      if (progress < 1) {
        requestAnimationFrame(animateScroll);
      }
    };

    requestAnimationFrame(animateScroll);
  };

  return (
    <div className={`relative min-h-screen font-sans transition-colors duration-500 overflow-x-clip ${isDarkMode ? 'bg-zinc-950 text-zinc-100' : 'bg-zinc-50 text-zinc-900'}`}>
      
      {/* WebGL Fluid Background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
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
      </div>

      <motion.div 
        className="fixed top-0 left-0 right-0 h-1 origin-left z-[100]"
        style={{ 
          scaleX,
          background: isDarkMode ? 'linear-gradient(to right, #ffffff, #a1a1aa)' : 'linear-gradient(to right, #000000, #525252)',
          boxShadow: '0 0 10px rgba(0,0,0,0.2)'
        }}
      />
      <MouseTrail />
      <div className="fixed top-0 left-0 right-0 z-50 flex justify-center px-6 pointer-events-none">
        <header className={`pointer-events-auto flex justify-between items-center w-full transition-all duration-500 relative ${
          isScrolled 
            ? `max-w-[760px] py-2 px-4 mt-6 rounded-full shadow-lg backdrop-blur-md border ${isDarkMode ? 'bg-zinc-900/80 border-zinc-800 shadow-black/50' : 'bg-white/80 border-zinc-200 shadow-zinc-200/50'}`
            : 'max-w-[1600px] mx-auto py-8 px-6 md:px-12 lg:px-24 bg-transparent border-transparent'
        }`}>
          {/* Email Copy Button */}
          <div className="flex-1 flex justify-start">
            <button 
              onClick={copyEmail}
              className={`text-sm rounded-full border border-transparent transition-colors duration-300 cursor-pointer overflow-hidden ${
                isEmailCopied 
                  ? 'bg-green-500 text-white shadow-md' 
                  : (isContactAlert 
                      ? (isDarkMode ? 'anim-glow-dark text-white' : 'anim-glow-light text-black') 
                      : (isDarkMode ? 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800' : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200'))
              }`}
              aria-label="Copy Email"
              title="Copy Email"
            >
              <div className="relative px-3 py-1.5">
                {/* 
                  INVISIBLE FOOTPRINT 
                  This permanently forces the button width to fit "RAFAEL@EXAMPLE.COM" so it NEVER 
                  shifts the header layout during crossfades or when showing the shorter "Copied!" text.
                */}
                <div className="invisible flex items-center justify-center gap-2 whitespace-nowrap">
                  <Mail size={16} />
                  <span className="block">RAFAEL@EXAMPLE.COM</span>
                </div>
                
                {/* ABSOLUTE OVERLAY FOR ANIMATION CONTENT */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <AnimatePresence>
                    {isEmailCopied ? (
                      <motion.div
                        key="check"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        transition={{ duration: 0.15 }}
                        className="absolute flex items-center justify-center gap-1.5 whitespace-nowrap"
                      >
                        <Check size={16} />
                        <span className="font-medium tracking-wide block">Copied!</span>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="email"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        transition={{ duration: 0.15 }}
                        className="absolute flex items-center justify-center gap-2 whitespace-nowrap"
                      >
                        <Mail size={16} className={isContactAlert ? 'anim-wiggle' : ''} />
                        <span className="block">RAFAEL@EXAMPLE.COM</span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </button>
          </div>
          
          <div className="flex-1 flex items-center justify-center relative group">
            {/* Nav - Always visible */}
            <nav className="flex items-center gap-2 sm:gap-3 text-[10px] sm:text-xs font-medium">
              <a href="#home" onClick={(e) => { scrollToSection(e, 'home'); }} className={`transition-colors duration-500 whitespace-nowrap ${activeSection === 'home' ? (isDarkMode ? 'text-zinc-100' : 'text-black') : (isDarkMode ? 'text-zinc-400 hover:text-zinc-100' : 'text-zinc-500 hover:text-zinc-900')}`}>HOME</a>
              <a href="#about" onClick={(e) => { scrollToSection(e, 'about'); }} className={`transition-colors duration-500 whitespace-nowrap ${activeSection === 'about' ? (isDarkMode ? 'text-zinc-100' : 'text-black') : (isDarkMode ? 'text-zinc-400 hover:text-zinc-100' : 'text-zinc-500 hover:text-zinc-900')}`}>ABOUT</a>
              <a href="#skills" onClick={(e) => { scrollToSection(e, 'skills'); }} className={`transition-colors duration-500 whitespace-nowrap ${activeSection === 'skills' ? (isDarkMode ? 'text-zinc-100' : 'text-black') : (isDarkMode ? 'text-zinc-400 hover:text-zinc-100' : 'text-zinc-500 hover:text-zinc-900')}`}>SKILLS</a>
              <a href="#works" onClick={(e) => { scrollToSection(e, 'works'); }} className={`transition-colors duration-500 whitespace-nowrap ${activeSection === 'works' ? (isDarkMode ? 'text-zinc-100' : 'text-black') : (isDarkMode ? 'text-zinc-400 hover:text-zinc-100' : 'text-zinc-500 hover:text-zinc-900')}`}>WORKS</a>
              <a href="#experiences" onClick={(e) => { scrollToSection(e, 'experiences'); }} className={`transition-colors duration-500 whitespace-nowrap ${activeSection === 'experiences' ? (isDarkMode ? 'text-zinc-100' : 'text-black') : (isDarkMode ? 'text-zinc-400 hover:text-zinc-100' : 'text-zinc-500 hover:text-zinc-900')}`}>EXPERIENCES</a>
            </nav>
          </div>

          {/* Contact Button & Theme Toggle - Always visible */}
          <div className="flex-1 flex justify-end items-center gap-1.5">
            <button 
              onClick={handleContactAction}
              className={`flex flex-shrink-0 items-center gap-1.5 px-4 py-1.5 rounded-full font-medium text-sm whitespace-nowrap transition-colors duration-300 ${isDarkMode ? 'bg-white text-black hover:bg-zinc-200' : 'bg-black text-white hover:bg-zinc-800'}`}
            >
              <span className="hidden leading-none sm:inline">Let's work together</span>
              <ArrowUpRight size={16} className="flex-shrink-0" />
            </button>
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)}
              className={`relative flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full transition-colors duration-500 ${isDarkMode ? 'hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100' : 'hover:bg-zinc-200 text-zinc-500 hover:text-zinc-900'}`}
              aria-label="Toggle dark mode"
            >
              <Sun className={`absolute transition-all duration-500 ${isDarkMode ? 'rotate-90 scale-0 opacity-0' : 'rotate-0 scale-100 opacity-100'}`} size={16} />
              <Moon className={`absolute transition-all duration-500 ${isDarkMode ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-0 opacity-0'}`} size={16} />
            </button>
          </div>
        </header>
      </div>

      <main className="relative z-10 w-full">
        <section ref={heroContainerRef} id="home" className="h-[400vh] relative z-20">
          <div className="sticky top-0 h-screen w-full flex flex-col items-center justify-center overflow-hidden bg-transparent">
            <div ref={sceneRef} className="absolute inset-0 z-0 w-full h-screen">
              <motion.div style={{ opacity: physicsOpacity }} className="absolute inset-0 z-0 w-full h-screen">
                <div ref={photoRef} className={`absolute top-0 left-0 w-32 h-32 md:w-48 md:h-48 cursor-grab active:cursor-grabbing z-20 select-none opacity-0`} style={{ transition: 'opacity 1s, background-color 0.5s, border-color 0.5s, color 0.5s' }}>
                <motion.div 
                  initial={{ opacity: 0, scale: 0, y: 10 }}
                  animate={isHiVisible ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0, y: 10 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  className={`absolute -top-10 -right-8 md:-top-12 md:-right-12 px-3 py-1.5 md:px-4 md:py-2 rounded-xl md:rounded-2xl shadow-lg border text-xs md:text-sm font-semibold whitespace-nowrap ${isDarkMode ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-white border-zinc-200 text-black'}`}
                >
                  Hi! 👋
                </motion.div>
                <div className={`w-full h-full rounded-xl md:rounded-2xl overflow-hidden p-0.5 md:p-1 border-2 ${isDarkMode ? 'border-zinc-700 bg-zinc-800' : 'border-zinc-200 bg-zinc-200'} transition-all duration-500`}>
                  <div className="w-full h-full rounded-lg md:rounded-xl overflow-hidden relative">
                    <img 
                      src="/profile-white.png" 
                      alt="Rafael" 
                      className={`absolute inset-0 w-full h-full object-cover pointer-events-none transition-opacity duration-500 ${isDarkMode ? 'opacity-100' : 'opacity-0'}`} 
                      referrerPolicy="no-referrer" 
                    />
                    <img 
                      src="/profile.jpg" 
                      alt="Rafael" 
                      className={`absolute inset-0 w-full h-full object-cover pointer-events-none transition-opacity duration-500 ${isDarkMode ? 'opacity-0' : 'opacity-100'}`} 
                      referrerPolicy="no-referrer" 
                    />
                  </div>
                </div>
              </div>
              <div ref={arrowRef} className={`absolute top-0 left-0 p-2 md:p-3 rounded-full border cursor-grab active:cursor-grabbing z-20 select-none opacity-0 ${isDarkMode ? 'border-zinc-700 bg-zinc-950' : 'border-zinc-300 bg-white'}`} style={{ transition: 'opacity 1s, background-color 0.5s, border-color 0.5s, color 0.5s' }}>
                <ArrowDown size={16} className="md:size-[24px] pointer-events-none" />
              </div>
              
              <a ref={xRef} href="https://twitter.com" target="_blank" rel="noopener noreferrer" draggable={false} onClick={handleLinkClick} className={`group absolute top-0 left-0 w-[36px] h-[36px] md:w-[60px] md:h-[60px] flex items-center justify-center rounded-xl cursor-grab active:cursor-grabbing z-20 select-none opacity-0 border ${isDarkMode ? 'bg-black text-white hover:bg-zinc-900 border-zinc-700' : 'bg-white text-black hover:bg-zinc-100 border-zinc-300'} ${isContactAlert ? (isDarkMode ? 'anim-glow-dark' : 'anim-glow-light') : ''}`} style={{ transition: 'opacity 1s, background-color 0.5s, border-color 0.5s, color 0.5s' }}>
                <svg viewBox="0 0 24 24" className={`w-4 h-4 md:w-7 md:h-7 fill-current pointer-events-none transition-transform duration-300 ${isContactAlert ? 'anim-wiggle' : 'group-hover:scale-110'}`}>
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 22.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              
              <a ref={facebookRef} href="https://facebook.com" target="_blank" rel="noopener noreferrer" draggable={false} onClick={handleLinkClick} className={`group absolute top-0 left-0 w-[36px] h-[36px] md:w-[60px] md:h-[60px] flex items-center justify-center rounded-xl bg-[#1877F2] text-white cursor-grab active:cursor-grabbing z-20 select-none opacity-0 hover:bg-[#166FE5] ${isContactAlert ? (isDarkMode ? 'anim-glow-dark' : 'anim-glow-light') : ''}`} style={{ transition: 'opacity 1s, background-color 0.5s, border-color 0.5s, color 0.5s' }}>
                <Facebook size={18} className={`md:size-[32px] pointer-events-none transition-transform duration-300 ${isContactAlert ? 'anim-wiggle' : 'group-hover:scale-110'}`} fill="currentColor" strokeWidth={0} />
              </a>
              
              <a ref={githubRef} href="https://github.com" target="_blank" rel="noopener noreferrer" draggable={false} onClick={handleLinkClick} className={`group absolute top-0 left-0 w-[36px] h-[36px] md:w-[60px] md:h-[60px] flex items-center justify-center rounded-full cursor-grab active:cursor-grabbing z-20 select-none opacity-0 border ${isDarkMode ? 'bg-zinc-800 text-white hover:bg-zinc-700 border-zinc-600' : 'bg-white text-black hover:bg-zinc-100 border-zinc-300'} ${isContactAlert ? (isDarkMode ? 'anim-glow-dark' : 'anim-glow-light') : ''}`} style={{ transition: 'opacity 1s, background-color 0.5s, border-color 0.5s, color 0.5s' }}>
                <Github size={18} className={`md:size-[32px] pointer-events-none transition-transform duration-300 ${isContactAlert ? 'anim-wiggle' : 'group-hover:scale-110'}`} />
              </a>
              </motion.div>
            </div>

            <motion.h1 
              ref={nameRef} 
              style={{ scale, opacity, filter: blur }}
              className="relative text-[34vw] md:text-[32vw] font-display font-light tracking-tighter leading-none italic z-10 scale-x-105 md:scale-x-110 origin-center whitespace-nowrap pointer-events-none"
              initial="hidden"
              animate="visible"
              variants={{
                visible: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.2 } },
                hidden: { opacity: 0 }
              }}
            >
              {"rafael".split("").map((letter, index) => (
                <motion.span
                  key={index}
                  variants={{
                    visible: { opacity: 1, y: 0, filter: "blur(0px)", color: isDarkMode ? "#f4f4f5" : "#18181b" },
                    hidden: { opacity: 0, y: 20, filter: "blur(10px)", color: isDarkMode ? "#f4f4f5" : "#18181b" }
                  }}
                  transition={{ duration: 0.8, ease: [0.2, 0.65, 0.3, 0.9] }}
                  className="inline-block"
                >
                  {letter}
                </motion.span>
              ))}
            </motion.h1>
          </div>
        </section>

        <section ref={aboutScrollRef} className="h-[300vh] relative z-20 -mt-[100vh]">
          <div className="sticky top-0 h-screen w-full flex items-center overflow-hidden pointer-events-auto">
            <motion.div style={{ x: aboutX }} className="flex flex-row w-max">
              
              {/* slide 1: About */}
              <div id="about" className="w-screen h-screen flex flex-col justify-center px-6 md:px-12 lg:px-24 flex-shrink-0">
                <motion.div
                  style={{ scale: aboutScale, opacity: aboutOpacity, y: aboutY, filter: aboutBlur, willChange: 'transform, opacity, filter' }}
                  className="w-full max-w-[1600px] mx-auto relative z-10 origin-center"
                >
            <div className="w-full space-y-24 md:space-y-32">
              <h2 className={`text-4xl md:text-5xl lg:text-[5.5rem] font-light leading-[1.05] tracking-tighter ${isDarkMode ? 'text-zinc-100' : 'text-zinc-900'} max-w-[95%] mix-blend-difference`}>
                I build digital experiences that combine <em className="font-display italic text-zinc-500">aesthetic purity</em> with rigorous functional engineering.
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-8 items-start">
                <div className="md:col-span-4 flex flex-col space-y-8 md:space-y-12">
                  <div className={`border-t ${isDarkMode ? 'border-zinc-800' : 'border-zinc-300'} pt-6 flex justify-between items-baseline mix-blend-difference`}>
                    <span className={`font-mono text-xs uppercase tracking-widest ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>Experience</span>
                    <span className={`font-display text-4xl font-light ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>5+</span>
                  </div>
                  <div className={`border-t ${isDarkMode ? 'border-zinc-800' : 'border-zinc-300'} pt-6 flex justify-between items-baseline mix-blend-difference`}>
                    <span className={`font-mono text-xs uppercase tracking-widest ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>Projects</span>
                    <span className={`font-display text-4xl font-light ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>50+</span>
                  </div>
                  <div className={`border-t ${isDarkMode ? 'border-zinc-800' : 'border-zinc-300'} pt-6 flex justify-between items-baseline mix-blend-difference`}>
                    <span className={`font-mono text-xs uppercase tracking-widest ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>Clients</span>
                    <span className={`font-display text-4xl font-light ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>30+</span>
                  </div>
                </div>

                <div className="md:col-span-2 hidden md:block" />

                <div className={`md:col-span-6 text-xl md:text-3xl font-light leading-snug tracking-tight ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'} pt-6 mix-blend-difference`}>
                  <p>
                    Focused on the intersections of motion design, typographic systems, and advanced interaction models to craft products that do more than just solve problems—they leave a lasting impression.
                  </p>
                  <p className="mt-8 md:mt-12">
                    My approach systematically strips away the unessential, bringing extreme focus to the human-centric mechanics and underlying visual rhythms of every interface I build.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* slide 2: Skills */}
        <div id="skills" className="w-screen h-screen flex flex-col justify-center px-6 md:px-12 lg:px-24 flex-shrink-0">
          <motion.div
            style={{ opacity: skillsOpacity, y: skillsY }}
            className="w-full max-w-[1600px] mx-auto relative z-10"
          >
            <div className="w-full space-y-24 md:space-y-32">
              <h2 className={`text-4xl md:text-5xl lg:text-[5.5rem] font-light leading-[1.05] tracking-tighter ${isDarkMode ? 'text-zinc-100' : 'text-zinc-900'} max-w-[95%] mix-blend-difference`}>
                Mastery across <em className="font-display italic text-zinc-500">core disciplines</em> and emerging tech.
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-12 gap-16 md:gap-8 items-start">
                {/* Column 1 */}
                <div className="md:col-span-4 flex flex-col space-y-8 md:space-y-12">
                  <div className="flex items-center gap-4 mix-blend-difference">
                    <span className={`font-mono text-xs uppercase tracking-widest ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>01</span>
                    <span className={`font-mono text-xs uppercase tracking-widest ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>Design</span>
                  </div>
                  <ul className={`text-2xl md:text-4xl font-light tracking-tight ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'} mix-blend-difference space-y-6 md:space-y-8`}>
                    <li className={`border-b ${isDarkMode ? 'border-zinc-800' : 'border-zinc-300'} pb-6 lg:pb-8 flex justify-between group cursor-pointer hover:text-zinc-500 transition-colors`}>
                       <span>Interaction Design</span>
                       <span className="font-mono text-sm opacity-0 group-hover:opacity-100 transition-opacity">↗</span>
                    </li>
                    <li className={`border-b ${isDarkMode ? 'border-zinc-800' : 'border-zinc-300'} pb-6 lg:pb-8 flex justify-between group cursor-pointer hover:text-zinc-500 transition-colors`}>
                       <span>User Interfaces</span>
                       <span className="font-mono text-sm opacity-0 group-hover:opacity-100 transition-opacity">↗</span>
                    </li>
                    <li className={`border-b ${isDarkMode ? 'border-zinc-800' : 'border-zinc-300'} pb-6 lg:pb-8 flex justify-between group cursor-pointer hover:text-zinc-500 transition-colors`}>
                       <span>Typography Systems</span>
                       <span className="font-mono text-sm opacity-0 group-hover:opacity-100 transition-opacity">↗</span>
                    </li>
                    <li className={`border-b ${isDarkMode ? 'border-zinc-800' : 'border-zinc-300'} pb-6 lg:pb-8 flex justify-between group cursor-pointer hover:text-zinc-500 transition-colors`}>
                       <span>Design Systems</span>
                       <span className="font-mono text-sm opacity-0 group-hover:opacity-100 transition-opacity">↗</span>
                    </li>
                  </ul>
                </div>

                {/* Column 2 */}
                <div className="md:col-span-4 flex flex-col space-y-8 md:space-y-12">
                  <div className="flex items-center gap-4 mix-blend-difference">
                    <span className={`font-mono text-xs uppercase tracking-widest ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>02</span>
                    <span className={`font-mono text-xs uppercase tracking-widest ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>Engineering</span>
                  </div>
                  <ul className={`text-2xl md:text-4xl font-light tracking-tight ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'} mix-blend-difference space-y-6 md:space-y-8`}>
                    <li className={`border-b ${isDarkMode ? 'border-zinc-800' : 'border-zinc-300'} pb-6 lg:pb-8 flex justify-between group cursor-pointer hover:text-zinc-500 transition-colors`}>
                       <span>React / Next.js</span>
                       <span className="font-mono text-sm opacity-0 group-hover:opacity-100 transition-opacity">↗</span>
                    </li>
                    <li className={`border-b ${isDarkMode ? 'border-zinc-800' : 'border-zinc-300'} pb-6 lg:pb-8 flex justify-between group cursor-pointer hover:text-zinc-500 transition-colors`}>
                       <span>TypeScript</span>
                       <span className="font-mono text-sm opacity-0 group-hover:opacity-100 transition-opacity">↗</span>
                    </li>
                    <li className={`border-b ${isDarkMode ? 'border-zinc-800' : 'border-zinc-300'} pb-6 lg:pb-8 flex justify-between group cursor-pointer hover:text-zinc-500 transition-colors`}>
                       <span>Creative Dev</span>
                       <span className="font-mono text-sm opacity-0 group-hover:opacity-100 transition-opacity">↗</span>
                    </li>
                    <li className={`border-b ${isDarkMode ? 'border-zinc-800' : 'border-zinc-300'} pb-6 lg:pb-8 flex justify-between group cursor-pointer hover:text-zinc-500 transition-colors`}>
                       <span> GSAP / Motion</span>
                       <span className="font-mono text-sm opacity-0 group-hover:opacity-100 transition-opacity">↗</span>
                    </li>
                  </ul>
                </div>

                {/* Column 3 */}
                <div className="md:col-span-4 flex flex-col space-y-8 md:space-y-12">
                  <div className="flex items-center gap-4 mix-blend-difference">
                    <span className={`font-mono text-xs uppercase tracking-widest ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>03</span>
                    <span className={`font-mono text-xs uppercase tracking-widest ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>Tooling</span>
                  </div>
                  <ul className={`text-2xl md:text-4xl font-light tracking-tight ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'} mix-blend-difference space-y-6 md:space-y-8`}>
                    <li className={`border-b ${isDarkMode ? 'border-zinc-800' : 'border-zinc-300'} pb-6 lg:pb-8 flex justify-between group cursor-pointer hover:text-zinc-500 transition-colors`}>
                       <span>Figma</span>
                       <span className="font-mono text-sm opacity-0 group-hover:opacity-100 transition-opacity">↗</span>
                    </li>
                    <li className={`border-b ${isDarkMode ? 'border-zinc-800' : 'border-zinc-300'} pb-6 lg:pb-8 flex justify-between group cursor-pointer hover:text-zinc-500 transition-colors`}>
                       <span>Framer</span>
                       <span className="font-mono text-sm opacity-0 group-hover:opacity-100 transition-opacity">↗</span>
                    </li>
                    <li className={`border-b ${isDarkMode ? 'border-zinc-800' : 'border-zinc-300'} pb-6 lg:pb-8 flex justify-between group cursor-pointer hover:text-zinc-500 transition-colors`}>
                       <span>Adobe CC</span>
                       <span className="font-mono text-sm opacity-0 group-hover:opacity-100 transition-opacity">↗</span>
                    </li>
                    <li className={`border-b ${isDarkMode ? 'border-zinc-800' : 'border-zinc-300'} pb-6 lg:pb-8 flex justify-between group cursor-pointer hover:text-zinc-500 transition-colors`}>
                       <span>Spline / 3D</span>
                       <span className="font-mono text-sm opacity-0 group-hover:opacity-100 transition-opacity">↗</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

            </motion.div>
          </div>
        </section>

        <section ref={worksRef} id="works" className="h-[400vh]">
          <div className="sticky top-0 h-screen flex flex-col justify-center overflow-hidden">
            <h2 className="text-4xl font-semibold mb-16 px-6 md:px-12 lg:px-24 pt-32 sm:pt-40">Selected Works</h2>
            <motion.div style={{ x }} className="flex flex-row gap-8 md:gap-16 w-max px-6 md:px-12 lg:px-24 cursor-grab active:cursor-grabbing">
              {PROJECTS.map((project, index) => (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                >
                  <motion.div 
                    layoutId={`project-${project.id}`}
                    className="group cursor-pointer flex-shrink-0 w-[60vw] md:w-[35vw] rounded-xl transition-shadow duration-300 hover:shadow-2xl"
                    onClick={() => setSelectedProject(project)}
                    whileHover={{ scale: 1.02 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  >
                    <div className={`aspect-video rounded-xl mb-6 overflow-hidden transition-colors duration-500 ${isDarkMode ? 'bg-zinc-900 border border-zinc-800' : 'bg-zinc-200 border border-zinc-200'}`}>
                      <img src={project.image} alt={project.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" referrerPolicy="no-referrer" loading="lazy" />
                    </div>
                    <div className="flex justify-between items-center mb-2 px-1">
                      <h3 className="text-2xl font-medium">{project.title}</h3>
                      <span className="text-base text-zinc-500">{project.year}</span>
                    </div>
                    <p className={`text-lg mb-4 px-1 transition-colors duration-500 ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>{project.category}</p>
                    <div className="flex justify-between items-center mb-4 px-1">
                      <div className="flex gap-2">
                         {(!project.liveDemoUrl || !project.caseStudyUrl) && (
                            <div className={`text-xs px-2 py-1 rounded-full ${isDarkMode ? 'bg-zinc-800 text-zinc-400' : 'bg-zinc-200 text-zinc-600'}`}>
                              Limited Links
                            </div>
                         )}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-3 px-1">
                      {project.technologies.map((tech) => (
                        <Tooltip key={tech.name} text={tech.name}>
                          <div 
                            className={`flex items-center justify-center w-10 h-10 rounded-lg transition-all duration-300 hover:scale-110 hover:-translate-y-1 ${isDarkMode ? 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700 hover:text-white' : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 hover:text-black hover:shadow-sm'}`}
                          >
                            {tech.icon}
                          </div>
                        </Tooltip>
                      ))}
                    </div>
                  </motion.div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        <section id="experiences" className="min-h-screen flex flex-col justify-center py-20 px-6 md:px-12 lg:px-24">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={{
              hidden: { opacity: 0, y: 100 },
              visible: { opacity: 1, y: 0 }
            }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
          <h2 className="text-4xl font-semibold mb-16">Experiences</h2>
          <div className="space-y-12">
            {[
              { year: '2025', role: 'Senior Product Designer', company: 'Tech Corp' },
              { year: '2022', role: 'Product Designer', company: 'Design Studio' },
              { year: '2021', role: 'UX/UI Designer', company: 'Agency' },
            ].map((exp, i) => (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, x: i % 2 === 0 ? -50 : 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: false, margin: "-50px" }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className={`grid grid-cols-4 gap-4 border-b pb-8 transition-colors duration-500 ${isDarkMode ? 'border-zinc-800' : 'border-zinc-200'}`}
              >
                <div className="text-xl text-zinc-500">{exp.year}</div>
                <div className="col-span-2 text-2xl font-medium">{exp.role}</div>
                <div className={`text-xl transition-colors duration-500 ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>{exp.company}</div>
              </motion.div>
            ))}
          </div>
          </motion.div>
        </section>
      </main>

      <footer 
        className={`max-w-[1600px] mx-auto px-6 md:px-12 lg:px-24 py-12 border-t transition-colors duration-500 ${isDarkMode ? 'border-zinc-800' : 'border-zinc-200'}`}
      >
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-semibold">LET'S GET IN TOUCH</h2>
          <div className="flex gap-4">
            {[
              { name: 'X', url: 'https://twitter.com' },
              { name: 'Facebook', url: 'https://facebook.com' },
              { name: 'GitHub', url: 'https://github.com' }
            ].map((social) => (
              <a key={social.name} href={social.url} target="_blank" rel="noopener noreferrer" className={`group flex items-center gap-2 px-4 py-2 rounded-full border border-transparent text-sm transition-all duration-500 ${isContactAlert ? (isDarkMode ? 'anim-glow-dark text-white' : 'anim-glow-light text-black') : (isDarkMode ? 'text-zinc-400 hover:text-white' : 'text-zinc-500 hover:text-black')}`}>
                <span className={isContactAlert ? 'anim-wiggle' : ''}>{social.name}</span> 
                <ArrowDown size={14} className={`transition-transform duration-300 ${isContactAlert ? 'anim-wiggle' : 'group-hover:-rotate-45'}`} />
              </a>
            ))}
          </div>
        </div>
      </footer>

      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 md:p-12 bg-black/80 backdrop-blur-sm"
            onClick={() => setSelectedProject(null)}
          >
            <motion.div
              layoutId={`project-${selectedProject.id}`}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className={`relative w-full max-w-5xl max-h-full overflow-y-auto rounded-2xl shadow-2xl flex flex-col md:flex-row ${isDarkMode ? 'bg-zinc-900 text-zinc-100' : 'bg-white text-zinc-900'}`}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setSelectedProject(null)}
                className={`absolute top-4 right-4 z-10 p-2 rounded-full backdrop-blur-md transition-colors ${isDarkMode ? 'bg-black/50 hover:bg-black/80 text-white' : 'bg-white/50 hover:bg-white/80 text-black'}`}
              >
                <X size={20} />
              </button>
              
              <div className="w-full md:w-3/5 h-64 md:h-auto min-h-[300px] md:min-h-[500px]">
                <img 
                  src={selectedProject.image} 
                  alt={selectedProject.title} 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              
              <div className="w-full md:w-2/5 p-8 md:p-12 flex flex-col justify-center overflow-hidden">
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15, duration: 0.5 }}
                  className="mb-2 flex items-center justify-between"
                >
                  <span className={`text-sm font-medium ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>{selectedProject.category}</span>
                  <span className={`text-sm ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>{selectedProject.year}</span>
                </motion.div>
                
                <motion.h3 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.5 }}
                  className="text-3xl font-semibold mb-6"
                >
                  {selectedProject.title}
                </motion.h3>
                
                <motion.p 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25, duration: 0.5 }}
                  className={`text-base leading-relaxed mb-8 ${isDarkMode ? 'text-zinc-300' : 'text-zinc-600'}`}
                >
                  {selectedProject.description}
                </motion.p>
                
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.5 }}
                >
                  <h4 className="text-sm font-semibold mb-3 uppercase tracking-wider">Technologies</h4>
                  <div className="flex flex-wrap gap-2 mb-8">
                    {selectedProject.technologies.map((tech) => (
                      <Tooltip key={tech.name} text={tech.name}>
                        <div 
                          className={`flex items-center gap-2 px-3 py-1.5 text-sm rounded-full transition-all duration-300 hover:scale-105 hover:-translate-y-0.5 cursor-default ${isDarkMode ? 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700 hover:text-white' : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200 hover:text-black hover:shadow-sm'}`}
                        >
                          {tech.icon}
                          <span>{tech.name}</span>
                        </div>
                      </Tooltip>
                    ))}
                  </div>
                </motion.div>

                {(selectedProject.liveDemoUrl || selectedProject.caseStudyUrl) && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35, duration: 0.5 }}
                  >
                    <h4 className="text-sm font-semibold mb-3 uppercase tracking-wider">Links</h4>
                    <div className="flex flex-wrap gap-3">
                      {selectedProject.liveDemoUrl ? (
                        <a 
                          href={selectedProject.liveDemoUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors ${isDarkMode ? 'bg-white text-black hover:bg-zinc-200' : 'bg-black text-white hover:bg-zinc-800'}`}
                        >
                          <ExternalLink size={16} />
                          Live Demo
                        </a>
                      ) : (
                        <div className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg opacity-50 cursor-not-allowed ${isDarkMode ? 'bg-zinc-800 text-zinc-400 border border-zinc-700' : 'bg-zinc-200 text-zinc-500 border border-zinc-300'}`}>
                          <X size={16} />
                          Demo Unavailable
                        </div>
                      )}
                      {selectedProject.caseStudyUrl ? (
                        <a 
                          href={selectedProject.caseStudyUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border transition-colors ${isDarkMode ? 'border-zinc-700 hover:bg-zinc-800 text-white' : 'border-zinc-300 hover:bg-zinc-100 text-black'}`}
                        >
                          <FileText size={16} />
                          Case Study
                        </a>
                      ) : (
                        <div className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg opacity-50 cursor-not-allowed border ${isDarkMode ? 'border-zinc-700 text-zinc-400 bg-zinc-800' : 'border-zinc-300 text-zinc-500 bg-zinc-100'}`}>
                          <X size={16} />
                          Study Unavailable
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isScrolled && (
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

      {/* Contact Modal */}
      <AnimatePresence>
        {isContactModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
          >
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsContactModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            
            {/* Modal Content */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className={`relative w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden flex flex-col ${isDarkMode ? 'bg-zinc-900 border border-zinc-800' : 'bg-white border border-zinc-200'}`}
            >
              <div className="absolute top-4 right-4 z-10">
                <button 
                  onClick={() => setIsContactModalOpen(false)}
                  className={`p-2 rounded-full transition-colors ${isDarkMode ? 'bg-zinc-800/50 hover:bg-zinc-700 text-zinc-400 hover:text-zinc-100' : 'bg-zinc-100/50 hover:bg-zinc-200 text-zinc-500 hover:text-zinc-900'}`}
                >
                  <X size={20} />
                </button>
              </div>

              <div className="p-8 sm:p-10">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500">
                    <Mail size={20} />
                  </div>
                  <h3 className={`text-2xl font-display font-medium leading-none ${isDarkMode ? 'text-zinc-100' : 'text-zinc-900'}`}>
                    Let's work together
                  </h3>
                </div>
                
                <p className={`mt-2 mb-8 ${isDarkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>
                  Have a project in mind or just want to say hi? Fill out the form below and I'll get back to you as soon as possible.
                </p>

                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    
                    const form = e.target as HTMLFormElement;
                    const name = (form.elements.namedItem('name') as HTMLInputElement).value.trim();
                    const email = (form.elements.namedItem('email') as HTMLInputElement).value.trim();
                    const message = (form.elements.namedItem('message') as HTMLTextAreaElement).value.trim();
                    
                    const errors: {name?: string, email?: string, message?: string} = {};
                    
                    if (!name) {
                      errors.name = "Name is required.";
                    }
                    
                    if (!email) {
                      errors.email = "Email is required.";
                    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                      errors.email = "Please enter a valid email address.";
                    }
                    
                    if (!message) {
                      errors.message = "Message is required.";
                    }
                    
                    if (Object.keys(errors).length > 0) {
                      setContactFormErrors(errors);
                      return;
                    }
                    
                    setContactFormErrors({});
                    const subject = encodeURIComponent(`New Inquiry from ${name}`);
                    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`);
                    window.location.href = `mailto:alyanarafael@gmail.com?subject=${subject}&body=${body}`;
                    
                    setIsContactModalOpen(false);
                  }}
                  className="space-y-5"
                >
                  <div className="space-y-4">
                    <div className="group">
                      <label htmlFor="name" className={`block text-sm font-medium mb-1.5 ${isDarkMode ? 'text-zinc-400 group-focus-within:text-zinc-200' : 'text-zinc-600 group-focus-within:text-zinc-900'} transition-colors`}>Name</label>
                      <input 
                        type="text" 
                        id="name" 
                        name="name" 
                        className={`w-full px-4 py-3 rounded-xl border outline-none transition-all duration-300 ${
                          contactFormErrors.name 
                            ? 'border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500 bg-red-50/10 text-red-500 placeholder-red-300' 
                            : (isDarkMode ? 'bg-zinc-800/50 border-zinc-700/50 text-white focus:bg-zinc-800 focus:border-zinc-500' : 'bg-zinc-50 border-zinc-200 text-black focus:bg-white focus:border-zinc-400 focus:shadow-sm')
                        }`}
                        placeholder="John Doe"
                      />
                      <AnimatePresence>
                        {contactFormErrors.name && (
                          <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="text-red-500 text-xs mt-1.5 ml-1">{contactFormErrors.name}</motion.p>
                        )}
                      </AnimatePresence>
                    </div>
                    
                    <div className="group">
                      <label htmlFor="email" className={`block text-sm font-medium mb-1.5 ${isDarkMode ? 'text-zinc-400 group-focus-within:text-zinc-200' : 'text-zinc-600 group-focus-within:text-zinc-900'} transition-colors`}>Email address</label>
                      <input 
                        type="text" 
                        id="email" 
                        name="email" 
                        className={`w-full px-4 py-3 rounded-xl border outline-none transition-all duration-300 ${
                          contactFormErrors.email 
                            ? 'border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500 bg-red-50/10 text-red-500 placeholder-red-300' 
                            : (isDarkMode ? 'bg-zinc-800/50 border-zinc-700/50 text-white focus:bg-zinc-800 focus:border-zinc-500' : 'bg-zinc-50 border-zinc-200 text-black focus:bg-white focus:border-zinc-400 focus:shadow-sm')
                        }`}
                        placeholder="john@example.com"
                      />
                      <AnimatePresence>
                        {contactFormErrors.email && (
                          <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="text-red-500 text-xs mt-1.5 ml-1">{contactFormErrors.email}</motion.p>
                        )}
                      </AnimatePresence>
                    </div>
                    
                    <div className="group">
                      <label htmlFor="message" className={`block text-sm font-medium mb-1.5 ${isDarkMode ? 'text-zinc-400 group-focus-within:text-zinc-200' : 'text-zinc-600 group-focus-within:text-zinc-900'} transition-colors`}>Message</label>
                      <textarea 
                        id="message" 
                        name="message" 
                        rows={4}
                        className={`w-full px-4 py-3 rounded-xl border outline-none transition-all duration-300 resize-none ${
                          contactFormErrors.message 
                            ? 'border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500 bg-red-50/10 text-red-500 placeholder-red-300' 
                            : (isDarkMode ? 'bg-zinc-800/50 border-zinc-700/50 text-white focus:bg-zinc-800 focus:border-zinc-500' : 'bg-zinc-50 border-zinc-200 text-black focus:bg-white focus:border-zinc-400 focus:shadow-sm')
                        }`}
                        placeholder="Tell me about your project..."
                      />
                      <AnimatePresence>
                        {contactFormErrors.message && (
                          <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="text-red-500 text-xs mt-1.5 ml-1">{contactFormErrors.message}</motion.p>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  <button 
                    type="submit"
                    onClick={() => setContactFormErrors({})}
                    className={`w-full py-3.5 px-6 rounded-xl font-medium flex items-center justify-center gap-2 transition-transform duration-300 active:scale-[0.98] ${isDarkMode ? 'bg-white text-black hover:bg-zinc-200' : 'bg-black text-white hover:bg-zinc-800'}`}
                  >
                    <span>Send Message</span>
                    <ArrowUpRight size={18} />
                  </button>
                </form>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
