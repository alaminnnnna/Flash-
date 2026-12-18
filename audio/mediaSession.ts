export interface MediaSessionHandlers {
  onPlay: () => void;
  onPause: () => void;
  onPreviousTrack: () => void;
  onNextTrack: () => void;
}

export function updateMediaSession(params: {
  title: string;
  subtitle: string;
  isPlaying: boolean;
  handlers: MediaSessionHandlers;
}): void {
  if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;

  try {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: params.title || 'Flash Focus Studio',
      artist: params.subtitle || 'Flash RSVP Reader',
      album: 'Focus Audio',
    });

    navigator.mediaSession.playbackState = params.isPlaying ? 'playing' : 'paused';
    navigator.mediaSession.setActionHandler('play', params.handlers.onPlay);
    navigator.mediaSession.setActionHandler('pause', params.handlers.onPause);
    navigator.mediaSession.setActionHandler('previoustrack', params.handlers.onPreviousTrack);
    navigator.mediaSession.setActionHandler('nexttrack', params.handlers.onNextTrack);
  } catch {
    // Some browsers throw on unsupported action handlers
  }
}
