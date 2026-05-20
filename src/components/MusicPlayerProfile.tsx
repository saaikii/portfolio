import React, { useState, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Heart } from 'lucide-react';

export const MusicPlayerProfile = ({ image, isDarkMode }: { image: string, isDarkMode: boolean }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(45);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setProgress((p) => (p >= 100 ? 0 : p + 0.5));
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  return (
    <div className={`p-4 rounded-3xl shadow-xl border ${isDarkMode ? 'bg-zinc-900 border-zinc-800 text-white' : 'bg-white border-zinc-200 text-zinc-900'} w-full max-w-sm`}>
        {/* Top Section: Artwork, Info, Heart */}
        <div className="flex items-center gap-4 mb-4">
            <img src={image} alt="Profile" className="w-16 h-16 rounded-xl object-cover shadow-lg shrink-0" />
            
            <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start gap-2">
                    <h3 className="font-bold text-lg truncate leading-tight">Rafael</h3>
                    <div className="flex gap-1 shrink-0">
                        <Heart size={16} className="text-blue-500 fill-blue-500" />
                        <Heart size={16} className="text-pink-500 fill-pink-500" />
                        <Heart size={16} className="text-yellow-500 fill-yellow-500" />
                        <Heart size={16} className="text-green-500 fill-green-500" />
                        <Heart size={16} className="text-purple-500 fill-purple-500" />
                    </div>
                </div>
                <p className={`text-sm ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>NewJeans is 5</p>
            </div>
        </div>

        {/* Progress Bar */}
        <div className="relative h-1.5 w-full bg-zinc-700/20 rounded-full mb-4">
            <div className={`h-full rounded-full ${isDarkMode ? 'bg-zinc-400' : 'bg-zinc-600'}`} style={{ width: `${progress}%` }}></div>
            {/* The circular thumb */}
            <div className={`absolute top-0 -mt-[2px] w-3 h-3 rounded-full shadow ${isDarkMode ? 'bg-white' : 'bg-black'}`} style={{ left: `calc(${progress}% - 6px)` }}></div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-6">
            <button className="opacity-70 hover:opacity-100 transition"><SkipBack size={24} /></button>
            <button onClick={() => setIsPlaying(!isPlaying)} className={`p-3 rounded-full ${isDarkMode ? 'bg-white text-black' : 'bg-black text-white'}`}>
                {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" />}
            </button>
            <button className="opacity-70 hover:opacity-100 transition"><SkipForward size={24} /></button>
        </div>
    </div>
  );
};
