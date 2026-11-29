'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, Maximize, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { readProgress, canResume } from '@/lib/progress';
import { useProgress } from './ProgressProvider';

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  const padded = String(secs).padStart(2, '0');
  if (hours > 0) return `${hours}:${String(minutes).padStart(2, '0')}:${padded}`;
  return `${minutes}:${padded}`;
}

export function VideoPlayer({ id, title, src, poster }: { id: string; title: string; src: string; poster: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const { save } = useProgress();
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [showControls, setShowControls] = useState(true);
  const hideTimer = useRef<number | null>(null);
  const lastBucket = useRef(-1);

  function persist(publish: boolean) {
    const video = videoRef.current;
    if (!video) return;
    save(id, video.currentTime, video.duration, publish);
  }

  function revealControls() {
    setShowControls(true);
    if (hideTimer.current) window.clearTimeout(hideTimer.current);
    if (videoRef.current && !videoRef.current.paused) {
      hideTimer.current = window.setTimeout(() => setShowControls(false), 2500);
    }
  }

  function togglePlay() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    } else {
      video.pause();
      setPlaying(false);
      persist(true);
    }
    revealControls();
  }

  function seekBy(amount: number) {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = Math.min(Math.max(0, video.currentTime + amount), video.duration || 0);
    setTime(video.currentTime);
    persist(false);
  }

  function toggleFullscreen() {
    const shell = shellRef.current;
    if (!shell) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else shell.requestFullscreen().catch(() => undefined);
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (event.key === ' ' || event.key === 'k') {
        event.preventDefault();
        togglePlay();
      } else if (event.key === 'ArrowRight') {
        seekBy(10);
      } else if (event.key === 'ArrowLeft') {
        seekBy(-10);
      } else if (event.key === 'f') {
        toggleFullscreen();
      } else if (event.key === 'm') {
        const video = videoRef.current;
        if (!video) return;
        video.muted = !video.muted;
        setMuted(video.muted);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      if (hideTimer.current) window.clearTimeout(hideTimer.current);
      persist(true);
    };
    // The player instance owns these controls for its lifetime.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  return (
    <div
      ref={shellRef}
      className={showControls ? 'player show-controls' : 'player'}
      onMouseMove={revealControls}
    >
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        playsInline
        preload="metadata"
        onLoadedMetadata={(event) => {
          const video = event.currentTarget;
          setDuration(video.duration);
          setReady(true);
          const entry = readProgress()[id];
          if (canResume(entry)) video.currentTime = entry.time;
          video.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
        }}
        onTimeUpdate={(event) => {
          const video = event.currentTarget;
          setTime(video.currentTime);
          const bucket = Math.floor(video.currentTime / 5);
          if (bucket !== lastBucket.current) {
            lastBucket.current = bucket;
            save(id, video.currentTime, video.duration, false);
          }
        }}
        onPlay={() => {
          setPlaying(true);
          revealControls();
        }}
        onPause={() => {
          setPlaying(false);
          setShowControls(true);
          persist(true);
        }}
        onEnded={() => persist(true)}
        onError={() => setFailed(true)}
        onClick={togglePlay}
      />

      <Link className="player-back" href={`/movies/${id}`}>
        <ChevronLeft size={28} />
        <span>{title}</span>
      </Link>

      {failed && (
        <div className="player-message">
          <h1>{title}</h1>
          <p>This film did not start. Check your connection, then try again.</p>
          <button type="button" className="btn-play" onClick={() => window.location.reload()}>
            Try again
          </button>
        </div>
      )}

      {!failed && !playing && (
        <button type="button" className="player-center" onClick={togglePlay} aria-label={ready ? 'Play' : 'Loading film'}>
          <Play size={36} fill="currentColor" />
        </button>
      )}

      <div className="player-bar">
        <button type="button" onClick={togglePlay} aria-label={playing ? 'Pause' : 'Play'}>
          {playing ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" />}
        </button>
        <span className="player-time">{formatTime(time)}</span>
        <input
          className="scrubber"
          type="range"
          min={0}
          max={duration || 0}
          step={0.1}
          value={Math.min(time, duration || 0)}
          aria-label="Seek"
          onChange={(event) => {
            const next = Number(event.target.value);
            if (videoRef.current) videoRef.current.currentTime = next;
            setTime(next);
          }}
          onMouseUp={() => persist(true)}
        />
        <span className="player-time">{formatTime(duration)}</span>
        <button
          type="button"
          aria-label={muted ? 'Unmute' : 'Mute'}
          onClick={() => {
            const video = videoRef.current;
            if (!video) return;
            video.muted = !video.muted;
            setMuted(video.muted);
          }}
        >
          {muted || volume === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </button>
        <input
          className="volume"
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={muted ? 0 : volume}
          aria-label="Volume"
          onChange={(event) => {
            const next = Number(event.target.value);
            const video = videoRef.current;
            if (!video) return;
            video.volume = next;
            video.muted = next === 0;
            setVolume(next);
            setMuted(video.muted);
          }}
        />
        <button type="button" aria-label="Full screen" onClick={toggleFullscreen}>
          <Maximize size={20} />
        </button>
      </div>
    </div>
  );
}
