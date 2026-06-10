import { Channel } from '../types';

export const CHANNELS: Channel[] = [
  {
    id: 'demo-channel-1',
    name: 'Demo Channel 1',
    category: 'Demo',
    logo: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=120&auto=format&fit=crop&q=80',
    url: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
    description: 'High-quality live demo HLS stream 1. Optimized for modern video player integration and low latency testing.',
    views: '250.4K',
    quality: 'Full HD',
    country: 'Global'
  },
  {
    id: 'demo-channel-2',
    name: 'Demo Channel 2',
    category: 'Demo',
    logo: 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=120&auto=format&fit=crop&q=80',
    url: 'https://test-streams.mux.dev/test_001/stream.m3u8',
    description: 'High-quality live demo HLS stream 2. Direct streaming test harness channel for fast container performance.',
    views: '185.2K',
    quality: 'HD',
    country: 'Global'
  },
  {
    id: 'red-bull-tv',
    name: 'Red Bull TV',
    category: 'Sports',
    logo: 'https://images.unsplash.com/photo-1541252260730-0412e8e2108e?w=120&auto=format&fit=crop&q=80',
    url: 'https://rbmn-live.akamaized.net/hls/live/590964/BoRB-YSTN-1/master.m3u8',
    description: 'High-octane action sports, live events, music, documentaries, and adventure films across the globe.',
    views: '142.5K',
    quality: 'Full HD',
    country: 'International'
  },
  {
    id: 'fuel-tv',
    name: 'Fuel TV Live',
    category: 'Sports',
    logo: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?w=120&auto=format&fit=crop&q=80',
    url: 'https://fueltv-fueltv-1-us-east-1.samsung.wurl.com/manifest/playlist.m3u8',
    description: 'The global home of action sports – skateboarding, surfing, snowboarding, BMX, and extreme adventures.',
    views: '88.3K',
    quality: 'HD',
    country: 'USA'
  },
  {
    id: 'edge-sport',
    name: 'Edge Sport',
    category: 'Sports',
    logo: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=120&auto=format&fit=crop&q=80',
    url: 'https://edgesport-edgesportus-1-us-east-1.samsung.wurl.com/manifest/playlist.m3u8',
    description: 'Premium adventure and action sports network. Live coverage from snowboarding to epic cross-country rallies.',
    views: '64.1K',
    quality: 'Full HD',
    country: 'UK'
  },
  {
    id: 'france-24',
    name: 'France 24 English',
    category: 'News',
    logo: 'https://images.unsplash.com/photo-1585829365294-bb8c6b9317d6?w=120&auto=format&fit=crop&q=80',
    url: 'https://static.france24.com/live/F24_EN_LO_HLS/live_web.m3u8',
    description: 'Global news broadcasting directly from Paris. Breaking news, depth analysis, culture, and business trends.',
    views: '210.8K',
    quality: 'HD',
    country: 'France'
  },
  {
    id: 'nhk-world',
    name: 'NHK World Japan',
    category: 'News',
    logo: 'https://images.unsplash.com/photo-1526481280693-3bfa7568e0f3?w=120&auto=format&fit=crop&q=80',
    url: 'https://nhkworld.akamaized.net/hls/live/2007474/nhkworld_eng/index.m3u8',
    description: 'Japan\'s public broadcaster offering Japanese news, documentaries on technology, lifestyle, and Asian affairs.',
    views: '175.4K',
    quality: 'Full HD',
    country: 'Japan'
  },
  {
    id: 'dw-news',
    name: 'DW News English',
    category: 'News',
    logo: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=120&auto=format&fit=crop&q=80',
    url: 'https://dwstream72-lh.akamaihd.net/i/dwstream72_live@119374/master.m3u8',
    description: 'Deutsche Welle English live feed, delivering objective insights and global current events directly from Europe.',
    views: '159.2K',
    quality: 'HD',
    country: 'Germany'
  },
  {
    id: 'tears-of-steel',
    name: 'Tears of Steel HD',
    category: 'Movies',
    logo: 'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?w=120&auto=format&fit=crop&q=80',
    url: 'https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.m3u8',
    description: 'Sci-fi cinematic feature about a group of warriors and scientists trying to rescue the world from giant destructive robots.',
    views: '93.7K',
    quality: 'Full HD',
    country: 'Netherlands'
  },
  {
    id: 'sintel-cinema',
    name: 'Sintel Cinema',
    category: 'Movies',
    logo: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=120&auto=format&fit=crop&q=80',
    url: 'https://bitdash-a.akamaihd.net/content/sintel/hls/playlist.m3u8',
    description: 'Breathtaking fantasy animation movie following a girl\'s epic quest to reclaim her baby dragon companion.',
    views: '112.5K',
    quality: 'Full HD',
    country: 'Western Europe'
  },
  {
    id: 'big-buck-bunny',
    name: 'Big Buck Bunny',
    category: 'Kids',
    logo: 'https://images.unsplash.com/photo-1551269901-5c5e14c25df7?w=120&auto=format&fit=crop&q=80',
    url: 'https://test-streams.mux.dev/x36xhwq/x36xhwq.m3u8',
    description: 'Classic comedic animation block following a giant white bunny as he exacts hilarious, smart revenge on forest pests.',
    views: '124.9K',
    quality: 'Full HD',
    country: 'International'
  },
  {
    id: 'pbs-kids',
    name: 'PBS Kids Live',
    category: 'Kids',
    logo: 'https://images.unsplash.com/photo-1510519138101-570d1dca3d66?w=120&auto=format&fit=crop&q=80',
    url: 'https://pbskids-lh.akamaihd.net/i/pbskids_live@394599/master.m3u8',
    description: 'Educational programs, fun animated series, and engaging stories for growing children from PBS.',
    views: '198.2K',
    quality: 'HD',
    country: 'USA'
  }
];

export const CATEGORIES = ['All', 'Demo', 'Sports', 'News', 'Movies', 'Kids'] as const;
