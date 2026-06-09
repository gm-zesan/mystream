import React from 'react';
import { Play, Search, Radio, Compass, Settings, ShieldAlert, BadgeInfo } from 'lucide-react';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  activeCategory: string;
}

export default function Header({ searchQuery, onSearchChange, activeCategory }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full bg-[#0b0f1a]/85 backdrop-blur-md border-b border-white/5 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
        
        {/* Brand Logo & Live Signal */}
        <div 
          onClick={() => window.location.hash = ''} 
          className="flex items-center gap-2.5 cursor-pointer group"
          id="brand-logo-btn"
        >
          <div className="relative flex items-center justify-center w-9 h-9 bg-red-600 rounded-xl shadow-lg shadow-red-600/30 group-hover:scale-105 duration-300">
            <Radio className="w-5 h-5 text-white animate-pulse" />
          </div>
          <div>
            <span className="mystream-text text-xl font-black tracking-tighter text-white uppercase flex items-center">
              MyStrim<span className="text-red-500 font-extrabold text-2xl leading-none">.</span>
            </span>
            <span className="hidden sm:inline-block text-[9px] font-mono text-zinc-500 uppercase tracking-widest leading-none">
              Premium IPTV Client
            </span>
          </div>
        </div>

        {/* Global Live Interactive Search Bar */}
        <div className="flex-1 max-w-md relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400">
            <Search className="h-4.5 w-4.5 group-focus-within:text-red-500 duration-200" />
          </div>
          <input
            type="text"
            placeholder="Search channels, genres, location..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl text-white placeholder-zinc-500 text-sm focus:outline-none focus:border-red-500/50 focus:bg-white/10 focus:ring-1 focus:ring-red-500/30 transition-all duration-200"
            id="search-input"
          />
          {searchQuery && (
            <button 
              onClick={() => onSearchChange('')}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-xs text-zinc-500 hover:text-white"
            >
              Clear
            </button>
          )}
        </div>

        {/* Right Nav Utilities */}
        <div className="hidden md:flex items-center gap-4">
          <div className="flex items-center gap-1.5 bg-green-500/10 border border-green-500/20 px-3 py-1.5 rounded-xl">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-ping"></span>
            <span className="text-xs font-mono text-green-400 font-semibold uppercase tracking-wider">Free Public Service</span>
          </div>
        </div>
      </div>
    </header>
  );
}
