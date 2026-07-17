import express from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { Track, Artist, LeaderboardStats, Comment } from './src/types';

const app = express();
const PORT = 3000;

// Set up JSON body limit to 50MB to handle base64 audio/video uploads easily
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

const DB_PATH = path.join(process.cwd(), 'database.json');
const UPLOADS_DIR = path.join(process.cwd(), 'public', 'uploads');

// Ensure uploads directory exists
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Pre-seeded high quality campus artists
const INITIAL_ARTISTS: Artist[] = [
  {
    id: 'artist-1',
    name: 'DJ K-Wave',
    handle: 'dj_kwave',
    campus: 'Eden University',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    bio: 'Producer/DJ fusing synth-wave beats with classic college house grooves. Mainstage performer.',
    verified: true,
    joinedAt: new Date('2026-01-15').toISOString(),
    instagram: 'dj_kwave_eden',
    soundcloud: 'dj-kwave-beats',
  },
  {
    id: 'artist-2',
    name: 'Elena Rose',
    handle: 'elena_acoustic',
    campus: 'UC Berkeley',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150',
    bio: 'Singer-songwriter exploring the intersections of indie folk and bedroom pop. Just an acoustic guitar & a microphone.',
    verified: true,
    joinedAt: new Date('2026-02-10').toISOString(),
    instagram: 'elena_acoustic_cal',
  },
  {
    id: 'artist-3',
    name: 'The Golden Boyz',
    handle: 'golden_boyz',
    campus: 'USC',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150',
    bio: 'Campus hip-hop collective known for high-octane rap verses, custom-choreographed skating videos, and raw visual energy.',
    verified: true,
    joinedAt: new Date('2026-03-01').toISOString(),
    instagram: 'golden_boyz_usc',
  },
  {
    id: 'artist-4',
    name: 'Luna Eclipse',
    handle: 'luna_eclipse',
    campus: 'NYU',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    bio: 'Cinematographer and lo-fi artist capturing the midnight vibe of urban campuses. Dreamy loops and drone shots.',
    verified: false,
    joinedAt: new Date('2026-04-18').toISOString(),
  }
];

// Pre-seeded high quality campus tracks
const INITIAL_TRACKS: Track[] = [
  {
    id: 'track-1',
    title: 'Neon Skyline',
    description: 'A midnight high-energy electronic track made entirely in my dorm room. Perfect for late night study drives.',
    artistId: 'artist-1',
    artistName: 'DJ K-Wave',
    artistHandle: 'dj_kwave',
    artistAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    artistVerified: true,
    campus: 'Eden University',
    mediaType: 'music',
    mediaUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    coverUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400',
    genre: 'Electronic',
    votes: 45,
    waveRating: 4.8,
    voters: { 'test-user-1': 'up', 'test-user-2': 'up' },
    comments: [
      {
        id: 'comment-1',
        author: 'Alex Carter',
        authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80',
        content: 'This bassline goes absolutely insane in headphones! Keep cooking 🔥',
        createdAt: new Date('2026-07-16T12:00:00Z').toISOString()
      },
      {
        id: 'comment-2',
        author: 'Sarah Jenkins',
        authorAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=80',
        content: 'Can you release this on Spotify already? Eden got real talent!',
        createdAt: new Date('2026-07-16T14:30:00Z').toISOString()
      }
    ],
    createdAt: new Date('2026-07-10T10:00:00Z').toISOString(),
    duration: '6:12',
    playCount: 240
  },
  {
    id: 'track-2',
    title: 'Vibe Skate Session',
    description: 'Chasing the sunset at the local skatepark. Caught some of the crew landing clean flips. Visualizer + custom campus beat!',
    artistId: 'artist-3',
    artistName: 'The Golden Boyz',
    artistHandle: 'golden_boyz',
    artistAvatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150',
    artistVerified: true,
    campus: 'USC',
    mediaType: 'video',
    mediaUrl: 'https://assets.mixkit.co/videos/preview/mixkit-skater-doing-tricks-at-sunset-24338-large.mp4',
    coverUrl: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400',
    genre: 'Hip-Hop',
    votes: 38,
    waveRating: 4.6,
    voters: { 'test-user-1': 'up' },
    comments: [
      {
        id: 'comment-3',
        author: 'Marcus Brody',
        authorAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80',
        content: 'That sunset flip at 0:12 was absolute perfection. Video editing is top-tier.',
        createdAt: new Date('2026-07-15T08:20:00Z').toISOString()
      }
    ],
    createdAt: new Date('2026-07-12T15:45:00Z').toISOString(),
    duration: '0:30',
    playCount: 189
  },
  {
    id: 'track-3',
    title: 'Fading Coffee Cups',
    description: 'Wrote this folk track in the library during finals week. Dedicated to everyone running on 2 hours of sleep.',
    artistId: 'artist-2',
    artistName: 'Elena Rose',
    artistHandle: 'elena_acoustic',
    artistAvatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150',
    artistVerified: true,
    campus: 'UC Berkeley',
    mediaType: 'music',
    mediaUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    coverUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400',
    genre: 'Acoustic / Indie',
    votes: 29,
    waveRating: 4.5,
    voters: {},
    comments: [
      {
        id: 'comment-4',
        author: 'Lilly Hall',
        authorAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=80',
        content: 'Your voice is like a warm hug. Seriously crying to this right now in my Cal dorm.',
        createdAt: new Date('2026-07-15T22:15:00Z').toISOString()
      }
    ],
    createdAt: new Date('2026-07-13T09:12:00Z').toISOString(),
    duration: '7:05',
    playCount: 142
  },
  {
    id: 'track-4',
    title: 'Neon Rhythm & Dance',
    description: 'Choreographed dance visual featuring our campus street-dancing group. Synchronized lighting and fast cuts!',
    artistId: 'artist-4',
    artistName: 'Luna Eclipse',
    artistHandle: 'luna_eclipse',
    artistAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    artistVerified: false,
    campus: 'NYU',
    mediaType: 'video',
    mediaUrl: 'https://assets.mixkit.co/videos/preview/mixkit-girl-dancing-in-front-of-neon-sign-41883-large.mp4',
    coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400',
    genre: 'Dance',
    votes: 56,
    waveRating: 4.9,
    voters: { 'test-user-3': 'up' },
    comments: [
      {
        id: 'comment-5',
        author: 'Jake Thompson',
        authorAvatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=80',
        content: 'OMG the synchronization is unreal! NYU representing big time. Love the cinematography Luna!',
        createdAt: new Date('2026-07-16T18:00:00Z').toISOString()
      }
    ],
    createdAt: new Date('2026-07-14T11:20:00Z').toISOString(),
    duration: '0:14',
    playCount: 310
  },
  {
    id: 'track-5',
    title: 'Summer House Rooftop Set',
    description: 'A 48-minute continuous progressive house mixtape mixed live on 3 decks. Ideal for workout sessions, party pre-games, or deep study sprints.',
    artistId: 'artist-1',
    artistName: 'DJ K-Wave',
    artistHandle: 'dj_kwave',
    artistAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    artistVerified: true,
    campus: 'Eden University',
    mediaType: 'mixtape',
    mediaUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    coverUrl: 'https://images.unsplash.com/photo-1484755560693-a4074577af3a?w=400',
    genre: 'Electronic',
    votes: 72,
    waveRating: 4.9,
    voters: { 'test-user-1': 'up', 'test-user-2': 'up', 'test-user-3': 'up' },
    comments: [
      {
        id: 'comment-6',
        author: 'Dillon Francis',
        authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80',
        content: 'This mix transition at 12:40 is clean as hell. DJ K-Wave is the king of campus rooftop sessions!',
        createdAt: new Date('2026-07-16T20:10:00Z').toISOString()
      }
    ],
    createdAt: new Date('2026-07-15T14:00:00Z').toISOString(),
    duration: '48:15',
    playCount: 450
  }
];

// Read or write functions for database
interface DbData {
  artists: Artist[];
  tracks: Track[];
}

function loadDb(): DbData {
  if (!fs.existsSync(DB_PATH)) {
    const defaultData: DbData = { artists: INITIAL_ARTISTS, tracks: INITIAL_TRACKS };
    fs.writeFileSync(DB_PATH, JSON.stringify(defaultData, null, 2));
    return defaultData;
  }
  try {
    const data = fs.readFileSync(DB_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading database, using defaults', error);
    return { artists: INITIAL_ARTISTS, tracks: INITIAL_TRACKS };
  }
}

function saveDb(data: DbData) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error writing to database', error);
  }
}

// Ensure database is initialized
loadDb();

// Serve uploaded files statically
app.use('/uploads', express.static(UPLOADS_DIR));

// === API ROUTES ===

// GET ALL TRACKS
app.get('/api/tracks', (req, res) => {
  const db = loadDb();
  res.json(db.tracks);
});

// GET ALL ARTISTS
app.get('/api/artists', (req, res) => {
  const db = loadDb();
  res.json(db.artists);
});

// REGISTER NEW ARTIST
app.post('/api/artists', (req, res) => {
  const { name, handle, campus, bio, avatar, instagram, soundcloud } = req.body;
  if (!name || !handle || !campus) {
    return res.status(400).json({ error: 'Missing required artist profile fields.' });
  }

  const db = loadDb();
  
  // Check if handle is already taken
  if (db.artists.some(a => a.handle.toLowerCase() === handle.toLowerCase())) {
    return res.status(400).json({ error: `Artist handle @${handle} is already claimed.` });
  }

  const newArtist: Artist = {
    id: `artist-${Date.now()}`,
    name,
    handle: handle.replace('@', ''),
    campus,
    bio: bio || `Hi, I am an artist on ${campus}!`,
    avatar: avatar || `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150`, // default avatar
    verified: false,
    joinedAt: new Date().toISOString(),
    instagram,
    soundcloud
  };

  db.artists.push(newArtist);
  saveDb(db);
  res.status(201).json(newArtist);
});

// UPLOAD TRACK OR CLIP (Handles standard metadata and file saving if base64)
app.post('/api/tracks', (req, res) => {
  const {
    title,
    description,
    artistId,
    mediaType,
    mediaUrl, // could be an external YouTube/SoundCloud URL
    fileData, // base64 payload if uploaded locally
    fileName,
    genre,
    coverUrl
  } = req.body;

  if (!title || !artistId || !mediaType) {
    return res.status(400).json({ error: 'Title, Artist, and Media Type are required fields.' });
  }

  const db = loadDb();
  const artist = db.artists.find(a => a.id === artistId);
  if (!artist) {
    return res.status(404).json({ error: 'Selected artist profile not found.' });
  }

  let finalMediaUrl = mediaUrl || '';

  // Process local file upload (base64)
  if (fileData && fileName) {
    try {
      // Decode base64 and write to the local uploads directory
      const base64Content = fileData.split(';base64,').pop();
      if (base64Content) {
        const fileBuffer = Buffer.from(base64Content, 'base64');
        const cleanFileName = `${Date.now()}_${fileName.replace(/[^a-zA-Z0-9.]/g, '_')}`;
        const filePath = path.join(UPLOADS_DIR, cleanFileName);
        
        fs.writeFileSync(filePath, fileBuffer);
        // Build the self-referential URL
        finalMediaUrl = `/uploads/${cleanFileName}`;
      }
    } catch (err: any) {
      console.error('Failed to save file upload', err);
      return res.status(500).json({ error: `File upload failed: ${err.message}` });
    }
  }

  if (!finalMediaUrl) {
    return res.status(400).json({ error: 'Either an external link or a local file upload is required.' });
  }

  // Create new track
  const newTrack: Track = {
    id: `track-${Date.now()}`,
    title,
    description: description || '',
    artistId: artist.id,
    artistName: artist.name,
    artistHandle: artist.handle,
    artistAvatar: artist.avatar,
    artistVerified: artist.verified,
    campus: artist.campus,
    mediaType,
    mediaUrl: finalMediaUrl,
    coverUrl: coverUrl || (mediaType === 'video' 
      ? 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400' 
      : mediaType === 'mixtape'
      ? 'https://images.unsplash.com/photo-1484755560693-a4074577af3a?w=400'
      : 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400'),
    genre: genre || 'General',
    votes: 1, // Start with 1 vote from the creator
    waveRating: 4.0, // Initial average rating
    voters: { [artist.id]: 'up' }, // voted up by the creator
    comments: [],
    createdAt: new Date().toISOString(),
    duration: mediaType === 'video' ? '0:15' : mediaType === 'mixtape' ? '45:30' : '3:30', // estimated
    playCount: 0
  };

  db.tracks.push(newTrack);
  saveDb(db);
  res.status(201).json(newTrack);
});

// VOTE ON A TRACK OR CLIP
app.post('/api/tracks/:id/vote', (req, res) => {
  const { id } = req.params;
  const { voterId, voteType } = req.body; // voteType can be 'up', 'down', or 'remove'

  if (!voterId || !voteType) {
    return res.status(400).json({ error: 'voterId and voteType ("up" | "down" | "remove") are required.' });
  }

  const db = loadDb();
  const trackIndex = db.tracks.findIndex(t => t.id === id);

  if (trackIndex === -1) {
    return res.status(404).json({ error: 'Track not found.' });
  }

  const track = db.tracks[trackIndex];
  if (!track.voters) {
    track.voters = {};
  }

  const currentVote = track.voters[voterId];

  if (voteType === 'remove') {
    if (currentVote) {
      delete track.voters[voterId];
    }
  } else if (voteType === 'up' || voteType === 'down') {
    track.voters[voterId] = voteType;
  }

  // Calculate new aggregate score
  let score = 0;
  Object.values(track.voters).forEach((v) => {
    if (v === 'up') score++;
    if (v === 'down') score--;
  });

  track.votes = score;

  // Recalculate rating based on vote ratio (base rating of 3.5 stars, scaling with upvote percentage)
  const votesList = Object.values(track.voters);
  const upVotes = votesList.filter(v => v === 'up').length;
  const totalVotesCount = votesList.length;

  if (totalVotesCount > 0) {
    const ratio = upVotes / totalVotesCount;
    track.waveRating = parseFloat((3.0 + ratio * 2.0).toFixed(1)); // scales between 3.0 and 5.0
  } else {
    track.waveRating = 3.5;
  }

  db.tracks[trackIndex] = track;
  saveDb(db);
  res.json(track);
});

// ADD A COMMENT
app.post('/api/tracks/:id/comment', (req, res) => {
  const { id } = req.params;
  const { author, authorAvatar, content } = req.body;

  if (!author || !content) {
    return res.status(400).json({ error: 'Author and comment content are required.' });
  }

  const db = loadDb();
  const trackIndex = db.tracks.findIndex(t => t.id === id);

  if (trackIndex === -1) {
    return res.status(404).json({ error: 'Track not found.' });
  }

  const newComment: Comment = {
    id: `comment-${Date.now()}`,
    author,
    authorAvatar: authorAvatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80',
    content,
    createdAt: new Date().toISOString()
  };

  db.tracks[trackIndex].comments.push(newComment);
  saveDb(db);
  res.status(201).json(newComment);
});

// GET CAMPUS METRICS AND LEADERBOARD STATS
app.get('/api/stats', (req, res) => {
  const db = loadDb();
  
  // Calculate campus scores (aggregated upvotes from all tracks submitted by artists of that campus)
  const campusScores: Record<string, { score: number; count: number }> = {};
  
  db.tracks.forEach(t => {
    const campus = t.campus || 'Other';
    if (!campusScores[campus]) {
      campusScores[campus] = { score: 0, count: 0 };
    }
    // Upvotes yield points
    const upvotes = Object.values(t.voters || {}).filter(v => v === 'up').length;
    campusScores[campus].score += upvotes;
    campusScores[campus].count += 1;
  });

  const campusRanking = Object.entries(campusScores).map(([campus, data]) => ({
    campus,
    score: data.score,
    count: data.count
  })).sort((a, b) => b.score - a.score);

  const stats: LeaderboardStats = {
    totalArtists: db.artists.length,
    totalTracks: db.tracks.length,
    totalVotes: db.tracks.reduce((sum, t) => sum + Object.keys(t.voters || {}).length, 0),
    campusRanking
  };

  res.json(stats);
});

// INCREMENT PLAY COUNT
app.post('/api/tracks/:id/play', (req, res) => {
  const { id } = req.params;
  const db = loadDb();
  const trackIndex = db.tracks.findIndex(t => t.id === id);

  if (trackIndex !== -1) {
    db.tracks[trackIndex].playCount = (db.tracks[trackIndex].playCount || 0) + 1;
    saveDb(db);
    return res.json({ success: true, playCount: db.tracks[trackIndex].playCount });
  }
  res.status(404).json({ error: 'Track not found' });
});

// === VITE MIDDLEWARE SETUP ===
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`$wave backend is surfing on http://localhost:${PORT}`);
  });
}

startServer();
