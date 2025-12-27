export interface Song {
  id: string;
  title: string;
  artist: string;
  duration: number; // in seconds
  src: string;
}

export interface Playlist {
  id: string;
  name: string;
  startHour: number;
  startMinute: number;
  songs: Song[];
}

// Calculate total duration of a playlist in seconds
export const getPlaylistDuration = (playlist: Playlist): number => {
  return playlist.songs.reduce((total, song) => total + song.duration, 0);
};

// Format seconds to MM:SS or HH:MM:SS
export const formatTime = (seconds: number): string => {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  
  if (hrs > 0) {
    return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

// Get start time in minutes from midnight
export const getStartTimeInMinutes = (playlist: Playlist): number => {
  return playlist.startHour * 60 + playlist.startMinute;
};

// Placeholder songs - in production, replace with actual audio files
// Using web-accessible sample audio for demo
const sampleAudioUrls = [
  'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
  'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
  'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
  'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
  'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
  'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
  'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3',
  'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3',
];

// Define the 4 playlists with their schedules
export const playlists: Playlist[] = [
  {
    id: 'morning-vibes',
    name: 'Morning Vibes',
    startHour: 6,
    startMinute: 0,
    songs: [
      { id: 'm1', title: 'Sunrise Melody', artist: 'Dawn Collective', duration: 372, src: sampleAudioUrls[0] },
      { id: 'm2', title: 'Coffee Break', artist: 'The Mornings', duration: 285, src: sampleAudioUrls[1] },
      { id: 'm3', title: 'Early Light', artist: 'Horizon', duration: 420, src: sampleAudioUrls[2] },
      { id: 'm4', title: 'Wake Up Call', artist: 'Fresh Start', duration: 348, src: sampleAudioUrls[3] },
      { id: 'm5', title: 'New Day', artist: 'Aurora Band', duration: 375, src: sampleAudioUrls[4] },
    ],
  },
  {
    id: 'midday-groove',
    name: 'Midday Groove',
    startHour: 9,
    startMinute: 0,
    songs: [
      { id: 'd1', title: 'Gajavadana Mix', artist: 'Morthad Radio', duration: 300, src: '/audio/GAJAVADANA_MIX_130_78_-_17.mp3' },
      { id: 'd2', title: 'Gopala - Nanu', artist: 'Morthad Radio', duration: 300, src: '/audio/GOPALA_-_NANU_42.mp3' },
    ],
  },
  {
    id: 'afternoon-chill',
    name: 'Afternoon Chill',
    startHour: 18,
    startMinute: 00,
    songs: [
      { id: 'a1', title: 'Anjani - Tanayya', artist: 'Morthad Radio', duration: 300, src: '/audio/ANJANI_-_TANAYYA_13.mp3' },
      { id: 'a2', title: 'Mana Raghurama Mix', artist: 'Morthad Radio', duration: 300, src: '/audio/MANA_RAGHURAMA_MIX_130_24_-_13.mp3' },
      { id: 'a3', title: 'Mundu Nadava Vamaiyya Mix', artist: 'Morthad Radio', duration: 300, src: '/audio/MUNDU_NADAVA_VAMAIYYA_MIX_80_24_-_10.mp3' },
    ],
  },
  {
    id: 'night-session',
    name: 'Night Session',
    startHour: 22,
    startMinute: 50,
    songs: [
      { id: 'n1', title: 'Midnight Dreams', artist: 'Night Owl', duration: 567, src: sampleAudioUrls[4] },
      { id: 'n2', title: 'Stargazer', artist: 'Cosmic', duration: 489, src: sampleAudioUrls[5] },
      { id: 'n3', title: 'Late Night', artist: 'Insomnia', duration: 534, src: sampleAudioUrls[6] },
      { id: 'n4', title: 'Moon Rise', artist: 'Lunar', duration: 456, src: sampleAudioUrls[7] },
      { id: 'n5', title: 'Sleep Well', artist: 'Dream Team', duration: 612, src: sampleAudioUrls[0] },
    ],
  },
];

// Get current playlist based on system time
export const getCurrentPlaylist = (): Playlist | null => {
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  
  // Sort playlists by start time
  const sortedPlaylists = [...playlists].sort(
    (a, b) => getStartTimeInMinutes(a) - getStartTimeInMinutes(b)
  );
  
  // Find the active playlist
  for (let i = sortedPlaylists.length - 1; i >= 0; i--) {
    const playlist = sortedPlaylists[i];
    const startMinutes = getStartTimeInMinutes(playlist);
    const endMinutes = startMinutes + Math.ceil(getPlaylistDuration(playlist) / 60);
    
    if (currentMinutes >= startMinutes && currentMinutes < endMinutes) {
      return playlist;
    }
  }
  
  return null;
};

// Calculate elapsed time in seconds from playlist start
export const getElapsedSeconds = (playlist: Playlist): number => {
  const now = new Date();
  const playlistStart = new Date();
  playlistStart.setHours(playlist.startHour, playlist.startMinute, 0, 0);
  
  const elapsedMs = now.getTime() - playlistStart.getTime();
  return Math.max(0, Math.floor(elapsedMs / 1000));
};

// Find which song and position to play based on elapsed time
export const getPlaybackPosition = (playlist: Playlist): { songIndex: number; songPosition: number } | null => {
  const elapsed = getElapsedSeconds(playlist);
  const totalDuration = getPlaylistDuration(playlist);
  
  // If elapsed time exceeds playlist duration, return null (playlist ended)
  if (elapsed >= totalDuration) {
    return null;
  }
  
  let accumulatedTime = 0;
  
  for (let i = 0; i < playlist.songs.length; i++) {
    const song = playlist.songs[i];
    if (elapsed < accumulatedTime + song.duration) {
      return {
        songIndex: i,
        songPosition: elapsed - accumulatedTime,
      };
    }
    accumulatedTime += song.duration;
  }
  
  return null;
};

// Get remaining time in current playlist
export const getRemainingTime = (playlist: Playlist): number => {
  const elapsed = getElapsedSeconds(playlist);
  const total = getPlaylistDuration(playlist);
  return Math.max(0, total - elapsed);
};
