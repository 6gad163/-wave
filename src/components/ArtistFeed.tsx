import { useState } from 'react';
import { Search, Music, Video, Star, GraduationCap, Flame, ArrowUp, ArrowRight, UserCheck } from 'lucide-react';
import { Track, Artist } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface ArtistFeedProps {
  tracks: Track[];
  artists: Artist[];
  onPlayTrack: (track: Track) => void;
  onNavigateToTab: (tab: 'discover' | 'videos' | 'leaderboard' | 'publish' | 'profile') => void;
  onVote: (trackId: string, voteType: 'up' | 'down') => void;
  userVotes: Record<string, 'up' | 'down' | null>;
  currentPlayingId?: string;
}

export default function ArtistFeed({
  tracks,
  artists,
  onPlayTrack,
  onNavigateToTab,
  onVote,
  userVotes,
  currentPlayingId
}: ArtistFeedProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | 'music' | 'video' | 'mixtape' | 'trending'>('all');
  const [selectedArtist, setSelectedArtist] = useState<Artist | null>(null);
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [showUpvotedOnly, setShowUpvotedOnly] = useState(false);

  // Categories
  const categories = [
    { id: 'all', label: 'All Wave', icon: null },
    { id: 'trending', label: 'Trending 🔥', icon: null },
    { id: 'music', label: 'Tracks 🎵', icon: null },
    { id: 'mixtape', label: 'Mixtapes 🎧', icon: null },
    { id: 'video', label: 'Video Clips 🎬', icon: null }
  ];

  const trendingGenres = [
    { id: 'Hip-Hop', label: 'Hip-Hop', icon: '🎧' },
    { id: 'Electronic', label: 'Electronic', icon: '⚡' },
    { id: 'Pop', label: 'Pop', icon: '✨' },
    { id: 'Lo-Fi', label: 'Lo-Fi', icon: '☕' },
    { id: 'Acoustic / Indie', label: 'Indie', icon: '🎸' },
    { id: 'Dance', label: 'Dance', icon: '💃' },
    { id: 'Rock', label: 'Rock', icon: '🤘' },
  ];

  // Filtering Logic
  const filteredTracks = tracks.filter(t => {
    const matchesSearch = 
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.artistName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.campus.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.genre.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (activeCategory === 'music' && t.mediaType !== 'music') return false;
    if (activeCategory === 'video' && t.mediaType !== 'video') return false;
    if (activeCategory === 'mixtape' && t.mediaType !== 'mixtape') return false;
    if (activeCategory === 'trending' && t.votes < 30) return false;

    if (selectedGenre && t.genre.toLowerCase() !== selectedGenre.toLowerCase()) {
      return false;
    }

    if (showUpvotedOnly && userVotes[t.id] !== 'up') {
      return false;
    }

    return true;
  });

  return (
    <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4 pb-24">
      {/* 1. HORIZONTAL STORIES OF VERIFIED CAMPUS ARTISTS */}
      <div className="space-y-1.5 select-none">
        <h3 className="text-[10px] font-mono uppercase tracking-widest text-slate-500 px-0.5">
          Campus Creators
        </h3>
        <div className="flex gap-4 overflow-x-auto pb-1.5 pt-0.5 -mx-4 px-4">
          {artists.length === 0 ? (
            <div className="text-xs text-slate-500 italic py-1">No artists registered yet.</div>
          ) : (
            artists.map((artist) => (
              <button
                key={artist.id}
                onClick={() => setSelectedArtist(artist)}
                className="flex flex-col items-center text-center shrink-0 space-y-1.5 transition active:scale-95 group focus:outline-none"
              >
                {/* Story avatar circle with glow */}
                <div className={`relative w-13 h-13 rounded-full p-0.5 border-2 ${
                  artist.verified 
                    ? 'border-wave-pink shadow-[0_0_12px_rgba(255,42,95,0.25)]' 
                    : 'border-slate-800'
                }`}>
                  <img
                    src={artist.avatar}
                    alt={artist.name}
                    className="w-full h-full object-cover rounded-full"
                  />
                  {artist.verified && (
                    <span className="absolute -bottom-0.5 -right-0.5 bg-wave-pink text-slate-950 font-black text-[7px] w-4.5 h-4.5 rounded-full flex items-center justify-center border border-black shadow">
                      ✓
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-bold text-slate-300 max-w-[62px] truncate group-hover:text-white transition">
                  {artist.name.split(' ')[0]}
                </span>
              </button>
            ))
          )}
        </div>
      </div>

      {/* 2. LIVE SEARCH BAR */}
      <div className="relative">
        <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search tracks, genres, artists or colleges..."
          className="w-full bg-white/5 border border-white/10 focus:border-wave-pink/50 text-slate-200 rounded-xl pl-10 pr-4 py-2.8 text-xs outline-none transition-all placeholder:text-slate-500 shadow-sm"
        />
      </div>

      {/* 3. CATEGORY PILLS */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 select-none">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id as any)}
            className={`px-4 py-1.8 rounded-full text-[10px] font-mono uppercase tracking-wider whitespace-nowrap transition-all duration-300 border focus:outline-none ${
              activeCategory === cat.id
                ? 'bg-gradient-to-r from-wave-pink to-wave-purple text-white border-transparent shadow-lg shadow-wave-pink/10 scale-102'
                : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:border-white/20'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* 3.5 TRENDING CAMPUS GENRES */}
      <div className="space-y-1.5 select-none">
        <div className="flex justify-between items-center px-0.5">
          <h3 className="text-[10px] font-mono uppercase tracking-widest text-slate-500">
            Trending Campus Genres
          </h3>
          {selectedGenre && (
            <button
              onClick={() => setSelectedGenre(null)}
              className="text-[9px] font-mono text-wave-pink uppercase tracking-widest hover:underline focus:outline-none"
            >
              Clear Filter
            </button>
          )}
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1.5 pt-0.5 -mx-4 px-4 scrollbar-none">
          <button
            onClick={() => setSelectedGenre(null)}
            className={`px-3 py-1.5 rounded-xl text-[10px] font-mono uppercase tracking-wider whitespace-nowrap transition-all duration-300 border focus:outline-none flex items-center gap-1.5 ${
              selectedGenre === null
                ? 'bg-gradient-to-r from-wave-purple to-wave-cyan text-white border-transparent shadow-lg shadow-wave-purple/10 scale-102'
                : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:border-white/20'
            }`}
          >
            <span>🌐</span> All Genres
          </button>
          {trendingGenres.map((g) => {
            const isSelected = selectedGenre === g.id;
            return (
              <button
                key={g.id}
                onClick={() => setSelectedGenre(isSelected ? null : g.id)}
                className={`px-3 py-1.5 rounded-xl text-[10px] font-mono uppercase tracking-wider whitespace-nowrap transition-all duration-300 border focus:outline-none flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-gradient-to-r from-wave-pink to-wave-purple text-white border-transparent shadow-lg shadow-wave-pink/10 scale-102'
                    : 'bg-white/5 border-white/10 text-slate-300 hover:text-white hover:border-white/20'
                }`}
              >
                <span>{g.icon}</span> {g.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. TRACKS GRID AND CARDS */}
      <div className="space-y-3">
        <div className="flex justify-between items-center select-none">
          <h3 className="text-xl font-serif italic text-white flex items-center gap-1.5">
            <Flame size={14} className="text-wave-pink" /> Wave Spotlights
          </h3>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowUpvotedOnly(!showUpvotedOnly)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-full border text-[9px] font-mono uppercase tracking-wider transition-all duration-300 focus:outline-none ${
                showUpvotedOnly
                  ? 'bg-wave-pink/15 border-wave-pink/40 text-wave-pink shadow-[0_0_8px_rgba(255,42,95,0.15)] scale-102'
                  : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:border-white/20'
              }`}
            >
              <span className={showUpvotedOnly ? 'animate-pulse text-wave-pink' : 'text-slate-500'}>❤️</span>
              <span>Upvoted Only</span>
            </button>
            <span className="text-[10px] font-bold font-mono text-slate-500">
              {filteredTracks.length} found
            </span>
          </div>
        </div>

        {filteredTracks.length === 0 ? (
          <div className="text-center py-16 bg-slate-950/40 rounded-2xl border border-slate-900 space-y-2">
            <Music size={26} className="text-slate-800 mx-auto animate-pulse" />
            <p className="text-xs text-slate-500 font-semibold">No uploads match your filter</p>
            <button
              onClick={() => { setSearchQuery(''); setActiveCategory('all'); setSelectedGenre(null); setShowUpvotedOnly(false); }}
              className="text-[10px] font-bold text-wave-pink uppercase tracking-wider"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3.5">
            {filteredTracks.map((track) => {
              const isPlaying = currentPlayingId === track.id;
              const hasVotedUp = userVotes[track.id] === 'up';

              return (
                <motion.div
                  key={track.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.2 }}
                  className="bg-white/5 hover:bg-white/[0.08] border border-white/10 hover:border-white/20 rounded-2xl overflow-hidden transition-all duration-300 flex flex-col group cursor-pointer relative"
                  onClick={() => {
                    if (track.mediaType === 'video') {
                      onNavigateToTab('videos');
                    } else {
                      onPlayTrack(track);
                    }
                  }}
                >
                  {/* Thumbnail Cover container */}
                  <div className="relative aspect-square w-full bg-slate-950 overflow-hidden border-b border-white/10">
                    <img
                      src={track.coverUrl}
                      alt={track.title}
                      className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500"
                    />
                    
                    {/* Media Type indicator overlay */}
                    {track.mediaType === 'video' ? (
                      <span className="absolute top-2 left-2 bg-black/80 backdrop-blur-md px-2 py-0.5 rounded-full text-[7px] font-mono tracking-widest text-wave-cyan border border-white/10 uppercase select-none">
                        CLIP
                      </span>
                    ) : track.mediaType === 'mixtape' ? (
                      <span className="absolute top-2 left-2 bg-black/80 backdrop-blur-md px-2 py-0.5 rounded-full text-[7px] font-mono tracking-widest text-wave-purple border border-white/10 uppercase select-none animate-pulse">
                        MIXTAPE
                      </span>
                    ) : (
                      <span className="absolute top-2 left-2 bg-black/80 backdrop-blur-md px-2 py-0.5 rounded-full text-[7px] font-mono tracking-widest text-wave-pink border border-white/10 uppercase select-none">
                        AUDIO
                      </span>
                    )}

                    {/* Quick upvote pill overlay */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onVote(track.id, 'up');
                      }}
                      className={`absolute top-2 right-2 flex items-center gap-1 px-2 py-0.8 rounded-full border text-[9px] font-mono font-bold shadow-md z-10 select-none ${
                        hasVotedUp
                          ? 'bg-emerald-500 border-emerald-400 text-white'
                          : 'bg-black/70 backdrop-blur-md border-white/10 text-emerald-400 hover:scale-105 transition-all'
                      }`}
                    >
                      <ArrowUp size={10} className="fill-current" />
                      {track.votes}
                    </button>

                    {/* Wave visualizer or play icon overlay on center */}
                    <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                      <div className="w-10 h-10 rounded-full bg-slate-950/80 backdrop-blur-md border border-white/10 flex items-center justify-center text-white">
                        {isPlaying ? (
                          <div className="flex gap-0.5 items-end h-3">
                            <span className="w-0.5 h-3 bg-wave-pink animate-bounce-bar" style={{ animationDelay: '0s' }} />
                            <span className="w-0.5 h-3 bg-wave-pink animate-bounce-bar" style={{ animationDelay: '0.2s' }} />
                            <span className="w-0.5 h-3 bg-wave-pink animate-bounce-bar" style={{ animationDelay: '0.4s' }} />
                          </div>
                        ) : (
                          <Music size={14} className="fill-current text-wave-pink" />
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Description Details panel */}
                  <div className="p-3 flex-1 flex flex-col justify-between space-y-2">
                    <div className="space-y-0.5 min-w-0">
                      <h4 className="text-sm font-serif italic text-white truncate">
                        {track.title}
                      </h4>
                      <p className="text-[10px] text-slate-400 truncate">
                        by <span className="font-semibold text-slate-300">{track.artistName}</span>
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-[9px] font-semibold">
                      <span className="text-slate-400 font-mono text-[9px] tracking-tight uppercase truncate flex items-center gap-0.5 max-w-[70%]">
                        <GraduationCap size={10} className="shrink-0 text-wave-pink/60" />
                        {track.campus.split(' ')[0]}
                      </span>
                      <div className="flex items-center gap-0.5 text-amber-400 shrink-0">
                        <Star size={10} className="fill-current" />
                        <span className="font-bold font-mono">{track.waveRating}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* 5. ARTIST BIO BOTTOM SHEET MODAL */}
      <AnimatePresence>
        {selectedArtist && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-end justify-center"
            onClick={() => setSelectedArtist(null)}
          >
            {/* Sheet contents */}
            <motion.div
              initial={{ y: 150 }}
              animate={{ y: 0 }}
              exit={{ y: 150 }}
              className="w-full bg-slate-950 border-t border-slate-900 rounded-t-[30px] p-6 space-y-5"
              onClick={e => e.stopPropagation()}
            >
              {/* Profile layout */}
              <div className="flex items-start gap-4">
                <img
                  src={selectedArtist.avatar}
                  alt={selectedArtist.name}
                  className="w-16 h-16 rounded-full object-cover border-2 border-wave-pink"
                />
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h3 className="text-base font-black font-display text-slate-100 truncate">{selectedArtist.name}</h3>
                    {selectedArtist.verified && (
                      <span className="px-1.5 py-0.3 bg-wave-pink/15 text-wave-pink border border-wave-pink/30 text-[8px] font-black rounded uppercase shrink-0">
                        VERIFIED CAMPUS ELITE
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-mono text-slate-400">@{selectedArtist.handle}</p>
                  <p className="text-[10px] text-wave-cyan font-bold font-display flex items-center gap-0.5">
                    <GraduationCap size={11} /> {selectedArtist.campus}
                  </p>
                </div>
              </div>

              {/* Bio block */}
              <div className="space-y-1">
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest font-display">About Creator</span>
                <p className="text-xs text-slate-300 leading-relaxed font-medium">
                  {selectedArtist.bio}
                </p>
              </div>

              {/* Social media connections */}
              {(selectedArtist.instagram || selectedArtist.soundcloud) && (
                <div className="flex gap-3">
                  {selectedArtist.instagram && (
                    <a
                      href={`https://instagram.com/${selectedArtist.instagram}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 bg-slate-900 border border-slate-850 py-2 rounded-xl text-center text-[10px] font-bold font-mono text-slate-300 hover:text-white transition"
                    >
                      📸 @{selectedArtist.instagram}
                    </a>
                  )}
                  {selectedArtist.soundcloud && (
                    <a
                      href={`https://soundcloud.com/${selectedArtist.soundcloud}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 bg-slate-900 border border-slate-850 py-2 rounded-xl text-center text-[10px] font-bold font-mono text-slate-300 hover:text-white transition"
                    >
                      🎵 {selectedArtist.soundcloud}
                    </a>
                  )}
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setSelectedArtist(null);
                    onNavigateToTab('publish');
                  }}
                  className="flex-1 bg-gradient-to-r from-wave-pink to-wave-purple text-white py-3 rounded-xl text-xs font-bold font-display text-center transition hover:opacity-90 cursor-pointer"
                >
                  Collaborate / Upload with Artist
                </button>
                <button
                  onClick={() => setSelectedArtist(null)}
                  className="bg-slate-900 hover:bg-slate-850 px-4 py-3 rounded-xl text-xs font-bold font-display text-slate-400 transition cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
