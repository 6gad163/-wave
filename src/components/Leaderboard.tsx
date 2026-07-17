import { useEffect, useState } from 'react';
import { Trophy, Award, Music, Flame, GraduationCap, ArrowUp, Star, BarChart2 } from 'lucide-react';
import { Track, LeaderboardStats } from '../types';
import { motion } from 'motion/react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';

interface LeaderboardProps {
  tracks: Track[];
  stats: LeaderboardStats | null;
  onPlayTrack: (track: Track) => void;
  currentPlayingId?: string;
}

export default function Leaderboard({
  tracks,
  stats,
  onPlayTrack,
  currentPlayingId
}: LeaderboardProps) {
  const [activeTab, setActiveTab] = useState<'tracks' | 'campuses'>('tracks');

  // Sort tracks by vote count and wave rating
  const sortedTracks = [...tracks].sort((a, b) => b.votes - a.votes || b.waveRating - a.waveRating);

  // Compute genre distribution for the Recharts visualization
  const genreData = Object.entries(
    tracks.reduce((acc, track) => {
      const g = track.genre || 'Other';
      acc[g] = (acc[g] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({
    name,
    value
  })).sort((a, b) => b.value - a.value);

  return (
    <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5 pb-24">
      {/* Header section with brand accent */}
      <div className="text-center py-2">
        <div className="inline-flex items-center gap-1.5 bg-wave-pink/10 px-3 py-1 rounded-full border border-wave-pink/20 mb-2">
          <Trophy size={14} className="text-wave-pink animate-pulse" />
          <span className="text-[10px] font-mono uppercase tracking-widest text-wave-pink">Campus Battle</span>
        </div>
        <h2 className="text-3xl font-serif italic text-white leading-tight">
          The $wave Leaderboards
        </h2>
        <p className="text-xs text-slate-400 mt-1 max-w-[280px] mx-auto">
          Weekly rankings based on real, community-driven upvotes.
        </p>
      </div>

      {/* Tabs for Tracks vs Campuses */}
      <div className="flex bg-white/5 p-1 rounded-xl border border-white/10">
        <button
          onClick={() => setActiveTab('tracks')}
          className={`flex-1 py-2.5 rounded-lg text-xs font-mono uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-1.5 focus:outline-none ${
            activeTab === 'tracks'
              ? 'bg-gradient-to-r from-wave-pink to-wave-purple text-white shadow-md'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Music size={13} /> Top Tracks
        </button>
        <button
          onClick={() => setActiveTab('campuses')}
          className={`flex-1 py-2.5 rounded-lg text-xs font-mono uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-1.5 focus:outline-none ${
            activeTab === 'campuses'
              ? 'bg-gradient-to-r from-wave-purple to-wave-cyan text-white shadow-md'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <GraduationCap size={14} /> Campus Clash
        </button>
      </div>

      {/* RENDER TAB CONTENTS */}
      {activeTab === 'tracks' ? (
        <div className="space-y-3">
          {sortedTracks.length === 0 ? (
            <div className="text-center py-12 bg-slate-950/40 rounded-2xl border border-slate-900">
              <p className="text-sm text-slate-500 font-medium">No tracks uploaded yet</p>
            </div>
          ) : (
            sortedTracks.slice(0, 10).map((track, index) => {
              const isFirst = index === 0;
              const isSecond = index === 1;
              const isThird = index === 2;
              const isPlaying = currentPlayingId === track.id;

              return (
                <motion.div
                  key={track.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`relative flex items-center gap-3 bg-white/5 hover:bg-white/[0.08] p-3 rounded-2xl border transition-all duration-300 cursor-pointer ${
                    isPlaying
                      ? 'border-wave-pink/60 bg-wave-pink/5 shadow-[0_0_15px_rgba(59,130,246,0.15)]'
                      : 'border-white/10'
                  }`}
                  onClick={() => onPlayTrack(track)}
                >
                  {/* Rank badge */}
                  <div className="flex items-center justify-center w-6.5 text-center">
                    {isFirst ? (
                      <span className="text-2xl">🥇</span>
                    ) : isSecond ? (
                      <span className="text-2xl">🥈</span>
                    ) : isThird ? (
                      <span className="text-2xl">🥉</span>
                    ) : (
                      <span className="text-xs font-bold font-mono text-slate-500">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                    )}
                  </div>

                  {/* Artwork */}
                  <div className="relative w-11 h-11 rounded-lg overflow-hidden shrink-0 border border-white/10">
                    <img
                      src={track.coverUrl}
                      alt={track.title}
                      className="w-full h-full object-cover grayscale-[30%] hover:grayscale-0 transition-all"
                    />
                    {isPlaying && (
                      <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                        <div className="flex gap-0.5 items-end h-3">
                          <span className="w-0.5 bg-wave-pink animate-bounce-bar" style={{ animationDelay: '0.1s' }} />
                          <span className="w-0.5 bg-wave-pink animate-bounce-bar" style={{ animationDelay: '0.3s' }} />
                          <span className="w-0.5 bg-wave-pink animate-bounce-bar" style={{ animationDelay: '0.5s' }} />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Info details */}
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-serif italic text-white truncate flex items-center gap-1.5">
                      {track.title}
                      {track.mediaType === 'video' && (
                        <span className="px-1.5 py-0.2 text-[7px] font-mono tracking-widest bg-white/10 text-wave-cyan border border-white/10 rounded-full">
                          CLIP
                        </span>
                      )}
                    </h4>
                    <p className="text-[10px] text-slate-400 mt-0.5 truncate">
                      by <span className="font-semibold text-slate-300">{track.artistName}</span>
                    </p>
                    <p className="text-[9px] text-slate-400 font-mono uppercase tracking-tight flex items-center gap-0.5 mt-0.5">
                      <GraduationCap size={10} className="shrink-0 text-wave-pink/60" />
                      {track.campus}
                    </p>
                  </div>

                  {/* Rating / Votes */}
                  <div className="text-right shrink-0 flex flex-col items-end gap-0.5 justify-center">
                    <div className="flex items-center gap-1 bg-white/5 px-2 py-0.8 rounded-full border border-white/10">
                      <ArrowUp size={10} className="text-emerald-400 shrink-0" />
                      <span className="text-[10px] font-bold font-mono text-emerald-400">{track.votes}</span>
                    </div>
                    <div className="flex items-center gap-0.5 text-slate-400">
                      <Star size={9} className="text-amber-400 fill-amber-400 shrink-0" />
                      <span className="text-[9px] font-mono font-semibold">{track.waveRating}</span>
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      ) : (
        /* CAMPUS CLASH VOTE BATTLE */
        <div className="space-y-4">
          <div className="bg-emerald-500/5 border border-emerald-500/20 p-4 rounded-2xl">
            <h3 className="text-sm font-serif italic text-emerald-400 flex items-center gap-1">
              <Flame size={12} className="text-emerald-400" /> Battle of the Bands
            </h3>
            <p className="text-[11px] text-slate-300 leading-relaxed mt-1">
              Every upvote on a track increases their campus score! Get your classmates to sign up and upload music to climb the rankings.
            </p>
          </div>

          <div className="space-y-3.5">
            {!stats || !stats.campusRanking || stats.campusRanking.length === 0 ? (
              <div className="text-center py-12 bg-slate-950/40 rounded-2xl border border-white/10">
                <p className="text-sm text-slate-500 font-medium">No active campuses. Start the spark!</p>
              </div>
            ) : (
              stats.campusRanking.map((rank, index) => {
                const maxScore = stats.campusRanking[0]?.score || 1;
                const percentage = Math.max(12, (rank.score / maxScore) * 100);
                const isWinner = index === 0;

                return (
                  <motion.div
                    key={rank.campus}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.08 }}
                    className="space-y-1"
                  >
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-slate-200 font-mono flex items-center gap-1.5 uppercase tracking-tight">
                        <span className={`w-5 h-5 rounded-full flex items-center justify-center font-mono text-[10px] text-white font-bold shrink-0 ${
                          isWinner ? 'bg-emerald-500' : index === 1 ? 'bg-blue-600' : index === 2 ? 'bg-blue-800' : 'bg-white/10'
                        }`}>
                          {index + 1}
                        </span>
                        {rank.campus}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-slate-400 font-mono">
                          {rank.count} {rank.count === 1 ? 'upload' : 'uploads'}
                        </span>
                        <span className="font-bold text-emerald-400 font-mono tracking-tighter">{rank.score} PTS</span>
                      </div>
                    </div>

                    {/* Styled progress bar */}
                    <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/10">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${percentage}%` }}
                        transition={{ duration: 1, ease: 'easeOut' }}
                        className={`h-full rounded-full bg-gradient-to-r ${
                          isWinner 
                            ? 'from-wave-pink via-wave-purple to-wave-cyan' 
                            : 'from-wave-purple to-wave-cyan'
                        }`}
                      />
                    </div>
                  </motion.div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* GENRE TRENDS VISUALIZATION */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-4">
        <div className="flex items-center gap-2">
          <BarChart2 size={16} className="text-wave-pink" />
          <h3 className="text-sm font-serif italic text-white">Genre Trends</h3>
        </div>
        <p className="text-[11px] text-slate-400">
          Real-time distribution of student tracks and clips uploaded to $wave.
        </p>

        {genreData.length === 0 ? (
          <div className="text-center py-8 text-slate-500 text-xs font-mono">
            No track data available to analyze
          </div>
        ) : (
          <div className="h-52 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={genreData} layout="vertical" margin={{ top: 0, right: 10, left: -25, bottom: 0 }}>
                <XAxis type="number" hide />
                <YAxis
                  dataKey="name"
                  type="category"
                  stroke="#94a3b8"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  width={100}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(255, 255, 255, 0.04)' }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-[#0a0a0b]/95 backdrop-blur-md border border-white/10 px-2.5 py-1.5 rounded-lg shadow-xl text-[10px] font-mono">
                          <p className="text-slate-300 uppercase tracking-wider">{payload[0].name}</p>
                          <p className="text-wave-pink font-bold mt-0.5">{payload[0].value} {payload[0].value === 1 ? 'Track' : 'Tracks'}</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={10}>
                  {genreData.map((entry, index) => {
                    const colors: Record<string, string> = {
                      'Electronic': '#ff2a5f',
                      'Hip-Hop': '#a855f7',
                      'Pop': '#06b6d4',
                      'Lo-Fi': '#f59e0b',
                      'Acoustic / Indie': '#10b981',
                      'Dance': '#ec4899',
                      'Rock': '#3b82f6',
                      'Other': '#64748b'
                    };
                    const color = colors[entry.name] || '#8b5cf6';
                    return <Cell key={`cell-${index}`} fill={color} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
