import { Channel } from '../types';

interface IptvOrgChannel {
  id: string;
  name: string;
  country: string;
  categories: string[];
  network?: string;
}

interface IptvOrgLogo {
  channel: string;
  url: string;
}

interface IptvOrgStream {
  channel: string;
  url: string;
  quality?: string;
  title?: string;
  label?: string;
}

interface IptvOrgCategory {
  id: string;
  name: string;
}

/**
 * Fetches and integrates the live stream databases of IPTV-org with channels, logos, and streams APIs.
 * It is heavily optimized with Hash Map lookups to process over 10,000 entries in milliseconds.
 */
export async function fetchIptvOrgLiveDatabase(): Promise<Channel[]> {
  try {
    // 1. Fire parallel fetches for maximum speed and concurrent flow
    const [streamsRes, channelsRes, logosRes, categoriesRes] = await Promise.all([
      fetch('https://iptv-org.github.io/api/streams.json').catch(() => null),
      fetch('https://iptv-org.github.io/api/channels.json').catch(() => null),
      fetch('https://iptv-org.github.io/api/logos.json').catch(() => null),
      fetch('https://iptv-org.github.io/api/categories.json').catch(() => null)
    ]);

    if (!streamsRes || !streamsRes.ok) {
      throw new Error('Failed to retrieve streams from IPTV-org API.');
    }

    const streams: IptvOrgStream[] = await streamsRes.json();
    
    // Fallbacks if secondary APIs are blocked or fail
    const channels: IptvOrgChannel[] = channelsRes && channelsRes.ok ? await channelsRes.json() : [];
    const logos: IptvOrgLogo[] = logosRes && logosRes.ok ? await logosRes.json() : [];
    const categories: IptvOrgCategory[] = categoriesRes && categoriesRes.ok ? await categoriesRes.json() : [];

    // 2. Build fast lookup maps
    const channelMap = new Map<string, IptvOrgChannel>();
    channels.forEach(c => {
      if (c && c.id) channelMap.set(c.id, c);
    });

    const logoMap = new Map<string, string>();
    logos.forEach(l => {
      if (l && l.channel && l.url) {
        logoMap.set(l.channel, l.url);
      }
    });

    const categoryMap = new Map<string, string>();
    categories.forEach(cat => {
      if (cat && cat.id && cat.name) {
        categoryMap.set(cat.id, cat.name);
      }
    });

    // Translate common category IDs to stylized standard layout tabs
    const categoryTrgMap: Record<string, string> = {
      'sports': 'Sports',
      'news': 'News',
      'movies': 'Movies',
      'animation': 'Kids',
      'kids': 'Kids',
      'documentary': 'Movies',
      'music': 'Music',
      'general': 'General',
      'entertainment': 'Entertainment',
      'series': 'Movies',
      'classic': 'Movies',
      'outdoor': 'Sports',
      'auto': 'Sports'
    };

    // 3. Perform joining logic
    const unifiedChannels: Channel[] = [];
    const seenUrls = new Set<string>();

    for (let i = 0; i < streams.length; i++) {
      const stream = streams[i];
      if (!stream || !stream.url) continue;

      // Deduplicate streams pointing to identical URLs
      if (seenUrls.has(stream.url)) continue;
      seenUrls.add(stream.url);

      // Get channel object references
      const chanObj = channelMap.get(stream.channel);
      const cleanName = stream.title || chanObj?.name || stream.channel.split('.')[0] || 'Unnamed Station';
      
      // Resolve Logo
      const logo = logoMap.get(stream.channel) || 
                   'https://images.unsplash.com/photo-1598257006458-087169a1f08d?w=120&auto=format&fit=crop&q=80';

      // Resolve Category Tag
      let rawCat = 'General';
      if (chanObj?.categories && chanObj.categories.length > 0) {
        const firstCat = chanObj.categories[0];
        rawCat = categoryTrgMap[firstCat.toLowerCase()] || categoryMap.get(firstCat) || firstCat;
      }

      // Format Category name to look uniform (Capitalized words)
      const category = rawCat.charAt(0).toUpperCase() + rawCat.slice(1).toLowerCase();

      // Estimate mock aesthetic views to make the IPTV UI feel alive
      const viewEstimate = Math.floor(Math.random() * 450 + 15) + 'K';
      const cleanQuality = stream.quality || (stream.url.toLowerCase().includes('1080') ? 'Full HD' : 'HD');

      unifiedChannels.push({
        id: `iptvorg-${stream.channel}-${i}`,
        name: cleanName,
        category: category,
        logo: logo,
        url: stream.url,
        description: `IPTV-org dynamically fetched broadcaster stream. Network: ${chanObj?.network || 'International Feed'} • Label: ${stream.label || 'Active Playback'}`,
        views: viewEstimate,
        quality: cleanQuality.toUpperCase(),
        country: chanObj?.country || 'Global'
      });
    }

    return unifiedChannels;
  } catch (error) {
    console.error('IPTV-org Integration Service Error:', error);
    throw error;
  }
}
