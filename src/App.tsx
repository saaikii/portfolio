/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ArrowDown, Mail, Facebook, Github } from 'lucide-react';
import React, { useEffect, useRef } from 'react';
import Matter from 'matter-js';

export default function App() {
  const sceneRef = useRef<HTMLDivElement>(null);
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
      photo: Bodies.rectangle(sceneRect.width * (0.2 + Math.random() * 0.6), -250 - Math.random() * 100, 200, 130, { restitution: 0.6, friction: 0.5, angle: (Math.random() - 0.5) * 0.5 }),
      arrow: Bodies.circle(sceneRect.width * (0.2 + Math.random() * 0.6), -350 - Math.random() * 100, 30, { restitution: 0.6, friction: 0.5, angle: (Math.random() - 0.5) * 0.5 }),
      x: Bodies.rectangle(sceneRect.width * (0.2 + Math.random() * 0.6), -400 - Math.random() * 100, 60, 60, { restitution: 0.7, friction: 0.4, angle: (Math.random() - 0.5) * 0.5 }),
      facebook: Bodies.rectangle(sceneRect.width * (0.2 + Math.random() * 0.6), -450 - Math.random() * 100, 60, 60, { restitution: 0.7, friction: 0.4, angle: (Math.random() - 0.5) * 0.5 }),
      github: Bodies.circle(sceneRect.width * (0.2 + Math.random() * 0.6), -500 - Math.random() * 100, 30, { restitution: 0.7, friction: 0.4, angle: (Math.random() - 0.5) * 0.5 }),
    };

    // Create ground and walls to keep bodies in view
    const ground = Bodies.rectangle(
      sceneRect.width / 2,
      nameRect.top - sceneRect.top + 10,
      sceneRect.width,
      20,
      { isStatic: true, restitution: 0.8, friction: 0.5, render: { visible: false } }
    );
    const leftWall = Bodies.rectangle(-25, sceneRect.height / 2, 50, sceneRect.height * 2, { isStatic: true, render: { visible: false } });
    const rightWall = Bodies.rectangle(sceneRect.width + 25, sceneRect.height / 2, 50, sceneRect.height * 2, { isStatic: true, render: { visible: false } });

    Composite.add(engine.world, [ground, leftWall, rightWall, ...Object.values(bodies)]);

    const mouse = Mouse.create(sceneRef.current);
    // Ensure mouse offset is correct for the scene container
    mouse.pixelRatio = window.devicePixelRatio || 1;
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
          
          if (key === 'photo') { offsetX = 100; offsetY = 65; }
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

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans overflow-hidden">
      <header className="max-w-7xl mx-auto px-6 py-8 flex justify-between items-center">
        <div className="text-sm text-zinc-400 flex items-center gap-2">
          <Mail size={16} />
          RAFAEL@EXAMPLE.COM
        </div>
        <div className="text-sm text-zinc-400">
          PRODUCT DESIGNER BASED IN BRAZIL
        </div>
        <div className="w-4 h-4 rounded-full border border-zinc-400"></div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <section ref={sceneRef} className="relative h-screen flex flex-col items-center justify-center overflow-hidden">
          
          <div ref={label1Ref} className="absolute top-0 left-0 border border-zinc-700 rounded-full px-4 py-1 text-sm cursor-grab active:cursor-grabbing bg-zinc-950 z-20 select-none">product designer</div>
          <div ref={label2Ref} className="absolute top-0 left-0 border border-zinc-700 rounded-full px-4 py-1 text-sm cursor-grab active:cursor-grabbing bg-zinc-950 z-20 select-none">visual designer</div>
          <div ref={photoRef} className="absolute top-0 left-0 w-48 h-32 rounded-lg bg-zinc-800 overflow-hidden cursor-grab active:cursor-grabbing z-20 select-none">
            <img src="https://picsum.photos/seed/rafael/400/300" alt="Rafael" className="w-full h-full object-cover pointer-events-none" referrerPolicy="no-referrer" />
          </div>
          <div ref={arrowRef} className="absolute top-0 left-0 p-3 rounded-full border border-zinc-700 cursor-grab active:cursor-grabbing bg-zinc-950 z-20 select-none">
            <ArrowDown size={24} className="pointer-events-none" />
          </div>
          
          <a ref={xRef} href="https://twitter.com" target="_blank" rel="noopener noreferrer" draggable={false} onClick={handleLinkClick} className="absolute top-0 left-0 w-[60px] h-[60px] flex items-center justify-center rounded-xl bg-black text-white cursor-grab active:cursor-grabbing z-20 select-none hover:bg-zinc-900 transition-colors border border-zinc-700">
            <svg viewBox="0 0 24 24" className="w-7 h-7 fill-current pointer-events-none">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 22.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
          </a>
          
          <a ref={facebookRef} href="https://facebook.com" target="_blank" rel="noopener noreferrer" draggable={false} onClick={handleLinkClick} className="absolute top-0 left-0 w-[60px] h-[60px] flex items-center justify-center rounded-xl bg-[#1877F2] text-white cursor-grab active:cursor-grabbing z-20 select-none hover:bg-[#166FE5] transition-colors">
            <Facebook size={32} className="pointer-events-none" fill="currentColor" strokeWidth={0} />
          </a>
          
          <a ref={githubRef} href="https://github.com" target="_blank" rel="noopener noreferrer" draggable={false} onClick={handleLinkClick} className="absolute top-0 left-0 w-[60px] h-[60px] flex items-center justify-center rounded-full bg-zinc-800 text-white cursor-grab active:cursor-grabbing z-20 select-none hover:bg-zinc-700 transition-colors border border-zinc-600">
            <Github size={32} className="pointer-events-none" />
          </a>

          <h1 ref={nameRef} className="text-[30vw] font-display font-light tracking-tighter leading-none italic z-10">rafael</h1>
        </section>

        <section className="mb-24">
          <h2 className="text-2xl font-semibold mb-12">Selected Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="group cursor-pointer">
                <div className="aspect-video bg-zinc-900 rounded-lg mb-4 overflow-hidden">
                  <img src={`https://picsum.photos/seed/work${i}/800/450`} alt={`Work ${i}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" referrerPolicy="no-referrer" />
                </div>
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-medium">Project Title {i}</h3>
                  <span className="text-sm text-zinc-500">2025</span>
                </div>
                <p className="text-sm text-zinc-400">Product Design</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-24">
          <h2 className="text-2xl font-semibold mb-12">Experiences</h2>
          <div className="space-y-8">
            {[
              { year: '2025', role: 'Senior Product Designer', company: 'Tech Corp' },
              { year: '2022', role: 'Product Designer', company: 'Design Studio' },
              { year: '2021', role: 'UX/UI Designer', company: 'Agency' },
            ].map((exp, i) => (
              <div key={i} className="grid grid-cols-4 gap-4 border-b border-zinc-800 pb-4">
                <div className="text-zinc-500">{exp.year}</div>
                <div className="col-span-2 font-medium">{exp.role}</div>
                <div className="text-zinc-400">{exp.company}</div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="max-w-7xl mx-auto px-6 py-12 border-t border-zinc-800">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-semibold">LET'S GET IN TOUCH</h2>
          <div className="flex gap-4">
            {['Instagram', 'Behance', 'LinkedIn'].map((social) => (
              <a key={social} href="#" className="flex items-center gap-1 text-sm text-zinc-400 hover:text-white transition-colors">
                {social} <ArrowDown size={14} />
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
