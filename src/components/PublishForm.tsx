import React, { useState, useRef } from 'react';
import { Sparkles, Music, Video, User, Plus, CheckCircle, Upload, Globe, Film, ChevronRight } from 'lucide-react';
import { Artist, Track } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface PublishFormProps {
  artists: Artist[];
  onArtistCreated: (artist: Artist) => void;
  onTrackCreated: (track: Track) => void;
  onShowNotification: (msg: string) => void;
}

export default function PublishForm({
  artists,
  onArtistCreated,
  onTrackCreated,
  onShowNotification
}: PublishFormProps) {
  const [activeForm, setActiveForm] = useState<'upload' | 'artist'>('upload');
  
  // Artist form state
  const [artistName, setArtistName] = useState('');
  const [artistHandle, setArtistHandle] = useState('');
  const [artistCampus, setArtistCampus] = useState('Eden University');
  const [artistBio, setArtistBio] = useState('');
  const [artistAvatar, setArtistAvatar] = useState('');
  const [artistIg, setArtistIg] = useState('');
  const [artistSc, setArtistSc] = useState('');
  const [submittingArtist, setSubmittingArtist] = useState(false);

  // Track form state
  const [selectedArtistId, setSelectedArtistId] = useState('');
  const [trackTitle, setTrackTitle] = useState('');
  const [trackDesc, setTrackDesc] = useState('');
  const [mediaType, setMediaType] = useState<'music' | 'video' | 'mixtape'>('music');
  const [mediaSource, setMediaSource] = useState<'upload' | 'link'>('upload');
  const [externalUrl, setExternalUrl] = useState('');
  const [genre, setGenre] = useState('Electronic');
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [fileBase64, setFileBase64] = useState<string>('');
  const [submittingTrack, setSubmittingTrack] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const genres = ['Electronic', 'Hip-Hop', 'Acoustic / Indie', 'Pop', 'Dance', 'Lo-Fi', 'Rock', 'Other'];
  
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

  const defaultAvatars = [
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', // Female neon DJ
    'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150', // Male cool cap
    'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150', // Female guitar
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', // Male headphones
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150'  // Female smiling neon
  ];

  // Helper: Read file as Base64
  const handleFileChange = (file: File) => {
    if (!file) return;
    setUploadFile(file);
    
    // Check size limit (limit to 12MB for clean base64 payload over http post in dev environment)
    if (file.size > 12 * 1024 * 1024) {
      onShowNotification("⚠️ File is too large! Please limit uploads to 12MB.");
      setUploadFile(null);
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setFileBase64(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  // Submit Artist Profile
  const handleSubmitArtist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!artistName || !artistHandle || !artistCampus) {
      onShowNotification("⚠️ Please fill in all required artist fields.");
      return;
    }

    setSubmittingArtist(true);
    try {
      const response = await fetch('/api/artists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: artistName,
          handle: artistHandle,
          campus: artistCampus,
          bio: artistBio,
          avatar: artistAvatar || defaultAvatars[Math.floor(Math.random() * defaultAvatars.length)],
          instagram: artistIg,
          soundcloud: artistSc
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to create profile");
      }

      onArtistCreated(data);
      onShowNotification(`🎉 Welcome to the community, @${data.handle}!`);
      
      // Auto-select the newly created artist on the upload tab
      setSelectedArtistId(data.id);
      setActiveForm('upload');

      // Reset fields
      setArtistName('');
      setArtistHandle('');
      setArtistBio('');
      setArtistAvatar('');
      setArtistIg('');
      setArtistSc('');
    } catch (err: any) {
      onShowNotification(`❌ ${err.message}`);
    } finally {
      setSubmittingArtist(false);
    }
  };

  // Submit Track Upload
  const handleSubmitTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedArtistId) {
      onShowNotification("⚠️ Please select your artist profile first!");
      return;
    }
    if (!trackTitle) {
      onShowNotification("⚠️ Track title is required.");
      return;
    }

    if (mediaSource === 'upload' && !uploadFile) {
      onShowNotification("⚠️ Please select a local audio or video file to upload.");
      return;
    }

    if (mediaSource === 'link' && !externalUrl) {
      onShowNotification("⚠️ Please enter a direct streaming URL.");
      return;
    }

    setSubmittingTrack(true);
    try {
      const bodyPayload: any = {
        title: trackTitle,
        description: trackDesc,
        artistId: selectedArtistId,
        mediaType: mediaType,
        genre: genre
      };

      if (mediaSource === 'upload') {
        bodyPayload.fileData = fileBase64;
        bodyPayload.fileName = uploadFile?.name;
      } else {
        bodyPayload.mediaUrl = externalUrl;
      }

      const response = await fetch('/api/tracks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyPayload)
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to upload track");
      }

      onTrackCreated(data);
      onShowNotification(`🚀 "${data.title}" has been published to $wave!`);

      // Reset fields
      setTrackTitle('');
      setTrackDesc('');
      setUploadFile(null);
      setFileBase64('');
      setExternalUrl('');
    } catch (err: any) {
      onShowNotification(`❌ ${err.message}`);
    } finally {
      setSubmittingTrack(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 pb-24">
      {/* Title block */}
      <div className="text-center py-2">
        <div className="inline-flex items-center gap-1.5 bg-wave-purple/10 px-3 py-1 rounded-full border border-wave-purple/20 mb-2">
          <Sparkles size={14} className="text-wave-purple animate-pulse" />
          <span className="text-[10px] font-mono uppercase tracking-widest text-wave-purple">Campus Launcher</span>
        </div>
        <h2 className="text-3xl font-serif italic text-white leading-tight">
          Publish Your Wave
        </h2>
        <p className="text-xs text-slate-400 mt-1 max-w-[280px] mx-auto">
          Share your craft with other students and gather rating momentum.
        </p>
      </div>

      {/* Choice toggle */}
      <div className="grid grid-cols-2 bg-white/5 p-1 rounded-xl border border-white/10">
        <button
          onClick={() => setActiveForm('upload')}
          className={`py-2.5 rounded-lg text-xs font-mono uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-1.5 focus:outline-none ${
            activeForm === 'upload'
              ? 'bg-gradient-to-r from-wave-pink to-wave-purple text-white shadow-md'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Plus size={14} /> Upload Media
        </button>
        <button
          onClick={() => setActiveForm('artist')}
          className={`py-2.5 rounded-lg text-xs font-mono uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-1.5 focus:outline-none ${
            activeForm === 'artist'
              ? 'bg-gradient-to-r from-wave-purple to-wave-cyan text-white shadow-md'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <User size={14} /> Register Artist
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeForm === 'artist' ? (
          /* ARTIST REGISTRATION FORM */
          <motion.form
            key="artist-form"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            onSubmit={handleSubmitArtist}
            className="space-y-4 bg-white/5 p-4 rounded-2xl border border-white/10"
          >
            {/* Display profile title */}
            <h3 className="text-sm font-serif italic text-white flex items-center gap-1.5">
              <User size={13} className="text-wave-cyan" /> Create Verified Artist Card
            </h3>

            {/* Stage Name */}
            <div className="space-y-1">
              <label className="text-[9px] font-mono uppercase tracking-widest text-slate-400">Stage/Group Name *</label>
              <input
                type="text"
                required
                value={artistName}
                onChange={e => setArtistName(e.target.value)}
                placeholder="e.g. MC Dorm, Velvet Harmony"
                className="w-full bg-white/5 border border-white/10 focus:border-wave-pink/50 text-slate-100 rounded-xl px-3 py-2.5 text-xs outline-none transition-all"
              />
            </div>

            {/* Handle */}
            <div className="space-y-1">
              <label className="text-[9px] font-mono uppercase tracking-widest text-slate-400">Unique Handle *</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-mono text-xs">@</span>
                <input
                  type="text"
                  required
                  value={artistHandle}
                  onChange={e => setArtistHandle(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                  placeholder="velvet_harmony"
                  className="w-full bg-white/5 border border-white/10 focus:border-wave-pink/50 text-slate-100 rounded-xl pl-7 pr-3 py-2.5 text-xs outline-none transition-all font-mono"
                />
              </div>
            </div>

            {/* Campus selector */}
            <div className="space-y-1">
              <label className="text-[9px] font-mono uppercase tracking-widest text-slate-400">Your College Campus *</label>
              <select
                value={artistCampus}
                onChange={e => setArtistCampus(e.target.value)}
                className="w-full bg-white/5 border border-white/10 focus:border-wave-pink/50 text-slate-100 rounded-xl px-3 py-2.5 text-xs outline-none transition-all"
              >
                {campuses.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            {/* Bio */}
            <div className="space-y-1">
              <label className="text-[9px] font-mono uppercase tracking-widest text-slate-400">A short Bio</label>
              <textarea
                value={artistBio}
                onChange={e => setArtistBio(e.target.value)}
                placeholder="Tell the campus who you are and what style of music/visuals you create!"
                rows={3}
                className="w-full bg-white/5 border border-white/10 focus:border-wave-pink/50 text-slate-100 rounded-xl px-3 py-2.5 text-xs outline-none transition-all resize-none"
              />
            </div>

            {/* Social handles */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase tracking-widest text-slate-400">Instagram Handle</label>
                <input
                  type="text"
                  value={artistIg}
                  onChange={e => setArtistIg(e.target.value)}
                  placeholder="insta_id"
                  className="w-full bg-white/5 border border-white/10 text-slate-100 rounded-xl px-3 py-2 text-xs outline-none transition-all"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase tracking-widest text-slate-400">SoundCloud Account</label>
                <input
                  type="text"
                  value={artistSc}
                  onChange={e => setArtistSc(e.target.value)}
                  placeholder="sc_name"
                  className="w-full bg-white/5 border border-white/10 text-slate-100 rounded-xl px-3 py-2 text-xs outline-none transition-all"
                />
              </div>
            </div>

            {/* Select avatar */}
            <div className="space-y-2">
              <label className="text-[9px] font-mono uppercase tracking-widest text-slate-400 block">Select Profile Canvas Avatar</label>
              <div className="flex gap-2.5 items-center justify-between">
                {defaultAvatars.map((url, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setArtistAvatar(url)}
                    className={`relative w-10 h-10 rounded-full overflow-hidden border-2 transition-all shrink-0 ${
                      artistAvatar === url ? 'border-wave-pink scale-110 shadow-lg' : 'border-white/10'
                    }`}
                  >
                    <img src={url} alt="preset-avatar" className="w-full h-full object-cover" />
                    {artistAvatar === url && (
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                        <CheckCircle size={12} className="text-white" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Submit btn */}
            <button
              type="submit"
              disabled={submittingArtist}
              className="w-full mt-2 bg-gradient-to-r from-wave-pink to-wave-purple hover:from-wave-purple hover:to-wave-pink text-white py-3 rounded-xl text-[10px] font-mono uppercase tracking-widest shadow-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {submittingArtist ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Generating Artist Card...
                </>
              ) : (
                <>
                  <Sparkles size={14} /> Join Campus Directory
                </>
              )}
            </button>
          </motion.form>
        ) : (
          /* TRACK / CLIP PUBLISH FORM */
          <motion.form
            key="track-form"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            onSubmit={handleSubmitTrack}
            className="space-y-4 bg-white/5 p-4 rounded-2xl border border-white/10"
          >
            <h3 className="text-sm font-serif italic text-white flex items-center gap-1.5">
              <Plus size={13} className="text-wave-pink" /> Launch Track or Video Clip
            </h3>

            {/* Profile select */}
            <div className="space-y-1">
              <label className="text-[9px] font-mono uppercase tracking-widest text-slate-400 flex justify-between">
                <span>Select Artist Profile *</span>
                {artists.length === 0 && (
                  <span className="text-wave-cyan animate-pulse">Register first!</span>
                )}
              </label>
              <select
                required
                value={selectedArtistId}
                onChange={e => setSelectedArtistId(e.target.value)}
                className="w-full bg-white/5 border border-white/10 focus:border-wave-pink/50 text-slate-100 rounded-xl px-3 py-2.5 text-xs outline-none transition-all cursor-pointer"
              >
                <option value="">-- Click to Choose Your Artist --</option>
                {artists.map(a => (
                  <option key={a.id} value={a.id}>
                    {a.name} (@{a.handle}) - {a.campus}
                  </option>
                ))}
              </select>
            </div>

            {/* Title */}
            <div className="space-y-1">
              <label className="text-[9px] font-mono uppercase tracking-widest text-slate-400">Media Title *</label>
              <input
                type="text"
                required
                value={trackTitle}
                onChange={e => setTrackTitle(e.target.value)}
                placeholder="e.g. Finals Cafe Jam, Skatepark Sunset"
                className="w-full bg-white/5 border border-white/10 focus:border-wave-pink/50 text-slate-100 rounded-xl px-3 py-2.5 text-xs outline-none transition-all"
              />
            </div>

            {/* Description */}
            <div className="space-y-1">
              <label className="text-[9px] font-mono uppercase tracking-widest text-slate-400">Brief Concept/Story</label>
              <input
                type="text"
                value={trackDesc}
                onChange={e => setTrackDesc(e.target.value)}
                placeholder="Wrote this during freshman winter / Caught skating flips at sunset"
                className="w-full bg-white/5 border border-white/10 focus:border-wave-pink/50 text-slate-100 rounded-xl px-3 py-2.5 text-xs outline-none transition-all"
              />
            </div>

            {/* Media Type & Source Selection */}
            <div className="grid grid-cols-2 gap-3.5">
              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase tracking-widest text-slate-400">Media Type</label>
                <div className="flex bg-white/5 rounded-xl border border-white/10 p-0.5 gap-0.5">
                  <button
                    type="button"
                    onClick={() => setMediaType('music')}
                    className={`flex-1 py-1.5 rounded-lg text-[8px] font-mono uppercase tracking-wider transition-all flex items-center justify-center gap-0.5 focus:outline-none ${
                      mediaType === 'music' ? 'bg-wave-pink text-white shadow-md' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Music size={10} /> TRACK
                  </button>
                  <button
                    type="button"
                    onClick={() => setMediaType('mixtape')}
                    className={`flex-1 py-1.5 rounded-lg text-[8px] font-mono uppercase tracking-wider transition-all flex items-center justify-center gap-0.5 focus:outline-none ${
                      mediaType === 'mixtape' ? 'bg-wave-purple text-white shadow-md' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <span>🎧</span> MIXTAPE
                  </button>
                  <button
                    type="button"
                    onClick={() => setMediaType('video')}
                    className={`flex-1 py-1.5 rounded-lg text-[8px] font-mono uppercase tracking-wider transition-all flex items-center justify-center gap-0.5 focus:outline-none ${
                      mediaType === 'video' ? 'bg-wave-cyan text-white shadow-md' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Video size={10} /> VIDEO
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase tracking-widest text-slate-400">Source Options</label>
                <div className="flex bg-white/5 rounded-xl border border-white/10 p-0.5">
                  <button
                    type="button"
                    onClick={() => setMediaSource('upload')}
                    className={`flex-1 py-1.5 rounded-lg text-[9px] font-mono uppercase tracking-wider transition-all flex items-center justify-center gap-1 focus:outline-none ${
                      mediaSource === 'upload' ? 'bg-white/10 text-slate-100' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Upload size={11} /> FILE
                  </button>
                  <button
                    type="button"
                    onClick={() => setMediaSource('link')}
                    className={`flex-1 py-1.5 rounded-lg text-[9px] font-mono uppercase tracking-wider transition-all flex items-center justify-center gap-1 focus:outline-none ${
                      mediaSource === 'link' ? 'bg-white/10 text-slate-100' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Globe size={11} /> URL LINK
                  </button>
                </div>
              </div>
            </div>

            {/* FILE UPLOAD DRAG/DROP ZONE */}
            {mediaSource === 'upload' ? (
              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase tracking-widest text-slate-400 block">Select Audio/Video File *</label>
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all duration-300 flex flex-col items-center justify-center gap-2 ${
                    dragOver
                      ? 'border-wave-pink bg-wave-pink/5 scale-98'
                      : uploadFile
                      ? 'border-emerald-500/50 bg-emerald-500/5'
                      : 'border-white/10 bg-white/5 hover:border-white/20'
                  }`}
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={e => e.target.files && handleFileChange(e.target.files[0])}
                    accept={mediaType === 'video' ? 'video/*' : 'audio/*'}
                    className="hidden"
                  />
                  {uploadFile ? (
                    <>
                      <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 text-emerald-400">
                        <CheckCircle size={20} />
                      </div>
                      <div className="max-w-[240px]">
                        <p className="text-xs font-bold text-slate-200 truncate">{uploadFile.name}</p>
                        <p className="text-[9px] text-slate-500 font-mono mt-0.5">
                          {(uploadFile.size / (1024 * 1024)).toFixed(2)} MB • Ready to upload
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center border border-white/10 text-slate-400">
                        {mediaType === 'video' ? <Film size={18} /> : mediaType === 'mixtape' ? <span>🎧</span> : <Music size={18} />}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-300">
                          Drag & Drop or <span className="text-wave-pink">browse</span>
                        </p>
                        <p className="text-[9px] text-slate-500 mt-1">
                          Supports {mediaType === 'video' ? 'MP4, MOV' : 'MP3, WAV'} (Max 12MB)
                        </p>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ) : (
              /* URL LINK INPUT FIELD */
              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase tracking-widest text-slate-400">Media URL link *</label>
                <input
                  type="url"
                  required
                  value={externalUrl}
                  onChange={e => setExternalUrl(e.target.value)}
                  placeholder={mediaType === 'music' 
                    ? 'e.g. https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' 
                    : 'e.g. https://assets.mixkit.co/videos/preview/mixkit-skater-doing-tricks-at-sunset-24338-large.mp4'
                  }
                  className="w-full bg-white/5 border border-white/10 focus:border-wave-pink/50 text-slate-100 rounded-xl px-3 py-2.5 text-xs outline-none transition-all font-mono"
                />
                <span className="text-[9px] text-slate-500 leading-normal block pt-1 px-1">
                  Ensure you paste direct URLs pointing to streaming media content or reliable mock sources.
                </span>
              </div>
            )}

            {/* Genre & Submit */}
            <div className="grid grid-cols-2 gap-3.5">
              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase tracking-widest text-slate-400">Genre</label>
                <select
                  value={genre}
                  onChange={e => setGenre(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 focus:border-wave-pink/50 text-slate-100 rounded-xl px-3 py-2.5 text-xs outline-none transition-all cursor-pointer"
                >
                  {genres.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>

              <div className="space-y-1 flex flex-col justify-end">
                <button
                  type="submit"
                  disabled={submittingTrack || (artists.length === 0)}
                  className="w-full bg-gradient-to-r from-wave-pink to-wave-purple hover:from-wave-purple hover:to-wave-pink text-white py-2.8 rounded-xl text-[10px] font-mono uppercase tracking-widest shadow-lg transition-all flex items-center justify-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {submittingTrack ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      Publish <ChevronRight size={14} />
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
