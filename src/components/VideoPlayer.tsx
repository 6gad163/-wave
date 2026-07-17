import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, MessageSquare, ArrowUp, ArrowDown, Volume2, VolumeX, GraduationCap, X, Send, Music, Video } from 'lucide-react';
import { Track, Comment } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface VideoPlayerProps {
  tracks: Track[];
  onVote: (trackId: string, voteType: 'up' | 'down') => void;
  userVotes: Record<string, 'up' | 'down' | null>;
  onAddComment: (trackId: string, text: string) => void;
  userProfileName: string;
}

export default function VideoPlayer({
  tracks,
  onVote,
  userVotes,
  onAddComment,
  userProfileName
}: VideoPlayerProps) {
  const videoTracks = tracks.filter(t => t.mediaType === 'video');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true); // default muted for comfortable browser onboarding
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const commentsEndRef = useRef<HTMLDivElement>(null);

  const activeTrack = videoTracks[currentIndex];

  useEffect(() => {
    // Automatically play/pause when index changes
    if (videoRef.current) {
      videoRef.current.load();
      if (isPlaying) {
        videoRef.current.play().catch(err => {
          console.log('Video play interrupted:', err);
          setIsPlaying(false);
        });
      }
    }
    // Increment playcount on backend
    if (activeTrack) {
      fetch(`/api/tracks/${activeTrack.id}/play`, { method: 'POST' }).catch(() => {});
    }
  }, [currentIndex]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play().catch(() => {});
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleNextVideo = () => {
    if (videoTracks.length > 0) {
      setCurrentIndex((prev) => (prev + 1) % videoTracks.length);
      setIsPlaying(true);
    }
  };

  const handlePrevVideo = () => {
    if (videoTracks.length > 0) {
      setCurrentIndex((prev) => (prev - 1 + videoTracks.length) % videoTracks.length);
      setIsPlaying(true);
    }
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !activeTrack) return;
    onAddComment(activeTrack.id, commentText);
    setCommentText('');
    setTimeout(() => {
      commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  if (!activeTrack) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-6 space-y-2 bg-[#030712]">
        <Video size={40} className="text-slate-800 animate-pulse" />
        <p className="text-sm text-slate-500 font-medium">No vertical clips published yet</p>
      </div>
    );
  }

  const currentUserVote = userVotes[activeTrack.id] || null;

  return (
    <div className="flex-1 bg-black relative flex flex-col justify-between overflow-hidden">
      {/* BACKGROUND VIDEO ELEMENT */}
      <div className="absolute inset-0 w-full h-full cursor-pointer z-0" onClick={togglePlay}>
        <video
          ref={videoRef}
          src={activeTrack.mediaUrl}
          className="w-full h-full object-cover"
          loop
          playsInline
          muted={isMuted}
          autoPlay={isPlaying}
        />
        {/* Soft shadow gradients for overlays visibility */}
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/80 via-black/40 to-transparent pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-black/90 via-black/40 to-transparent pointer-events-none" />
      </div>

      {/* TOP HEADER CONTROLS (Mute / Platform details) */}
      <div className="relative z-10 flex items-center justify-between px-4.5 pt-4">
        <div className="flex bg-black/40 backdrop-blur-md px-3 py-1 rounded-full border border-white/10 items-center gap-1">
          <GraduationCap size={12} className="text-wave-cyan" />
          <span className="text-[10px] font-bold text-slate-200 font-display">{activeTrack.campus}</span>
        </div>

        {/* Mute and Navigation controllers */}
        <div className="flex items-center gap-2">
          {videoTracks.length > 1 && (
            <div className="flex bg-black/40 backdrop-blur-md rounded-full border border-white/10 p-0.5">
              <button
                onClick={handlePrevVideo}
                className="px-2 py-1 text-[9px] font-bold text-slate-300 hover:text-white"
              >
                PREV
              </button>
              <div className="w-px h-3.5 bg-white/10 self-center" />
              <button
                onClick={handleNextVideo}
                className="px-2 py-1 text-[9px] font-bold text-slate-300 hover:text-white"
              >
                NEXT
              </button>
            </div>
          )}

          <button
            onClick={() => setIsMuted(!isMuted)}
            className="w-8 h-8 rounded-full bg-black/40 backdrop-blur-md border border-white/10 flex items-center justify-center text-white"
          >
            {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} className="text-wave-cyan animate-pulse" />}
          </button>
        </div>
      </div>

      {/* PLAY OVERLAY INDICATOR (Fades in if paused) */}
      {!isPlaying && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
          <div className="w-16 h-16 rounded-full bg-black/50 backdrop-blur-md border border-white/20 flex items-center justify-center text-white">
            <Play size={26} className="translate-x-0.8 fill-white" />
          </div>
        </div>
      )}

      {/* RIGHT SIDEBAR ACTION RAILS */}
      <div className="absolute right-4.5 bottom-28 z-20 flex flex-col items-center gap-5.5 select-none">
        {/* Artist profile circle with Verification Badge */}
        <div className="relative">
          <img
            src={activeTrack.artistAvatar}
            alt={activeTrack.artistName}
            className="w-11 h-11 rounded-full object-cover border-2 border-white/90 shadow-lg"
          />
          {activeTrack.artistVerified && (
            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 bg-wave-cyan text-slate-950 font-black text-[7px] px-1 rounded-full border border-black shadow">
              ✓
            </span>
          )}
        </div>

        {/* Upvote controller */}
        <div className="flex flex-col items-center gap-1 text-center">
          <button
            onClick={() => onVote(activeTrack.id, 'up')}
            className={`w-11 h-11 rounded-full border flex items-center justify-center shadow-lg transition-all active:scale-90 ${
              currentUserVote === 'up'
                ? 'bg-emerald-500 border-emerald-400 text-white'
                : 'bg-black/40 backdrop-blur-md border-white/10 text-white hover:text-emerald-400'
            }`}
          >
            <ArrowUp size={18} className="fill-current" />
          </button>
          <span className="text-[10px] font-extrabold font-mono text-white drop-shadow-md">
            {activeTrack.votes}
          </span>
        </div>

        {/* Downvote controller */}
        <div className="flex flex-col items-center gap-1 text-center">
          <button
            onClick={() => onVote(activeTrack.id, 'down')}
            className={`w-11 h-11 rounded-full border flex items-center justify-center shadow-lg transition-all active:scale-90 ${
              currentUserVote === 'down'
                ? 'bg-wave-pink border-wave-pink text-white'
                : 'bg-black/40 backdrop-blur-md border-white/10 text-white hover:text-wave-pink'
            }`}
          >
            <ArrowDown size={18} className="fill-current" />
          </button>
        </div>

        {/* Comment button */}
        <div className="flex flex-col items-center gap-1 text-center">
          <button
            onClick={() => setShowComments(true)}
            className="w-11 h-11 rounded-full bg-black/40 backdrop-blur-md border border-white/10 flex items-center justify-center text-white shadow-lg transition hover:scale-105 active:scale-95"
          >
            <MessageSquare size={16} />
          </button>
          <span className="text-[10px] font-extrabold font-mono text-white drop-shadow-md">
            {activeTrack.comments.length}
          </span>
        </div>
      </div>

      {/* BOTTOM METADATA DETAILS PANEL */}
      <div className="relative z-10 px-4.5 pb-20 w-[78%] select-none">
        <h3 className="text-sm font-mono uppercase tracking-widest text-white flex items-center gap-1 drop-shadow-lg">
          @{activeTrack.artistHandle}
        </h3>
        <p className="text-lg font-serif italic text-white mt-1 leading-snug drop-shadow">
          {activeTrack.title}
        </p>
        <p className="text-[10px] text-slate-300 mt-1.5 leading-relaxed drop-shadow-sm font-medium">
          {activeTrack.description || 'Watch the full video showcase and support campus talent.'}
        </p>

        {/* Marquee Song Title ticker */}
        <div className="flex items-center gap-1.5 mt-3.5 bg-black/30 backdrop-blur-md border border-white/5 py-1 px-2.5 rounded-full w-fit max-w-full">
          <Music size={10} className="text-wave-cyan animate-pulse shrink-0" />
          <div className="overflow-hidden whitespace-nowrap text-[9px] font-mono font-bold text-wave-cyan tracking-tight">
            <span>{activeTrack.genre} • wave power {activeTrack.waveRating} ★</span>
          </div>
        </div>
      </div>

      {/* SLIDE-UP BOTTOM COMMENTS SHEET OVERLAY */}
      <AnimatePresence>
        {showComments && (
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 20 }}
            className="absolute bottom-0 left-0 right-0 h-[60%] bg-slate-950/98 border-t border-slate-900 rounded-t-[30px] z-30 flex flex-col justify-between"
          >
            {/* Sheet Title Bar */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-white/10">
              <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400">
                Comments ({activeTrack.comments.length})
              </span>
              <button
                onClick={() => setShowComments(false)}
                className="w-7 h-7 rounded-full bg-slate-900 flex items-center justify-center text-slate-400 hover:text-white"
              >
                <X size={14} />
              </button>
            </div>

            {/* Scrolling comment lists */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
              {activeTrack.comments.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-1">
                  <MessageSquare size={20} className="text-slate-800" />
                  <p className="text-[11px] text-slate-500 font-medium">No reviews yet. Share your rating thoughts!</p>
                </div>
              ) : (
                activeTrack.comments.map((comm) => (
                  <div key={comm.id} className="flex gap-2 items-start">
                    <img
                      src={comm.authorAvatar}
                      alt={comm.author}
                      className="w-6 h-6 rounded-full object-cover shrink-0 border border-slate-800"
                    />
                    <div className="bg-slate-900/60 border border-slate-850 rounded-2xl px-3 py-1.8 flex-1 min-w-0">
                      <div className="flex justify-between items-baseline">
                        <span className="text-[9px] font-bold text-slate-200">{comm.author}</span>
                        <span className="text-[7px] font-mono text-slate-500">
                          {new Date(comm.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-300 leading-normal mt-0.5 whitespace-pre-line">{comm.content}</p>
                    </div>
                  </div>
                ))
              )}
              <div ref={commentsEndRef} />
            </div>

            {/* Input Form Bar */}
            <form onSubmit={handleCommentSubmit} className="p-3 bg-slate-950 border-t border-slate-900/80 flex gap-2">
              <input
                type="text"
                required
                value={commentText}
                onChange={e => setCommentText(e.target.value)}
                placeholder={`Review as ${userProfileName}...`}
                className="flex-1 bg-slate-900 border border-slate-800 focus:border-wave-cyan/50 text-slate-100 rounded-xl px-3 py-2 text-[11px] outline-none transition-all"
              />
              <button
                type="submit"
                className="w-9 h-9 rounded-xl bg-wave-cyan text-slate-950 flex items-center justify-center font-bold shrink-0 transition hover:opacity-90"
              >
                <Send size={12} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
