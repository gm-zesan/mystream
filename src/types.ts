export interface Channel {
  id: string;
  name: string;
  category: 'Sports' | 'News' | 'Movies' | 'Kids';
  logo: string;
  url: string;
  description: string;
  views: string;
  quality: 'HD' | 'Full HD' | '4K';
  country: string;
}
