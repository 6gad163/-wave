import { useState, useEffect, useRef } from 'react';
import { Compass, Film, Trophy, PlusCircle, User, MessageSquare, Flame, Bell, GraduationCap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Track, Artist, LeaderboardStats } from './types';

// Component Imports
import PhoneShell from './components/PhoneShell';
import ArtistFeed from './components/ArtistFeed';
import VideoPlayer from './components/VideoPlayer';
import Leaderboard from './components/Leaderboard';
import PublishForm from './components/PublishForm';
import UserProfile from './components/UserProfile';
import AudioPlayer from './components/AudioPlayer';

export default function App() {
  const [activeTab, setActiveTab] = useState<'discover' | 'videos' | 'leaderboard' | 'publish' | 'profile'>('discover');
  
  // Database State
  const [tracks, setTracks] = useState<Track[]>([]);
  const [artists, setArtists] = useState<Artist[]>([]);
  const [stats, setStats] = useState<LeaderboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  // User Local Session Identity
  const [userId, setUserId] = useState('');
  const [userProfileName, setUserProfileName] = useState('Vibe Student');
  const [userCampus, setUserCampus] = useState('Eden University');
  const [userVotes, setUserVotes] = useState<Record<string, 'up' | 'down' | null>>({});

  // Audio Player State
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentPlayingTrack, setCurrentPlayingTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playerExpanded, setPlayerExpanded] = useState(false);

  // Simulator Preference state
  const [platform, setPlatform] = useState<'ios' | 'android'>('ios');
  const [showShell, setShowShell] = useState(true);

  // Floating notification states
  const [notificationMsg, setNotificationMsg] = useState<string | null>(null);

  // Initialize Voter Fingerprint & Load data from server
  useEffect(() => {
    // 1. Setup local storage credentials
    let localId = localStorage.getItem('wave_user_id');
    if (!localId) {
      localId = `wave_user_${Math.random().toString(36).substring(2, 11)}`;
      localStorage.setItem('wave_user_id', localId);
    }
    setUserId(localId);

    const localName = localStorage.getItem('wave_user_name');
    if (localName) {
      setUserProfileName(localName);
    } else {
      const names = ['Sound_Explorer', 'Music_Major', 'Strobe_Seeker', 'Beat_Lover', 'Bass_Rider', 'Dorm_Producer'];
      const randomName = `${names[Math.floor(Math.random() * names.length)]}_${Math.floor(Math.random() * 90 + 10)}`;
      setUserProfileName(randomName);
      localStorage.setItem('wave_user_name', randomName);
    }

    const localCampus = localStorage.getItem('wave_user_campus');
    if (localCampus) {
      if (localCampus === 'Stanford University') {
        setUserCampus('Eden University');
        localStorage.setItem('wave_user_campus', 'Eden University');
      } else {
        setUserCampus(localCampus);
      }
    }

    // 2. Fetch dataset from APIs
    fetchData();
  }, []);

  // Save profile name/campus changes
  useEffect(() => {
    if (userId) {
      localStorage.setItem('wave_user_name', userProfileName);
    }
  }, [userProfileName]);

  useEffect(() => {
    if (userId) {
      localStorage.setItem('wave_user_campus', userCampus);
    }
  }, [userCampus]);

  // Synchronize votes on loaded tracks once userId is available
  useEffect(() => {
    if (userId && tracks.length > 0) {
      const votesMap: Record<string, 'up' | 'down' | null> = {};
      tracks.forEach((t) => {
        votesMap[t.id] = t.voters?.[userId] || null;
      });
      setUserVotes(votesMap);
    }
  }, [userId, tracks]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [tracksRes, artistsRes, statsRes] = await Promise.all([
        fetch('/api/tracks'),
        fetch('/api/artists'),
        fetch('/api/stats')
      ]);

      const tracksData = await tracksRes.json();
      const artistsData = await artistsRes.json();
      const statsData = await statsRes.json();

      setTracks(tracksData);
      setArtists(artistsData);
      setStats(statsData);
    } catch (err) {
      console.error('Failed to load full-stack details', err);
      showNotification('⚠️ Offline mode: Serving pre-seeded cached profiles');
    } finally {
      setLoading(false);
    }
  };

  // Trigger floating positive-feedback toast
  const showNotification = (msg: string) => {
    setNotificationMsg(msg);
    setTimeout(() => {
      setNotificationMsg(null);
    }, 4000);
  };

  // Play a specific track
  const handlePlayTrack = (track: Track) => {
    // Increment server play count asynchronously
    fetch(`/api/tracks/${track.id}/play`, { method: 'POST' }).catch(() => {});

    // Update track list playcount locally for snappy graphics
    setTracks(prev => prev.map(t => t.id === track.id ? { ...t, playCount: (t.playCount || 0) + 1 } : t));

    setCurrentPlayingTrack(track);
    setIsPlaying(true);
    setCurrentTime(0);

    // If a video clip is active, pause it in favor of music, or vice versa
    if (activeTab === 'videos') {
      setActiveTab('discover');
    }

    showNotification(`🎵 Loaded: "${track.title}" by ${track.artistName}`);
  };

  // Handle Play/Pause mechanics
  const handlePlayPause = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  // Scrubbing Timeline
  const handleSeek = (seconds: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = seconds;
      setCurrentTime(seconds);
    }
  };

  // Next/Prev track loop
  const handleNextTrack = () => {
    const musicTracks = tracks.filter(t => t.mediaType === 'music' || t.mediaType === 'mixtape');
    if (musicTracks.length === 0) return;
    
    const currentIndex = musicTracks.findIndex(t => t.id === currentPlayingTrack?.id);
    const nextIndex = (currentIndex + 1) % musicTracks.length;
    handlePlayTrack(musicTracks[nextIndex]);
  };

  const handlePrevTrack = () => {
    const musicTracks = tracks.filter(t => t.mediaType === 'music' || t.mediaType === 'mixtape');
    if (musicTracks.length === 0) return;

    const currentIndex = musicTracks.findIndex(t => t.id === currentPlayingTrack?.id);
    const prevIndex = (currentIndex - 1 + musicTracks.length) % musicTracks.length;
    handlePlayTrack(musicTracks[prevIndex]);
  };

  // Register UP/DOWN rating votes
  const handleVote = async (trackId: string, voteType: 'up' | 'down') => {
    if (!userId) return;

    const currentVote = userVotes[trackId];
    let resolvedVoteType: 'up' | 'down' | 'remove' = voteType;

    // Toggle vote logic
    if (currentVote === voteType) {
      resolvedVoteType = 'remove';
    }

    try {
      // Optimistic Local State Update for snappy feels
      setTracks((prevTracks) =>
        prevTracks.map((t) => {
          if (t.id === trackId) {
            const updatedVoters = { ...t.voters };
            if (resolvedVoteType === 'remove') {
              delete updatedVoters[userId];
            } else {
              updatedVoters[userId] = resolvedVoteType;
            }

            // Recalculate votes
            let score = 0;
            Object.values(updatedVoters).forEach((v) => {
              if (v === 'up') score++;
              if (v === 'down') score--;
            });

            // Recalculate star rating
            const votesList = Object.values(updatedVoters);
            const upVotes = votesList.filter(v => v === 'up').length;
            const ratio = votesList.length > 0 ? upVotes / votesList.length : 0.5;
            const waveRating = parseFloat((3.0 + ratio * 2.0).toFixed(1));

            return { ...t, voters: updatedVoters, votes: score, waveRating };
          }
          return t;
        })
      );

      // Update current playing track metadata if playing
      if (currentPlayingTrack && currentPlayingTrack.id === trackId) {
        setCurrentPlayingTrack(prev => {
          if (!prev) return null;
          const updatedVoters = { ...prev.voters };
          if (resolvedVoteType === 'remove') {
            delete updatedVoters[userId];
          } else {
            updatedVoters[userId] = resolvedVoteType;
          }

          let score = 0;
          Object.values(updatedVoters).forEach((v) => {
            if (v === 'up') score++;
            if (v === 'down') score--;
          });

          const votesList = Object.values(updatedVoters);
          const upVotes = votesList.filter(v => v === 'up').length;
          const ratio = votesList.length > 0 ? upVotes / votesList.length : 0.5;
          const waveRating = parseFloat((3.0 + ratio * 2.0).toFixed(1));

          return { ...prev, voters: updatedVoters, votes: score, waveRating };
        });
      }

      // Update user vote registration state
      setUserVotes((prev) => ({
        ...prev,
        [trackId]: resolvedVoteType === 'remove' ? null : resolvedVoteType
      }));

      // Fire actual API request to database
      const response = await fetch(`/api/tracks/${trackId}/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ voterId: userId, voteType: resolvedVoteType })
      });

      if (!response.ok) {
        throw new Error("Failed to register vote");
      }

      // Refresh Stats for Battle rankings
      const statsRes = await fetch('/api/stats');
      const statsData = await statsRes.json();
      setStats(statsData);

      if (resolvedVoteType === 'remove') {
        showNotification("🗳️ Removed your voting rating");
      } else {
        showNotification(resolvedVoteType === 'up' ? "🔥 Gained +1 Wave Power!" : "❄️ Voted Down");
      }
    } catch (err) {
      console.error(err);
      showNotification("❌ Vote sync failed");
    }
  };

  // Submit Comments
  const handleAddComment = async (trackId: string, text: string) => {
    try {
      const response = await fetch(`/api/tracks/${trackId}/comment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          author: userProfileName,
          authorAvatar: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80`,
          content: text
        })
      });

      if (!response.ok) {
        throw new Error("Failed to comment");
      }

      const newComment = await response.json();

      // Update state locally for snappy reactions
      setTracks((prev) =>
        prev.map((t) => {
          if (t.id === trackId) {
            return { ...t, comments: [...t.comments, newComment] };
          }
          return t;
        })
      );

      if (currentPlayingTrack && currentPlayingTrack.id === trackId) {
        setCurrentPlayingTrack((prev) => {
          if (!prev) return null;
          return { ...prev, comments: [...prev.comments, newComment] };
        });
      }

      showNotification("💬 Comment submitted!");
    } catch (err) {
      console.error(err);
      showNotification("❌ Comment submission failed");
    }
  };

  // Handle HTML5 Audio status sync
  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(() => {
          setIsPlaying(false);
        });
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentPlayingTrack]);

  return (
    <PhoneShell
      platform={platform}
      setPlatform={setPlatform}
      showShell={showShell}
      setShowShell={setShowShell}
    >
      {/* Dynamic Hidden Audio Player Element */}
      {currentPlayingTrack && (
        <audio
          ref={audioRef}
          src={currentPlayingTrack.mediaUrl}
          onTimeUpdate={() => audioRef.current && setCurrentTime(audioRef.current.currentTime)}
          onLoadedMetadata={() => audioRef.current && setDuration(audioRef.current.duration)}
          onEnded={handleNextTrack}
        />
      )}

      {/* MOBILE HEADER BAR */}
      <div className="flex items-center justify-between px-5.5 pt-4 pb-2 border-b border-slate-900/60 select-none bg-slate-950/20 shrink-0">
        <h1 className="text-xl font-black font-display tracking-tight text-white flex items-center gap-1">
          <span className="bg-gradient-to-r from-wave-pink via-wave-purple to-wave-cyan bg-clip-text text-transparent">$wave</span>
          <span className="w-1.5 h-1.5 rounded-full bg-wave-pink inline-block" />
        </h1>
        
        {/* Active Campus Badge */}
        <div className="flex items-center gap-1.5 bg-slate-900/80 px-2.8 py-1 rounded-full border border-slate-850">
          <GraduationCap size={11} className="text-wave-cyan shrink-0 animate-pulse" />
          <span className="text-[9px] font-bold text-slate-300 font-mono tracking-tighter truncate max-w-[85px]">
            {userCampus.split(' ')[0]}
          </span>
        </div>
      </div>

      {/* FLOATING SUCCESS TOAST NOTIFICATION */}
      <AnimatePresence>
        {notificationMsg && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="absolute bottom-26 left-5 right-5 bg-slate-950/95 border border-slate-900/80 p-3 rounded-xl shadow-2xl z-45 flex items-center gap-2"
          >
            <div className="w-6.5 h-6.5 rounded-full bg-wave-pink/15 flex items-center justify-center shrink-0 text-wave-pink">
              <Bell size={12} />
            </div>
            <p className="text-[10px] text-slate-200 font-semibold truncate leading-none">{notificationMsg}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* TAB CONTENT CONDITIONAL RENDERING */}
      {loading ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center space-y-3 bg-[#030712]">
          <div className="w-10 h-10 rounded-full border-3 border-wave-pink/30 border-t-wave-pink animate-spin" />
          <p className="text-xs text-slate-500 font-semibold tracking-wide uppercase font-display">Surfing Campus Antennas...</p>
        </div>
      ) : (
        <AnimatePresence mode="wait">
          {activeTab === 'discover' && (
            <motion.div
              key="discover-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex-1 flex flex-col overflow-hidden"
            >
              <ArtistFeed
                tracks={tracks}
                artists={artists}
                onPlayTrack={handlePlayTrack}
                onNavigateToTab={(tab) => {
                  setActiveTab(tab);
                  // Pause minimized players if swiping to video feed
                  if (tab === 'videos') setIsPlaying(false);
                }}
                onVote={handleVote}
                userVotes={userVotes}
                currentPlayingId={currentPlayingTrack?.id}
              />
            </motion.div>
          )}

          {activeTab === 'videos' && (
            <motion.div
              key="videos-tab"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col overflow-hidden"
            >
              <VideoPlayer
                tracks={tracks}
                onVote={handleVote}
                userVotes={userVotes}
                onAddComment={handleAddComment}
                userProfileName={userProfileName}
              />
            </motion.div>
          )}

          {activeTab === 'leaderboard' && (
            <motion.div
              key="leaderboard-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex-1 flex flex-col overflow-hidden"
            >
              <Leaderboard
                tracks={tracks}
                stats={stats}
                onPlayTrack={handlePlayTrack}
                currentPlayingId={currentPlayingTrack?.id}
              />
            </motion.div>
          )}

          {activeTab === 'publish' && (
            <motion.div
              key="publish-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex-1 flex flex-col overflow-hidden"
            >
              <PublishForm
                artists={artists}
                onArtistCreated={(newArtist) => {
                  setArtists(prev => [...prev, newArtist]);
                  fetchData();
                }}
                onTrackCreated={(newTrack) => {
                  setTracks(prev => [...prev, newTrack]);
                  fetchData();
                  setActiveTab('discover');
                }}
                onShowNotification={showNotification}
              />
            </motion.div>
          )}

          {activeTab === 'profile' && (
            <motion.div
              key="profile-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex-1 flex flex-col overflow-hidden"
            >
              <UserProfile
                userProfileName={userProfileName}
                setUserProfileName={setUserProfileName}
                userCampus={userCampus}
                setUserCampus={setUserCampus}
                tracks={tracks}
                artists={artists}
                userVotes={userVotes}
                onPlayTrack={handlePlayTrack}
                platform={platform}
                setPlatform={setPlatform}
                showShell={showShell}
                setShowShell={setShowShell}
                onShowNotification={showNotification}
              />
            </motion.div>
          )}
        </AnimatePresence>
      )}

      {/* AUDIO PLAYER HUD (Collapsed Mini or Slide Expanded) */}
      {currentPlayingTrack && (
        <AudioPlayer
          track={currentPlayingTrack}
          isPlaying={isPlaying}
          duration={duration}
          currentTime={currentTime}
          onPlayPause={handlePlayPause}
          onSeek={handleSeek}
          onNext={handleNextTrack}
          onPrev={handlePrevTrack}
          onVote={handleVote}
          userVote={userVotes[currentPlayingTrack.id] || null}
          onAddComment={handleAddComment}
          isExpanded={playerExpanded}
          setIsExpanded={setPlayerExpanded}
          userProfileName={userProfileName}
        />
      )}

      {/* BOTTOM NAVIGATION TABS BAR */}
      <div className="absolute bottom-0 left-0 right-0 h-16 bg-slate-950/95 backdrop-blur-md border-t border-slate-900/60 flex items-center justify-around px-2 z-40 select-none">
        <button
          onClick={() => setActiveTab('discover')}
          className={`flex flex-col items-center gap-1 py-1.5 px-3 rounded-xl transition ${
            activeTab === 'discover' ? 'text-wave-pink scale-105' : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          <Compass size={18} />
          <span className="text-[9px] font-bold font-display uppercase tracking-wider">Discover</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('videos');
            setIsPlaying(false); // Pause audio if entering clip reels
          }}
          className={`flex flex-col items-center gap-1 py-1.5 px-3 rounded-xl transition ${
            activeTab === 'videos' ? 'text-wave-cyan scale-105' : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          <Film size={18} />
          <span className="text-[9px] font-bold font-display uppercase tracking-wider">Clips</span>
        </button>

        <button
          onClick={() => setActiveTab('leaderboard')}
          className={`flex flex-col items-center gap-1 py-1.5 px-3 rounded-xl transition ${
            activeTab === 'leaderboard' ? 'text-wave-purple scale-105' : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          <Trophy size={18} />
          <span className="text-[9px] font-bold font-display uppercase tracking-wider">Battle</span>
        </button>

        <button
          onClick={() => setActiveTab('publish')}
          className={`flex flex-col items-center gap-1 py-1.5 px-3 rounded-xl transition ${
            activeTab === 'publish' ? 'text-wave-pink scale-105' : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          <PlusCircle size={18} />
          <span className="text-[9px] font-bold font-display uppercase tracking-wider">Launch</span>
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`flex flex-col items-center gap-1 py-1.5 px-3 rounded-xl transition ${
            activeTab === 'profile' ? 'text-slate-100 scale-105' : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          <User size={18} />
          <span className="text-[9px] font-bold font-display uppercase tracking-wider">Me</span>
        </button>
      </div>
    </PhoneShell>
  );
}
