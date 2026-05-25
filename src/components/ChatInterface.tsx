import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const ChatInterface = ({
  isDarkMode,
  activeSection,
  currentLang,
  translations
}: {
  isDarkMode: boolean;
  activeSection: string;
  currentLang: string;
  translations?: Record<string, string>;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{sender: 'user' | 'bot', text: string}[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  
  const suggestions = [
    translations?.chatSuggestion1 || "About Rafael",
    translations?.chatSuggestion2 || "Past Projects",
    translations?.chatSuggestion3 || "Technical Skills"
  ];

  useEffect(() => {
    setMessages([
      { 
        sender: 'bot', 
        text: translations?.chatWelcome || "Hi! I'm Rafael's virtual assistant. Ask me anything about my projects or background!" 
      }
    ]);
  }, [currentLang, translations]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const sendMessage = (text: string) => {
    if (!text.trim()) return;
    
    const cleanText = text.trim().toLowerCase();
    let matchingKey = "";
    
    if (
      cleanText === (translations?.chatSuggestion1 || "About Rafael").toLowerCase() ||
      cleanText === "about rafael"
    ) {
      matchingKey = "about";
    } else if (
      cleanText === (translations?.chatSuggestion2 || "Past Projects").toLowerCase() ||
      cleanText === "past projects"
    ) {
      matchingKey = "projects";
    } else if (
      cleanText === (translations?.chatSuggestion3 || "Technical Skills").toLowerCase() ||
      cleanText === "technical skills"
    ) {
      matchingKey = "skills";
    }

    setMessages(prev => [...prev, { sender: 'user', text }]);
    setInput('');
    setIsTyping(true);
    
    setTimeout(() => {
      let reply = "";
      if (matchingKey === "about") {
        reply = translations?.chatReplyAbout || "Rafael is a Senior Product Designer who crafts high-performance digital products and memorable interactive experiences. He specializes in bridging the gap between pixel-perfect visual design, interactive motion, and technical implementation. View more about him in the About section!";
      } else if (matchingKey === "projects") {
        reply = translations?.chatReplyProjects || "Rafael has worked on highly polished interactive systems, 3D web visualizations, and elegant user interfaces. You can view all featured designs and case studies in the Projects section!";
      } else if (matchingKey === "skills") {
        reply = translations?.chatReplySkills || "Rafael is highly proficient in interactive Figma prototyping, React, TypeScript, Tailwind CSS, Framer Motion, Spline 3D, and Adobe Creative Suite. You can view his skills marquee and core stack directly under the Experiences section!";
      } else {
        reply = translations?.chatReplyFallback || "I am a helpful assistant for Rafael's portfolio, but I can only answer questions using the built-in shortcuts. Please click one of the suggestion tags below (About Rafael, Past Projects, or Technical Skills) to find more info, or navigate directly using the menu!";
      }
      
      setMessages(prev => [...prev, { sender: 'bot', text: reply }]);
      setIsTyping(false);
    }, 750);
  };

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      if (window.innerWidth < 768) {
        setIsOpen(false);
      }
    }
  };

  const renderMessageContent = (text: string) => {
    const parts = text.split(/(About|Projects|Experiences|Home|Sobre Rafael|Proyectos anteriores|Habilidades técnicas|À propos de Rafael|Projets passés|Compétences techniques|Über Rafael|Vergangene Projekte|Technische Skills|ラファエルについて|過去の実績|取得技術|关于拉菲尔|过往项目|技术技能)/gi);
    return parts.map((part, i) => {
      const lower = part.toLowerCase();
      const isAbout = lower === 'about' || lower === 'sobre rafael' || lower === 'à propos de rafael' || lower === 'über rafael' || lower === 'ラファエルについて' || lower === '关于拉菲尔';
      const isProjects = lower === 'projects' || lower === 'proyectos anteriores' || lower === 'projets passés' || lower === 'vergangene projekte' || lower === '過去の実績' || lower === '过往项目';
      const isExperiences = lower === 'experiences' || lower === 'habilidades técnicas' || lower === 'compétences techniques' || lower === 'technische skills' || lower === '取得技術' || lower === '技术技能';
      const isHome = lower === 'home';

      if (isAbout || isProjects || isExperiences || isHome) {
        let id = 'home';
        if (isAbout) id = 'about';
        else if (isProjects) id = 'works';
        else if (isExperiences) id = 'experiences';
        
        return (
          <button 
            key={i} 
            onClick={() => scrollToSection(id)}
            className="text-blue-500 underline font-medium hover:text-blue-600"
          >
            {part}
          </button>
        );
      }
      return <span key={i}>{part}</span>;
    });
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        className={`fixed bottom-6 right-6 p-4 rounded-tl-3xl rounded-tr-3xl rounded-bl-3xl rounded-br-lg shadow-2xl z-50 transition-all duration-300 hover:scale-110 hover:-translate-y-1 flex items-center justify-center group ${isDarkMode ? 'bg-zinc-100 text-zinc-900 hover:bg-white hover:shadow-[0_0_20px_rgba(255,255,255,0.3)]' : 'bg-zinc-900 text-zinc-100 hover:bg-black hover:shadow-[0_0_20px_rgba(0,0,0,0.3)]'}`}
      >
        {isOpen ? <X size={24} className="transition-transform group-hover:rotate-90" /> : <img src="/favicon.png" alt="Chat" className="w-6 h-6 object-contain transition-transform duration-300 group-hover:scale-110 dark:invert" />}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 20, scale: 0.95 }} 
            animate={{ opacity: 1, y: 0, scale: 1 }} 
            exit={{ opacity: 0, y: 20, scale: 0.95 }} 
            className={`fixed bottom-24 right-6 w-96 max-w-[calc(100vw-3rem)] h-[500px] border rounded-3xl p-6 flex flex-col z-50 shadow-2xl ${isDarkMode ? 'bg-zinc-950 border-zinc-800 text-zinc-100' : 'bg-white border-zinc-200 text-zinc-900'}`}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium text-lg flex items-center gap-2"><Sparkles size={18}/>Rafael Assistant</h3>
              <img src="/favicon.png" alt="logo" className="w-6 h-6 opacity-20 object-contain" />
            </div>
            <div className="flex-1 overflow-y-auto mb-4 space-y-4 pr-2" onWheel={(e) => e.stopPropagation()}>
              {messages.map((m, i) => (
                <div key={i} className={`p-3 rounded-2xl max-w-[85%] ${m.sender === 'user' ? (isDarkMode ? 'bg-zinc-800 ml-auto' : 'bg-zinc-200 ml-auto') : (isDarkMode ? 'bg-zinc-900 mr-auto' : 'bg-zinc-100 mr-auto')}`}>
                  {m.sender === 'bot' ? renderMessageContent(m.text) : m.text}
                </div>
              ))}
              {isTyping && (
                <div className={`p-3 rounded-2xl max-w-[85%] ${isDarkMode ? 'bg-zinc-900 mr-auto' : 'bg-zinc-100 mr-auto'} flex gap-1 items-center`}>
                  <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6 }} className={`w-2 h-2 rounded-full ${isDarkMode ? 'bg-zinc-500' : 'bg-zinc-400'}`} />
                  <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} className={`w-2 h-2 rounded-full ${isDarkMode ? 'bg-zinc-500' : 'bg-zinc-400'}`} />
                  <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }} className={`w-2 h-2 rounded-full ${isDarkMode ? 'bg-zinc-500' : 'bg-zinc-400'}`} />
                </div>
              )}
              <div ref={chatEndRef} />
            </div>
            
            {/* Suggestions */}
            <div className="flex flex-wrap gap-2 mb-4">
              {suggestions.map(s => (
                <button key={s} onClick={() => sendMessage(s)} className={`px-3 py-1 rounded-full text-xs border ${isDarkMode ? 'border-zinc-800 hover:bg-zinc-800' : 'border-zinc-300 hover:bg-zinc-100'}`}>
                  {s}
                </button>
              ))}
            </div>

            <div className="flex gap-2 relative">
              <input 
                className={`flex-1 p-3 rounded-full border ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-zinc-100 border-zinc-200'}`} 
                value={input} 
                placeholder={translations?.chatPlaceholder || "Ask me something..."}
                onChange={e => e.target.value.length < 200 && setInput(e.target.value)} 
                onKeyDown={e => e.key === 'Enter' && sendMessage(input)} 
              />
              <button onClick={() => sendMessage(input)}><Send className={isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}/></button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
