export interface MediaItem {
  path: string;
  title: string;
  artist: string | null;
  album: string | null;
  cover: string | null;
}

export interface Recommendation {
  name: string;
  path: string;
  tracks: MediaItem[];
}

export interface Playlist {
  name: string;
  tracks: string[];
}
