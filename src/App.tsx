/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ArrowDown, ArrowUp, Mail, Facebook, Github, Sun, Moon, X, Figma, Code, Smartphone, PenTool, Layout, Layers, MonitorSmartphone, ExternalLink, FileText, Palette, Type, Box, ArrowUpRight, Copy, Check } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import Matter from 'matter-js';
import { motion, AnimatePresence, useScroll, useTransform, useSpring, useMotionValue } from 'motion/react';
import MouseTrail from './components/MouseTrail';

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
  const { scrollYProgress } = useScroll({
    target: worksRef,
    offset: ["start start", "end end"]
  });
  // Using an explicit function guarantees proper CSS calc interpolation for Framer Motion
  // The padding offset ensures the final slide matches the right margin perfectly.
  const x = useTransform(scrollYProgress, (pos) => `calc(-${pos * 100}% + ${pos * 100}vw)`);
  
  const { scrollYProgress: globalScroll } = useScroll();
  const scaleX = useSpring(globalScroll, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  // Subtle Dynamic Background
  const mouseBgX = useMotionValue(0);
  const mouseBgY = useMotionValue(0);
  // Reduced stiffness/damping for slower, more floaty interpolation
  const parallaxX = useSpring(mouseBgX, { stiffness: 20, damping: 10 });
  const parallaxY = useSpring(mouseBgY, { stiffness: 20, damping: 10 });
  
  // Parallax layers
  const reverseParallaxX = useTransform(parallaxX, v => -v * 0.5);
  const reverseParallaxY = useTransform(parallaxY, v => -v * 0.5);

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
        // Create contoured terrain to follow the final text shape and extend to the sides
        const finalNameRect = nameRef.current!.getBoundingClientRect();
        const finalSceneRect = sceneRef.current!.getBoundingClientRect();
        const textLeft = finalNameRect.left - finalSceneRect.left;
        const textTop = (finalNameRect.top - finalSceneRect.top) + (finalNameRect.height * 0.33); 
        const textWidth = finalNameRect.width;
        const textHeight = finalNameRect.height;
    
        const contourData = [
          { x: 0.00, y: 0.45 }, { x: 0.07, y: 0.35 }, { x: 0.14, y: 0.50 }, { x: 0.21, y: 0.55 },
          { x: 0.28, y: 0.45 }, { x: 0.35, y: 0.50 }, { x: 0.42, y: 0.20 }, { x: 0.49, y: 0.00 },
          { x: 0.56, y: 0.30 }, { x: 0.63, y: 0.55 }, { x: 0.70, y: 0.45 }, { x: 0.77, y: 0.55 },
          { x: 0.84, y: 0.45 }, { x: 0.91, y: 0.20 }, { x: 1.00, y: 0.10 }
        ];
    
        const terrain = [];
        const terrainOptions = { isStatic: true, restitution: 0.6, friction: 0.5, render: { visible: false } };
    
        const firstPoint = { x: textLeft + contourData[0].x * textWidth, y: textTop + contourData[0].y * textHeight };
        if (firstPoint.x > 0) {
          terrain.push(Bodies.rectangle(firstPoint.x / 2, firstPoint.y, firstPoint.x, 6, terrainOptions));
        }
    
        for (let i = 0; i < contourData.length - 1; i++) {
          const p1 = { x: textLeft + contourData[i].x * textWidth, y: textTop + contourData[i].y * textHeight };
          const p2 = { x: textLeft + contourData[i+1].x * textWidth, y: textTop + contourData[i+1].y * textHeight };
          const cx = (p1.x + p2.x) / 2;
          const cy = (p1.y + p2.y) / 2;
          const length = Math.hypot(p2.x - p1.x, p2.y - p1.y);
          const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x);
          
          terrain.push(Bodies.rectangle(cx, cy, length + 8, 6, { ...terrainOptions, angle: angle }));
          terrain.push(Bodies.circle(p1.x, p1.y, 3, terrainOptions));
        }
        
        const lastData = contourData[contourData.length - 1];
        const lastPoint = { x: textLeft + lastData.x * textWidth, y: textTop + lastData.y * textHeight };
        terrain.push(Bodies.circle(lastPoint.x, lastPoint.y, 3, terrainOptions));
        
        if (lastPoint.x < finalSceneRect.width) {
          const rightWidth = finalSceneRect.width - lastPoint.x;
          terrain.push(Bodies.rectangle(lastPoint.x + rightWidth / 2, lastPoint.y, rightWidth, 6, terrainOptions));
        }
    
        Composite.add(engine.world, terrain);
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
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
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

  const handlePointerMove = (e: React.PointerEvent) => {
    // Increased multiplier so it travels a wide distance across the screen
    const xOffset = ((e.clientX / window.innerWidth) - 0.5) * 1200; 
    const yOffset = ((e.clientY / window.innerHeight) - 0.5) * 1200;
    mouseBgX.set(xOffset);
    mouseBgY.set(yOffset);
  };

  return (
    <div 
      onPointerMove={handlePointerMove}
      className={`relative min-h-screen font-sans transition-colors duration-500 overflow-clip ${isDarkMode ? 'bg-zinc-950 text-zinc-100' : 'bg-zinc-50 text-zinc-900'}`}
    >
      
      {/* Subtle Dynamic Geometric Global Background */}
      <div className="fixed inset-0 z-0 pointer-events-none flex items-center justify-center">
        <motion.div 
          className={`absolute w-[80vw] h-[80vw] md:w-[50vw] md:h-[50vw] rounded-full blur-[80px] md:blur-[120px] transition-colors duration-1000 ${isDarkMode ? 'bg-indigo-600/30' : 'bg-indigo-400/20'}`}
          style={{ x: parallaxX, y: parallaxY }}
          animate={{
            scale: [1, 1.05, 1],
            opacity: [0.7, 1, 0.7],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div 
          className={`absolute w-[70vw] h-[70vw] md:w-[40vw] md:h-[40vw] rounded-full blur-[80px] md:blur-[120px] transition-colors duration-1000 ml-[25vw] mb-[15vw] ${isDarkMode ? 'bg-violet-600/30' : 'bg-violet-400/20'}`}
          style={{ x: reverseParallaxX, y: reverseParallaxY }}
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.6, 0.9, 0.6],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2
          }}
        />
      </div>

      <motion.div 
        className={`fixed top-0 left-0 right-0 h-1.5 origin-left z-[100] ${isDarkMode ? 'bg-zinc-100' : 'bg-black'}`}
        style={{ scaleX }}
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
            {/* Nav - Toggle between Desktop (hidden) or Hamburger (visible) based on scroll state */}
            <nav className={`${isScrolled ? 'hidden' : 'hidden md:flex'} items-center gap-6 text-sm font-medium`}>
              <a href="#about" onClick={(e) => { scrollToSection(e, 'about'); }} className={`transition-colors duration-500 ${isDarkMode ? 'text-zinc-400 hover:text-zinc-100' : 'text-zinc-500 hover:text-zinc-900'}`}>ABOUT</a>
              <a href="#skills" onClick={(e) => { scrollToSection(e, 'skills'); }} className={`transition-colors duration-500 ${isDarkMode ? 'text-zinc-400 hover:text-zinc-100' : 'text-zinc-500 hover:text-zinc-900'}`}>SKILLS</a>
              <a href="#works" onClick={(e) => { scrollToSection(e, 'works'); }} className={`transition-colors duration-500 ${isDarkMode ? 'text-zinc-400 hover:text-zinc-100' : 'text-zinc-500 hover:text-zinc-900'}`}>WORKS</a>
              <a href="#experiences" onClick={(e) => { scrollToSection(e, 'experiences'); }} className={`transition-colors duration-500 ${isDarkMode ? 'text-zinc-400 hover:text-zinc-100' : 'text-zinc-500 hover:text-zinc-900'}`}>EXPERIENCES</a>
            </nav>

            {/* Hamburger Menu Button - Visible when scrolled */}
            <button 
              className={`${isScrolled ? 'flex' : 'md:hidden'} p-2 items-center justify-center transition-opacity hover:opacity-70 mx-2`}
              onClick={() => setIsMobileNavOpen(!isMobileNavOpen)}
            >
              <div className="space-y-1.5"><div className="w-5 h-0.5 bg-current rounded-full"></div><div className="w-5 h-0.5 bg-current rounded-full"></div></div>
            </button>

            {/* Nav Dropdown */}
            <div className={`absolute top-full left-1/2 -translate-x-1/2 pt-4 transition-all duration-300 origin-top ${isMobileNavOpen ? 'opacity-100 visible scale-100' : 'opacity-0 invisible scale-95 md:group-hover:opacity-100 md:group-hover:visible md:group-hover:scale-100'}`}>
              <nav className={`min-w-[140px] p-1.5 rounded-2xl flex flex-col backdrop-blur-2xl border shadow-2xl ${isDarkMode ? 'bg-zinc-900 border-zinc-800 shadow-black/50' : 'bg-white/90 border-zinc-200 shadow-zinc-200/50'}`}>
                <a href="#about" onClick={(e) => { scrollToSection(e, 'about'); setIsMobileNavOpen(false); }} className={`px-4 py-2 rounded-xl font-medium text-sm text-center transition-colors ${isDarkMode ? 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/80' : 'text-zinc-600 hover:text-black hover:bg-zinc-100'}`}>ABOUT</a>
                <a href="#skills" onClick={(e) => { scrollToSection(e, 'skills'); setIsMobileNavOpen(false); }} className={`px-4 py-2 rounded-xl font-medium text-sm text-center transition-colors ${isDarkMode ? 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/80' : 'text-zinc-600 hover:text-black hover:bg-zinc-100'}`}>SKILLS</a>
                <a href="#works" onClick={(e) => { scrollToSection(e, 'works'); setIsMobileNavOpen(false); }} className={`px-4 py-2 rounded-xl font-medium text-sm text-center transition-colors ${isDarkMode ? 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/80' : 'text-zinc-600 hover:text-black hover:bg-zinc-100'}`}>WORKS</a>
                <a href="#experiences" onClick={(e) => { scrollToSection(e, 'experiences'); setIsMobileNavOpen(false); }} className={`px-4 py-2 rounded-xl font-medium text-sm text-center transition-colors ${isDarkMode ? 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/80' : 'text-zinc-600 hover:text-black hover:bg-zinc-100'}`}>EXPERIENCES</a>
              </nav>
            </div>
          </div>

          {/* Contact Button & Theme Toggle - Always visible */}
          <div className="flex-1 flex justify-end items-center gap-1.5">
            <button 
              onClick={handleContactAction}
              className={`flex flex-shrink-0 items-center gap-1.5 px-4 py-1.5 rounded-full font-medium text-sm whitespace-nowrap transition-colors duration-300 ${isDarkMode ? 'bg-white text-black hover:bg-zinc-200' : 'bg-black text-white hover:bg-zinc-800'}`}
            >
              <span className="hidden leading-none pt-0.5 sm:inline">Let's work together</span>
              <ArrowUpRight size={16} />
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
        <section ref={sceneRef} className="relative w-full h-screen flex flex-col items-center justify-center overflow-hidden">
          
          <div ref={photoRef} className={`absolute top-0 left-0 w-48 h-48 cursor-grab active:cursor-grabbing z-20 select-none opacity-0`} style={{ transition: 'opacity 1s, background-color 0.5s, border-color 0.5s, color 0.5s' }}>
            <motion.div 
              initial={{ opacity: 0, scale: 0, y: 10 }}
              animate={isHiVisible ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0, y: 10 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className={`absolute -top-12 -right-12 px-4 py-2 rounded-2xl shadow-lg border text-sm font-semibold whitespace-nowrap ${isDarkMode ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-white border-zinc-200 text-black'}`}
            >
              Hi! 👋
            </motion.div>
            <div className={`w-full h-full rounded-2xl overflow-hidden p-1 border-2 ${isDarkMode ? 'border-zinc-700 bg-zinc-800' : 'border-zinc-200 bg-zinc-200'} transition-all duration-500`}>
              <div className="w-full h-full rounded-xl overflow-hidden relative">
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
          <div ref={arrowRef} className={`absolute top-0 left-0 p-3 rounded-full border cursor-grab active:cursor-grabbing z-20 select-none opacity-0 ${isDarkMode ? 'border-zinc-700 bg-zinc-950' : 'border-zinc-300 bg-white'}`} style={{ transition: 'opacity 1s, background-color 0.5s, border-color 0.5s, color 0.5s' }}>
            <ArrowDown size={24} className="pointer-events-none" />
          </div>
          
          <a ref={xRef} href="https://twitter.com" target="_blank" rel="noopener noreferrer" draggable={false} onClick={handleLinkClick} className={`group absolute top-0 left-0 w-[60px] h-[60px] flex items-center justify-center rounded-xl cursor-grab active:cursor-grabbing z-20 select-none opacity-0 border ${isDarkMode ? 'bg-black text-white hover:bg-zinc-900 border-zinc-700' : 'bg-white text-black hover:bg-zinc-100 border-zinc-300'} ${isContactAlert ? (isDarkMode ? 'anim-glow-dark' : 'anim-glow-light') : ''}`} style={{ transition: 'opacity 1s, background-color 0.5s, border-color 0.5s, color 0.5s' }}>
            <svg viewBox="0 0 24 24" className={`w-7 h-7 fill-current pointer-events-none transition-transform duration-300 ${isContactAlert ? 'anim-wiggle' : 'group-hover:scale-110'}`}>
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 22.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
          </a>
          
          <a ref={facebookRef} href="https://facebook.com" target="_blank" rel="noopener noreferrer" draggable={false} onClick={handleLinkClick} className={`group absolute top-0 left-0 w-[60px] h-[60px] flex items-center justify-center rounded-xl bg-[#1877F2] text-white cursor-grab active:cursor-grabbing z-20 select-none opacity-0 hover:bg-[#166FE5] ${isContactAlert ? (isDarkMode ? 'anim-glow-dark' : 'anim-glow-light') : ''}`} style={{ transition: 'opacity 1s, background-color 0.5s, border-color 0.5s, color 0.5s' }}>
            <Facebook size={32} className={`pointer-events-none transition-transform duration-300 ${isContactAlert ? 'anim-wiggle' : 'group-hover:scale-110'}`} fill="currentColor" strokeWidth={0} />
          </a>
          
          <a ref={githubRef} href="https://github.com" target="_blank" rel="noopener noreferrer" draggable={false} onClick={handleLinkClick} className={`group absolute top-0 left-0 w-[60px] h-[60px] flex items-center justify-center rounded-full cursor-grab active:cursor-grabbing z-20 select-none opacity-0 border ${isDarkMode ? 'bg-zinc-800 text-white hover:bg-zinc-700 border-zinc-600' : 'bg-white text-black hover:bg-zinc-100 border-zinc-300'} ${isContactAlert ? (isDarkMode ? 'anim-glow-dark' : 'anim-glow-light') : ''}`} style={{ transition: 'opacity 1s, background-color 0.5s, border-color 0.5s, color 0.5s' }}>
            <Github size={32} className={`pointer-events-none transition-transform duration-300 ${isContactAlert ? 'anim-wiggle' : 'group-hover:scale-110'}`} />
          </a>

          <motion.h1 
            ref={nameRef} 
            className="relative text-[34vw] md:text-[32vw] font-display font-light tracking-tighter leading-none italic z-10 mt-[45vh] scale-x-105 md:scale-x-110 origin-center whitespace-nowrap pointer-events-none"
            initial={{ opacity: 0, x: -100, rotate: 0 }}
            animate={{ 
              opacity: 1, 
              x: 0,
              rotate: isInitialLoad ? [0, -4, 3, -2, 1, 0] : 0,
              color: isDarkMode ? "#f4f4f5" : "#18181b" 
            }}
            transition={{ 
              opacity: { duration: 1.2, ease: "easeOut" },
              x: { duration: 1.2, ease: "easeOut" },
              rotate: { duration: 1.8, ease: "easeInOut", times: [0, 0.2, 0.4, 0.6, 0.8, 1] } 
            }}
          >
            rafael
            <motion.span
              aria-hidden="true"
              className="absolute inset-0 z-10 select-none pointer-events-none"
              style={{
                backgroundImage: 'linear-gradient(110deg, #fef08a, #86efac, #67e8f9, #93c5fd, #d8b4fe, #f9a8d4, #fef08a)',
                backgroundSize: '200% auto',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                color: 'transparent',
              }}
              initial={{ backgroundPosition: '200% 50%', opacity: 1 }}
              animate={isInitialLoad ? {
                backgroundPosition: ['200% 50%', '0% 50%'],
                opacity: [1, 1, 0]
              } : { opacity: 0 }}
              transition={{
                backgroundPosition: { duration: 3, ease: 'linear' },
                opacity: { duration: 3, ease: 'easeInOut', times: [0, 0.8, 1] }
              }}
            >
              rafael
            </motion.span>
          </motion.h1>
        </section>

        <div className="max-w-[1600px] mx-auto px-6 md:px-12 lg:px-24">
        <section id="about" className="min-h-screen flex flex-col justify-center py-20 px-6 md:px-12 lg:px-24">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={{
              hidden: { opacity: 0, x: -100 },
              visible: { opacity: 1, x: 0 }
            }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
            <div className="md:col-span-1">
              <h2 className="text-4xl font-semibold">About Me</h2>
            </div>
            <div className={`md:col-span-2 text-2xl leading-relaxed transition-colors duration-500 ${isDarkMode ? 'text-zinc-300' : 'text-zinc-600'}`}>
              <p className="mb-6">
                I'm a multidisciplinary designer focused on creating intuitive, engaging, and visually striking digital experiences. With a background blending product design and visual arts, I bridge the gap between aesthetic form and functional user interfaces.
              </p>
              <p>
                Currently, I'm exploring the intersections of motion, interaction, and typography to build products that not only solve problems but also delight users. When I'm not designing, you can find me experimenting with creative coding or exploring the outdoors.
              </p>
            </div>
          </div>
          </motion.div>
        </section>

        <section id="skills" className="min-h-screen flex flex-col justify-center py-20 px-6 md:px-12 lg:px-24">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={{
              hidden: { opacity: 0, x: 100 },
              visible: { opacity: 1, x: 0 }
            }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
          <h2 className="text-4xl font-semibold mb-16">Capabilities</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
            <div>
              <h3 className={`text-xl font-medium mb-8 transition-colors duration-500 ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>Design</h3>
              <div className="space-y-6 text-lg">
                {[
                  { name: 'UI/UX Design', icon: <Layout size={24} /> },
                  { name: 'Interaction Design', icon: <MonitorSmartphone size={24} /> },
                  { name: 'Wireframing', icon: <Box size={24} /> },
                  { name: 'Prototyping', icon: <Layers size={24} /> },
                  { name: 'Visual Design', icon: <Palette size={24} /> },
                  { name: 'Typography', icon: <Type size={24} /> },
                ].map((skill, index) => (
                  <div key={index} className="flex items-center gap-6">
                    <div className={`p-3 rounded-lg transition-colors duration-500 ${isDarkMode ? 'bg-zinc-800 text-zinc-300' : 'bg-zinc-100 text-zinc-600'}`}>
                      {skill.icon}
                    </div>
                    <span>{skill.name}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div>
              <h3 className={`text-xl font-medium mb-8 transition-colors duration-500 ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>Tools & Tech</h3>
              <div className="space-y-6 text-lg">
                {[
                  { name: 'Figma', icon: <Figma size={24} /> },
                  { name: 'HTML/CSS', icon: <Code size={24} /> },
                  { name: 'React', icon: <Code size={24} /> },
                  { name: 'Framer', icon: <Layers size={24} /> },
                  { name: 'Adobe CC', icon: <PenTool size={24} /> },
                ].map((skill, index) => (
                  <div key={index} className="flex items-center gap-6">
                    <div className={`p-3 rounded-lg transition-colors duration-500 ${isDarkMode ? 'bg-zinc-800 text-zinc-300' : 'bg-zinc-100 text-zinc-600'}`}>
                      {skill.icon}
                    </div>
                    <span>{skill.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          </motion.div>
        </section>

        <section ref={worksRef} id="works" className="h-[400vh]">
          <div className="sticky top-0 h-screen flex flex-col justify-center overflow-hidden">
            <h2 className="text-4xl font-semibold mb-16 px-6 md:px-12 lg:px-24">Selected Works</h2>
            <motion.div style={{ x }} className="flex flex-row gap-8 md:gap-16 w-max px-6 md:px-12 lg:px-24 cursor-grab active:cursor-grabbing">
              {PROJECTS.map((project, index) => (
                <motion.div 
                  layoutId={`project-${project.id}`}
                  key={project.id} 
                  className="group cursor-pointer flex-shrink-0 w-[80vw] md:w-[60vw] rounded-xl transition-shadow duration-300 hover:shadow-2xl"
                  onClick={() => setSelectedProject(project)}
                  whileHover={{ scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                >
                  <div className={`aspect-video rounded-xl mb-6 overflow-hidden transition-colors duration-500 ${isDarkMode ? 'bg-zinc-900 border border-zinc-800' : 'bg-zinc-200 border border-zinc-200'}`}>
                    <img src={project.image} alt={project.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" referrerPolicy="no-referrer" />
                  </div>
                  <div className="flex justify-between items-center mb-2 px-1">
                    <h3 className="text-2xl font-medium">{project.title}</h3>
                    <span className="text-base text-zinc-500">{project.year}</span>
                  </div>
                  <p className={`text-lg mb-4 px-1 transition-colors duration-500 ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>{project.category}</p>
                  <div className="flex flex-wrap gap-3 px-1">
                    {project.technologies.map((tech) => (
                      <div 
                        key={tech.name} 
                        className={`flex items-center justify-center w-10 h-10 rounded-lg transition-all duration-300 hover:scale-110 hover:-translate-y-1 ${isDarkMode ? 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700 hover:text-white' : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 hover:text-black hover:shadow-sm'}`}
                        title={tech.name}
                      >
                        {tech.icon}
                      </div>
                    ))}
                  </div>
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
              <div 
                key={i} 
                className={`grid grid-cols-4 gap-4 border-b pb-8 transition-colors duration-500 ${isDarkMode ? 'border-zinc-800' : 'border-zinc-200'}`}
              >
                <div className="text-xl text-zinc-500">{exp.year}</div>
                <div className="col-span-2 text-2xl font-medium">{exp.role}</div>
                <div className={`text-xl transition-colors duration-500 ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>{exp.company}</div>
              </div>
            ))}
          </div>
          </motion.div>
        </section>
        </div>
      </main>

      <motion.footer 
        className={`max-w-[1600px] mx-auto px-6 md:px-12 lg:px-24 py-12 border-t transition-colors duration-500 ${isDarkMode ? 'border-zinc-800' : 'border-zinc-200'}`}
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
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
      </motion.footer>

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
                      <div 
                        key={tech.name} 
                        className={`flex items-center gap-2 px-3 py-1.5 text-sm rounded-full transition-all duration-300 hover:scale-105 hover:-translate-y-0.5 cursor-default ${isDarkMode ? 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700 hover:text-white' : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200 hover:text-black hover:shadow-sm'}`}
                      >
                        {tech.icon}
                        <span>{tech.name}</span>
                      </div>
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
                      {selectedProject.liveDemoUrl && (
                        <a 
                          href={selectedProject.liveDemoUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors ${isDarkMode ? 'bg-white text-black hover:bg-zinc-200' : 'bg-black text-white hover:bg-zinc-800'}`}
                        >
                          <ExternalLink size={16} />
                          Live Demo
                        </a>
                      )}
                      {selectedProject.caseStudyUrl && (
                        <a 
                          href={selectedProject.caseStudyUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border transition-colors ${isDarkMode ? 'border-zinc-700 hover:bg-zinc-800 text-white' : 'border-zinc-300 hover:bg-zinc-100 text-black'}`}
                        >
                          <FileText size={16} />
                          Case Study
                        </a>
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
