import React from 'react';
import { LayoutGrid, Trophy, Newspaper, Clapperboard, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface CategoryFilterBarProps {
  categories: readonly string[];
  activeCategory: string;
  onSelectCategory: (category: string) => void;
  channelCountMap: Record<string, number>;
}

// Map icons to categories
const getCategoryIcon = (category: string) => {
  switch (category) {
    case 'All':
      return <LayoutGrid className="w-4 h-4" />;
    case 'Sports':
      return <Trophy className="w-4 h-4" />;
    case 'News':
      return <Newspaper className="w-4 h-4" />;
    case 'Movies':
      return <Clapperboard className="w-4 h-4" />;
    case 'Kids':
      return <Sparkles className="w-4 h-4" />;
    default:
      return null;
  }
};

export default function CategoryFilterBar({ 
  categories, 
  activeCategory, 
  onSelectCategory,
  channelCountMap 
}: CategoryFilterBarProps) {
  return (
    <div className="w-full py-4 border-b border-white/5 bg-[#0b0f1a]" id="category-bar-root">
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth pb-1 md:pb-0">
        {categories.map((category) => {
          const isActive = activeCategory === category;
          const count = channelCountMap[category] ?? 0;
          
          return (
            <button
              key={category}
              onClick={() => onSelectCategory(category)}
              className={`relative flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold tracking-wide transition-all z-10 cursor-pointer whitespace-nowrap overflow-hidden ${
                isActive 
                  ? 'text-white' 
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
              id={`filter-btn-${category.toLowerCase()}`}
            >
              {/* Highlight background transition using motion */}
              {isActive && (
                <motion.span
                  layoutId="activeFilterGlow"
                  className="absolute inset-0 bg-red-600 rounded-full z-[-1] shadow-lg shadow-red-600/30 border border-red-500/50"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
              
              <span className="flex items-center justify-center">
                {getCategoryIcon(category)}
              </span>
              
              <span>{category}</span>
              
              {/* Channel counter badge */}
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
                isActive ? 'bg-red-700/80 text-red-100' : 'bg-white/5 text-zinc-500'
              }`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
