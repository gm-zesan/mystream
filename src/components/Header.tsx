import React, { useState } from 'react';
import { 
  Search, 
  Radio, 
  LayoutGrid, 
  Trophy, 
  Newspaper, 
  Clapperboard, 
  Sparkles, 
  ChevronDown, 
  Tv, 
  Link, 
  TrendingUp, 
  HelpCircle,
  FolderOpen
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PLAYLIST_PRESETS, PlaylistPreset } from '../data/playlistPresets';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  categories: readonly string[];
  activeCategory: string;
  onSelectCategory: (category: string) => void;
  channelCountMap: Record<string, number>;
  activePlaylistId: string;
  onSelectPlaylistPreset: (preset: PlaylistPreset) => void;
  isLoadingPlaylist: boolean;
  onLoadCustomPlaylistUrl: (url: string) => void;
}

const getCategoryIcon = (category: string) => {
  switch (category) {
    case 'All':
      return <LayoutGrid className="w-3.5 h-3.5" />;
    case 'Demo':
      return <Radio className="w-3.5 h-3.5 text-red-500 animate-pulse" />;
    case 'Sports':
      return <Trophy className="w-3.5 h-3.5" />;
    case 'News':
      return <Newspaper className="w-3.5 h-3.5" />;
    case 'Movies':
      return <Clapperboard className="w-3.5 h-3.5" />;
    case 'Kids':
      return <Sparkles className="w-3.5 h-3.5" />;
    default:
      return <FolderOpen className="w-3.5 h-3.5" />;
  }
};

export default function Header({ 
  searchQuery, 
  onSearchChange, 
  categories,
  activeCategory,
  onSelectCategory,
  channelCountMap,
  activePlaylistId,
  onSelectPlaylistPreset,
  isLoadingPlaylist,
  onLoadCustomPlaylistUrl
}: HeaderProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [customInputOpen, setCustomInputOpen] = useState(false);
  const [m3uUrlInput, setM3uUrlInput] = useState('');
  const [inputError, setInputError] = useState('');

  const activePreset = PLAYLIST_PRESETS.find(p => p.id === activePlaylistId) || PLAYLIST_PRESETS[0];

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setInputError('');
    if (!m3uUrlInput.trim()) return;

    if (!m3uUrlInput.startsWith('http://') && !m3uUrlInput.startsWith('https://')) {
      setInputError('URL must use http or https.');
      return;
    }

    onLoadCustomPlaylistUrl(m3uUrlInput.trim());
    setCustomInputOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0b0f1a]/95 backdrop-blur-md border-b border-white/5 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col gap-3">
        
        {/* Top Row: Logo, Playlists selector & Search */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          
          {/* Brand Logo & Playlists Dropdown group */}
          <div className="flex items-center gap-4 flex-wrap justify-between sm:justify-start">
            
            {/* Logo */}
            <div 
              onClick={() => {
                window.location.hash = '';
                onSelectCategory('All');
              }} 
              className="flex items-center gap-2 cursor-pointer group"
              id="brand-logo-btn"
            >
              <div className="relative flex items-center justify-center w-9 h-9 bg-red-600 rounded-xl shadow-lg shadow-red-600/30 group-hover:scale-105 duration-300">
                <Radio className="w-5 h-5 text-white animate-pulse" />
              </div>
              <div>
                <span className="mystream-text text-lg font-black tracking-tighter text-white uppercase flex items-center leading-none">
                  MyStrim<span className="text-red-500 font-extrabold text-xl leading-none">.</span>
                </span>
                <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider block mt-0.5">
                  IPTV Live client
                </span>
              </div>
            </div>

            {/* Splitter bar */}
            <span className="hidden sm:inline w-px h-5 bg-white/10" />

            {/* Active Playlist Selector Dropdown */}
            <div className="relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 px-3.5 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-red-500/30 text-white text-xs font-semibold rounded-xl transition-all duration-300 cursor-pointer"
              >
                <Tv className="w-3.5 h-3.5 text-red-500" />
                <span className="max-w-[120px] truncate">{activePreset.name}</span>
                {isLoadingPlaylist ? (
                  <span className="w-2.5 h-2.5 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <ChevronDown className={`w-3 h-3 text-zinc-400 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
                )}
              </button>

              <AnimatePresence>
                {dropdownOpen && (
                  <>
                    {/* Dark click cover */}
                    <div className="fixed inset-0 z-40" onClick={() => setDropdownOpen(false)} />
                    
                    {/* Dropdown Menu */}
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute left-0 mt-2 w-80 bg-[#0d1222] border border-white/10 rounded-2xl shadow-2xl z-50 p-2 text-zinc-300 overflow-hidden"
                    >
                      <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider px-3 py-1 border-b border-white/5 mb-1">
                        Select IPTV Channel Source
                      </h4>

                      <div className="space-y-0.5 max-h-60 overflow-y-auto pr-1">
                        {PLAYLIST_PRESETS.map((preset) => (
                          <button
                            key={preset.id}
                            onClick={() => {
                              onSelectPlaylistPreset(preset);
                              setDropdownOpen(false);
                            }}
                            className={`w-full text-left px-3 py-2 rounded-xl transition-all duration-200 flex flex-col gap-0.5 cursor-pointer ${
                              activePlaylistId === preset.id 
                                ? 'bg-red-600/15 text-red-400 border border-red-500/20' 
                                : 'hover:bg-white/5 border border-transparent'
                            }`}
                          >
                            <span className="text-xs font-bold text-white flex items-center justify-between">
                              {preset.name}
                              {activePlaylistId === preset.id && (
                                <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                              )}
                            </span>
                            <span className="text-[10px] text-zinc-400 line-clamp-1">{preset.description}</span>
                          </button>
                        ))}
                      </div>

                      <div className="border-t border-white/5 mt-1.5 pt-1.5 pb-1 px-2">
                        <button
                          onClick={() => {
                            setCustomInputOpen(true);
                            setDropdownOpen(false);
                          }}
                          className="w-full py-1.5 bg-white/5 hover:bg-red-600 hover:text-white rounded-xl text-center text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                        >
                          <Link className="w-3 h-3" />
                          Load External M3U Link
                        </button>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

          </div>

          {/* Search Input Bar */}
          <div className="flex-1 max-w-full md:max-w-md relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400">
              <Search className="h-4 w-4" />
            </div>
            <input
              type="text"
              placeholder={`Search in ${activePreset.name}...`}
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

        {/* Categories Tab Row */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth border-t border-white/5 pt-2">
          {categories.map((category) => {
            const isActive = activeCategory === category;
            const count = channelCountMap[category] ?? 0;
            
            return (
              <button
                key={category}
                onClick={() => {
                  onSelectCategory(category);
                  if (window.location.hash.startsWith('#/watch')) {
                    window.location.hash = '';
                  }
                }}
                className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold tracking-wide transition-all z-10 cursor-pointer whitespace-nowrap overflow-hidden ${
                  isActive 
                    ? 'text-white font-bold' 
                    : 'text-zinc-400 hover:text-white hover:bg-white/5'
                }`}
                id={`filter-btn-${category.slice(0, 4).toLowerCase()}`}
              >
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

      {/* External URL Playlist Loader Overlay dialog */}
      <AnimatePresence>
        {customInputOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setCustomInputOpen(false)} />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-md bg-[#0d1222] border border-white/10 rounded-2xl shadow-2xl p-5 z-50 flex flex-col gap-3"
            >
              <h3 className="text-white font-bold text-sm flex items-center gap-1.5 border-b border-white/5 pb-2">
                <Link className="w-4 h-4 text-red-500" />
                Load External IPTV Playlist (.m3u)
              </h3>
              
              {inputError && (
                <p className="text-red-400 text-xs font-semibold">{inputError}</p>
              )}

              <form onSubmit={handleCustomSubmit} className="flex flex-col gap-3">
                <p className="text-zinc-400 text-xs leading-relaxed">
                  Paste the URL of any public `.m3u` IPTV channel playlist. It will parse and update the catalog immediately.
                </p>
                <input
                  type="url"
                  placeholder="https://example.com/playlist.m3u"
                  required
                  value={m3uUrlInput}
                  onChange={(e) => setM3uUrlInput(e.target.value)}
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white placeholder-zinc-500 text-xs focus:outline-none focus:border-red-500 font-mono"
                />
                <div className="flex justify-end gap-2 text-xs font-semibold mt-1">
                  <button
                    type="button"
                    onClick={() => setCustomInputOpen(false)}
                    className="px-3.5 py-2 bg-white/5 hover:bg-white/10 text-zinc-300 rounded-lg transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg shadow-lg hover:shadow-red-600/20 transition-all"
                  >
                    Import Playlist
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
}
