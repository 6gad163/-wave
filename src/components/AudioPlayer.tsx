import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, ChevronDown, ChevronUp, MessageSquare, ArrowUp, ArrowDown, Send, Star, Volume2 } from 'lucide-react';
import { Track, Comment } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface AudioPlayerProps {
  track: Track;
  isPlaying: boolean;
  duration: number; // total seconds
  currentTime: number; // current seconds
  onPlayPause: () => void;
  onSeek: (seconds: number) => void;
  onNext: () => void;
  onPrev: () => void;
  onVote: (trackId: string, voteType: 'up' | 'down') => void;
  userVote: 'up' | 'down' | null;
  onAddComment: (trackId: string, text: string) => void;
  isExpanded: boolean;
  setIsExpanded: (exp: boolean) => void;
  userProfileName: string;
}

export default function AudioPlayer({
  track,
  isPlaying,
  duration,
  currentTime,
  onPlayPause,
  onSeek,
  onNext,
  onPrev,
  onVote,
  userVote,
  onAddComment,
  isExpanded,
  setIsExpanded,
  userProfileName
}: AudioPlayerProps) {
  const [commentText, setCommentText] = useState('');
  const [showComments, setShowComments] = useState(false);
  const commentsEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom of comments when comments list updates
  useEffect(() => {
    if (showComments && commentsEndRef.current) {
      commentsEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [track.comments, showComments]);

  // Helper formatting mm:ss
  const formatTime = (secs: number) => {
    if (isNaN(secs)) return '0:00';
    const minutes = Math.floor(secs / 60);
    const seconds = Math.floor(secs % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickPercent = clickX / rect.width;
    onSeek(clickPercent * duration);
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    onAddComment(track.id, commentText);
    setCommentText('');
  };

  // Generate a fake visual representation of a waveform
  const mockWaveformBars = Array.from({ length: 32 }, (_, i) => {
    // Semi-random deterministic bar heights for consistent visual look
    const val = Math.sin(i * 0.4) * 20 + 28 + (i % 3 === 0 ? 12 : 0);
    return Math.min(60, Math.max(10, val));
  });

  return (
    <>
      {/* 1. COLLAPSED MINI PLAYER */}
      {!isExpanded && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          className="absolute bottom-16 left-2.5 right-2.5 bg-[#0a0a0b]/95 backdrop-blur-md border border-white/10 rounded-2xl p-2.5 shadow-2xl flex items-center justify-between z-40 cursor-pointer"
          onClick={() => setIsExpanded(true)}
        >
          {/* Cover and details */}
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className={`relative w-9 h-9 rounded-lg overflow-hidden shrink-0 border border-white/10 grayscale hover:grayscale-0 transition-all ${isPlaying ? 'spin-slow' : ''}`}>
              <img src={track.coverUrl} alt={track.title} className="w-full h-full object-cover" />
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-[11px] font-serif italic text-white truncate">{track.title}</h4>
              <p className="text-[9px] text-slate-400 truncate mt-0.5">by {track.artistName}</p>
            </div>
          </div>

          {/* Quick controls */}
          <div className="flex items-center gap-1.5 shrink-0" onClick={e => e.stopPropagation()}>
            <button
              onClick={onPlayPause}
              className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-100 hover:text-wave-pink transition-all active:scale-95"
            >
              {isPlaying ? <Pause size={12} className="fill-white text-white" /> : <Play size={12} className="translate-x-0.5 fill-white text-white" />}
            </button>
            <button
              onClick={onNext}
              className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-all active:scale-95"
            >
              <SkipForward size={12} />
            </button>
            <button
              onClick={() => onVote(track.id, 'up')}
              className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all active:scale-90 ${
                userVote === 'up'
                  ? 'bg-wave-pink/20 border-wave-pink text-wave-pink'
                  : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              <ArrowUp size={12} />
            </button>
          </div>

          {/* Miniature track play indicator timeline */}
          <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-slate-900/60 overflow-hidden rounded-b-2xl">
            <div
              className="h-full bg-gradient-to-r from-wave-pink to-wave-purple"
              style={{ width: `${(currentTime / (duration || 1)) * 100}%` }}
            />
          </div>
        </motion.div>
      )}

      {/* 2. FULL SCREEN EXPANDED DECK PLAYER */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 22, stiffness: 180 }}
            className="absolute inset-0 bg-[#0a0a0b]/98 backdrop-blur-3xl z-50 flex flex-col justify-between overflow-hidden"
          >
            {/* Top Control Rail */}
            <div className="flex items-center justify-between px-5 pt-12 pb-4">
              <button
                onClick={() => {
                  setIsExpanded(false);
                  setShowComments(false);
                }}
                className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white transition"
              >
                <ChevronDown size={18} />
              </button>
              <span className="text-[10px] font-mono uppercase tracking-widest text-slate-500">Playing from $wave</span>
              <button
                onClick={() => setShowComments(!showComments)}
                className={`w-9 h-9 rounded-full border flex items-center justify-center transition relative ${
                  showComments || track.comments.length > 0
                    ? 'bg-wave-pink/15 border-wave-pink/30 text-wave-pink'
                    : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                <MessageSquare size={14} />
                {track.comments.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-wave-pink text-white font-mono text-[8px] font-black w-4.5 h-4.5 rounded-full flex items-center justify-center">
                    {track.comments.length}
                  </span>
                )}
              </button>
            </div>

            {/* EXPANDED CONTENT VIEW */}
            <div className="flex-1 flex flex-col justify-center px-6 space-y-4 max-h-[75%] relative">
              <AnimatePresence mode="wait">
                {!showComments ? (
                  /* GRAPHICAL ALBUM COVER AND INFO */
                  <motion.div
                    key="media-details"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="flex-1 flex flex-col items-center justify-center space-y-5"
                  >
                    {/* Floating Album Artwork with ambient neon glow */}
                    <div className="relative w-48 h-48 md:w-56 md:h-56 rounded-3xl overflow-hidden shadow-2xl border border-white/10 grayscale hover:grayscale-0 transition-all duration-500">
                      <img
                        src={track.coverUrl}
                        alt={track.title}
                        className={`w-full h-full object-cover select-none ${isPlaying ? 'spin-slow' : ''}`}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                    </div>

                    {/* Metadata Header info */}
                    <div className="text-center w-full px-4">
                      <h3 className="text-xl font-serif italic text-white tracking-tight leading-tight truncate">
                        {track.title}
                      </h3>
                      <div className="flex items-center justify-center gap-1.5 mt-1">
                        <span className="text-xs text-slate-300 font-medium">{track.artistName}</span>
                        {track.artistVerified && (
                          <span className="text-[8px] bg-wave-cyan/15 text-wave-cyan border border-wave-cyan/20 rounded px-1.5 py-0.5 font-mono tracking-wider">
                            CAMPUS ELITE
                          </span>
                        )}
                      </div>
                      <p className="text-[9px] text-slate-500 mt-1 uppercase tracking-widest font-mono">
                        {track.campus} • {track.genre}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-2 font-medium italic line-clamp-2 max-w-[280px] mx-auto leading-normal">
                        "{track.description || 'No artist concept note provided.'}"
                      </p>
                    </div>

                    {/* DYNAMIC AUDIO WAVEFORM */}
                    <div className="w-full flex justify-between items-center h-14 px-2 select-none">
                      {mockWaveformBars.map((barHeight, idx) => {
                        const barPercent = (idx / mockWaveformBars.length) * duration;
                        const isPlayed = currentTime >= barPercent;

                        return (
                          <div
                            key={idx}
                            className="w-1.2 rounded-full transition-all duration-300 flex items-end h-14 shrink-0"
                            onClick={() => onSeek(barPercent)}
                          >
                            <span
                              className={`w-full rounded-full transition-all duration-300 ${
                                isPlayed
                                  ? 'bg-gradient-to-t from-wave-pink to-wave-purple shadow-[0_0_8px_rgba(255,42,95,0.4)]'
                                  : 'bg-white/10'
                              } ${isPlaying && isPlayed ? 'animate-bounce-bar' : ''}`}
                              style={{
                                height: `${barHeight}%`,
                                animationDelay: `${idx * 0.03}s`,
                                animationDuration: isPlaying ? '1s' : '0s'
                              }}
                            />
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                ) : (
                  /* COMMENTS PANEL */
                  <motion.div
                    key="comments-panel"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    className="flex-1 flex flex-col h-full space-y-3.5 pb-2"
                  >
                    <div className="flex justify-between items-center">
                      <h3 className="text-xs font-mono tracking-widest uppercase text-slate-400">
                        Campus Commentary ({track.comments.length})
                      </h3>
                      <button
                        onClick={() => setShowComments(false)}
                        className="text-[10px] text-wave-pink font-mono uppercase tracking-wider"
                      >
                        Hide Comments
                      </button>
                    </div>

                    {/* Scrollable list of comments */}
                    <div className="flex-1 overflow-y-auto bg-white/5 rounded-2xl border border-white/10 p-3 space-y-3 max-h-[300px]">
                      {track.comments.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-1">
                          <MessageSquare size={24} className="text-slate-700" />
                          <p className="text-xs text-slate-500 font-medium">Be the first to share your rating review!</p>
                        </div>
                      ) : (
                        track.comments.map((comm) => (
                          <div key={comm.id} className="flex gap-2.5 items-start">
                            <img
                              src={comm.authorAvatar}
                              alt={comm.author}
                              className="w-7 h-7 rounded-full object-cover shrink-0 border border-white/10"
                            />
                            <div className="bg-white/5 border border-white/10 rounded-2xl px-3.5 py-2 flex-1 min-w-0">
                              <div className="flex justify-between items-baseline">
                                <span className="text-[10px] font-bold text-slate-200">{comm.author}</span>
                                <span className="text-[8px] font-mono text-slate-500">
                                  {new Date(comm.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-300 leading-normal mt-0.5 whitespace-pre-line">{comm.content}</p>
                            </div>
                          </div>
                        ))
                      )}
                      <div ref={commentsEndRef} />
                    </div>

                    {/* Send comments input */}
                    <form onSubmit={handleCommentSubmit} className="flex gap-2">
                      <input
                        type="text"
                        required
                        value={commentText}
                        onChange={e => setCommentText(e.target.value)}
                        placeholder={`Review as ${userProfileName}...`}
                        className="flex-1 bg-white/5 border border-white/10 focus:border-wave-pink/50 text-slate-100 rounded-xl px-3.5 py-2.5 text-xs outline-none transition-all font-mono"
                      />
                      <button
                        type="submit"
                        className="w-10 h-10 rounded-xl bg-gradient-to-r from-wave-pink to-wave-purple hover:opacity-90 flex items-center justify-center text-white shrink-0 transition"
                      >
                        <Send size={13} className="translate-x-0.2 -translate-y-0.2" />
                      </button>
                    </form>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* LOWER MUSIC CONTROLLER & RATING PANEL */}
            <div className="bg-white/5 border-t border-white/10 px-6 py-6 space-y-5">
              {/* Timing info scrub bar */}
              <div className="space-y-1">
                <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden border border-white/10 cursor-pointer" onClick={handleProgressClick}>
                  <div
                    className="h-full bg-gradient-to-r from-wave-pink to-wave-purple shadow-[0_0_8px_rgba(255,42,95,0.4)] rounded-full"
                    style={{ width: `${(currentTime / (duration || 1)) * 100}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] text-slate-500 font-mono font-bold tracking-tight select-none">
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>

              {/* Core media play/pause controls row */}
              <div className="flex items-center justify-between">
                {/* Score rating panel on left */}
                <div className="flex items-center gap-1">
                  <Star size={12} className="text-amber-400 fill-amber-400" />
                  <span className="text-xs font-bold font-mono text-slate-300">{track.waveRating} Stars</span>
                </div>

                {/* Skipping controls */}
                <div className="flex items-center gap-5">
                  <button
                    onClick={onPrev}
                    className="text-slate-400 hover:text-white transition active:scale-90"
                  >
                    <SkipBack size={20} className="fill-slate-400 hover:fill-white" />
                  </button>
                  <button
                    onClick={onPlayPause}
                    className="w-14 h-14 rounded-full bg-white flex items-center justify-center text-slate-950 shadow-[0_0_25px_rgba(255,255,255,0.3)] transition active:scale-95 animate-pulse"
                  >
                    {isPlaying ? <Pause size={22} className="fill-slate-950 text-slate-950" /> : <Play size={22} className="translate-x-0.5 fill-slate-950 text-slate-950" />}
                  </button>
                  <button
                    onClick={onNext}
                    className="text-slate-400 hover:text-white transition active:scale-90"
                  >
                    <SkipForward size={20} className="fill-slate-400 hover:fill-white" />
                  </button>
                </div>

                {/* Play counter on right */}
                <span className="text-[10px] font-mono font-bold text-slate-500">
                  {track.playCount || 0} plays
                </span>
              </div>

              {/* STYLISH RATING MOTIVE PANEL */}
              <div className="flex gap-4 items-center bg-white/5 rounded-2xl border border-white/10 p-3">
                <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 shrink-0">
                  RATE TRACK:
                </span>
                <div className="flex-1 flex gap-2">
                  <button
                    onClick={() => onVote(track.id, 'up')}
                    className={`flex-1 py-2.5 rounded-xl border font-mono uppercase tracking-wider text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      userVote === 'up'
                        ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.1)]'
                        : 'bg-white/5 border-white/10 text-slate-400 hover:text-emerald-400 hover:border-emerald-500/30'
                    }`}
                  >
                    <ArrowUp size={13} /> Wave Up
                  </button>
                  <button
                    onClick={() => onVote(track.id, 'down')}
                    className={`flex-1 py-2.5 rounded-xl border font-mono uppercase tracking-wider text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      userVote === 'down'
                        ? 'bg-wave-pink/20 border-wave-pink/60 text-wave-pink shadow-[0_0_15px_rgba(255,42,95,0.1)]'
                        : 'bg-white/5 border-white/10 text-slate-400 hover:text-wave-pink hover:border-wave-pink/30'
                    }`}
                  >
                    <ArrowDown size={13} /> Down
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
