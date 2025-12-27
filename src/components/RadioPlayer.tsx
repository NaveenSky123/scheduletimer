import { useRadioPlayer } from '@/hooks/useRadioPlayer';
import { formatTime, getPlaylistDuration } from '@/lib/playlists';
import { Play, Pause, Radio } from 'lucide-react';

const RadioPlayer = () => {
  const {
    isPlaying,
    currentPlaylist,
    remainingTime,
    isPlaylistEnded,
    togglePlayPause,
  } = useRadioPlayer();

  const currentSong = currentPlaylist?.songs[0];
  const totalDuration = currentPlaylist ? getPlaylistDuration(currentPlaylist) : 0;

  return (
    <div className="radio-container min-h-screen flex items-center justify-center p-6">
      <div className="radio-card rounded-3xl p-8 md:p-12 w-full max-w-md fade-in">
        {/* On Air Indicator */}
        <div className="flex items-center justify-center gap-3 mb-8">
          {isPlaying && !isPlaylistEnded ? (
            <>
              <div className="w-3 h-3 rounded-full bg-on-air on-air-pulse" />
              <span className="text-on-air text-sm font-medium tracking-widest uppercase">
                On Air
              </span>
            </>
          ) : (
            <>
              <div className="w-3 h-3 rounded-full bg-muted-foreground opacity-50" />
              <span className="text-muted-foreground text-sm font-medium tracking-widest uppercase">
                Off Air
              </span>
            </>
          )}
        </div>

        {/* Radio Icon / Vinyl */}
        <div className="flex justify-center mb-8">
          <div className={`relative w-32 h-32 rounded-full bg-radio-dial flex items-center justify-center ${isPlaying ? 'radio-glow' : ''}`}>
            <div className={`absolute inset-2 rounded-full bg-secondary border-4 border-muted ${isPlaying ? 'vinyl-spin' : ''}`}>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-8 h-8 rounded-full bg-primary" />
              </div>
              {/* Vinyl grooves */}
              <div className="absolute inset-4 rounded-full border border-muted-foreground/20" />
              <div className="absolute inset-8 rounded-full border border-muted-foreground/20" />
            </div>
          </div>
        </div>

        {/* Title */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Radio className="w-5 h-5 text-primary" />
            <h1 className="font-display text-3xl md:text-4xl text-foreground tracking-tight">
              Morthad Radio
            </h1>
          </div>
          
          {/* Frequency Line */}
          <div className="h-0.5 w-48 mx-auto mt-4 frequency-line rounded-full" />
        </div>

        {/* Current Playlist Info */}
        <div className="text-center mb-10">
          {currentPlaylist ? (
            <>
              <p className="text-primary font-medium text-lg mb-1">
                {currentPlaylist.name}
              </p>
              {!isPlaylistEnded ? (
                <p className="text-muted-foreground text-sm">
                  {formatTime(remainingTime)} remaining
                </p>
              ) : (
                <p className="text-muted-foreground text-sm">
                  This show has ended
                </p>
              )}
            </>
          ) : (
            <div className="py-2">
              <p className="text-muted-foreground text-lg">
                No show currently scheduled
              </p>
              <p className="text-muted-foreground/70 text-sm mt-1">
                Check back during broadcast hours
              </p>
            </div>
          )}
        </div>

        {/* Play/Pause Button */}
        <div className="flex justify-center">
          <button
            onClick={togglePlayPause}
            disabled={!currentPlaylist || isPlaylistEnded}
            className={`
              w-20 h-20 rounded-full flex items-center justify-center
              transition-all duration-300 ease-out
              ${currentPlaylist && !isPlaylistEnded 
                ? 'radio-button cursor-pointer' 
                : 'bg-muted cursor-not-allowed opacity-50'
              }
            `}
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? (
              <Pause className="w-8 h-8 text-primary-foreground fill-primary-foreground" />
            ) : (
              <Play className="w-8 h-8 text-primary-foreground fill-primary-foreground ml-1" />
            )}
          </button>
        </div>

        {/* Schedule hint */}
        <div className="mt-10 text-center">
          <p className="text-muted-foreground/60 text-xs">
            Shows: 6:00 AM • 9:00 AM • 2:00 PM • 10:50 PM
          </p>
        </div>
      </div>
    </div>
  );
};

export default RadioPlayer;
