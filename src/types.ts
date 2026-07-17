export interface Artist {
  id: string;
  name: string;
  handle: string;
  campus: string;
  avatar: string;
  bio: string;
  verified: boolean;
  joinedAt: string;
  instagram?: string;
  soundcloud?: string;
}

export interface Comment {
  id: string;
  author: string;
  authorAvatar: string;
  content: string;
  createdAt: string;
}

export interface Track {
  id: string;
  title: string;
  description: string;
  artistId: string;
  artistName: string;
  artistHandle: string;
  artistAvatar: string;
  artistVerified: boolean;
  campus: string;
  mediaType: 'music' | 'video' | 'mixtape';
  mediaUrl: string; // can be /uploads/... or external URL
  coverUrl: string;
  genre: string;
  votes: number; // positive minus negative, or simple "wave" count
  waveRating: number; // calculated wave power rating
  voters: Record<string, 'up' | 'down'>; // key is user fingerprint/session
  comments: Comment[];
  createdAt: string;
  duration: string;
  playCount: number;
}

export interface LeaderboardStats {
  totalArtists: number;
  totalTracks: number;
  totalVotes: number;
  campusRanking: Array<{ campus: string; score: number; count: number }>;
}
