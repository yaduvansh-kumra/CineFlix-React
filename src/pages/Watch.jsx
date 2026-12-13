import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
}

export default function Watch({ catalogue }) {
  const [searchParams] = useSearchParams();
  const videoRef = useRef(null);
  const playerRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const title = searchParams.get('title') || 'Interstellar';
  const movie = useMemo(() => catalogue.movies[title] || {
    title,
    year: '2024',
    match: '98% Match',
    age: 'U/A 16+',
    duration: '2h 10m',
    quality: '4K',
    genres: ['Action', 'Sci-Fi'],
    description: 'Streaming demo in high definition. Enjoy full video playback functionality.',
  }, [catalogue, title]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

    // Browsers may reject autoplay. The visible play button is the fallback.
    const playAttempt = video.play();
    if (playAttempt && typeof playAttempt.then === 'function') {
      playAttempt.then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    }
    return () => video.pause();
  }, [title]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = volume;
      videoRef.current.muted = isMuted;
    }
  }, [volume, isMuted]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused || video.ended) {
      video.play().catch(() => setIsPlaying(false));
    } else {
      video.pause();
    }
  };

  const seekVideo = (event) => {
    const video = videoRef.current;
    if (!video || !duration) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
    video.currentTime = ratio * duration;
    setCurrentTime(video.currentTime);
  };

  const toggleMute = () => setIsMuted((muted) => !muted);

  const changeVolume = (event) => {
    const nextVolume = Number(event.target.value);
    setVolume(nextVolume);
    setIsMuted(nextVolume === 0);
  };

  const toggleFullscreen = () => {
    if (!playerRef.current) return;
    if (!document.fullscreenElement) {
      const request = playerRef.current.requestFullscreen?.();
      request?.catch(() => {});
    } else {
      const exit = document.exitFullscreen?.();
      exit?.catch(() => {});
    }
  };

  const progress = duration ? (currentTime / duration) * 100 : 0;

  return (
    <div className="watch-page">
      <header className="watch-header">
        <Link to="/" className="brand-logo" aria-label="CineFlix Home">CINEFLIX</Link>
        <Link to={`/details?title=${encodeURIComponent(movie.title)}`} className="back-to-details">← Back to Details</Link>
      </header>

      <main className="watch-main">
        <div className={`player-wrapper${isPlaying ? '' : ' paused'}`} ref={playerRef}>
          <video
            ref={videoRef}
            playsInline
            preload="metadata"
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onEnded={() => setIsPlaying(false)}
            onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
            onLoadedMetadata={(event) => setDuration(event.currentTarget.duration || 0)}
            onClick={togglePlay}
          >
            <source src="/assets/videos/demo.mp4" type="video/mp4" />
            Your browser does not support HTML5 video playback.
          </video>

          {!isPlaying && (
            <button className="player-center-btn" type="button" aria-label="Play video" onClick={togglePlay}>▶</button>
          )}

          <div className="player-overlay">
            <div className="player-top-bar">
              <h2 className="player-movie-title">{movie.title}</h2>
              <span className="player-badge">{movie.quality || 'HD'} ULTRA HD</span>
            </div>
            <div className="player-bottom-bar">
              <div
                className="progress-container"
                role="slider"
                aria-label="Video seek bar"
                aria-valuemin={0}
                aria-valuemax={Math.floor(duration || 0)}
                aria-valuenow={Math.floor(currentTime)}
                tabIndex={0}
                onClick={seekVideo}
                onKeyDown={(event) => {
                  if (!videoRef.current) return;
                  if (event.key === 'ArrowRight') videoRef.current.currentTime = Math.min(duration, currentTime + 5);
                  if (event.key === 'ArrowLeft') videoRef.current.currentTime = Math.max(0, currentTime - 5);
                }}
              >
                <div className="progress-filled" style={{ width: `${progress}%` }} />
              </div>
              <div className="controls-row">
                <div className="controls-left">
                  <button className="ctrl-btn" type="button" aria-label={isPlaying ? 'Pause' : 'Play'} onClick={togglePlay}>{isPlaying ? '❚❚' : '▶'}</button>
                  <div className="volume-wrapper">
                    <button className="ctrl-btn" type="button" aria-label={isMuted ? 'Unmute' : 'Mute'} onClick={toggleMute}>{isMuted || volume === 0 ? '🔇' : '🔊'}</button>
                    <input className="volume-slider" type="range" min="0" max="1" step="0.05" value={volume} aria-label="Volume slider" onChange={changeVolume} />
                  </div>
                  <span className="time-display">{formatTime(currentTime)} / {formatTime(duration)}</span>
                </div>
                <div className="controls-right">
                  <button className="ctrl-btn" type="button" aria-label="Toggle fullscreen" onClick={toggleFullscreen}>⛶</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <section className="watch-info">
          <h1>{movie.title}</h1>
          <div className="watch-meta-row">
            {movie.match && <span className="match-score">{movie.match}</span>}
            <span>{movie.year}</span>
            {movie.age && <span className="age-rating">{movie.age}</span>}
            <span>{movie.duration}</span>
            <span className="hd-badge">Dolby Atmos</span>
          </div>
          <p className="watch-desc">{movie.description || 'Enjoy full high definition streaming playback on CineFlix. Use on-screen controls to scrub through the video, adjust volume, or expand into full-screen theater mode.'}</p>
          <p className="watch-demo-note">Demo note: the included sample video is used for every catalogue title.</p>
        </section>
      </main>
    </div>
  );
}
