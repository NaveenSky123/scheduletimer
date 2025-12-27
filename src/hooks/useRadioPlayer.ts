import { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Playlist, 
  getCurrentPlaylist, 
  getPlaybackPosition, 
  getRemainingTime,
  getElapsedSeconds,
  getPlaylistDuration
} from '@/lib/playlists';

interface RadioPlayerState {
  isPlaying: boolean;
  currentPlaylist: Playlist | null;
  currentSongIndex: number;
  remainingTime: number;
  isPlaylistEnded: boolean;
}

export const useRadioPlayer = () => {
  const [state, setState] = useState<RadioPlayerState>({
    isPlaying: false,
    currentPlaylist: null,
    currentSongIndex: 0,
    remainingTime: 0,
    isPlaylistEnded: false,
  });
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const intervalRef = useRef<number | null>(null);
  const currentSongIdRef = useRef<string | null>(null);

  // Check for current playlist based on time
  const checkCurrentPlaylist = useCallback(() => {
    const playlist = getCurrentPlaylist();
    
    if (!playlist) {
      setState(prev => ({
        ...prev,
        currentPlaylist: null,
        isPlaylistEnded: true,
        isPlaying: false,
        remainingTime: 0,
      }));
      if (audioRef.current) {
        audioRef.current.pause();
      }
      return;
    }

    const position = getPlaybackPosition(playlist);
    
    if (!position) {
      setState(prev => ({
        ...prev,
        currentPlaylist: playlist,
        isPlaylistEnded: true,
        isPlaying: false,
        remainingTime: 0,
      }));
      if (audioRef.current) {
        audioRef.current.pause();
      }
      return;
    }

    const remaining = getRemainingTime(playlist);
    
    setState(prev => ({
      ...prev,
      currentPlaylist: playlist,
      currentSongIndex: position.songIndex,
      remainingTime: remaining,
      isPlaylistEnded: false,
    }));

    return { playlist, position };
  }, []);

  // Initialize and sync playback
  const syncPlayback = useCallback(() => {
    const result = checkCurrentPlaylist();
    
    if (!result || !state.isPlaying) return;
    
    const { playlist, position } = result;
    const audio = audioRef.current;
    
    if (!audio) return;

    const currentSong = playlist.songs[position.songIndex];
    
    // If we need to change songs (compare by ID, not src)
    if (currentSongIdRef.current !== currentSong.id) {
      currentSongIdRef.current = currentSong.id;
      audio.src = currentSong.src;
      audio.currentTime = position.songPosition;
      audio.play().catch(console.error);
    } else {
      // Check if we need to correct drift (more than 3 seconds off)
      const expectedPosition = position.songPosition;
      const actualPosition = audio.currentTime;
      const drift = Math.abs(expectedPosition - actualPosition);
      
      if (drift > 3) {
        audio.currentTime = expectedPosition;
      }
    }
  }, [checkCurrentPlaylist, state.isPlaying]);

  // Handle song end - move to next song in playlist
  const handleSongEnd = useCallback(() => {
    const playlist = state.currentPlaylist;
    if (!playlist) return;

    const nextIndex = state.currentSongIndex + 1;
    
    if (nextIndex >= playlist.songs.length) {
      // Playlist ended
      setState(prev => ({
        ...prev,
        isPlaying: false,
        isPlaylistEnded: true,
      }));
      return;
    }

    // Play next song from the correct position
    const position = getPlaybackPosition(playlist);
    if (!position) {
      setState(prev => ({
        ...prev,
        isPlaying: false,
        isPlaylistEnded: true,
      }));
      return;
    }

    const audio = audioRef.current;
    if (!audio) return;

    const currentSong = playlist.songs[position.songIndex];
    audio.src = currentSong.src;
    audio.currentTime = position.songPosition;
    audio.play().catch(console.error);
    
    setState(prev => ({
      ...prev,
      currentSongIndex: position.songIndex,
    }));
  }, [state.currentPlaylist, state.currentSongIndex]);

  // Play handler - optimized for mobile browsers
  const play = useCallback(async () => {
    const result = checkCurrentPlaylist();
    
    if (!result) {
      console.log('No playlist available at this time');
      return;
    }

    const { playlist, position } = result;
    
    if (!audioRef.current) {
      audioRef.current = new Audio();
      // Mobile browser compatibility settings
      audioRef.current.preload = 'auto';
      (audioRef.current as any).playsInline = true;
      (audioRef.current as any).webkitPlaysInline = true;
      audioRef.current.addEventListener('ended', handleSongEnd);
      audioRef.current.addEventListener('error', (e) => {
        console.error('Audio error:', e);
      });
      audioRef.current.addEventListener('canplaythrough', () => {
        console.log('Audio ready to play');
      });
    }

    const audio = audioRef.current;
    const currentSong = playlist.songs[position.songIndex];
    
    currentSongIdRef.current = currentSong.id;
    
    // Set source and load before playing (important for mobile)
    audio.src = currentSong.src;
    audio.load();
    
    // Wait for audio to be ready then seek and play
    audio.onloadedmetadata = () => {
      audio.currentTime = position.songPosition;
    };
    
    try {
      await audio.play();
      setState(prev => ({
        ...prev,
        isPlaying: true,
        currentSongIndex: position.songIndex,
      }));
    } catch (error) {
      console.error('Play failed:', error);
      // On mobile, user gesture is required - state will update on next tap
    }
  }, [checkCurrentPlaylist, handleSongEnd]);

  // Pause handler
  const pause = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setState(prev => ({ ...prev, isPlaying: false }));
  }, []);

  // Toggle play/pause
  const togglePlayPause = useCallback(() => {
    if (state.isPlaying) {
      pause();
    } else {
      play();
    }
  }, [state.isPlaying, play, pause]);

  // Update remaining time every second
  useEffect(() => {
    intervalRef.current = window.setInterval(() => {
      checkCurrentPlaylist();
      
      // Sync playback position if playing
      if (state.isPlaying) {
        syncPlayback();
      }
    }, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [checkCurrentPlaylist, syncPlayback, state.isPlaying]);

  // Initial check
  useEffect(() => {
    checkCurrentPlaylist();
  }, [checkCurrentPlaylist]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.removeEventListener('ended', handleSongEnd);
      }
    };
  }, [handleSongEnd]);

  return {
    ...state,
    play,
    pause,
    togglePlayPause,
  };
};
