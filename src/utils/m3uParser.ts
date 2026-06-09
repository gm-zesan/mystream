export interface ParsedChannel {
  id: string;
  name: string;
  category: string;
  logo: string;
  url: string;
  description: string;
  views: string;
  quality: string;
  country: string;
}

/**
 * High-performance, client-side parsed channel builder for M3U playlists
 * Decodes standard #EXTM3U attributes like tvg-logo, group-title, tvg-country, etc.
 */
export function parseM3UPlaylist(m3uContent: string): ParsedChannel[] {
  const lines = m3uContent.split('\n');
  const channels: ParsedChannel[] = [];
  
  let currentMetadata: {
    name?: string;
    logo?: string;
    category?: string;
    country?: string;
  } | null = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    if (line.startsWith('#EXTM3U')) {
      continue;
    }

    if (line.startsWith('#EXTINF:')) {
      currentMetadata = {};
      
      // Parse tvg-logo
      const logoMatch = line.match(/tvg-logo="([^"]+)"/i);
      if (logoMatch) currentMetadata.logo = logoMatch[1];

      // Parse group-title (used as Category)
      const groupMatch = line.match(/group-title="([^"]+)"/i);
      if (groupMatch) currentMetadata.category = groupMatch[1];

      // Parse country/language
      const countryMatch = line.match(/tvg-country="([^"]+)"/i) || line.match(/tvg-language="([^"]+)"/i);
      if (countryMatch) currentMetadata.country = countryMatch[1];

      // Grab the channel name, which is after the last comma
      const commaIndex = line.lastIndexOf(',');
      if (commaIndex !== -1) {
        currentMetadata.name = line.substring(commaIndex + 1).trim();
      }
    } else if (line && !line.startsWith('#') && currentMetadata) {
      // This is the stream url line
      const url = line;
      const cleanName = currentMetadata.name || 'Unnamed Channel';
      const cleanCategory = currentMetadata.category || 'General';
      
      // Assign fallback logo from category keyword lookup
      let defaultLogo = 'https://images.unsplash.com/photo-1598257006458-087169a1f08d?w=120&auto=format&fit=crop&q=80';
      if (cleanCategory.toLowerCase().includes('sport')) {
        defaultLogo = 'https://images.unsplash.com/photo-1517649763962-0c623066013b?w=120&auto=format&fit=crop&q=80';
      } else if (cleanCategory.toLowerCase().includes('news')) {
        defaultLogo = 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=120&auto=format&fit=crop&q=80';
      } else if (cleanCategory.toLowerCase().includes('movie') || cleanCategory.toLowerCase().includes('cinema')) {
        defaultLogo = 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=120&auto=format&fit=crop&q=80';
      } else if (cleanCategory.toLowerCase().includes('kid') || cleanCategory.toLowerCase().includes('animation')) {
        defaultLogo = 'https://images.unsplash.com/photo-1551269901-5c5e14c25df7?w=120&auto=format&fit=crop&q=80';
      }

      // Estimate mock view density for aesthetic feel
      const viewEstimate = Math.floor(Math.random() * 200 + 10) + 'K';

      channels.push({
        id: `m3u-${channels.length}-${cleanName.replace(/\s+/g, '-').toLowerCase()}`,
        name: cleanName,
        category: cleanCategory,
        logo: currentMetadata.logo || defaultLogo,
        url: url,
        description: `Live broadcast feed from custom M3U playlist. Category: ${cleanCategory}`,
        views: viewEstimate,
        quality: url.toLowerCase().includes('4k') ? '4K' : url.toLowerCase().includes('1080') ? 'Full HD' : 'HD',
        country: currentMetadata.country || 'Global'
      });

      currentMetadata = null; // reset for next entry
    }
  }

  return channels;
}
