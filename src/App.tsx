/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ArrowDown, ArrowUp, Mail, Facebook, Github, Sun, Moon, X, Figma, Code, Smartphone, PenTool, Layout, Layers, MonitorSmartphone } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import Matter from 'matter-js';
import { motion, AnimatePresence } from 'motion/react';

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
    ]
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
    ]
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
    ]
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
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const sceneRef = useRef<HTMLDivElement>(null);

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
  const label1Ref = useRef<HTMLDivElement>(null);
  const label2Ref = useRef<HTMLDivElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const arrowRef = useRef<HTMLDivElement>(null);
  const xRef = useRef<HTMLAnchorElement>(null);
  const facebookRef = useRef<HTMLAnchorElement>(null);
  const githubRef = useRef<HTMLAnchorElement>(null);
  const isDragging = useRef(false);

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
    
    // Create ground based on name position
    const nameRect = nameRef.current.getBoundingClientRect();
    const sceneRect = sceneRef.current.getBoundingClientRect();
    
    const bodies = {
      label1: Bodies.rectangle(sceneRect.width * (0.2 + Math.random() * 0.6), -50 - Math.random() * 100, 150, 40, { restitution: 0.6, friction: 0.5, angle: (Math.random() - 0.5) * 0.5 }),
      label2: Bodies.rectangle(sceneRect.width * (0.2 + Math.random() * 0.6), -150 - Math.random() * 100, 150, 40, { restitution: 0.6, friction: 0.5, angle: (Math.random() - 0.5) * 0.5 }),
      photo: Bodies.rectangle(sceneRect.width * (0.2 + Math.random() * 0.6), -250 - Math.random() * 100, 192, 192, { restitution: 0.6, friction: 0.5, angle: (Math.random() - 0.5) * 0.5 }),
      arrow: Bodies.circle(sceneRect.width * (0.2 + Math.random() * 0.6), -350 - Math.random() * 100, 30, { restitution: 0.6, friction: 0.5, angle: (Math.random() - 0.5) * 0.5 }),
      x: Bodies.rectangle(sceneRect.width * (0.2 + Math.random() * 0.6), -400 - Math.random() * 100, 60, 60, { restitution: 0.7, friction: 0.4, angle: (Math.random() - 0.5) * 0.5 }),
      facebook: Bodies.rectangle(sceneRect.width * (0.2 + Math.random() * 0.6), -450 - Math.random() * 100, 60, 60, { restitution: 0.7, friction: 0.4, angle: (Math.random() - 0.5) * 0.5 }),
      github: Bodies.circle(sceneRect.width * (0.2 + Math.random() * 0.6), -500 - Math.random() * 100, 30, { restitution: 0.7, friction: 0.4, angle: (Math.random() - 0.5) * 0.5 }),
    };

    // Create contoured terrain to follow the text shape and extend to the sides
    const textLeft = nameRect.left - sceneRect.left;
    const textTop = nameRect.top - sceneRect.top;
    const textWidth = nameRect.width;
    const textHeight = nameRect.height;

    // Approximate height profile of the italic "rafael" text (0 is top, 1 is bottom)
    const contourData = [
      { x: 0.00, y: 0.45 }, // r left
      { x: 0.07, y: 0.35 }, // r top
      { x: 0.14, y: 0.50 }, // r drop
      { x: 0.21, y: 0.55 }, // a left
      { x: 0.28, y: 0.45 }, // a top
      { x: 0.35, y: 0.50 }, // a right
      { x: 0.42, y: 0.20 }, // f rise
      { x: 0.49, y: 0.00 }, // f top
      { x: 0.56, y: 0.30 }, // f drop
      { x: 0.63, y: 0.55 }, // a left
      { x: 0.70, y: 0.45 }, // a top
      { x: 0.77, y: 0.55 }, // e left
      { x: 0.84, y: 0.45 }, // e top
      { x: 0.91, y: 0.20 }, // l rise
      { x: 1.00, y: 0.10 }, // l top
    ];

    const terrain = [];
    const terrainOptions = { isStatic: true, restitution: 0.6, friction: 0.5, render: { visible: false } };

    // Left extension (flat ground from left edge of screen to start of text)
    const firstPoint = { x: textLeft + contourData[0].x * textWidth, y: textTop + contourData[0].y * textHeight };
    if (firstPoint.x > 0) {
      terrain.push(Bodies.rectangle(firstPoint.x / 2, firstPoint.y, firstPoint.x, 40, terrainOptions));
    }

    // Contour segments (sloped rectangles + circles at joints for smooth sliding)
    for (let i = 0; i < contourData.length - 1; i++) {
      const p1 = { x: textLeft + contourData[i].x * textWidth, y: textTop + contourData[i].y * textHeight };
      const p2 = { x: textLeft + contourData[i+1].x * textWidth, y: textTop + contourData[i+1].y * textHeight };
      const cx = (p1.x + p2.x) / 2;
      const cy = (p1.y + p2.y) / 2;
      const length = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x);
      
      terrain.push(Bodies.rectangle(cx, cy, length + 10, 40, { ...terrainOptions, angle: angle }));
      terrain.push(Bodies.circle(p1.x, p1.y, 20, terrainOptions));
    }
    
    // Final joint and right extension (flat ground from end of text to right edge of screen)
    const lastData = contourData[contourData.length - 1];
    const lastPoint = { x: textLeft + lastData.x * textWidth, y: textTop + lastData.y * textHeight };
    terrain.push(Bodies.circle(lastPoint.x, lastPoint.y, 20, terrainOptions));
    
    if (lastPoint.x < sceneRect.width) {
      const rightWidth = sceneRect.width - lastPoint.x;
      terrain.push(Bodies.rectangle(lastPoint.x + rightWidth / 2, lastPoint.y, rightWidth, 40, terrainOptions));
    }

    const leftWall = Bodies.rectangle(-25, sceneRect.height / 2, 50, sceneRect.height * 2, { isStatic: true, render: { visible: false } });
    const rightWall = Bodies.rectangle(sceneRect.width + 25, sceneRect.height / 2, 50, sceneRect.height * 2, { isStatic: true, render: { visible: false } });

    Composite.add(engine.world, [...terrain, leftWall, rightWall, ...Object.values(bodies)]);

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
        const ref = key === 'label1' ? label1Ref : 
                    key === 'label2' ? label2Ref : 
                    key === 'photo' ? photoRef : 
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

    Runner.run(Runner.create(), engine);

    return () => {
      Matter.Engine.clear(engine);
    };
  }, []);

  useEffect(() => {
    if (selectedProject) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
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
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className={`min-h-screen font-sans transition-colors duration-500 ${isDarkMode ? 'bg-zinc-950 text-zinc-100' : 'bg-zinc-50 text-zinc-900'}`}>
      <div className="fixed top-0 left-0 right-0 z-50 flex justify-center px-6 pointer-events-none">
        <header className={`pointer-events-auto flex justify-between items-center w-full transition-all duration-500 ${
          isScrolled 
            ? `max-w-3xl py-3 px-6 mt-6 rounded-full shadow-lg backdrop-blur-md border ${isDarkMode ? 'bg-zinc-900/80 border-zinc-800 shadow-black/50' : 'bg-white/80 border-zinc-200 shadow-zinc-200/50'}`
            : 'max-w-7xl py-8 px-0 bg-transparent border-transparent'
        }`}>
          <div className={`text-sm flex items-center gap-2 transition-colors duration-500 ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
            <Mail size={16} />
            <span className="hidden sm:inline">RAFAEL@EXAMPLE.COM</span>
          </div>
          <nav className="flex items-center gap-8 text-sm font-medium">
          <a href="#about" onClick={(e) => scrollToSection(e, 'about')} className={`transition-colors duration-500 ${isDarkMode ? 'text-zinc-400 hover:text-zinc-100' : 'text-zinc-500 hover:text-zinc-900'}`}>
            ABOUT
          </a>
          <a href="#works" onClick={(e) => scrollToSection(e, 'works')} className={`transition-colors duration-500 ${isDarkMode ? 'text-zinc-400 hover:text-zinc-100' : 'text-zinc-500 hover:text-zinc-900'}`}>
            WORKS
          </a>
          <a href="#experiences" onClick={(e) => scrollToSection(e, 'experiences')} className={`transition-colors duration-500 ${isDarkMode ? 'text-zinc-400 hover:text-zinc-100' : 'text-zinc-500 hover:text-zinc-900'}`}>
            EXPERIENCES
          </a>
        </nav>
        <button 
          onClick={() => setIsDarkMode(!isDarkMode)}
          className={`relative w-8 h-8 flex items-center justify-center rounded-full transition-colors duration-500 ${isDarkMode ? 'hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100' : 'hover:bg-zinc-200 text-zinc-500 hover:text-zinc-900'}`}
          aria-label="Toggle dark mode"
        >
          <Sun className={`absolute transition-all duration-500 ${isDarkMode ? 'rotate-90 scale-0 opacity-0' : 'rotate-0 scale-100 opacity-100'}`} size={18} />
          <Moon className={`absolute transition-all duration-500 ${isDarkMode ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-0 opacity-0'}`} size={18} />
        </button>
        </header>
      </div>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <section ref={sceneRef} className="relative h-screen flex flex-col items-center justify-center overflow-hidden">
          
          <div ref={label1Ref} className={`absolute top-0 left-0 border rounded-full px-4 py-1 text-sm cursor-grab active:cursor-grabbing z-20 select-none transition-colors duration-500 ${isDarkMode ? 'border-zinc-700 bg-zinc-950' : 'border-zinc-300 bg-white'}`}>product designer</div>
          <div ref={label2Ref} className={`absolute top-0 left-0 border rounded-full px-4 py-1 text-sm cursor-grab active:cursor-grabbing z-20 select-none transition-colors duration-500 ${isDarkMode ? 'border-zinc-700 bg-zinc-950' : 'border-zinc-300 bg-white'}`}>visual designer</div>
          <div ref={photoRef} className={`absolute top-0 left-0 w-48 h-48 rounded-lg overflow-hidden cursor-grab active:cursor-grabbing z-20 select-none transition-colors duration-500 ${isDarkMode ? 'bg-zinc-800' : 'bg-zinc-200'}`}>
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
          <div ref={arrowRef} className={`absolute top-0 left-0 p-3 rounded-full border cursor-grab active:cursor-grabbing z-20 select-none transition-colors duration-500 ${isDarkMode ? 'border-zinc-700 bg-zinc-950' : 'border-zinc-300 bg-white'}`}>
            <ArrowDown size={24} className="pointer-events-none" />
          </div>
          
          <a ref={xRef} href="https://twitter.com" target="_blank" rel="noopener noreferrer" draggable={false} onClick={handleLinkClick} className={`group absolute top-0 left-0 w-[60px] h-[60px] flex items-center justify-center rounded-xl cursor-grab active:cursor-grabbing z-20 select-none transition-colors border duration-500 ${isDarkMode ? 'bg-black text-white hover:bg-zinc-900 border-zinc-700' : 'bg-white text-black hover:bg-zinc-100 border-zinc-300'}`}>
            <svg viewBox="0 0 24 24" className="w-7 h-7 fill-current pointer-events-none transition-transform duration-300 group-hover:scale-110">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 22.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
          </a>
          
          <a ref={facebookRef} href="https://facebook.com" target="_blank" rel="noopener noreferrer" draggable={false} onClick={handleLinkClick} className="group absolute top-0 left-0 w-[60px] h-[60px] flex items-center justify-center rounded-xl bg-[#1877F2] text-white cursor-grab active:cursor-grabbing z-20 select-none hover:bg-[#166FE5] transition-colors">
            <Facebook size={32} className="pointer-events-none transition-transform duration-300 group-hover:scale-110" fill="currentColor" strokeWidth={0} />
          </a>
          
          <a ref={githubRef} href="https://github.com" target="_blank" rel="noopener noreferrer" draggable={false} onClick={handleLinkClick} className={`group absolute top-0 left-0 w-[60px] h-[60px] flex items-center justify-center rounded-full cursor-grab active:cursor-grabbing z-20 select-none transition-colors border duration-500 ${isDarkMode ? 'bg-zinc-800 text-white hover:bg-zinc-700 border-zinc-600' : 'bg-white text-black hover:bg-zinc-100 border-zinc-300'}`}>
            <Github size={32} className="pointer-events-none transition-transform duration-300 group-hover:scale-110" />
          </a>

          <h1 ref={nameRef} className="text-[30vw] font-display font-light tracking-tighter leading-none italic z-10 mt-[35vh]">rafael</h1>
        </section>

        <section id="about" className="mb-24 pt-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
            <div className="md:col-span-1">
              <motion.h2 
                className="text-2xl font-semibold"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.5 }}
              >
                About Me
              </motion.h2>
            </div>
            <motion.div 
              className={`md:col-span-2 text-lg leading-relaxed transition-colors duration-500 ${isDarkMode ? 'text-zinc-300' : 'text-zinc-600'}`}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <p className="mb-6">
                I'm a multidisciplinary designer focused on creating intuitive, engaging, and visually striking digital experiences. With a background blending product design and visual arts, I bridge the gap between aesthetic form and functional user interfaces.
              </p>
              <p>
                Currently, I'm exploring the intersections of motion, interaction, and typography to build products that not only solve problems but also delight users. When I'm not designing, you can find me experimenting with creative coding or exploring the outdoors.
              </p>
            </motion.div>
          </div>
        </section>

        <section id="works" className="mb-24 pt-12">
          <motion.h2 
            className="text-2xl font-semibold mb-12"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5 }}
          >
            Selected Works
          </motion.h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {PROJECTS.map((project, index) => (
              <motion.div 
                key={project.id} 
                className="group cursor-pointer" 
                onClick={() => setSelectedProject(project)}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.6, delay: index * 0.1, ease: "easeOut" }}
              >
                <div className={`aspect-video rounded-lg mb-4 overflow-hidden transition-colors duration-500 ${isDarkMode ? 'bg-zinc-900' : 'bg-zinc-200'}`}>
                  <img src={project.image} alt={project.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" referrerPolicy="no-referrer" />
                </div>
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-medium">{project.title}</h3>
                  <span className="text-sm text-zinc-500">{project.year}</span>
                </div>
                <p className={`text-sm mb-3 transition-colors duration-500 ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>{project.category}</p>
                <div className="flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <div 
                      key={tech.name} 
                      className={`flex items-center justify-center w-8 h-8 rounded-md transition-colors duration-500 ${isDarkMode ? 'bg-zinc-800 text-zinc-300' : 'bg-zinc-100 text-zinc-600'}`}
                      title={tech.name}
                    >
                      {tech.icon}
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        <section id="experiences" className="mb-24 pt-12">
          <motion.h2 
            className="text-2xl font-semibold mb-12"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5 }}
          >
            Experiences
          </motion.h2>
          <div className="space-y-8">
            {[
              { year: '2025', role: 'Senior Product Designer', company: 'Tech Corp' },
              { year: '2022', role: 'Product Designer', company: 'Design Studio' },
              { year: '2021', role: 'UX/UI Designer', company: 'Agency' },
            ].map((exp, i) => (
              <motion.div 
                key={i} 
                className={`grid grid-cols-4 gap-4 border-b pb-4 transition-colors duration-500 ${isDarkMode ? 'border-zinc-800' : 'border-zinc-200'}`}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
              >
                <div className="text-zinc-500">{exp.year}</div>
                <div className="col-span-2 font-medium">{exp.role}</div>
                <div className={`transition-colors duration-500 ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>{exp.company}</div>
              </motion.div>
            ))}
          </div>
        </section>
      </main>

      <motion.footer 
        className={`max-w-7xl mx-auto px-6 py-12 border-t transition-colors duration-500 ${isDarkMode ? 'border-zinc-800' : 'border-zinc-200'}`}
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
              <a key={social.name} href={social.url} target="_blank" rel="noopener noreferrer" className={`group flex items-center gap-1 text-sm transition-colors duration-500 ${isDarkMode ? 'text-zinc-400 hover:text-white' : 'text-zinc-500 hover:text-black'}`}>
                {social.name} <ArrowDown size={14} className="transition-transform duration-300 group-hover:-rotate-45" />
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
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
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
              
              <div className="w-full md:w-2/5 p-8 md:p-12 flex flex-col justify-center">
                <div className="mb-2 flex items-center justify-between">
                  <span className={`text-sm font-medium ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>{selectedProject.category}</span>
                  <span className={`text-sm ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>{selectedProject.year}</span>
                </div>
                
                <h3 className="text-3xl font-semibold mb-6">{selectedProject.title}</h3>
                
                <p className={`text-base leading-relaxed mb-8 ${isDarkMode ? 'text-zinc-300' : 'text-zinc-600'}`}>
                  {selectedProject.description}
                </p>
                
                <div>
                  <h4 className="text-sm font-semibold mb-3 uppercase tracking-wider">Technologies</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedProject.technologies.map((tech) => (
                      <div 
                        key={tech.name} 
                        className={`flex items-center gap-2 px-3 py-1.5 text-sm rounded-full ${isDarkMode ? 'bg-zinc-800 text-zinc-300' : 'bg-zinc-100 text-zinc-700'}`}
                      >
                        {tech.icon}
                        <span>{tech.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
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
    </div>
  );
}
