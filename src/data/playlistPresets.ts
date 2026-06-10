export interface PlaylistPreset {
  id: string;
  name: string;
  description: string;
  url: string;
  icon: string;
}

export const PLAYLIST_PRESETS: PlaylistPreset[] = [
  {
    id: 'mystrim-custom',
    name: 'MyStrim Default',
    description: 'A handpicked selection of top-tier, reliable public live streams (Sports, News, Sci-Fi Movies & Kids).',
    url: 'local',
    icon: 'Radio'
  },
  {
    id: 'iptvorg-database',
    name: 'IPTV-org Live Database (APIs)',
    description: 'Real-time JSON database integration using streams, channels, logos, and categories APIs combined.',
    url: 'api',
    icon: 'Tv'
  },
  {
    id: 'freetv-worldwide',
    name: 'Free-TV Worldwide',
    description: '1000+ Free public live TV channels curated dynamically from the global Free-TV GitHub community.',
    url: 'https://raw.githubusercontent.com/Free-TV/IPTV/master/playlist.m3u8',
    icon: 'Tv'
  },
  {
    id: 'iptv-news',
    name: 'Global News Feed',
    description: 'Curated 24/7 International News broadcasters from France 24, BBC, DW, NHK Japan, and Al Jazeera.',
    url: 'https://iptv-org.github.io/iptv/categories/news.m3u',
    icon: 'Newspaper'
  },
  {
    id: 'iptv-sports',
    name: 'Worldwide Sports Feed',
    description: 'High-octane action, live games, extreme sports, and motorsports playlists, public distribution.',
    url: 'https://iptv-org.github.io/iptv/categories/sports.m3u',
    icon: 'Trophy'
  },
  {
    id: 'iptv-movies',
    name: 'Cinema & Movies Feed',
    description: 'Classic cinema, independent films, and documentaries broadcasting from public sources worldwide.',
    url: 'https://iptv-org.github.io/iptv/categories/movies.m3u',
    icon: 'Clapperboard'
  },
  {
    id: 'iptv-kids',
    name: 'Animated Kids & Family Feed',
    description: 'Entertaining animation, educational channels, classic cartoon blocks, and gaming broadcasts.',
    url: 'https://iptv-org.github.io/iptv/categories/animation.m3u',
    icon: 'Sparkles'
  },
  {
    id: 'iptv-music',
    name: 'Music TV Broadcasts',
    description: 'Vibrant 24/7 live video music stream networks: Pop, Rock, Electronica, Jazz, and Retro charts.',
    url: 'https://iptv-org.github.io/iptv/categories/music.m3u',
    icon: 'Music'
  }
];
