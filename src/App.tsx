import React, { useEffect, useState, useMemo } from 'react';
import { 
  Tv, 
  Plus, 
  Search, 
  Radio, 
  X, 
  Heart, 
  Flame, 
  Sparkles, 
  Play, 
  Users, 
  Compass, 
  ListOrdered,
  BadgeInfo,
  SlidersHorizontal,
  ChevronLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Channel } from './types';
import { CHANNELS } from './data/channels';
import Header from './components/Header';
import ChannelCard from './components/ChannelCard';
import HlsPlayer from './components/HlsPlayer';
import { parseM3UPlaylist } from './utils/m3uParser';
import { fetchIptvOrgLiveDatabase } from './utils/iptvOrgJoiner';
import { PLAYLIST_PRESETS, PlaylistPreset } from './data/playlistPresets';

export default function App() {
  // App navigation state using window hash simulation
  const [currentRoute, setCurrentRoute] = useState<{ name: 'home' | 'watch'; id?: string }>({ name: 'home' });
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [isTheaterMode, setIsTheaterMode] = useState(false);
  const [showAddCustomModal, setShowAddCustomModal] = useState(false);

  // M3U Playlist States
  const [activePlaylistId, setActivePlaylistId] = useState<string>('mystrim-custom');
  const [playlistChannels, setPlaylistChannels] = useState<Channel[]>([]);
  const [isLoadingPlaylist, setIsLoadingPlaylist] = useState<boolean>(false);
  const [playlistError, setPlaylistError] = useState<string>('');

  // Custom User Channels via LocalStorage persistence
  const [customChannels, setCustomChannels] = useState<Channel[]>(() => {
    try {
      const persisted = localStorage.getItem('mystrim_custom_channels');
      return persisted ? JSON.parse(persisted) : [];
    } catch {
      return [];
    }
  });

  // Action to fetch and parse external playlist URLs
  const loadPlaylist = async (url: string, presetId: string) => {
    setIsLoadingPlaylist(true);
    setPlaylistError('');
    setActivePlaylistId(presetId);
    setActiveCategory('All'); // Reset category filters to All channels
    setSearchQuery('');       // Reset current search

    if (url === 'local' || presetId === 'mystrim-custom') {
      setPlaylistChannels([]);
      setIsLoadingPlaylist(false);
      return;
    }

    if (url === 'api' || presetId === 'iptvorg-database') {
      try {
        const parsed = await fetchIptvOrgLiveDatabase();
        if (parsed.length === 0) {
          throw new Error('No valid live stream channels found in the IPTV-org database.');
        }
        setPlaylistChannels(parsed);
      } catch (err: any) {
        console.error(err);
        setPlaylistError('Failed to fetch/integrate IPTV-org APIs: ' + (err?.message || 'Connection failed'));
        setActivePlaylistId('mystrim-custom');
        setPlaylistChannels([]);
      } finally {
        setIsLoadingPlaylist(false);
      }
      return;
    }

    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to load playlist: HTTP ${response.status}`);
      }
      const text = await response.text();
      const parsed = parseM3UPlaylist(text);
      if (parsed.length === 0) {
        throw new Error('No valid live stream channels found in this playlist.');
      }
      setPlaylistChannels(parsed);
    } catch (err: any) {
      console.error(err);
      setPlaylistError(err?.message || 'Could not reach streaming playlist.');
      // Auto fall back to default
      setActivePlaylistId('mystrim-custom');
      setPlaylistChannels([]);
    } finally {
      setIsLoadingPlaylist(false);
    }
  };

  // New Custom Channel State Form
  const [newChannelForm, setNewChannelForm] = useState({
    name: '',
    category: 'News' as 'Sports' | 'News' | 'Movies' | 'Kids',
    logo: '',
    url: '',
    description: '',
    quality: 'HD' as 'HD' | 'Full HD' | '4K',
    country: 'Custom'
  });
  const [formError, setFormError] = useState('');

  // Synchronize deep link routing
  useEffect(() => {
    const handleRouteParsing = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#/watch/')) {
        const id = hash.replace('#/watch/', '');
        setCurrentRoute({ name: 'watch', id });
      } else {
        setCurrentRoute({ name: 'home' });
      }
    };

    handleRouteParsing();
    window.addEventListener('hashchange', handleRouteParsing);
    return () => window.removeEventListener('hashchange', handleRouteParsing);
  }, []);

  // Filter and compile complete active channels list
  const allChannels = useMemo(() => {
    if (activePlaylistId === 'mystrim-custom') {
      return [...CHANNELS, ...customChannels];
    }
    return playlistChannels;
  }, [activePlaylistId, playlistChannels, customChannels]);

  // Compute dynamic categories based on content of selected playlist
  const activeCategories = useMemo(() => {
    if (activePlaylistId === 'mystrim-custom') {
      return ['All', 'Sports', 'News', 'Movies', 'Kids'] as const;
    }

    // Capture unique categories present, sort them alphabetically
    const cats = new Set<string>();
    allChannels.forEach(ch => {
      if (ch.category) {
        // Just take short nice visual words
        const formatted = ch.category.trim();
        if (formatted.length > 0 && formatted.length < 20) {
          cats.add(formatted);
        }
      }
    });

    const list = Array.from(cats).sort();
    // Maximum 8 categories for elegant display space
    return ['All', ...list.slice(0, 8)];
  }, [activePlaylistId, allChannels]);

  // Dynamic lists mapping counts to category pill badges
  const channelCountMap = useMemo(() => {
    const counts: Record<string, number> = { All: allChannels.length };
    allChannels.forEach(ch => {
      const cat = ch.category || 'General';
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return counts;
  }, [allChannels]);

  // Filter channels according to category and search query
  const filteredChannels = useMemo(() => {
    return allChannels.filter(ch => {
      const matchesCategory = activeCategory === 'All' || ch.category === activeCategory;
      const cleanQuery = searchQuery.toLowerCase().trim();
      const matchesSearch = !cleanQuery || 
        ch.name.toLowerCase().includes(cleanQuery) ||
        ch.description.toLowerCase().includes(cleanQuery) ||
        ch.country.toLowerCase().includes(cleanQuery) ||
        ch.category.toLowerCase().includes(cleanQuery);
      return matchesCategory && matchesSearch;
    });
  }, [allChannels, activeCategory, searchQuery]);

  // Current Active Channel detail computation for Watch page view
  const activeChannel = useMemo(() => {
    if (currentRoute.name === 'watch' && currentRoute.id) {
      return allChannels.find(ch => ch.id === currentRoute.id);
    }
    return undefined;
  }, [currentRoute, allChannels]);

  // Suggested channels in same category (with exclusion of active channel)
  const suggestedChannels = useMemo(() => {
    if (!activeChannel) return [];
    return allChannels.filter(ch => ch.category === activeChannel.category && ch.id !== activeChannel.id);
  }, [activeChannel, allChannels]);

  // Popular channel on top of the home page lists
  const featuredChannel = useMemo(() => {
    return allChannels[0] || null;
  }, [allChannels]);

  // Add Custom Channel to localStorage and list state
  const handleAddCustomChannel = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!newChannelForm.name.trim() || !newChannelForm.url.trim()) {
      setFormError('Please fill out both Channel Name and Stream M3U8 URL.');
      return;
    }

    if (!newChannelForm.url.startsWith('http://') && !newChannelForm.url.startsWith('https://')) {
      setFormError('Stream URL must be a valid http or https protocol link.');
      return;
    }

    // Default logo generator (Unsplash premium tech fallback)
    const customLogo = newChannelForm.logo.trim() || 'https://images.unsplash.com/photo-1598257006458-087169a1f08d?w=120&auto=format&fit=crop&q=80';

    const cleanId = 'custom-' + Date.now().toString(36);
    const added: Channel = {
      id: cleanId,
      name: newChannelForm.name.trim(),
      category: newChannelForm.category,
      logo: customLogo,
      url: newChannelForm.url.trim(),
      description: newChannelForm.description.trim() || `User injected IPTV channel stream. Category: ${newChannelForm.category}`,
      views: '1 px',
      quality: newChannelForm.quality,
      country: newChannelForm.country.trim() || 'Local Feed'
    };

    const nextList = [added, ...customChannels];
    setCustomChannels(nextList);
    localStorage.setItem('mystrim_custom_channels', JSON.stringify(nextList));

    // Reset Form
    setNewChannelForm({
      name: '',
      category: 'News',
      logo: '',
      url: '',
      description: '',
      quality: 'HD',
      country: 'Custom'
    });
    setShowAddCustomModal(false);
  };

  // Remove custom channel
  const handleRemoveCustomChannel = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to remove this custom channel?')) {
      const nextList = customChannels.filter(ch => ch.id !== id);
      setCustomChannels(nextList);
      localStorage.setItem('mystrim_custom_channels', JSON.stringify(nextList));
      // Route home if current watching was deleted
      if (currentRoute.name === 'watch' && currentRoute.id === id) {
        window.location.hash = '';
      }
    }
  };

  const handleChannelClick = (id: string) => {
    window.location.hash = `#/watch/${id}`;
  };

  const handleResetSearchAndFilters = () => {
    setSearchQuery('');
    setActiveCategory('All');
    window.location.hash = '';
  };

  return (
    <div className="min-h-screen bg-[#0b0f1a] text-zinc-100 flex flex-col selection:bg-red-600/50 selection:text-white" id="mystrim-app-shell">
      
      {/* Header element */}
      <Header 
        searchQuery={searchQuery} 
        onSearchChange={setSearchQuery} 
        categories={activeCategories}
        activeCategory={activeCategory} 
        onSelectCategory={setActiveCategory}
        channelCountMap={channelCountMap}
        activePlaylistId={activePlaylistId}
        onSelectPlaylistPreset={(preset) => loadPlaylist(preset.url, preset.id)}
        isLoadingPlaylist={isLoadingPlaylist}
        onLoadCustomPlaylistUrl={(url) => loadPlaylist(url, 'custom-m3u-url')}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-6">
        
        {/* VIEW 1: HOME PAGE GRID VIEW */}
        {currentRoute.name === 'home' && (
          <div className="flex flex-col gap-6" id="home-view-container">
            
            {/* Custom Stream Import Banner/Control row */}
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <h2 className="text-sm font-mono tracking-widest text-zinc-500 uppercase">
                Browse Live Channels
              </h2>
              {/* Add custom channel button */}
              <button
                onClick={() => setShowAddCustomModal(true)}
                className="flex items-center justify-center gap-2 px-4 py-2 bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white font-bold text-xs rounded-xl border border-red-500/20 hover:border-red-600 transition-all duration-300 cursor-pointer"
                id="add-custom-stream-btn"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Import M3U8</span>
              </button>
            </div>

            {/* Playlist Loading State Spinner */}
            {isLoadingPlaylist && (
              <div className="flex flex-col items-center justify-center p-16 bg-white/[0.02] rounded-3xl border border-white/5 text-center gap-3 animate-pulse">
                <div className="relative w-10 h-10">
                  <div className="absolute inset-0 border-4 border-red-500/25 rounded-full" />
                  <div className="absolute inset-0 border-4 border-t-red-500 rounded-full animate-spin" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Importing Live Playlist</h3>
                  <p className="text-xs text-zinc-500 mt-1 max-w-xs leading-relaxed mx-auto">
                    Connecting to the public M3U server and building the live channel database.
                  </p>
                </div>
              </div>
            )}

            {/* Playlist Fetching Error Notification */}
            {playlistError && (
              <div className="flex items-center gap-3 p-4 bg-red-600/10 border border-red-500/20 text-red-500 text-xs font-bold rounded-2xl shadow-lg">
                <span>⚠️ {playlistError} Defaulted to built-in list.</span>
                <button onClick={() => setPlaylistError('')} className="ml-auto text-zinc-400 hover:text-white text-xs font-bold px-2 py-1 bg-white/5 rounded-lg">
                  Dismiss
                </button>
              </div>
            )}

            {/* Featured Hero Banner: Shows only if search & category filters are cleared and no loading active */}
            {!isLoadingPlaylist && !searchQuery && activeCategory === 'All' && featuredChannel && (
              <motion.div 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative h-[280px] sm:h-[350px] rounded-3xl overflow-hidden glass-panel border border-white/10 shadow-2xl flex items-end group"
                id="featured-hero-banner"
              >
                {/* Background high-contrast cover art with bottom gradient glow */}
                <div className="absolute inset-0 z-0">
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0b0f1a] via-black/30 to-transparent z-10" />
                  <img 
                    src="https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1240&auto=format&fit=crop&q=80" 
                    alt="Featured Live Banner" 
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover scale-100 group-hover:scale-105 duration-1000 ease-out"
                  />
                </div>

                {/* Hero Details */}
                <div className="relative z-20 p-6 sm:p-10 w-full max-w-2xl flex flex-col gap-3">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 bg-red-600 text-white text-[10px] font-black uppercase tracking-wider rounded">
                      Featured Channel
                    </span>
                    <span className="px-2.5 py-1 bg-white/10 backdrop-blur-sm text-zinc-300 text-[10px] font-bold uppercase tracking-wider rounded-md flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-red-500 fill-current" />
                      {featuredChannel.views} viewers
                    </span>
                  </div>

                  <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white uppercase sm:leading-none">
                    {featuredChannel.name}
                  </h1>

                  <p className="text-zinc-300 text-sm sm:text-base line-clamp-2 md:line-clamp-3 leading-relaxed">
                    {featuredChannel.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 mt-2">
                    <button
                      onClick={() => handleChannelClick(featuredChannel.id)}
                      className="flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-extrabold text-sm sm:text-base uppercase tracking-wider rounded-xl shadow-lg shadow-red-600/30 transition-all duration-300 hover:scale-105"
                      id="hero-watch-btn"
                    >
                      <Play className="w-4 h-4 fill-white text-white" />
                      Tune In Live
                    </button>
                    
                    <span className="text-xs font-mono text-zinc-400 bg-black/40 backdrop-blur-md px-3.5 py-2 rounded-xl border border-white/5">
                      Stream Speed: ~4.5 Mbps HD Codec
                    </span>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Grid of Channels */}
            {!isLoadingPlaylist && (
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-extrabold tracking-wide text-white uppercase flex items-center gap-2">
                    <Radio className="w-5 h-5 text-red-500 animate-pulse" />
                    {activeCategory === 'All' ? 'Complete Live Grid' : `${activeCategory} Streams`}
                    <span className="text-xs text-zinc-500 font-mono font-normal tracking-normal lowercase">
                      ({filteredChannels.length} in view)
                    </span>
                  </h2>
                </div>

                {filteredChannels.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" id="channels-grid">
                    <AnimatePresence mode="popLayout">
                      {filteredChannels.map((channel, idx) => (
                        <div key={channel.id} className="relative group">
                          <ChannelCard channel={channel} onClick={handleChannelClick} />
                          
                          {/* If it is a custom channel, show a delete trigger button in the upper-right corner */}
                          {customChannels.some(cc => cc.id === channel.id) && (
                            <button
                              onClick={(e) => handleRemoveCustomChannel(channel.id, e)}
                              title="Delete custom channel"
                              className="absolute top-14 right-3 z-30 p-2 bg-black/80 hover:bg-black border border-white/10 hover:border-red-500 text-zinc-400 hover:text-red-500 rounded-lg shadow transition-all duration-200"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </AnimatePresence>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center p-12 bg-white/2 rounded-2xl border border-dashed border-white/10 text-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-zinc-900 border border-white/10 flex items-center justify-center text-zinc-500">
                      <Search className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-white font-bold">No streams found</h3>
                      <p className="text-zinc-500 text-sm mt-0.5">We couldn't locate any channels matching your active filters or query.</p>
                    </div>
                    <button 
                      onClick={handleResetSearchAndFilters}
                      className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold rounded-lg transition-all"
                    >
                      Reset Grid filters
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* VIEW 2: WATCH PAGE STREAM & PLAYER VIEW */}
        {currentRoute.name === 'watch' && activeChannel && (
          <div className="flex flex-col gap-6" id="watch-view-container">
            
            {/* Back button header navigation bar */}
            <div className="flex items-center justify-between gap-4">
              <button
                onClick={() => window.location.hash = ''}
                className="flex items-center gap-1.5 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl transition-all font-semibold text-sm text-zinc-300 hover:text-white border border-white/5 cursor-pointer"
                id="back-to-grid-btn"
              >
                <ChevronLeft className="w-4 h-4" />
                Back to Live Grid
              </button>
            </div>

            {/* Main Cinema layout grid */}
            <div className={`grid grid-cols-1 ${isTheaterMode ? 'lg:grid-cols-1 gap-6' : 'lg:grid-cols-3 gap-8'} transition-all duration-300`}>
              
              {/* Left major stream screen column */}
              <div className={`${isTheaterMode ? 'col-span-1' : 'lg:col-span-2'} flex flex-col gap-4`}>
                <HlsPlayer 
                  channel={activeChannel} 
                  isTheaterMode={isTheaterMode}
                  onToggleTheater={() => setIsTheaterMode(!isTheaterMode)}
                />

                {/* Stream context meta details card */}
                <div className="glass-panel p-5 rounded-2xl flex flex-col gap-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-zinc-950 border border-white/15 rounded-xl overflow-hidden flex-shrink-0">
                        <img 
                          src={activeChannel.logo} 
                          alt={activeChannel.name} 
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h1 className="text-2xl font-black text-white">{activeChannel.name}</h1>
                          <span className="px-2 py-0.5 bg-red-600 text-[10px] text-white rounded font-extrabold uppercase">
                            {activeChannel.quality}
                          </span>
                        </div>
                        <p className="text-zinc-500 text-xs font-mono font-medium mt-0.5">
                          Category: {activeChannel.category} • Regional Origin: {activeChannel.country}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex flex-col text-right">
                        <span className="text-white font-bold flex items-center gap-1 justify-end">
                          <Users className="w-4 h-4 text-red-500 fill-current" />
                          {activeChannel.views}
                        </span>
                        <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Concurrent Streams</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-zinc-400 text-xs font-bold uppercase tracking-wider mb-1">Broadcaster description</h3>
                    <p className="text-zinc-300 text-sm leading-relaxed">{activeChannel.description}</p>
                  </div>
                </div>
              </div>

              {/* Right column: Category related Streams list (Switchable instantly) */}
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-red-500 flex items-center gap-1.5">
                    <Compass className="w-4 h-4" />
                    More in {activeChannel.category}
                  </h3>
                  <span className="text-xs text-zinc-500 font-semibold">{suggestedChannels.length} recommended</span>
                </div>

                {suggestedChannels.length > 0 ? (
                  <div className={`grid ${isTheaterMode ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'} gap-3 max-h-[500px] overflow-y-auto pr-1`}>
                    {suggestedChannels.map(ch => (
                      <ChannelCard 
                        key={ch.id} 
                        channel={ch} 
                        onClick={handleChannelClick} 
                        isCompact={true}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="p-6 bg-white/2 rounded-xl border border-dashed border-white/10 text-center">
                    <p className="text-zinc-500 text-xs">No other channels found in {activeChannel.category}.</p>
                  </div>
                )}

                {/* Quick explore of alternative lists */}
                <div className="mt-4 border-t border-white/5 pt-4 flex flex-col gap-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400">All Other Categories</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {activeCategories.filter(cat => cat !== 'All' && cat !== activeChannel.category).map(cat => (
                      <button
                        key={cat}
                        onClick={() => {
                          setActiveCategory(cat);
                          window.location.hash = '';
                        }}
                        className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-red-500/20 text-zinc-400 hover:text-white rounded-lg text-xs font-semibold transition-all cursor-pointer"
                      >
                        Browse {cat} Grid
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Dynamic Warning Watch View fallback if url parameter refers to non-existent ID */}
        {currentRoute.name === 'watch' && !activeChannel && (
          <div className="flex flex-col items-center justify-center p-16 text-center gap-4 bg-zinc-950/20 rounded-3xl border border-white/5">
            <Radio className="w-12 h-12 text-zinc-600 animate-spin" />
            <div>
              <h1 className="text-xl font-bold text-white">Channel Not Found</h1>
              <p className="text-zinc-500 text-sm max-w-sm mt-1">
                The stream link ID may have expired or is invalid. Back to the grid list to explore other feeds.
              </p>
            </div>
            <button 
              onClick={() => window.location.hash = ''} 
              className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-sm transition-all shadow"
            >
              Return Home Grid
            </button>
          </div>
        )}
      </main>

      {/* FOOTER */}
      <footer className="mt-12 bg-black/50 border-t border-white/5 py-8 text-center text-xs text-zinc-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="mystream-text font-black text-sm tracking-tight text-white">MYSTRIM</span>
            <span className="text-zinc-600">|</span>
            <span className="text-zinc-400 font-mono">HLS MULTIPLEX IPTV CLIENT v2.4.0</span>
          </div>
          <p className="max-w-md mx-auto leading-relaxed">
            All streams are publicly fetched. This player is an open client interface. All copyrights remain with respective broadcasting networks.
          </p>
          <div className="flex items-center gap-3">
            <a href="https://github.com/iptv-org/iptv" target="_blank" rel="noreferrer" className="hover:text-red-500 transition-colors">
              iptv-org playlist
            </a>
            <span>•</span>
            <a href="https://hlsjs.video-dev.org" target="_blank" rel="noreferrer" className="hover:text-red-500 transition-colors">
              HLS.js technology
            </a>
          </div>
        </div>
      </footer>

      {/* MODAL: ADD CUSTOM M3U8 STREAM INTERACTIVE DIALOG */}
      <AnimatePresence>
        {showAddCustomModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            
            {/* Backdrop cover blur */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddCustomModal(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              id="modal-backdrop"
            />

            {/* Modal Body card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-[#0d1222] border border-white/10 rounded-2xl overflow-hidden shadow-2xl z-50 p-6 flex flex-col gap-4"
              id="custom-stream-modal"
            >
              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <div className="flex items-center gap-2">
                  <Tv className="w-5 h-5 text-red-500" />
                  <h3 className="text-lg font-bold text-white">Import Custom M3U8 Link</h3>
                </div>
                <button
                  onClick={() => setShowAddCustomModal(false)}
                  className="p-1 px-2.5 bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white rounded-lg transition-all"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {formError && (
                <div className="p-3 bg-red-600/10 border border-red-500/20 text-red-400 text-xs font-medium rounded-lg">
                  {formError}
                </div>
              )}

              <form onSubmit={handleAddCustomChannel} className="flex flex-col gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Channel Name */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-zinc-400 text-xs font-bold uppercase tracking-wider">Channel Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. My Favorite Sport"
                      value={newChannelForm.name}
                      onChange={(e) => setNewChannelForm({...newChannelForm, name: e.target.value})}
                      className="px-3.5 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-red-500"
                    />
                  </div>

                  {/* Category Selection */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-zinc-400 text-xs font-bold uppercase tracking-wider">Category *</label>
                    <select
                      value={newChannelForm.category}
                      onChange={(e) => setNewChannelForm({...newChannelForm, category: e.target.value as any})}
                      className="px-3.5 py-2 bg-zinc-900 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-red-500"
                    >
                      <option value="Sports">Sports</option>
                      <option value="News">News</option>
                      <option value="Movies">Movies</option>
                      <option value="Kids">Kids</option>
                    </select>
                  </div>
                </div>

                {/* Raw Stream URL (M3U8) */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-zinc-400 text-xs font-bold uppercase tracking-wider">M3U8 HLS Stream URL *</label>
                  <input
                    type="url"
                    required
                    placeholder="https://example.com/playlist.m3u8"
                    value={newChannelForm.url}
                    onChange={(e) => setNewChannelForm({...newChannelForm, url: e.target.value})}
                    className="px-3.5 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-red-500 font-mono"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Country Source */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-zinc-400 text-xs font-bold uppercase tracking-wider">Country of Origin</label>
                    <input
                      type="text"
                      placeholder="e.g. USA, UK"
                      value={newChannelForm.country}
                      onChange={(e) => setNewChannelForm({...newChannelForm, country: e.target.value})}
                      className="px-3.5 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-red-500"
                    />
                  </div>

                  {/* Quality Presets */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-zinc-400 text-xs font-bold uppercase tracking-wider">Quality Tag</label>
                    <select
                      value={newChannelForm.quality}
                      onChange={(e) => setNewChannelForm({...newChannelForm, quality: e.target.value as any})}
                      className="px-3.5 py-2 bg-zinc-900 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-red-500"
                    >
                      <option value="HD">HD</option>
                      <option value="Full HD">Full HD</option>
                      <option value="4K">4K</option>
                    </select>
                  </div>
                </div>

                {/* Logo Image URL */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-zinc-400 text-xs font-bold uppercase tracking-wider">Custom Logo Image URL (Optional)</label>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/... (Default banner used if empty)"
                    value={newChannelForm.logo}
                    onChange={(e) => setNewChannelForm({...newChannelForm, logo: e.target.value})}
                    className="px-3.5 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-red-500"
                  />
                </div>

                {/* Description */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-zinc-400 text-xs font-bold uppercase tracking-wider">Short Description (Optional)</label>
                  <textarea
                    rows={2}
                    placeholder="Provide keywords or details about what this live broadcast streams..."
                    value={newChannelForm.description}
                    onChange={(e) => setNewChannelForm({...newChannelForm, description: e.target.value})}
                    className="px-3.5 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-red-500 resize-none"
                  />
                </div>

                {/* Footer Controls */}
                <div className="flex justify-end gap-3 border-t border-white/5 pt-4 mt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddCustomModal(false)}
                    className="px-4 py-2 bg-white/5 hover:bg-white/10 text-zinc-300 rounded-xl text-sm font-semibold transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-sm font-bold transition-all shadow-lg hover:shadow-red-500/20 cursor-pointer"
                  >
                    Save & Load Channel
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
