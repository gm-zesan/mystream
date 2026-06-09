import React, { useState } from 'react';
import { Play, Users, MapPin, Sparkles, Tv } from 'lucide-react';
import { Channel } from '../types';
import { motion } from 'motion/react';

interface ChannelCardProps {
  channel: Channel;
  onClick: (id: string) => void;
  isCompact?: boolean;
  key?: string;
}

export default function ChannelCard({ channel, onClick, isCompact = false }: ChannelCardProps) {
  const [imgError, setImgError] = useState(false);

  // Dynamic visual layout choice
  if (isCompact) {
    return (
      <div
        onClick={() => onClick(channel.id)}
        className="group flex items-center gap-3 p-2 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-red-500/30 rounded-xl cursor-pointer transition-all duration-300"
        id={`compact-channel-card-${channel.id}`}
      >
        {/* Compact Logo Cover */}
        <div className="relative w-14 h-14 rounded-lg overflow-hidden flex-shrink-0 bg-zinc-900 border border-white/15">
          {!imgError ? (
            <img 
              src={channel.logo} 
              alt={channel.name} 
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover group-hover:scale-110 duration-500"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-red-600/30 to-zinc-950 text-white font-black text-xs">
              {channel.name.slice(0, 2).toUpperCase()}
            </div>
          )}
          
          {/* HD Quality indicator */}
          <span className="absolute bottom-0.5 right-0.5 px-1 py-0.5 bg-red-600 text-[8px] font-black tracking-wider text-white rounded">
            {channel.quality}
          </span>
        </div>

        {/* Text descriptions */}
        <div className="flex-1 min-w-0">
          <h4 className="text-zinc-100 font-bold text-xs sm:text-sm truncate group-hover:text-red-400 transition-colors">
            {channel.name}
          </h4>
          <p className="text-zinc-400 text-[10px] sm:text-xs truncate font-medium">
            {channel.category} • {channel.country}
          </p>
          <div className="flex items-center gap-1 mt-0.5 text-zinc-500 text-[9px] font-mono">
            <Users className="w-3 h-3 text-red-500" />
            <span>{channel.views} watching</span>
          </div>
        </div>

        {/* Play control badge */}
        <div className="w-8 h-8 rounded-full bg-red-600/10 group-hover:bg-red-600 flex items-center justify-center text-red-500 group-hover:text-white transition-all duration-300 shadow">
          <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
        </div>
      </div>
    );
  }

  return (
    <motion.div
      whileHover={{ y: -6, scale: 1.02 }}
      transition={{ duration: 0.25 }}
      onClick={() => onClick(channel.id)}
      className="group relative bg-white/5 border border-white/10 hover:border-red-600/50 rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 shadow-xl backdrop-blur-md flex flex-col"
      id={`channel-card-${channel.id}`}
    >
      {/* Thumbnail Frame */}
      <div className="relative aspect-video w-full overflow-hidden bg-zinc-950">
        {!imgError ? (
          <img 
            src={channel.logo} 
            alt={channel.name} 
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover group-hover:scale-110 duration-700 ease-out"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-tr from-zinc-950 via-zinc-900 to-red-950 text-white">
            <Tv className="w-10 h-10 text-red-500/80 mb-1" />
            <span className="font-extrabold tracking-wide uppercase text-xs">{channel.name}</span>
          </div>
        )}

        {/* Hover Highlight Play Trigger Overlay */}
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center z-10">
          <div className="w-12 h-12 rounded-full bg-red-600 text-white flex items-center justify-center shadow-lg shadow-red-500/50 transform scale-75 group-hover:scale-100 transition-transform duration-300">
            <Play className="w-5 h-5 fill-white ml-0.5" />
          </div>
        </div>

        {/* Badges on Thumbnail */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none z-10">
          <span className="px-2.5 py-1 bg-black/60 backdrop-blur-md text-[10px] font-extrabold uppercase tracking-widest text-red-500 border border-red-500/20 rounded-md">
            {channel.category}
          </span>
          <span className="px-2 py-0.5 bg-red-600 text-[10px] font-black tracking-widest text-white rounded">
            {channel.quality}
          </span>
        </div>

        {/* Live Viewer Overlay badge */}
        <div className="absolute bottom-3 left-3 flex items-center gap-1 px-2.5 py-1 bg-black/75 backdrop-blur-sm rounded-md border border-white/5 pointer-events-none text-[10px] font-mono text-zinc-300 z-10">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <Users className="w-3 h-3 text-red-500" />
          <span>{channel.views} live</span>
        </div>
      </div>

      {/* Body Metadata details */}
      <div className="p-4 flex flex-col flex-1 justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <h3 className="text-white font-extrabold text-base tracking-wide group-hover:text-red-500 duration-200 line-clamp-1">
              {channel.name}
            </h3>
            <span className="flex items-center gap-0.5 text-[10px] text-zinc-400 font-medium whitespace-nowrap bg-white/5 px-2 py-0.5 rounded-full border border-white/5">
              <MapPin className="w-2.5 h-2.5 text-zinc-500" />
              {channel.country}
            </span>
          </div>
          <p className="text-zinc-400 text-xs line-clamp-2 leading-relaxed mb-4">
            {channel.description}
          </p>
        </div>

        <div className="flex items-center justify-between border-t border-white/5 pt-3 mt-auto">
          <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">
            HLS Feed Verified
          </span>
          <span className="text-xs text-red-500 font-extrabold flex items-center gap-1 group-hover:translate-x-1 duration-200">
            Tune In &rarr;
          </span>
        </div>
      </div>
    </motion.div>
  );
}
