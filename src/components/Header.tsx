import React from 'react';
import { Search, Radio, LayoutGrid, Trophy, Newspaper, Clapperboard, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  categories: readonly string[];
  activeCategory: string;
  onSelectCategory: (category: string) => void;
  channelCountMap: Record<string, number>;
}

// Map icons to categories
const getCategoryIcon = (category: string) => {
  switch (category) {
    case 'All':
      return <LayoutGrid className="w-3.5 h-3.5" />;
    case 'Sports':
      return <Trophy className="w-3.5 h-3.5" />;
    case 'News':
      return <Newspaper className="w-3.5 h-3.5" />;
    case 'Movies':
      return <Clapperboard className="w-3.5 h-3.5" />;
    case 'Kids':
      return <Sparkles className="w-3.5 h-3.5" />;
    default:
      return null;
  }
};

export default function Header({ 
  searchQuery, 
  onSearchChange, 
  categories,
  activeCategory,
  onSelectCategory,
  channelCountMap
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full bg-[#0b0f1a]/95 backdrop-blur-md border-b border-white/5 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col gap-3.5">
        
        {/* Top Row: Logo & Search */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Brand Logo */}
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

          {/* Search Bar */}
          <div className="w-full sm:max-w-xs md:max-w-sm relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400">
              <Search className="h-4 w-4" />
            </div>
            <input
              type="text"
              placeholder="Search channels, quality..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-9 pr-8 py-2 bg-white/5 border border-white/10 rounded-xl text-white placeholder-zinc-500 text-sm focus:outline-none focus:border-red-500/50 focus:bg-white/10 focus:ring-1 focus:ring-red-500/30 transition-all duration-200"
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

        </div>

        {/* Bottom Row: Unified Integrated Categories list */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth border-t border-white/5 pt-2.5">
          {categories.map((category) => {
            const isActive = activeCategory === category;
            const count = channelCountMap[category] ?? 0;
            
            return (
              <button
                key={category}
                onClick={() => {
                  onSelectCategory(category);
                  // Auto go back home if in watch page to view the list filter update
                  if (window.location.hash.startsWith('#/watch')) {
                    window.location.hash = '';
                  }
                }}
                className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all z-10 cursor-pointer whitespace-nowrap overflow-hidden ${
                  isActive 
                    ? 'text-white' 
                    : 'text-zinc-400 hover:text-white hover:bg-white/5'
                }`}
                id={`filter-btn-${category.toLowerCase()}`}
              >
                {/* Active Indicator Slide Animation */}
                {isActive && (
                  <motion.span
                    layoutId="activeFilterBg"
                    className="absolute inset-0 bg-red-600 rounded-lg z-[-1] shadow-md shadow-red-600/20 border border-red-500/30"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                
                <span className="flex items-center justify-center">
                  {getCategoryIcon(category)}
                </span>
                
                <span>{category}</span>
                
                <span className={`text-[9px] px-1 py-0.2 rounded-md font-mono ${
                  isActive ? 'bg-red-700/80 text-red-100' : 'bg-white/5 text-zinc-500'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

      </div>
    </header>
  );
}
