import { useState } from 'react';
import { User, GraduationCap, Star, ArrowUp, Plus, ShieldCheck, Smartphone, Check, Award } from 'lucide-react';
import { Track, Artist } from '../types';
import { motion } from 'motion/react';

interface UserProfileProps {
  userProfileName: string;
  setUserProfileName: (n: string) => void;
  userCampus: string;
  setUserCampus: (c: string) => void;
  tracks: Track[];
  artists: Artist[];
  userVotes: Record<string, 'up' | 'down' | null>;
  onPlayTrack: (track: Track) => void;
  platform: 'ios' | 'android';
  setPlatform: (p: 'ios' | 'android') => void;
  showShell: boolean;
  setShowShell: (s: boolean) => void;
  onShowNotification: (msg: string) => void;
}

export default function UserProfile({
  userProfileName,
  setUserProfileName,
  userCampus,
  setUserCampus,
  tracks,
  artists,
  userVotes,
  onPlayTrack,
  platform,
  setPlatform,
  showShell,
  setShowShell,
  onShowNotification
}: UserProfileProps) {
  const [editing, setEditing] = useState(false);
  const [tempName, setTempName] = useState(userProfileName);

  const campuses = [
    'Eden University',
    'Stanford University',
    'UC Berkeley',
    'USC',
    'NYU',
    'UCLA',
    'Harvard University',
    'MIT',
    'UT Austin'
  ];

  const handleSaveName = () => {
    if (!tempName.trim()) {
      onShowNotification("⚠️ Name cannot be empty.");
      return;
    }
    setUserProfileName(tempName);
    setEditing(false);
    onShowNotification(`👤 Profile name updated to "${tempName}"`);
  };

  // Find tracks this user has voted UP on
  const upvotedTracks = tracks.filter(t => userVotes[t.id] === 'up');

  // Find if this user is a registered creator (e.g., handles in local storage or simulated)
  const isCreator = artists.some(a => a.name.toLowerCase() === userProfileName.toLowerCase());
  const creatorProfile = artists.find(a => a.name.toLowerCase() === userProfileName.toLowerCase());

  // Tracks uploaded by this user (if registered as artist)
  const userUploads = creatorProfile 
    ? tracks.filter(t => t.artistId === creatorProfile.id)
    : [];

  return (
    <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5 pb-24 select-none">
      {/* 1. HERO PROFILE CARD */}
      <div className="bg-white/5 p-5 rounded-3xl border border-white/10 shadow-xl relative overflow-hidden">
        {/* Ambient background blur circles */}
        <div className="absolute -top-12 -right-12 w-28 h-28 rounded-full bg-wave-pink/10 blur-xl pointer-events-none" />
        <div className="absolute -bottom-12 -left-12 w-28 h-28 rounded-full bg-wave-purple/10 blur-xl pointer-events-none" />

        <div className="flex items-center gap-4 relative z-10">
          {/* User initials / placeholder avatar */}
          <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-wave-pink via-wave-purple to-wave-cyan flex items-center justify-center font-mono font-black text-white text-lg border-2 border-white/20 shadow-md">
            {userProfileName.substring(0, 2).toUpperCase()}
          </div>

          <div className="flex-1 space-y-1">
            <div className="flex items-center gap-2">
              {editing ? (
                <div className="flex gap-1.5 items-center w-full">
                  <input
                    type="text"
                    value={tempName}
                    onChange={e => setTempName(e.target.value)}
                    className="bg-slate-950 border border-white/10 text-slate-100 rounded px-2 py-0.8 text-xs outline-none focus:border-wave-pink/50 flex-1 min-w-0 font-medium"
                    autoFocus
                  />
                  <button
                    onClick={handleSaveName}
                    className="w-6 h-6 bg-wave-pink rounded flex items-center justify-center text-white text-[10px] font-bold shrink-0"
                  >
                    ✓
                  </button>
                </div>
              ) : (
                <>
                  <h3 className="text-lg font-serif italic text-white truncate">{userProfileName}</h3>
                  <button
                    onClick={() => { setTempName(userProfileName); setEditing(true); }}
                    className="text-[9px] text-wave-pink font-semibold uppercase hover:underline"
                  >
                    Edit
                  </button>
                </>
              )}
            </div>

            <p className="text-[10px] text-slate-400 flex items-center gap-1 font-mono uppercase tracking-tight">
              <GraduationCap size={12} className="text-wave-cyan" />
              {userCampus}
            </p>

            <div className="flex items-center gap-1.5 pt-1.5">
              <span className="text-[9px] bg-white/5 text-slate-400 font-mono px-2 py-0.5 rounded-full border border-white/10">
                STUDENT
              </span>
              {isCreator && (
                <span className="text-[9px] bg-wave-pink/15 text-wave-pink font-mono px-2 py-0.5 rounded-full border border-wave-pink/20 flex items-center gap-0.5 animate-pulse">
                  <Award size={9} /> CREATOR
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 2. CAMPUS PREFERENCE ADJUSTMENT */}
      <div className="space-y-1.5">
        <label className="text-[9px] font-mono uppercase tracking-widest text-slate-400 px-0.5">
          Select Your College Affiliation
        </label>
        <select
          value={userCampus}
          onChange={e => {
            setUserCampus(e.target.value);
            onShowNotification(`🎓 College changed to ${e.target.value}. Your upvotes now support ${e.target.value}!`);
          }}
          className="w-full bg-white/5 border border-white/10 focus:border-wave-pink/50 text-slate-200 rounded-xl px-3 py-2.8 text-xs outline-none transition-all cursor-pointer"
        >
          {campuses.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <p className="text-[9px] text-slate-500 px-0.5 leading-normal">
          Change your campus affiliation to redirect your "Wave Power" points on the global Battle rankings!
        </p>
      </div>

      {/* 3. SIMULATOR ENVIRONMENT PREFERENCE */}
      <div className="space-y-2 bg-white/5 p-4 rounded-2xl border border-white/10">
        <h4 className="text-xs font-mono uppercase tracking-widest text-slate-300 flex items-center gap-1">
          <Smartphone size={12} className="text-wave-purple" /> Device Settings
        </h4>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => {
              setPlatform(platform === 'ios' ? 'android' : 'ios');
              onShowNotification(`📱 Platform set to ${platform === 'ios' ? 'Android' : 'iOS'}`);
            }}
            className="flex items-center justify-between px-3 py-2 bg-white/5 rounded-xl border border-white/10 text-[9px] font-mono text-slate-300 transition hover:bg-white/[0.08]"
          >
            <span>OS PRESET</span>
            <span className="text-wave-pink font-mono uppercase">{platform}</span>
          </button>
          <button
            onClick={() => {
              setShowShell(!showShell);
              onShowNotification(showShell ? "🖥️ Switched to Full Screen view" : "📱 Switched to Device Frame view");
            }}
            className="flex items-center justify-between px-3 py-2 bg-white/5 rounded-xl border border-white/10 text-[9px] font-mono text-slate-300 transition hover:bg-white/[0.08]"
          >
            <span>FRAME</span>
            <span className="text-wave-purple font-mono uppercase">{showShell ? 'ON' : 'OFF'}</span>
          </button>
        </div>
      </div>

      {/* 4. HISTORICAL VOTE LEDGER */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-mono tracking-widest uppercase text-slate-400">
          Your Upvoted Wave ({upvotedTracks.length})
        </h3>

        {upvotedTracks.length === 0 ? (
          <div className="text-center py-8 bg-white/5 rounded-2xl border border-white/10">
            <p className="text-xs text-slate-500 font-semibold font-mono">You haven't upvoted any tracks yet</p>
            <p className="text-[9px] text-slate-600 mt-0.5 font-mono">Discover student tracks to spark rating points!</p>
          </div>
        ) : (
          <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
            {upvotedTracks.map(track => (
              <div
                key={track.id}
                onClick={() => onPlayTrack(track)}
                className="flex items-center justify-between p-2.5 bg-white/5 hover:bg-white/[0.08] rounded-xl border border-white/10 transition-all cursor-pointer"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <img src={track.coverUrl} alt={track.title} className="w-8 h-8 rounded object-cover shrink-0 grayscale hover:grayscale-0 transition-all" />
                  <div className="min-w-0">
                    <h4 className="text-[11px] font-serif italic text-white truncate">{track.title}</h4>
                    <p className="text-[9px] text-slate-400 truncate mt-0.5">by {track.artistName}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-[9px] text-emerald-400 font-bold font-mono bg-white/5 px-2 py-0.5 rounded-full border border-white/10">
                  <ArrowUp size={10} /> Upvoted
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 5. CREATOR UPLOADS STATUS (IF APPLICABLE) */}
      {isCreator && (
        <div className="space-y-2.5">
          <h3 className="text-xs font-mono tracking-widest uppercase text-slate-400 flex items-center gap-1">
            <ShieldCheck size={13} className="text-wave-cyan" /> Your Published Catalog ({userUploads.length})
          </h3>

          {userUploads.length === 0 ? (
            <div className="text-center py-8 bg-white/5 rounded-2xl border border-white/10">
              <p className="text-xs text-slate-500 font-semibold font-mono">No uploads on this profile yet</p>
              <p className="text-[9px] text-slate-600 mt-0.5 font-mono">Head to Launch tab to upload your music/videos!</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
              {userUploads.map(track => (
                <div
                  key={track.id}
                  onClick={() => onPlayTrack(track)}
                  className="flex items-center justify-between p-2.5 bg-white/5 hover:bg-white/[0.08] rounded-xl border border-white/10 transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <img src={track.coverUrl} alt={track.title} className="w-8 h-8 rounded object-cover shrink-0 grayscale hover:grayscale-0 transition-all" />
                    <div className="min-w-0">
                      <h4 className="text-[11px] font-serif italic text-white truncate">{track.title}</h4>
                      <p className="text-[9px] text-slate-400 truncate mt-0.5">{track.playCount || 0} plays • {track.genre}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-[9px] text-wave-cyan font-bold font-mono bg-white/5 px-2 py-0.5 rounded-full border border-white/10">
                    ⭐ {track.waveRating}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
