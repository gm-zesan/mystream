import React, { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Maximize, 
  Minimize, 
  Tv, 
  Terminal, 
  RefreshCw, 
  AlertTriangle,
  Flame,
  Wifi,
  Activity
} from 'lucide-react';
import { Channel } from '../types';

interface HlsPlayerProps {
  channel: Channel;
  isTheaterMode: boolean;
  onToggleTheater: () => void;
  onPrevChannel?: () => void;
  onNextChannel?: () => void;
}

export default function HlsPlayer({ 
  channel, 
  isTheaterMode, 
  onToggleTheater,
  onPrevChannel,
  onNextChannel 
}: HlsPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  
  // Player state
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isError, setIsError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showControls, setShowControls] = useState(true);
  const [showStats, setShowStats] = useState(false);
  
  // Real-time IPTV Telemetry/Stats
  const [stats, setStats] = useState({
    resolution: 'Unknown',
    latency: '0.00s',
    bufferLength: '0.00s',
    droppedFrames: 0,
    bitrate: '0 Mbps',
    currentLevel: -1,
    levels: [] as { name: string; bitrate: number }[],
  });

  const controlsTimeoutRef = useRef<number | null>(null);

  // Mouse movement hides controls after 3 seconds
  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) {
      window.clearTimeout(controlsTimeoutRef.current);
    }
    controlsTimeoutRef.current = window.setTimeout(() => {
      if (isPlaying) {
        setShowControls(false);
      }
    }, 3000);
  };

  useEffect(() => {
    return () => {
      if (controlsTimeoutRef.current) {
        window.clearTimeout(controlsTimeoutRef.current);
      }
    };
  }, [isPlaying]);

  // Handle HLS setup & cleanup
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    setIsLoaded(false);
    setIsError(false);
    setErrorMessage('');

    // Reset native controls & trigger loader
    video.controls = false;
    
    // Destroy previous Hls.js instance safely
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    if (Hls.isSupported()) {
      // Premium Low Latency Mode Config
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
        backBufferLength: 60,
        maxBufferLength: 30,
        maxMaxBufferLength: 60,
        liveSyncDurationCount: 3, // closer to live edge
        liveMaxLatencyDurationCount: 5,
        manifestLoadingTimeOut: 10000,
        manifestLoadingMaxRetry: 4,
        levelLoadingTimeOut: 10000,
        levelLoadingMaxRetry: 4,
      });

      hlsRef.current = hls;
      
      hls.loadSource(channel.url);
      hls.attachMedia(video);

      hls.on(Hls.Events.MEDIA_ATTACHED, () => {
        setIsError(false);
      });

      hls.on(Hls.Events.MANIFEST_PARSED, (event, data) => {
        setIsLoaded(true);
        // Autoplay
        video.play()
          .then(() => setIsPlaying(true))
          .catch(() => {
            // Autoplay blocked (silent error, wait for user play trigger)
            setIsPlaying(false);
          });
        
        // Grab bitrate levels for custom IPTV telemetry selection
        if (data.levels) {
          setStats(prev => ({
            ...prev,
            levels: data.levels.map(l => ({
              name: `${l.height}p`,
              bitrate: l.bitrate
            }))
          }));
        }
      });

      // Quality level updated
      hls.on(Hls.Events.LEVEL_SWITCHED, (event, data) => {
        const level = hls.levels[data.level];
        if (level) {
          const mbit = (level.bitrate / 1000000).toFixed(2);
          setStats(prev => ({
            ...prev,
            resolution: level.height ? `${level.width}x${level.height}` : 'Auto HD',
            bitrate: `${mbit} Mbps`,
            currentLevel: data.level
          }));
        }
      });

      // Handle custom recovery and retry mechanisms safely
      hls.on(Hls.Events.ERROR, (event, data) => {
        console.error('HLS error:', data);
        
        if (data.fatal) {
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              console.warn('Network error. Attempting automatic recovery...');
              hls.startLoad();
              break;
            case Hls.ErrorTypes.MEDIA_ERROR:
              console.warn('Media error. Attempting recovery loop...');
              hls.recoverMediaError();
              break;
            default:
              setIsError(true);
              setErrorMessage(`Streaming error: ${data.details || 'Check network connection'}`);
              hls.destroy();
              hlsRef.current = null;
              break;
          }
        }
      });

    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      // Native Apple/Safari HLS Fallback support
      video.src = channel.url;
      video.addEventListener('loadedmetadata', () => {
        setIsLoaded(true);
        video.play()
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
      });
      
      video.addEventListener('error', (e) => {
        setIsError(true);
        setErrorMessage('Failed to decode media source (Native player error)');
      });
    } else {
      setIsError(true);
      setErrorMessage('Your browser does not support HLS streaming natively or via Hls.js.');
    }

    // Dynamic HLS statistics monitor intervals
    const statsInterval = setInterval(() => {
      const hls = hlsRef.current;
      if (hls && video) {
        const latencySec = hls.latency ? hls.latency.toFixed(2) : '0.00';
        let bufLen = 0;
        const buffered = video.buffered;
        const time = video.currentTime;
        for (let i = 0; i < buffered.length; i++) {
          if (time >= buffered.start(i) && time <= buffered.end(i)) {
            bufLen = buffered.end(i) - time;
            break;
          }
        }
        
        setStats(prev => ({
          ...prev,
          latency: `${latencySec}s`,
          bufferLength: `${bufLen.toFixed(2)}s`,
          droppedFrames: video.getVideoPlaybackQuality ? video.getVideoPlaybackQuality().droppedVideoFrames : 0
        }));
      }
    }, 1500);

    return () => {
      clearInterval(statsInterval);
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [channel]);

  // Adjust native properties when states modify
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = isMuted;
      videoRef.current.volume = isMuted ? 0 : volume;
    }
  }, [isMuted, volume]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (isPlaying) {
      video.pause();
      setIsPlaying(false);
    } else {
      video.play()
        .then(() => setIsPlaying(true))
        .catch(err => console.error(err));
    }
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextVolume = parseFloat(e.target.value);
    setVolume(nextVolume);
    if (nextVolume === 0) {
      setIsMuted(true);
    } else if (isMuted) {
      setIsMuted(false);
    }
  };

  const toggleFullscreen = () => {
    const p = videoRef.current?.parentElement;
    if (!p) return;

    if (!document.fullscreenElement) {
      p.requestFullscreen().catch(err => {
        console.error('Fullscreen request error:', err);
      });
    } else {
      document.exitFullscreen();
    }
  };

  const handleReload = () => {
    const video = videoRef.current;
    if (!video) return;
    setIsLoaded(false);
    setIsError(false);
    setErrorMessage('');
    
    if (hlsRef.current) {
      hlsRef.current.loadSource(channel.url);
      hlsRef.current.startLoad();
    } else {
      video.src = channel.url;
      video.load();
    }
  };

  const changeQualityLevel = (index: number) => {
    if (hlsRef.current) {
      hlsRef.current.currentLevel = index;
    }
  };

  return (
    <div 
      className="relative group w-full bg-black rounded-2xl overflow-hidden border border-white/10 shadow-2xl transition-all duration-300"
      onMouseMove={handleMouseMove}
      id="video-player-root"
    >
      {/* Dynamic Video Element */}
      <video
        ref={videoRef}
        className="w-full h-full aspect-video object-contain"
        playsInline
        onClick={togglePlay}
        id="video-player"
      />

      {/* Buffering Loading Indicator */}
      {!isLoaded && !isError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950/80 backdrop-blur-sm z-30 pointer-events-none">
          <div className="relative w-16 h-16 mb-4">
            <div className="absolute inset-0 border-4 border-red-600/20 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-t-red-600 rounded-full animate-spin"></div>
          </div>
          <p className="text-zinc-400 font-medium text-sm animate-pulse tracking-wide">Connecting Live Stream...</p>
          <p className="text-zinc-600 text-xs mt-1 font-mono">{channel.name} • Fetching segments</p>
        </div>
      )}

      {/* Stream Failure / Error Recovery Screen */}
      {isError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950/90 gap-4 z-40 p-6">
          <AlertTriangle className="w-12 h-12 text-red-500 animate-bounce" />
          <div className="text-center">
            <h3 className="text-white text-lg font-bold mb-1">Failed to Connect Stream</h3>
            <p className="text-zinc-400 text-xs font-mono max-w-md mx-auto line-clamp-2">{errorMessage || 'The broadcaster may be temporarily offline.'}</p>
          </div>
          <button 
            onClick={handleReload}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 active:bg-red-800 text-white rounded-lg font-medium text-sm transition-all shadow-lg hover:shadow-red-600/30"
          >
            <RefreshCw className="w-4 h-4" />
            Retry Stream Connection
          </button>
        </div>
      )}

      {/* Custom Sleek Controls Overlay */}
      <div 
        className={`absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/40 flex flex-col justify-between transition-opacity duration-300 z-20 ${
          showControls || !isPlaying ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {/* Top bar: Info Overlay */}
        <div className="p-4 flex justify-between items-start">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider bg-red-600 text-white rounded">
                Live
              </span>
              <span className="px-2 py-0.5 text-[10px] uppercase font-semibold tracking-wider bg-zinc-800 text-zinc-300 rounded flex items-center gap-1">
                <Flame className="w-3 h-3 text-amber-500 fill-amber-500 animate-pulse" />
                Low Latency
              </span>
              <h2 className="text-white font-bold text-sm tracking-wide md:text-base hidden sm:inline-block">
                {channel.name}
              </h2>
            </div>
            <p className="text-zinc-300 text-xs hidden md:line-clamp-1 max-w-xl">
              {channel.description}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* Real-time Diagnostics HUD Trigger */}
            <button
              onClick={() => setShowStats(!showStats)}
              title="Toggle Live Stream Analytics"
              className={`p-2 rounded-lg backdrop-blur-md border border-white/10 transition-colors ${
                showStats ? 'bg-red-600 text-white' : 'bg-black/50 text-zinc-300 hover:bg-zinc-800'
              }`}
            >
              <Activity className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Real-time Telemetry Dashboard (Sleek overlay panel) */}
        {showStats && (
          <div className="absolute top-16 right-4 w-72 bg-zinc-950/95 border border-white/10 p-4 rounded-xl shadow-2xl z-50 text-xs font-mono text-zinc-300 backdrop-blur-md">
            <h4 className="flex items-center gap-1 text-red-500 font-bold border-b border-white/10 pb-2 mb-2">
              <Terminal className="w-4 h-4" />
              IPTV Live Diagnostics
            </h4>
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span className="text-zinc-500">Video resolution:</span>
                <span className="text-white font-bold">{stats.resolution}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Live edge delay:</span>
                <span className="text-emerald-400 font-bold flex items-center gap-0.5">
                  <Wifi className="w-3 h-3 text-emerald-400" />
                  {stats.latency}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Buffer length:</span>
                <span className="text-white">{stats.bufferLength}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Stream speed:</span>
                <span className="text-white">{stats.bitrate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Dropped frames:</span>
                <span className={stats.droppedFrames > 0 ? 'text-amber-500' : 'text-zinc-400'}>
                  {stats.droppedFrames}
                </span>
              </div>
            </div>

            {/* Custom quality selector inside Telemetry */}
            {stats.levels.length > 0 && (
              <div className="mt-4 border-t border-white/10 pt-2">
                <p className="text-zinc-500 mb-1.5 text-[10px] uppercase font-bold tracking-wider">Quality presets</p>
                <div className="grid grid-cols-3 gap-1">
                  <button 
                    onClick={() => changeQualityLevel(-1)}
                    className={`px-1.5 py-1 rounded text-center transition-all ${
                      stats.currentLevel === -1 
                        ? 'bg-red-600 text-white font-bold' 
                        : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300'
                    }`}
                  >
                    Auto
                  </button>
                  {stats.levels.map((level, idx) => (
                    <button
                      key={idx}
                      onClick={() => changeQualityLevel(idx)}
                      className={`px-1.5 py-1 rounded text-center transition-all ${
                        stats.currentLevel === idx
                          ? 'bg-red-600 text-white font-bold'
                          : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300'
                      }`}
                    >
                      {level.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Bottom bar: Interactive Player Controls */}
        <div className="p-4 bg-gradient-to-t from-black via-black/50 to-transparent flex flex-col gap-3">
          
          {/* Custom stream buffer visual timeline indicator (Aesthetic) */}
          <div className="w-full h-1 bg-zinc-800 hover:h-2 rounded overflow-hidden duration-200 relative group/timeline cursor-pointer">
            <div className="absolute top-0 bottom-0 left-0 bg-red-600 rounded w-[98%] shadow-lg shadow-red-500/50 animate-pulse"></div>
          </div>

          <div className="flex items-center justify-between">
            {/* Left Controls: Buttons, volumes */}
            <div className="flex items-center gap-4">
              <button 
                onClick={togglePlay}
                className="w-10 h-10 flex items-center justify-center bg-red-600 hover:bg-red-500 hover:scale-105 active:scale-95 text-white rounded-full transition-all shadow-md"
                title={isPlaying ? 'Pause stream' : 'Play live'}
              >
                {isPlaying ? <Pause className="w-5 h-5 fill-white" /> : <Play className="w-5 h-5 fill-white ml-0.5" />}
              </button>

              {/* Volume Controller Group */}
              <div className="flex items-center gap-2 group/volume">
                <button 
                  onClick={toggleMute}
                  className="text-zinc-300 hover:text-white transition-colors p-1"
                >
                  {isMuted || volume === 0 ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                </button>
                <input 
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={volume}
                  onChange={handleVolumeChange}
                  className="w-0 overflow-hidden group-hover/volume:w-20 transition-all duration-300 focus:outline-none accent-red-600 cursor-pointer h-1.5 rounded-lg bg-zinc-800"
                />
              </div>

              {/* Flashing Online Node State */}
              <div className="flex items-center gap-1.5 bg-zinc-950/50 px-3 py-1.5 rounded-full border border-white/5 opacity-80 backdrop-blur-sm">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping absolute"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 relative"></span>
                <span className="text-[10px] text-zinc-300 font-mono tracking-wide leading-none select-none uppercase">Live Edge Connection</span>
              </div>
            </div>

            {/* Right Controls: size options & full screens */}
            <div className="flex items-center gap-3">
              <button
                onClick={onToggleTheater}
                className="p-2 text-zinc-300 hover:text-white hover:bg-zinc-800/50 rounded-lg transition-all"
                title={isTheaterMode ? 'Normal View' : 'Theater View'}
              >
                <Tv className={`w-5 h-5 ${isTheaterMode ? 'text-red-500' : ''}`} />
              </button>
              
              <button
                onClick={toggleFullscreen}
                className="p-2 text-zinc-300 hover:text-white hover:bg-zinc-800/50 rounded-lg transition-all"
                title="Fullscreen Mode"
              >
                <Maximize className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
